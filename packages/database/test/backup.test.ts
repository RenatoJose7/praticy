import { expect, it } from "vitest";
import { createLocalStore, openLocalDatabase } from "../src/local.ts";

it("AC-22: restaurar um backup antigo não traz de volta a conta excluída", async () => {
  const live = await openLocalDatabase();
  const add = async (email: string) =>
    (
      await live.query<{ id: string }>(
        `insert into auth.users (email, raw_user_meta_data)
         values ($1, '{"adult_declared": true, "terms_version": "t1"}') returning id`,
        [email],
      )
    ).rows[0]?.id as string;
  const stays = await add("fica@example.test");
  const leaves = await add("sai@example.test");
  const backup = await live.dumpDataDir("none");

  await createLocalStore(live).beginAccountDeletion(leaves);
  await live.query("delete from auth.users where id = $1", [leaves]);
  const ledger = (
    await live.query<{ user_id: string }>("select user_id from public.deletion_ledger")
  ).rows.map((r) => r.user_id);
  await live.close();

  const restored = await openLocalDatabase({ restoreFrom: backup });
  const count = async () => (await restored.query("select id from public.profile")).rows.length;
  expect(await count()).toBe(2);
  const pending = await createLocalStore(restored).reapplyDeletions(ledger);
  expect(pending).toEqual([leaves]);
  await restored.query("delete from auth.users where id = any($1::uuid[])", [pending]);
  expect((await restored.query("select id from public.profile")).rows).toEqual([{ id: stays }]);
  await restored.close();
}, 60_000);
