import type { AiFeature, FallbackReason } from "@praticy/contracts";
import { type FeatureSpec, type Provider, ProviderError, type ProviderReply } from "./provider.ts";
import { redactPersonalData } from "./redact.ts";

export type Usage = {
  feature: AiFeature;
  model: string;
  promptVersion: string;
  outcome: "ok" | FallbackReason;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
};

export type GatewayDeps = {
  provider: Provider;
  isEnabled: () => Promise<boolean>;
  accessOf: (userId: string) => Promise<"none" | "free_tier" | "paid">;
  /** Reserva 1 pedido. A divisão entre contas (T-25) entra na Fase 2. */
  reserve: (userId: string, feature: AiFeature) => Promise<boolean>;
  record: (userId: string, usage: Usage) => Promise<void>;
  now?: () => number;
};

export type GatewayRequest<I> = {
  input: I;
  /** Só para acesso, cota e registro. Nunca vai ao provedor. */
  userId: string;
  dataClass: "synthetic" | "user_content";
};

export type GatewayResult<O> =
  { status: "ok"; data: O } | { status: "fallback"; reason: FallbackReason };

const FAILURES_TO_OPEN = 5;
const FAILURE_WINDOW_MS = 60_000;
const OPEN_FOR_MS = 60_000;

/** Única porta para qualquer modelo. Quem chama é obrigado a tratar `fallback`. */
export function createGateway(deps: GatewayDeps) {
  const now = deps.now ?? Date.now;
  let failures: number[] = [];
  let openUntil = 0;

  function noteFailure(): void {
    const at = now();
    failures = [...failures.filter((t) => at - t < FAILURE_WINDOW_MS), at];
    if (failures.length >= FAILURES_TO_OPEN) {
      openUntil = at + OPEN_FOR_MS;
      failures = [];
    }
  }

  async function callProvider(call: Parameters<Provider["generate"]>[0]): Promise<ProviderReply> {
    // A corrida cobre o provedor que ignora o sinal de cancelamento.
    const aborted = new Promise<never>((_, reject) => {
      call.signal.addEventListener("abort", () => reject(call.signal.reason), { once: true });
    });
    const attempt = () => Promise.race([deps.provider.generate(call), aborted]);
    try {
      return await attempt();
    } catch (error) {
      if (error instanceof ProviderError && error.transient && !call.signal.aborted)
        return attempt();
      throw error;
    }
  }

  return {
    async run<I, O>(spec: FeatureSpec<I, O>, req: GatewayRequest<I>): Promise<GatewayResult<O>> {
      const fallback = (reason: FallbackReason): GatewayResult<O> => ({
        status: "fallback",
        reason,
      });

      const access = await deps.accessOf(req.userId);
      if (access === "none") return fallback("not_available");
      if (!(await deps.isEnabled())) return fallback("disabled");

      const parsed = spec.input.safeParse(req.input);
      if (!parsed.success || JSON.stringify(parsed.data).length > spec.maxInputChars) {
        return fallback("blocked");
      }
      // Texto de pessoa só vai a provedor sem treino, salvo a conta ciente (T-18).
      if (req.dataClass === "user_content" && !deps.provider.noTraining && access !== "free_tier") {
        return fallback("blocked");
      }
      if (now() < openUntil) return fallback("provider_down");
      if (!(await deps.reserve(req.userId, spec.feature))) return fallback("quota_exhausted");

      const started = now();
      let reply: ProviderReply | undefined;
      const finish = async (outcome: Usage["outcome"], result: GatewayResult<O>) => {
        await deps.record(req.userId, {
          feature: spec.feature,
          model: deps.provider.model,
          promptVersion: spec.promptVersion,
          outcome,
          inputTokens: reply?.inputTokens ?? 0,
          outputTokens: reply?.outputTokens ?? 0,
          latencyMs: Math.round(now() - started),
        });
        return result;
      };

      const signal = AbortSignal.timeout(spec.timeoutMs);
      try {
        reply = await callProvider({
          feature: spec.feature,
          promptVersion: spec.promptVersion,
          ...(spec.instructions ? { instructions: spec.instructions } : {}),
          output: spec.output,
          input: redactPersonalData(parsed.data),
          signal,
        });
      } catch {
        noteFailure();
        const reason = signal.aborted ? "timeout" : "provider_down";
        return finish(reason, fallback(reason));
      }

      const output = spec.output.safeParse(reply.output);
      if (!output.success || spec.accept?.(output.data, parsed.data) === false) {
        return finish("invalid_output", fallback("invalid_output"));
      }
      return finish("ok", { status: "ok", data: output.data });
    },
  };
}
