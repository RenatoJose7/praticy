import { readdir, readFile } from "node:fs/promises";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { createStore } from "./rpc-store.ts";
import { type AccountRow, MAX_EVENTS, type NewEvent, type Store, toStoreError } from "./store.ts";

export type { PGlite };

const root = new URL("..", import.meta.url);

/** Banco local: Postgres em WASM com as mesmas migrations da produção. */
export async function openLocalDatabase(
  options: { dataDir?: string; restoreFrom?: Blob } = {},
): Promise<PGlite> {
  const db = await PGlite.create({
    ...(options.dataDir ? { dataDir: options.dataDir } : {}),
    ...(options.restoreFrom ? { loadDataDir: options.restoreFrom } : {}),
  });
  await migrate(db);
  return db;
}

async function migrate(db: PGlite): Promise<void> {
  const { rows } = await db.query<{ ready: boolean }>(
    "select to_regclass('auth.users') is not null as ready",
  );
  if (!rows[0]?.ready) {
    await db.exec(await readFile(new URL("local/supabase-shim.sql", root), "utf8"));
    await db.exec("create schema local; create table local.migration (name text primary key)");
  }
  const files = (await readdir(new URL("migrations/", root)))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const name of files) {
    const done = await db.query("select 1 from local.migration where name = $1", [name]);
    if (done.rows.length > 0) continue;
    const sql = await readFile(new URL(`migrations/${name}`, root), "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.query("insert into local.migration values ($1)", [name]);
    });
  }
}

/** Executa como a pessoa (RLS ativa) ou como o servidor, igual ao PostgREST. */
export function runAs<T>(
  db: PGlite,
  role: { userId: string } | "anon" | "service_role",
  work: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    const claims = typeof role === "string" ? "" : JSON.stringify({ sub: role.userId });
    await tx.query("select set_config('request.jwt.claims', $1, true)", [claims]);
    await tx.exec(`set local role ${typeof role === "string" ? role : "authenticated"}`);
    return work(tx);
  });
}

export function createLocalStore(db: PGlite): Store {
  return createStore({
    async rpc(name, args) {
      const names = Object.keys(args);
      const params = names.map((key, i) => `${key} => $${i + 1}`).join(", ");
      try {
        return await runAs(db, "service_role", async (tx) => {
          const { rows } = await tx.query<{ result: unknown }>(
            `select public.${name}(${params}) as result`,
            // Lista de objetos vira JSON; lista de texto continua sendo lista do Postgres.
            Object.values(args).map((v) =>
              Array.isArray(v) && typeof v[0] !== "string" && !name.startsWith("reapply")
                ? JSON.stringify(v)
                : v,
            ),
          );
          return rows[0]?.result;
        });
      } catch (error) {
        throw toStoreError(error instanceof Error ? error.message : String(error));
      }
    },
    ownAccount: ({ userId }) =>
      runAs(db, { userId }, async (tx) => {
        const { rows } = await tx.query<AccountRow>(`
          select p.id, p.display_name, p.status, p.ai_access, to_jsonb(x) as preferences,
            (select coalesce(jsonb_agg(jsonb_build_object('role', r.role)), '[]')
             from public.user_role r where r.user_id = p.id) as user_role
          from public.profile p join public.preferences x on x.user_id = p.id limit 1`);
        return rows[0] ?? null;
      }),
    ownEvents: ({ userId }) =>
      runAs(db, { userId }, async (tx) => {
        const { rows } = await tx.query<{ body: NewEvent }>(
          `select body from public.learning_event order by occurred_at desc limit ${MAX_EVENTS}`,
        );
        return rows;
      }),
    flags: () =>
      runAs(db, "service_role", async (tx) => {
        const { rows } = await tx.query<{ key: string; value: boolean }>(
          "select key, value from public.feature_flag",
        );
        return rows;
      }),
  });
}
