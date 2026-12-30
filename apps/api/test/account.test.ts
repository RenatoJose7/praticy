import { createSimulatedProvider } from "@praticy/ai-gateway";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { AuthUnavailable } from "../src/auth/provider.ts";
import { runDailyMaintenance } from "../src/maintenance.ts";
import { PASSWORD, startTestApp } from "./helpers.ts";

let t: Awaited<ReturnType<typeof startTestApp>>;
beforeAll(async () => {
  t = await startTestApp();
}, 60_000);
afterAll(() => t.db.close());
const codeOf = async (res: Response) =>
  ((await res.json()) as { error: { code: string } }).error.code;

describe("cadastro e entrada", () => {
  it("cadastra, confirma pelo link e entra; antes disso a senha certa não basta", async () => {
    const b = t.browser();
    expect((await b.send("POST", "/auth/signup", t.signupBody("um@example.test"))).status).toBe(
      202,
    );
    expect(
      (await b.send("POST", "/auth/login", { email: "um@example.test", password: PASSWORD }))
        .status,
    ).toBe(401);
    const token = t.inbox.at(-1)?.token;
    expect((await b.send("POST", "/auth/confirm", { token })).status).toBe(204);
    expect((await b.send("GET", "/me")).status).toBe(200);
    expect((await t.browser().send("POST", "/auth/confirm", { token })).status).toBe(401);
  });

  it("cadastrar de novo reenvia o link só enquanto a conta não foi ativada", async () => {
    const email = "demorou@example.test";
    const signup = (password: string) =>
      t.browser().send("POST", "/auth/signup", { ...t.signupBody(email), password });
    await signup("a primeira senha");
    await t.db.query("update auth.local_token set expires_at = now() - interval '1 minute'");
    const expired = t.inbox.at(-1)?.token;
    expect((await t.browser().send("POST", "/auth/confirm", { token: expired })).status).toBe(401);

    await signup(PASSWORD);
    const token = t.inbox.at(-1)?.token;
    expect(token).not.toBe(expired);
    expect((await t.browser().send("POST", "/auth/confirm", { token })).status).toBe(204);

    const mails = t.inbox.length;
    await signup("senha de outra pessoa");
    expect(t.inbox.length).toBe(mails);
    const login = (password: string) =>
      t.browser().send("POST", "/auth/login", { email, password });
    expect((await login("senha de outra pessoa")).status).toBe(401);
    expect((await login(PASSWORD)).status).toBe(204);
  });

  it("ativa pelo código, que só vale com o e-mail certo e uma vez, e gasta o link", async () => {
    const email = "codigo@example.test";
    await t.browser().send("POST", "/auth/signup", t.signupBody(email));
    const { code = "", token = "" } = t.inbox.at(-1) ?? {};
    expect(code).toMatch(/^\d{6}$/);
    const confirm = (body: object) => t.browser().send("POST", "/auth/confirm", body);
    expect((await confirm({ code })).status).toBe(400);
    expect((await confirm({ email: "outra@example.test", code })).status).toBe(401);
    expect((await confirm({ email, code })).status).toBe(204);
    expect((await confirm({ email, code })).status).toBe(401);
    expect((await confirm({ token })).status).toBe(401);
  });

  it("pedir outro código invalida o anterior, e o link do e-mail novo gasta o código", async () => {
    const { email } = await t.newAccount("dois-codigos@example.test");
    const ask = async () => {
      await t.browser().send("POST", "/auth/recover", { email });
      return t.inbox.at(-1);
    };
    const [first, second] = [await ask(), await ask()];
    const reset = (proof: object) =>
      t.browser().send("POST", "/auth/reset", { ...proof, password: "outra senha longa" });
    expect((await reset({ token: first?.token })).status).toBe(401);
    expect((await reset({ email, code: second?.code })).status).toBe(204);
    expect((await reset({ token: second?.token })).status).toBe(401);
  });

  it("quem tenta adivinhar o código é barrado, mesmo trocando de endereço", async () => {
    const email = "adivinha@example.test";
    await t.browser().send("POST", "/auth/signup", t.signupBody(email));
    const { code, token } = t.inbox.at(-1) ?? {};
    const wrong = code === "000000" ? "000001" : "000000";
    const guess = async (value?: string) =>
      (await t.browser().send("POST", "/auth/confirm", { email, code: value })).status;
    for (let i = 0; i < 6; i++) expect(await guess(wrong)).toBe(401);
    expect(await guess(code)).toBe(429);
    // A pessoa certa ainda entra pelo botão do e-mail.
    expect((await t.browser().send("POST", "/auth/confirm", { token })).status).toBe(204);
  });

  it("não revela se o e-mail existe", async () => {
    await t.newAccount("existe@example.test");
    const mails = t.inbox.length;
    const again = await t
      .browser()
      .send("POST", "/auth/signup", t.signupBody("existe@example.test"));
    expect([again.status, await again.text()]).toEqual([202, ""]);
    const recover = await t
      .browser()
      .send("POST", "/auth/recover", { email: "ninguem@example.test" });
    expect([recover.status, await recover.text()]).toEqual([202, ""]);
    expect(t.inbox.length).toBe(mails);
    const wrong = await t
      .browser()
      .send("POST", "/auth/login", { email: "existe@example.test", password: "x" });
    const unknown = await t
      .browser()
      .send("POST", "/auth/login", { email: "ninguem@example.test", password: "x" });
    expect(await wrong.text()).toBe(await unknown.text());
  });

  it("AC-36: exige maioridade e respeita o cadastro fechado", async () => {
    const minor = { ...t.signupBody("menor@example.test"), adultDeclared: false };
    expect((await t.browser().send("POST", "/auth/signup", minor)).status).toBe(400);
    await t.db.query("update public.feature_flag set value = false where key = 'signup_open'");
    const res = await t.browser().send("POST", "/auth/signup", t.signupBody("tarde@example.test"));
    expect(await codeOf(res)).toBe("SIGNUP_CLOSED");
    expect(await (await t.browser().send("GET", "/config")).json()).toEqual({ signupOpen: false });
    await t.db.query("update public.feature_flag set value = true where key = 'signup_open'");
  });

  it("os cookies são __Host-, HttpOnly, Secure e SameSite", async () => {
    const a = await t.newAccount("cookie@example.test");
    const res = await a.send("POST", "/auth/login", { email: a.email, password: PASSWORD });
    const lines = res.headers.getSetCookie();
    expect(lines).toHaveLength(2);
    for (const line of lines) {
      expect(line).toMatch(/^__Host-/);
      expect(line).toMatch(/Path=\/;.*HttpOnly; Secure; SameSite=Lax/);
      expect(line).not.toMatch(/Domain/i);
    }
  });

  it("limita tentativas por conta, mesmo trocando de IP", async () => {
    await t.newAccount("alvo@example.test");
    const attempt = () =>
      t.browser().send("POST", "/auth/login", { email: "alvo@example.test", password: "errada" });
    for (let i = 0; i < 10; i++) expect((await attempt()).status).toBe(401);
    expect(await codeOf(await attempt())).toBe("RATE_LIMITED");
    const { rows } = await t.db.query<{ key: string }>("select key from public.rate_limit");
    expect(rows.every((r) => /^[0-9a-f]{64}$/.test(r.key))).toBe(true);
  });
});

describe("sessão", () => {
  it("renova sozinha quando o acesso vence", async () => {
    const a = await t.newAccount("renova@example.test");
    const before = a.jar.get("__Host-access");
    await t.db.query(
      "update auth.local_session set access_expires_at = now() - interval '1 minute' where user_id = $1",
      [a.id],
    );
    expect((await a.send("GET", "/me")).status).toBe(200);
    expect(a.jar.get("__Host-access")).not.toBe(before);
  });

  it("sair encerra só este aparelho; sair de todos encerra os demais na hora", async () => {
    const first = await t.newAccount("saida@example.test");
    const login = async () => {
      const b = t.browser();
      await b.send("POST", "/auth/login", { email: first.email, password: PASSWORD });
      return b;
    };
    const [second, third] = [await login(), await login()];
    await second.send("POST", "/auth/logout");
    expect((await second.send("GET", "/me")).status).toBe(401);
    expect((await first.send("GET", "/me")).status).toBe(200);
    await third.send("POST", "/auth/logout-all");
    expect((await first.send("GET", "/me")).status).toBe(401);
  });

  it("nova senha encerra as sessões antigas e invalida a senha anterior", async () => {
    const old = await t.newAccount("senha@example.test");
    const b = t.browser();
    await b.send("POST", "/auth/recover", { email: old.email });
    const token = t.inbox.at(-1)?.token;
    expect(
      (await b.send("POST", "/auth/reset", { token, password: "outra senha longa" })).status,
    ).toBe(204);
    expect((await old.send("GET", "/me")).status).toBe(401);
    expect(
      (await t.browser().send("POST", "/auth/login", { email: old.email, password: PASSWORD }))
        .status,
    ).toBe(401);
  });

  it("conta bloqueada perde o acesso mesmo com sessão válida", async () => {
    const a = await t.newAccount("bloqueada@example.test");
    await t.db.query("update public.profile set status = 'blocked' where id = $1", [a.id]);
    expect((await a.send("GET", "/me")).status).toBe(401);
  });

  it("provedor de login fora do ar não derruba a sessão da pessoa", async () => {
    const a = await t.newAccount("queda@example.test");
    const spy = vi.spyOn(t.deps.auth, "getUser").mockRejectedValueOnce(new AuthUnavailable("x"));
    expect((await a.send("GET", "/me")).status).toBe(500);
    spy.mockRestore();
    expect(a.jar.has("__Host-access")).toBe(true);
    expect((await a.send("GET", "/me")).status).toBe(200);
  });
});

describe("AC-17 pela API", () => {
  it("escrita de outra origem ou sem origem é recusada", async () => {
    const a = await t.newAccount("origem@example.test");
    for (const origin of ["https://evil.test", ""]) {
      const res = await a.send("PATCH", "/me/preferences", { dailyMinutes: 10 }, { origin });
      expect(res.status).toBe(403);
    }
  });

  it("não dá para apontar para outra conta nem mandar campo extra", async () => {
    const a = await t.newAccount("a17@example.test");
    const b = await t.newAccount("b17@example.test");
    for (const extra of [
      { userId: b.id },
      { user_id: b.id },
      { roles: ["admin"] },
      { aiAccess: "paid" },
    ]) {
      expect(
        (await a.send("PATCH", "/me/preferences", { dailyMinutes: 10, ...extra })).status,
      ).toBe(400);
    }
    expect((await a.send("PATCH", "/me/preferences", { dailyMinutes: 10 })).status).toBe(204);
    const other = (await (await b.send("GET", "/me")).json()) as {
      preferences: { dailyMinutes: number };
    };
    expect(other.preferences.dailyMinutes).toBe(30);
    const exported = await (await a.send("POST", "/me/export", { password: PASSWORD })).text();
    expect(exported).toContain(a.id);
    expect(exported).not.toContain(b.id);
  });

  it("rotas privadas exigem sessão, e as de administração exigem papel", async () => {
    const routes = [
      ["GET", "/me"],
      ["PATCH", "/me/preferences"],
      ["POST", "/me/export"],
      ["DELETE", "/me"],
      ["GET", "/admin/flags"],
      ["PUT", "/admin/flags/ai_enabled"],
    ] as const;
    for (const [method, path] of routes)
      expect((await t.browser().send(method, path)).status, path).toBe(401);
    const learner = await t.newAccount("aluno@example.test");
    expect((await learner.send("GET", "/admin/flags")).status).toBe(403);
    expect((await learner.send("PUT", "/admin/flags/ai_enabled", { value: false })).status).toBe(
      403,
    );
  });
});

describe("IA desligável", () => {
  it("o administrador desliga e a mudança vale na requisição seguinte", async () => {
    const owner = await t.newAccount("dono@example.test");
    const guest = await t.newAccount("visita@example.test");
    await t.db.query("insert into public.user_role values ($1, 'admin')", [owner.id]);
    await t.db.query("update public.profile set ai_access = 'free_tier' where id = $1", [owner.id]);
    t.deps.ai = createSimulatedProvider({});
    const ai = async (b: typeof owner) =>
      ((await (await b.send("GET", "/me")).json()) as { ai: string }).ai;
    expect([await ai(owner), await ai(guest)]).toEqual(["on", "not_available"]);
    expect((await owner.send("PUT", "/admin/flags/ai_enabled", { value: false })).status).toBe(204);
    expect(await ai(owner)).toBe("disabled");
    expect((await owner.send("PUT", "/admin/flags/outra", { value: false })).status).toBe(404);
  });
});

describe("AC-22: excluir a conta", () => {
  it("pede a senha, bloqueia, apaga tudo e guarda só o registro", async () => {
    const a = await t.newAccount("adeus@example.test");
    expect((await a.send("DELETE", "/me", { password: "errada" })).status).toBe(403);
    expect((await a.send("GET", "/me")).status).toBe(200);
    expect((await a.send("DELETE", "/me", { password: PASSWORD })).status).toBe(202);
    expect((await a.send("GET", "/me")).status).toBe(401);
    for (const sql of [
      "auth.users where id",
      "public.profile where id",
      "public.consent where user_id",
      "public.preferences where user_id",
    ]) {
      expect((await t.db.query(`select 1 from ${sql} = $1`, [a.id])).rows, sql).toEqual([]);
    }
    expect(
      (await t.db.query("select 1 from public.deletion_ledger where user_id = $1", [a.id])).rows,
    ).toHaveLength(1);
  });

  it("se o apagamento falhar, a conta fica bloqueada e a rotina diária termina", async () => {
    const a = await t.newAccount("meio@example.test");
    const spy = vi.spyOn(t.deps.auth, "deleteUser").mockRejectedValueOnce(new Error("down"));
    expect((await a.send("DELETE", "/me", { password: PASSWORD })).status).toBe(202);
    spy.mockRestore();
    const relogin = t.browser();
    await relogin.send("POST", "/auth/login", { email: a.email, password: PASSWORD });
    expect((await relogin.send("GET", "/me")).status).toBe(401);
    await runDailyMaintenance(t.deps);
    expect((await t.db.query("select 1 from auth.users where id = $1", [a.id])).rows).toEqual([]);
  });
});

it("erro inesperado não vaza detalhe nem registra dado pessoal", async () => {
  const spy = vi.spyOn(t.deps.auth, "login").mockRejectedValueOnce(new Error("boom"));
  const res = await t
    .browser()
    .send("POST", "/auth/login", { email: "log@example.test", password: "segredo-123" });
  spy.mockRestore();
  expect(await res.text()).not.toContain("boom");
  expect(JSON.stringify(t.logs)).not.toMatch(/log@example|segredo-123/);
});

it("respostas levam CSP e não ficam em cache", async () => {
  const res = await t.browser().send("GET", "/config");
  expect(res.headers.get("content-security-policy")).toContain("default-src 'self'");
  expect(res.headers.get("cache-control")).toBe("no-store");
});

describe("controle de acesso pelo Painel", () => {
  it("interrompe sessões, recusa nova entrada e audita uma vez por transição", async () => {
    const admin = await t.newAccount("access-admin@example.test");
    const learner = await t.newAccount("access-student@example.test");
    await t.db.query("insert into public.user_role values ($1,'admin')", [admin.id]);
    const lookup = "/admin/accounts/lookup";
    const path = "/admin/accounts/block";
    const query = { email: learner.email.toUpperCase() };
    const target = { id: learner.id, blocked: true };
    expect((await t.browser().send("PUT", path, target)).status).toBe(401);
    expect((await learner.send("POST", lookup, query)).status).toBe(403);
    expect((await learner.send("PUT", path, target)).status).toBe(403);
    await expect(t.deps.store.setAccountBlocked(learner.id, learner.id, true)).rejects.toThrow();
    expect((await admin.send("PUT", path, { ...target, id: admin.id })).status).toBe(404);
    expect((await admin.send("PUT", path, { ...target, blocked: "false" })).status).toBe(400);
    expect(await (await admin.send("POST", lookup, query)).json()).toEqual({
      id: learner.id,
      displayName: "Ana",
      blocked: false,
    });
    for (let i = 0; i < 2; i++) expect((await admin.send("PUT", path, target)).status).toBe(204);
    expect((await learner.send("GET", "/me")).status).toBe(401);
    const login = () =>
      learner.send("POST", "/auth/login", { email: learner.email, password: PASSWORD });
    expect((await login()).status).toBe(401);
    expect(learner.jar.has("__Host-access")).toBe(false);
    expect((await admin.send("PUT", path, { ...target, blocked: false })).status).toBe(204);
    expect((await login()).status).toBe(204);
    expect((await learner.send("GET", "/me")).status).toBe(200);
    const log = await t.db.query(
      "select action,metadata from public.audit_log where actor_id=$1 and target=$2 order by id",
      [admin.id, learner.id],
    );
    expect(log.rows).toEqual([
      { action: "account_blocked", metadata: { from: "active", to: "blocked" } },
      { action: "account_unblocked", metadata: { from: "blocked", to: "active" } },
    ]);
    await t.db.query("update public.profile set status='deleting' where id=$1", [learner.id]);
    expect((await admin.send("PUT", path, { ...target, blocked: false })).status).toBe(404);
    expect((await admin.send("POST", lookup, query)).status).toBe(404);
  });
});
