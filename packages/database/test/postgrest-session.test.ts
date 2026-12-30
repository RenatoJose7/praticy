import { expect, it, vi } from "vitest";
import { createApp } from "../../../apps/api/src/app.ts";
import { createSupabaseAuth } from "../../../apps/api/src/auth/supabase.ts";
import { createPostgrestStore } from "../src/postgrest.ts";

vi.mock("@praticy/content", () => ({ isDraftLesson: () => false }));

function setup() {
  const config = { url: "https://example.test", publishableKey: "public", secretKey: "server" };
  const state = { revoked: false, blocked: false, expired: false, id: "one", flags: 0 };
  const tokens: string[] = [];
  const user = { id: "one", email: "one@example.test" };
  const denied = () => new Response(null, { status: 401 });
  const fetcher: typeof fetch = async (input, init) => {
    const path = new URL(String(input)).pathname;
    const token = new Headers(init?.headers).get("authorization") ?? "";
    if (path.endsWith("/user"))
      return state.revoked || state.expired ? denied() : Response.json(user);
    if (path.endsWith("/token")) {
      return state.revoked
        ? denied()
        : Response.json({ user, access_token: "new", refresh_token: "next" });
    }
    if (path.endsWith("/profile")) {
      tokens.push(token);
      if (state.expired && token === "Bearer old") return denied();
      return Response.json([
        {
          id: state.id,
          status: state.blocked ? "blocked" : "active",
          user_role: [],
          preferences: {},
          ai_access: "none",
        },
      ]);
    }
    if (path.endsWith("/feature_flag")) {
      state.flags++;
      return Response.json([]);
    }
    throw new Error("Rota inesperada");
  };
  const app = createApp({
    store: createPostgrestStore(config, fetcher),
    auth: createSupabaseAuth(config, { fetcher }),
    content: { lessons: [], campaigns: [], placement: [] },
    origin: config.url,
    rateLimitSecret: "test",
    clientIp: () => "local",
  });
  const me = () =>
    app.request("/api/v1/me", { headers: { cookie: "__Host-access=old; __Host-refresh=refresh" } });
  return { state, tokens, me };
}

it.each(["revoked", "blocked"] as const)("nega a próxima requisição após %s", async (key) => {
  const { state, me } = setup();
  expect((await me()).status).toBe(200);
  state[key] = true;
  expect((await me()).status).toBe(401);
  expect(state.flags).toBe(1);
});

it("descarta a falha do perfil vencido e consulta novamente com o novo token", async () => {
  const { state, tokens, me } = setup();
  state.expired = true;
  const res = await me();
  expect(res.status).toBe(200);
  expect(tokens).toEqual(["Bearer old", "Bearer new"]);
  expect(res.headers.get("set-cookie")).toContain("__Host-access=new");
});

it("nega perfil ativo de outra identidade antes de entrar na rota", async () => {
  const { state, me } = setup();
  state.id = "two";
  expect((await me()).status).toBe(401);
  expect(state.flags).toBe(0);
});
