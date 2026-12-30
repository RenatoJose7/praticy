import type { PGlite } from "@electric-sql/pglite";
import type { AttemptResult } from "@praticy/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { NewEvent } from "../src/index.ts";
import { createLocalStore, openLocalDatabase, runAs } from "../src/local.ts";

const meta = { adult_declared: true, terms_version: "t1", display_name: "Pessoa" };
const result = { verdict: "correct", notes: [] } as const satisfies AttemptResult;
const event = (): NewEvent => ({
  id: crypto.randomUUID(),
  schemaVersion: 1,
  type: "answer.submitted",
  source: { app: "academy", feature: "lesson", refId: "ex.x", contentVersion: "1" },
  occurredAt: new Date().toISOString(),
  idempotencyKey: "chave-0001",
  targets: [],
  evidence: { strength: "guided", helpUsed: [], classifier: "rule", confidence: 1 },
  contextKey: "ex.x",
});
let db: PGlite;
let a: string;
let b: string;

async function addUser(email: string, metadata: object = meta): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [email, metadata],
  );
  return rows[0]?.id as string;
}
const names = async (sql: string) =>
  (await db.query<{ name: string }>(sql)).rows.map((r) => r.name);

beforeAll(async () => {
  db = await openLocalDatabase();
  a = await addUser("a@example.test");
  b = await addUser("b@example.test");
  const store = createLocalStore(db);
  const usage = {
    feature: "npc",
    model: "m",
    promptVersion: "v1",
    outcome: "ok",
    inputTokens: 1,
    outputTokens: 1,
    latencyMs: 1,
  };
  await store.recordAiUsage(a, usage);
  await store.recordAiUsage(b, usage);
  for (const user of [a, b]) {
    const attempt = { exerciseId: "ex.x", contentVersion: "1", response: {}, result };
    await store.recordAttempt(user, "chave-0001", attempt, [event()]);
  }
}, 60_000);
afterAll(() => db.close());

describe("AC-17: isolamento entre duas pessoas", () => {
  // A lista vem do catálogo: tabela nova entra no teste sem ninguém lembrar dela.
  it("toda tabela de public tem RLS ligada", async () => {
    const open = await names(
      "select relname as name from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity",
    );
    expect(open).toEqual([]);
  });

  it("cada pessoa lê as próprias linhas e nenhuma da outra, em todas as tabelas legíveis", async () => {
    const readable = await names(
      "select table_name as name from information_schema.role_table_grants where grantee = 'authenticated' and table_schema = 'public' and privilege_type = 'SELECT' order by 1",
    );
    expect(readable).toEqual([
      "ai_usage",
      "attempt",
      "consent",
      "learning_event",
      "preferences",
      "profile",
      "user_role",
    ]);
    for (const table of readable) {
      const key = table === "profile" ? "id" : "user_id";
      const owners = await runAs(db, { userId: a }, async (tx) =>
        (
          await tx.query<{ owner: string }>(`select distinct ${key} as owner from public.${table}`)
        ).rows.map((r) => r.owner),
      );
      expect(owners, table).toEqual([a]);
    }
  });

  it("nem a pessoa, nem o anônimo, nem o servidor têm escrita direta em tabela", async () => {
    const writes = await names(
      "select grantee || ':' || table_name as name from information_schema.role_table_grants where grantee in ('anon','authenticated','service_role') and table_schema = 'public' and privilege_type <> 'SELECT'",
    );
    expect(writes).toEqual([]);
    for (const table of await names(
      "select tablename as name from pg_tables where schemaname = 'public'",
    )) {
      await expect(
        runAs(db, { userId: a }, (tx) => tx.query(`delete from public.${table}`)),
        table,
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("a pessoa e o anônimo não executam nenhuma função", async () => {
    const callable = await names(`
      select r.rolname || ':' || p.proname as name from pg_proc p cross join pg_roles r
      where p.pronamespace = 'public'::regnamespace and r.rolname in ('anon','authenticated')
        and has_function_privilege(r.oid, p.oid, 'execute')`);
    expect(callable).toEqual([]);
  });

  it("anônimo não lê nada", async () => {
    await expect(
      runAs(db, "anon", (tx) => tx.query("select * from public.profile")),
    ).rejects.toThrow(/permission denied/);
  });

  it("mudar preferência de A não toca em B", async () => {
    const store = createLocalStore(db);
    await store.updatePreferences(a, { dailyMinutes: 45 });
    const read = (id: string) => store.readOwnAccount({ userId: id, accessToken: "" });
    expect((await read(a))?.preferences.dailyMinutes).toBe(45);
    expect((await read(b))?.preferences.dailyMinutes).toBe(30);
  });
});

describe("partidas e respostas", () => {
  const story = { campaignId: "x", version: "1.0.0", state: { scene: "s1" }, restart: false };

  it("AC-07: vence a primeira ação, e reenviar não repete", async () => {
    const store = createLocalStore(db);
    const id = await store.openPlaythrough(a, story);
    expect(await store.openPlaythrough(a, story)).toBe(id);
    const step = { id, revision: 0, key: "acao-0001", payload: {}, state: { scene: "s2" } };
    const more = { finished: false, events: [{ ...event(), idempotencyKey: "acao-0001" }] };
    expect(await store.commitAction(a, { ...step, ...more })).toBe(1);
    expect(await store.commitAction(a, { ...step, ...more })).toBe(1);
    await expect(
      store.commitAction(a, { ...step, ...more, key: "acao-0002" }),
    ).rejects.toMatchObject({ reason: "conflict" });
    expect(await store.readPlaythrough(a, id, "acao-0001")).toMatchObject({
      revision: 1,
      replayed: true,
      state: { scene: "s2" },
    });
    expect(await store.readOwnEvents({ userId: a, accessToken: "" })).toHaveLength(2);
  });

  it("uma pessoa não lê nem mexe na partida da outra", async () => {
    const store = createLocalStore(db);
    const id = await store.openPlaythrough(b, story);
    expect(await store.readPlaythrough(a, id, "acao-0001")).toBeNull();
    await expect(
      store.commitAction(a, {
        id,
        revision: 0,
        key: "acao-0003",
        payload: {},
        state: {},
        finished: true,
        events: [],
      }),
    ).rejects.toMatchObject({ reason: "not_found" });
  });

  it("recomeçar abre outra partida; a exportação não leva o estado secreto", async () => {
    const store = createLocalStore(db);
    const before = await store.openPlaythrough(a, story);
    expect(await store.openPlaythrough(a, { ...story, restart: true })).not.toBe(before);
    const data = await store.exportAccount(a);
    expect(data).toMatchObject({ schemaVersion: 3, attempts: [{ exercise_id: "ex.x" }] });
    expect(JSON.stringify(data)).not.toContain("scene");
  });
});

describe("regras no banco", () => {
  it("só administrador muda configuração, e a mudança é auditada", async () => {
    const store = createLocalStore(db);
    await expect(store.setFlag(a, "ai_enabled", false)).rejects.toMatchObject({
      reason: "forbidden",
    });
    await db.query("insert into public.user_role values ($1, 'admin')", [a]);
    await store.setFlag(a, "ai_enabled", false);
    expect((await store.readFlags()).ai_enabled).toBe(false);
    const log = await db.query("select actor_id, action, target, metadata from public.audit_log");
    expect(log.rows).toEqual([
      {
        actor_id: a,
        action: "flag.set",
        target: "ai_enabled",
        metadata: { from: true, to: false },
      },
    ]);
  });

  it("AC-36: cadastro fechado ou sem maioridade é recusado mesmo por fora da API", async () => {
    await expect(addUser("c@example.test", {})).rejects.toThrow(/adult_declaration_required/);
    await db.query("update public.feature_flag set value = false where key = 'signup_open'");
    await expect(addUser("c@example.test")).rejects.toThrow(/signup_closed/);
    await db.query("update public.feature_flag set value = true where key = 'signup_open'");
  });

  it("limite de tentativas conta e reabre depois da janela", async () => {
    const store = createLocalStore(db);
    const take = () => store.takeRateLimit("k", 2, 60);
    expect([await take(), await take(), await take()]).toEqual([true, true, false]);
    await db.query("update public.rate_limit set window_start = now() - interval '2 minutes'");
    expect(await take()).toBe(true);
  });

  it("conta bloqueada não altera preferências", async () => {
    await db.query("update public.profile set status = 'blocked' where id = $1", [b]);
    await expect(
      createLocalStore(db).updatePreferences(b, { dailyMinutes: 10 }),
    ).rejects.toMatchObject({ reason: "not_active" });
  });
});
