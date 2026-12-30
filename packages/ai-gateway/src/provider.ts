import type { AiFeature } from "@praticy/contracts";
import type { z } from "zod";

export type FeatureSpec<I, O> = {
  feature: AiFeature;
  promptVersion: string;
  /** O que o modelo deve fazer. O texto da pessoa vai só em `input`, como dado. */
  instructions?: string;
  input: z.ZodType<I>;
  output: z.ZodType<O>;
  maxInputChars: number;
  timeoutMs: number;
  /** Regras que o esquema não expressa. Falso descarta a resposta inteira. */
  accept?: (output: O, input: I) => boolean;
};

export type ProviderReply = { output: unknown; inputTokens: number; outputTokens: number };

export interface Provider {
  readonly model: string;
  /** Só `true` com garantia contratual de que os textos não treinam modelo. */
  readonly noTraining: boolean;
  generate(call: {
    feature: AiFeature;
    promptVersion: string;
    instructions?: string;
    output: z.ZodType;
    input: unknown;
    signal: AbortSignal;
  }): Promise<ProviderReply>;
}

export class ProviderError extends Error {
  readonly transient: boolean;
  constructor(message: string, transient: boolean) {
    super(message);
    this.name = "ProviderError";
    this.transient = transient;
  }
}
