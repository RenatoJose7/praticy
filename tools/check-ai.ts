// Pede uma correção de verdade à OpenAI, com frases inventadas. Custa menos de um centavo de dólar.

import {
  createGateway,
  createOpenAiProvider,
  writingReview,
} from "../packages/ai-gateway/src/index.ts";
import { readEnv } from "./lib/env.ts";

const apiKey = readEnv("OPENAI_API_KEY");
if (!apiKey) {
  console.log("Falta OPENAI_API_KEY no arquivo .env.");
  process.exit(2);
}
let spent = { inputTokens: 0, outputTokens: 0 };
const provider = createOpenAiProvider({ apiKey, model: readEnv("OPENAI_MODEL") });
const gateway = createGateway({
  // O código do erro (401, 429) ajuda a achar a causa; o texto dele não aparece.
  provider: {
    ...provider,
    generate: (request) =>
      provider.generate(request).catch((error: Error) => {
        console.log(`A OpenAI recusou: ${error.message}`);
        throw error;
      }),
  },
  isEnabled: async () => true,
  accessOf: async () => "paid",
  reserve: async () => true,
  record: async (_, usage) => {
    spent = {
      inputTokens: spent.inputTokens + usage.inputTokens,
      outputTokens: spent.outputTokens + usage.outputTokens,
    };
  },
});
const task = {
  level: "B1",
  task: "Say what you do and for how long you have done it.",
  taskHintPt: "",
  example: "I'm a teacher. I've done this for ten years.",
};
const cases = [
  ["errada", "I am cook. I work with this since five years.", (v: string) => v !== "correct"],
  ["certa", "I'm a nurse. I've been doing this for three years.", (v: string) => v === "correct"],
] as const;
let failures = 0;
await Promise.all(
  cases.map(async ([name, studentText, expected]) => {
    const result = await gateway.run(writingReview, {
      input: { ...task, studentText },
      userId: "teste",
      dataClass: "synthetic",
    });
    const ok = result.status === "ok" && expected(result.data.verdict);
    if (!ok) failures++;
    console.log(`\n${ok ? "ok" : "FALHA"}, frase ${name}: ${studentText}`);
    console.log(JSON.stringify(result.status === "ok" ? result.data : result, null, 2));
  }),
);
console.log(
  `\n${provider.model}: ${spent.inputTokens} tokens lidos, ${spent.outputTokens} escritos.`,
);
process.exitCode = failures ? 1 : 0;
