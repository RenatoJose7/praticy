import type {
  AttemptResult,
  ManagedAccount,
  PlacementResult,
  ProblemReport,
} from "@praticy/contracts";
import {
  type AccountRow,
  type NewEvent,
  type Onboarding,
  type Playthrough,
  type Store,
  toAccount,
  toFlags,
} from "./store.ts";

/** O que muda entre Supabase e banco local. */
export interface Transport {
  rpc(name: string, args: Record<string, unknown>): Promise<unknown>;
  ownAccount(session: { userId: string; accessToken: string }): Promise<AccountRow | null>;
  ownEvents(session: { userId: string; accessToken: string }): Promise<{ body: NewEvent }[]>;
  flags(): Promise<{ key: string; value: boolean }[]>;
}

export function createStore(t: Transport): Store {
  return {
    async readOwnAccount(session) {
      const row = await t.ownAccount(session);
      return row ? toAccount(row) : null;
    },
    async readFlags() {
      return toFlags(await t.flags());
    },
    async updatePreferences(p_user, p_patch) {
      await t.rpc("update_preferences", { p_user, p_patch });
    },
    async findManagedAccount(p_actor, p_email) {
      return (await t.rpc("find_managed_account", { p_actor, p_email })) as ManagedAccount | null;
    },
    async setAccountBlocked(p_actor, p_user, p_blocked) {
      return (await t.rpc("set_account_blocked", { p_actor, p_user, p_blocked })) === true;
    },
    async setFlag(p_actor, p_key, p_value) {
      await t.rpc("set_flag", { p_actor, p_key, p_value });
    },
    async beginAccountDeletion(p_user) {
      await t.rpc("begin_account_deletion", { p_user });
    },
    async reapplyDeletions(p_ledger) {
      return (await t.rpc("reapply_deletions", { p_ledger })) as string[];
    },
    async exportAccount(p_user) {
      return (await t.rpc("export_account", { p_user })) as Record<string, unknown>;
    },
    async recordAiUsage(p_user, p_usage) {
      await t.rpc("record_ai_usage", { p_user, p_usage });
    },
    async takeRateLimit(p_key, p_limit, p_window_seconds) {
      return (await t.rpc("take_rate_limit", { p_key, p_limit, p_window_seconds })) === true;
    },
    async applyRetention() {
      await t.rpc("apply_retention", {});
    },
    async createReport(p_user, p_report) {
      await t.rpc("create_problem_report", { p_user, p_report });
    },
    async listReports(p_actor) {
      return (await t.rpc("list_problem_reports", { p_actor })) as ProblemReport[];
    },
    async readScreenshot(p_actor, p_id) {
      return (await t.rpc("read_problem_screenshot", { p_actor, p_id })) as string | null;
    },
    async resolveReport(p_actor, p_id, p_resolved) {
      await t.rpc("resolve_problem_report", { p_actor, p_id, p_resolved });
    },
    async readOwnEvents(session) {
      return (await t.ownEvents(session)).map((row) => row.body);
    },
    async recordEvents(p_user, p_events) {
      await t.rpc("record_events", { p_user, p_events: p_events });
    },
    async recordAttempt(p_user, p_key, p_attempt, p_events) {
      const args = { p_user, p_key, p_attempt, p_events: p_events };
      return (await t.rpc("record_attempt", args)) as AttemptResult;
    },
    async recordPlacement(p_user, p_key, p_placement, p_events) {
      const args = { p_user, p_key, p_placement, p_events };
      return (await t.rpc("record_placement", args)) as PlacementResult;
    },
    async readOnboarding(p_user) {
      return (await t.rpc("read_onboarding", { p_user })) as Onboarding;
    },
    async markOnboarding(p_user, p_step) {
      await t.rpc("mark_onboarding", { p_user, p_step });
    },
    async listPlaythroughs(p_user) {
      return (await t.rpc("list_playthroughs", { p_user })) as Playthrough[];
    },
    async readPlaythrough(p_user, p_id, p_key) {
      return (await t.rpc("read_playthrough", { p_user, p_id, p_key })) as Playthrough | null;
    },
    async openPlaythrough(p_user, { campaignId, version, state, restart }) {
      return (await t.rpc("open_playthrough", {
        p_user,
        p_campaign: campaignId,
        p_version: version,
        p_state: state,
        p_restart: restart,
      })) as string;
    },
    async commitAction(p_user, { id, revision, key, payload, state, finished, events }) {
      return (await t.rpc("commit_action", {
        p_user,
        p_id: id,
        p_revision: revision,
        p_key: key,
        p_payload: payload,
        p_state: state,
        p_finished: finished,
        p_events: events,
      })) as number;
    },
  };
}
