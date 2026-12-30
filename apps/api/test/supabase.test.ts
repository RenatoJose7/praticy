import { createPostgrestStore } from "@praticy/database";
import { expect, it } from "vitest";
import { AuthUnavailable, type Mail } from "../src/auth/provider.ts";
import { createSupabaseAuth } from "../src/auth/supabase.ts";

// Confere só o formato dos pedidos. Não prova que o Supabase real responde assim.
const config = { url: "https://p.supabase.test", publishableKey: "pub", secretKey: "sec" };
type Call = {
  method: string;
  path: string;
  key: string | null;
  bearer: string | null;
  body: unknown;
};

function fake(replies: Response[]) {
  const calls: Call[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    const headers = new Headers(init.headers);
    calls.push({
      method: init.method ?? "GET",
      path: url.replace(config.url, ""),
      key: headers.get("apikey"),
      bearer: headers.get("authorization"),
      body: init.body ? JSON.parse(init.body as string) : undefined,
    });
    return replies.shift() as Response;
  }) as unknown as typeof fetch;
  return { calls, fetcher };
}
const session = () =>
  Response.json({ access_token: "at", refresh_token: "rt", user: { id: "u", email: "e" } });

it("troca de senha: confere o link, grava e encerra as outras sessões", async () => {
  const { calls, fetcher } = fake([
    session(),
    Response.json({ id: "u" }),
    new Response(null, { status: 204 }),
  ]);
  const result = await createSupabaseAuth(config, { fetcher }).resetPassword(
    { token: "hash" },
    "nova",
  );
  expect(result?.tokens).toEqual({ accessToken: "at", refreshToken: "rt" });
  expect(calls.map((c) => [c.method, c.path, c.bearer])).toEqual([
    ["POST", "/auth/v1/verify", null],
    ["PUT", "/auth/v1/user", "Bearer at"],
    ["POST", "/auth/v1/logout?scope=others", "Bearer at"],
  ]);
});

it("separa credencial inválida de serviço fora do ar", async () => {
  const { fetcher } = fake([
    new Response("{}", { status: 400 }),
    new Response("", { status: 503 }),
  ]);
  const auth = createSupabaseAuth(config, { fetcher });
  expect(await auth.login({ email: "e", password: "p" })).toBeNull();
  await expect(auth.getUser("at")).rejects.toBeInstanceOf(AuthUnavailable);
});

it("lê com o token da pessoa e escreve com a chave do servidor", async () => {
  const row = {
    id: "u",
    display_name: "Ana",
    status: "active",
    ai_access: "none",
    user_role: [{ role: "learner" }],
    preferences: {
      daily_minutes: 30,
      correction_mode: "balanced",
      support_language: "pt",
      audio_enabled: true,
      timezone: "UTC",
    },
  };
  const { calls, fetcher } = fake([Response.json([row]), new Response(null, { status: 204 })]);
  const store = createPostgrestStore(config, fetcher);
  expect((await store.readOwnAccount({ userId: "u", accessToken: "at" }))?.displayName).toBe("Ana");
  await store.updatePreferences("u", { dailyMinutes: 20 });
  expect(calls[0]).toMatchObject({ key: "pub", bearer: "Bearer at" });
  expect(calls[1]).toMatchObject({
    path: "/rest/v1/rpc/update_preferences",
    key: "sec",
    bearer: null,
    body: { p_user: "u", p_patch: { dailyMinutes: 20 } },
  });
});

it("com entrega própria, pede o link ao Supabase e não revela e-mail já usado", async () => {
  const { calls, fetcher } = fake([
    Response.json({ hashed_token: "h", email_otp: "123456" }),
    new Response("{}", { status: 422 }),
  ]);
  const sent: Mail[] = [];
  const auth = createSupabaseAuth(config, { fetcher, sendMail: (m) => sent.push(m) });
  const person = { email: "e", password: "p", displayName: "Ana", termsVersion: "t" };
  await auth.signup(person);
  await auth.signup(person);
  expect(sent).toEqual([{ to: "e", kind: "signup", token: "h", code: "123456", name: "Ana" }]);
  expect(calls[0]).toMatchObject({
    path: "/auth/v1/admin/generate_link",
    key: "sec",
    body: { type: "signup", email: "e", data: { adult_declared: true, terms_version: "t" } },
  });
});

it("confere o código junto do e-mail, e o link sozinho", async () => {
  const { calls, fetcher } = fake([session(), session()]);
  const auth = createSupabaseAuth(config, { fetcher });
  await auth.confirmEmail({ email: "e", code: "123456" });
  await auth.confirmEmail({ token: "h" });
  expect(calls.map((c) => c.body)).toEqual([
    { type: "email", email: "e", token: "123456" },
    { type: "email", token_hash: "h" },
  ]);
});

it("reserva a chave administrativa para o cadastro Google e valida o token com nonce", async () => {
  const { calls, fetcher } = fake([Response.json({ id: "u" }), session()]);
  const auth = createSupabaseAuth(config, { fetcher });
  await auth.createGoogleUser?.("ana@example.com", "Ana", "v1");
  await auth.googleLogin?.("id", "nonce", "access");
  expect(calls[0]).toMatchObject({
    key: "sec",
    path: "/auth/v1/admin/users",
    body: {
      email: "ana@example.com",
      email_confirm: true,
      user_metadata: { adult_declared: true, display_name: "Ana", terms_version: "v1" },
    },
  });
  expect(calls[1]).toMatchObject({
    key: "pub",
    path: "/auth/v1/token?grant_type=id_token",
    body: { provider: "google", nonce: "nonce", id_token: "id", access_token: "access" },
  });
});
