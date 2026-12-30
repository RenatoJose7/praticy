import type { AiFeature } from "@praticy/contracts";
import type { Provider } from "./provider.ts";

/** Provedor de desenvolvimento e teste: respostas fixas, sem rede e sem custo. */
export function createSimulatedProvider(
  replies: Partial<Record<AiFeature, (input: unknown) => unknown>>,
): Provider {
  return {
    model: "simulated",
    noTraining: true,
    async generate({ feature, input }) {
      const output = replies[feature]?.(input);
      return {
        output,
        inputTokens: Math.ceil(JSON.stringify(input).length / 4),
        outputTokens: Math.ceil((JSON.stringify(output) ?? "").length / 4),
      };
    },
  };
}
