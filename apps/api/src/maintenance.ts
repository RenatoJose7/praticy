import type { AppDeps } from "./deps.ts";

type Deps = Pick<AppDeps, "store" | "auth">;

export async function finishDeletions(deps: Deps, userIds: string[]): Promise<void> {
  for (const id of userIds) await deps.auth.deleteUser(id);
}

/** Rotina diária: prazos de retenção e exclusões que ficaram pela metade. */
export async function runDailyMaintenance(deps: Deps): Promise<void> {
  await deps.store.applyRetention();
  await finishDeletions(deps, await deps.store.reapplyDeletions([]));
}
