import { z } from "zod";
import { type Provider, ProviderError } from "./provider.ts";

/** US$ 0,10 por milhão de tokens de entrada e US$ 0,50 de saída (consultado em 29/12/2026). */
const DEFAULT_MODEL = "gpt-6-luna";

const Reply = z.object({
  status: z.string(),
  output: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
    }),
  ),
  usage: z.object({ input_tokens: z.number(), output_tokens: z.number() }).nullish(),
});

type Options = {
  apiKey: string;
  model?: string | undefined;
  fetch?: typeof globalThis.fetch;
};

/** API Responses com saída estruturada. A OpenAI não treina com dados da API, salvo opção da conta. */
export function createOpenAiProvider({
  apiKey,
  model = "",
  fetch = globalThis.fetch,
}: Options): Provider {
  const chosen = model || DEFAULT_MODEL;
  return {
    model: chosen,
    noTraining: true,
    async generate({ feature, instructions, input, output, signal }) {
      const { $schema: _, ...schema } = z.toJSONSchema(output);
      let response: Response;
      try {
        response = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
          body: JSON.stringify({
            model: chosen,
            instructions,
            input: JSON.stringify(input),
            reasoning: { effort: "low" },
            max_output_tokens: 1500,
            store: false,
            text: { format: { type: "json_schema", name: feature, strict: true, schema } },
          }),
          signal,
        });
      } catch {
        throw new ProviderError("network", true);
      }
      // O corpo do erro pode repetir a chave ou o texto: só o código sai daqui.
      if (!response.ok) throw new ProviderError(String(response.status), response.status >= 500);
      const reply = Reply.safeParse(await response.json());
      if (!reply.success) throw new ProviderError("unexpected reply", false);
      const text = reply.data.output
        .flatMap((item) => (item.type === "message" ? (item.content ?? []) : []))
        .map((part) => (part.type === "output_text" ? part.text : ""))
        .join("");
      let parsed: unknown = null;
      try {
        if (reply.data.status === "completed") parsed = JSON.parse(text);
      } catch {
        // Recusa ou texto cortado: o Gateway descarta e registra o gasto.
      }
      return {
        output: parsed,
        inputTokens: reply.data.usage?.input_tokens ?? 0,
        outputTokens: reply.data.usage?.output_tokens ?? 0,
      };
    },
  };
}
