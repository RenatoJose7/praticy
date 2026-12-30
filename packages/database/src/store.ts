import type {
  AttemptResult,
  FlagKey,
  Flags,
  LearningEvent,
  ManagedAccount,
  PlacementAnswers,
  PlacementResult,
  Preferences,
  PreferencesPatch,
  ProblemReport,
  ReportRequest,
  Role,
} from "@praticy/contracts";

export type OwnAccount = {
  id: string;
  displayName: string;
  status: "active" | "blocked" | "deleting";
  aiAccess: "none" | "free_tier" | "paid";
  roles: Role[];
  preferences: Preferences;
};

export type AiUsage = {
  feature: string;
  model: string;
  promptVersion: string;
  outcome: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
};

export type Playthrough = {
  id: string;
  campaignId: string;
  version: string;
  status: "playing" | "finished" | "abandoned";
  revision: number;
  state: unknown;
  replayed: boolean;
};
/** Janela lida para montar o plano de estudo: bem mais que 30 dias de uso intenso. */
export const MAX_EVENTS = 1000;
export type NewEvent = Omit<LearningEvent, "receivedAt">;

/** Única porta da API para o banco. Leitura própria usa RLS; o resto são funções do servidor. */
export type OnboardingStep = "placement_skipped" | "tutorial_seen";
/** `placement` é o resultado mais novo. */
export type Onboarding = { placement: PlacementResult | null; steps: OnboardingStep[] };

export interface Store {
  /** Disponível quando a RLS identifica a conta só pelo token, sem precisar do ID. */
  readAccountByToken?(accessToken: string): Promise<OwnAccount | null>;
  /** Lê com a identidade da pessoa: a RLS decide o que volta. */
  readOwnAccount(session: { userId: string; accessToken: string }): Promise<OwnAccount | null>;
  readFlags(): Promise<Flags>;
  updatePreferences(userId: string, patch: PreferencesPatch): Promise<void>;
  findManagedAccount(actorId: string, email: string): Promise<ManagedAccount | null>;
  setAccountBlocked(actorId: string, userId: string, blocked: boolean): Promise<boolean>;
  setFlag(actorId: string, key: FlagKey, value: boolean): Promise<void>;
  beginAccountDeletion(userId: string): Promise<void>;
  reapplyDeletions(ledger: string[]): Promise<string[]>;
  exportAccount(userId: string): Promise<Record<string, unknown>>;
  recordAiUsage(userId: string, usage: AiUsage): Promise<void>;
  takeRateLimit(hashedKey: string, limit: number, windowSeconds: number): Promise<boolean>;
  applyRetention(): Promise<void>;

  /** Recusa com `too_soon` antes de 3 minutos do último aviso da mesma conta. */
  createReport(userId: string, report: ReportRequest & { device: string }): Promise<void>;
  listReports(actorId: string): Promise<ProblemReport[]>;
  /** JPEG em base64. */
  readScreenshot(actorId: string, reportId: string): Promise<string | null>;
  resolveReport(actorId: string, reportId: string, resolved: boolean): Promise<void>;

  /** Lê com a identidade da pessoa: a RLS decide o que volta. */
  readOwnEvents(session: { userId: string; accessToken: string }): Promise<NewEvent[]>;
  recordEvents(userId: string, events: NewEvent[]): Promise<void>;
  /** Mesma chave devolve o resultado já guardado. */
  recordAttempt(
    userId: string,
    key: string,
    attempt: {
      exerciseId: string;
      contentVersion: string;
      response: unknown;
      result: AttemptResult;
    },
    events: NewEvent[],
  ): Promise<AttemptResult>;
  /** Mesma chave devolve o resultado já guardado; chave nova é refazer. */
  recordPlacement(
    userId: string,
    key: string,
    placement: { contentVersion: string; answers: PlacementAnswers[]; result: PlacementResult },
    events: NewEvent[],
  ): Promise<PlacementResult>;
  readOnboarding(userId: string): Promise<Onboarding>;
  markOnboarding(userId: string, step: OnboardingStep): Promise<void>;
  listPlaythroughs(userId: string): Promise<Pick<Playthrough, "campaignId" | "status">[]>;
  readPlaythrough(userId: string, id: string, key: string): Promise<Playthrough | null>;
  openPlaythrough(
    userId: string,
    story: { campaignId: string; version: string; state: unknown; restart: boolean },
  ): Promise<string>;
  commitAction(
    userId: string,
    action: {
      id: string;
      revision: number;
      key: string;
      payload: object;
      state: unknown;
      finished: boolean;
      events: NewEvent[];
    },
  ): Promise<number>;
}

export class StoreError extends Error {
  readonly reason: "forbidden" | "not_active" | "conflict" | "not_found" | "too_soon" | "failed";
  constructor(reason: StoreError["reason"], message: string) {
    super(message);
    this.name = "StoreError";
    this.reason = reason;
  }
}

/** Traduz as exceções das funções SQL, iguais nos dois acessos. */
export function toStoreError(message: string): StoreError {
  if (message.includes("forbidden")) return new StoreError("forbidden", message);
  if (message.includes("revision_conflict")) return new StoreError("conflict", message);
  if (message.includes("report_too_soon")) return new StoreError("too_soon", message);
  if (message.includes("playthrough_not_found") || message.includes("report_not_found"))
    return new StoreError("not_found", message);
  if (message.includes("account_not_active") || message.includes("account_not_found"))
    return new StoreError("not_active", message);
  return new StoreError("failed", message);
}

type PreferencesRow = {
  daily_minutes: number;
  correction_mode: Preferences["correctionMode"];
  support_language: Preferences["supportLanguage"];
  audio_enabled: boolean;
  timezone: string;
};
export type AccountRow = {
  id: string;
  display_name: string;
  status: OwnAccount["status"];
  ai_access: OwnAccount["aiAccess"];
  preferences: PreferencesRow;
  user_role: { role: Role }[];
};

export function toAccount(row: AccountRow): OwnAccount {
  return {
    id: row.id,
    displayName: row.display_name,
    status: row.status,
    aiAccess: row.ai_access,
    roles: row.user_role.map((r) => r.role),
    preferences: {
      dailyMinutes: row.preferences.daily_minutes,
      correctionMode: row.preferences.correction_mode,
      supportLanguage: row.preferences.support_language,
      audioEnabled: row.preferences.audio_enabled,
      timezone: row.preferences.timezone,
    },
  };
}

/** Flag ausente vale "desligado". */
export function toFlags(rows: { key: string; value: boolean }[]): Flags {
  const on = (key: string) => rows.some((r) => r.key === key && r.value);
  return { signup_open: on("signup_open"), ai_enabled: on("ai_enabled") };
}
