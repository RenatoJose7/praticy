import { TERMS_VERSION } from "@praticy/contracts/terms";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { startTestApp } from "./helpers.ts";

const path = "/auth/google/start";
const login = { destination: "/stories/" };
const signup = {
  ...login,
  signup: { displayName: "Ana", adultDeclared: true, termsVersion: TERMS_VERSION },
};
const fetcher = vi.fn<typeof fetch>();
let app: Awaited<ReturnType<typeof startTestApp>>;
beforeAll(async () => {
  app = await startTestApp({ google: { clientId: "client", clientSecret: "secret", fetcher } });
}, 60000);
afterAll(() => app.db.close());
beforeEach(async () => {
  await app.db.query("update public.feature_flag set value=true where key='signup_open'");
});
function setup() {
  fetcher
    .mockReset()
    .mockResolvedValueOnce(Response.json({ id_token: "id", access_token: "at" }))
    .mockResolvedValueOnce(Response.json({ email: "ana@example.com", email_verified: true }));
  const t = app;
  const b = t.browser();
  const create = vi.fn();
  t.deps.auth.createGoogleUser = create;
  const enter = vi.fn();
  t.deps.auth.googleLogin = enter;
  async function begin(input = login) {
    const res = await b.send("POST", path, input);
    expect(res.status).toBe(200);
    const url = new URL(((await res.json()) as { url: string }).url);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    return `/auth/google/callback?code=abc&state=${url.searchParams.get("state")}`;
  }
  return { ...t, b, begin, create, enter, fetcher };
}

it("recusa idade ausente, termos antigos, origem e destino externos", async () => {
  const t = setup();
  for (const input of [
    { ...login, destination: "https://example.com" },
    { ...login, signup: { ...signup.signup, adultDeclared: false } },
    { ...login, signup: { ...signup.signup, termsVersion: "old" } },
  ]) {
    expect((await t.b.send("POST", path, input)).status).toBe(400);
  }
  expect((await t.b.send("POST", path, login, { origin: "https://example.com" })).status).toBe(403);
});
it("não troca código de outro navegador, estado errado ou autorização cancelada", async () => {
  const t = setup();
  const callback = await t.begin();
  await t.browser().send("GET", callback);
  await t.b.send("GET", `${callback}x`);
  await t.b.send("GET", callback.replace("code=abc", "error=access_denied"));
  await t.b.send("GET", callback);
  expect(t.fetcher).not.toHaveBeenCalled();
  expect(t.b.jar.has("__Host-access")).toBe(false);
});
it("confere o fechamento antes de sair e também na volta", async () => {
  const t = setup();
  const callback = await t.begin(signup);
  await t.db.query("update public.feature_flag set value=false where key='signup_open'");
  expect((await t.b.send("GET", callback)).headers.get("location")).toContain("google=closed");
  expect((await t.b.send("POST", path, signup)).status).toBe(403);
  expect(t.fetcher).not.toHaveBeenCalled();
  expect(t.create).not.toHaveBeenCalled();
});
it("conta existente entra com cadastro fechado sem criar perfil", async () => {
  const t = setup();
  const user = await t.newAccount("ana@example.com");
  await t.db.query("update public.feature_flag set value=false where key='signup_open'");
  t.enter.mockResolvedValue({
    user,
    tokens: {
      accessToken: user.jar.get("__Host-access"),
      refreshToken: user.jar.get("__Host-refresh"),
    },
  });
  const callback = await t.begin();
  const res = await t.b.send("GET", callback);
  expect(res.headers.get("location")).toBe("/stories/");
  expect((await t.b.send("GET", "/me")).status).toBe(200);
  expect(t.create).not.toHaveBeenCalled();
  await t.b.send("GET", callback);
  expect(t.enter).toHaveBeenCalledTimes(1);
});
it("usa e-mail verificado do Google e não entrega sessão recusada", async () => {
  const t = setup();
  const res = await t.b.send("GET", await t.begin(signup));
  expect(t.create).toHaveBeenCalledWith("ana@example.com", "Ana", TERMS_VERSION);
  expect(t.enter).toHaveBeenCalledWith("id", expect.any(String), "at");
  expect(res.headers.get("location")).toContain("google=failed");
  expect(t.b.jar.has("__Host-access")).toBe(false);
});

it("não cria conta com e-mail sem confirmação do Google", async () => {
  const t = setup();
  fetcher
    .mockReset()
    .mockResolvedValueOnce(Response.json({ id_token: "id", access_token: "at" }))
    .mockResolvedValueOnce(Response.json({ email: "ana@example.com", email_verified: false }));
  await t.b.send("GET", await t.begin(signup));
  expect(t.create).not.toHaveBeenCalled();
  expect(t.enter).not.toHaveBeenCalled();
});
