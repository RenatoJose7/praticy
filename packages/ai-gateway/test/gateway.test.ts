import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  createGateway,
  createOpenAiProvider,
  createSimulatedProvider,
  type FeatureSpec,
  type GatewayDeps,
  type Provider,
  ProviderError,
  redactPersonalData,
  writingReview,
} from "../src/index.ts";

const spec: FeatureSpec<{ text: string }, { reply: string }> = {
  feature: "npc",
  promptVersion: "npc.v1",
  input: z.strictObject({ text: z.string() }),
  output: z.strictObject({ reply: z.string() }),
  maxInputChars: 200,
  timeoutMs: 50,
  accept: (o) => !o.reply.includes("SECRET"),
};
const provider = (generate: Provider["generate"], noTraining = true): Provider => ({
  model: "m",
  noTraining,
  generate,
});
const good = async () => ({ output: { reply: "Hi" }, inputTokens: 3, outputTokens: 1 });

function setup(over: Partial<GatewayDeps> = {}) {
  const record = vi.fn(async () => {});
  const gateway = createGateway({
    provider: provider(good),
    isEnabled: async () => true,
    accessOf: async () => "free_tier",
    reserve: async () => true,
    record,
    ...over,
  });
  const run = (text = "Hello", dataClass: "synthetic" | "user_content" = "user_content") =>
    gateway.run(spec, { input: { text }, userId: "user-123", dataClass });
  return { run, record };
}
const fallback = (reason: string) => ({ status: "fallback", reason });

describe("AI Gateway", () => {
  it("responde e registra o consumo sem o texto da pessoa", async () => {
    const { run, record } = setup();
    expect(await run("my private words")).toEqual({ status: "ok", data: { reply: "Hi" } });
    expect(record).toHaveBeenCalledWith(
      "user-123",
      expect.objectContaining({ outcome: "ok", inputTokens: 3 }),
    );
    expect(JSON.stringify(record.mock.calls)).not.toContain("private words");
  });

  it("não chama o provedor sem acesso, desligada, sem cota ou com entrada grande demais", async () => {
    const generate = vi.fn(good);
    const p = { provider: provider(generate) };
    expect(await setup({ ...p, accessOf: async () => "none" }).run()).toEqual(
      fallback("not_available"),
    );
    expect(await setup({ ...p, isEnabled: async () => false }).run()).toEqual(fallback("disabled"));
    expect(await setup({ ...p, reserve: async () => false }).run()).toEqual(
      fallback("quota_exhausted"),
    );
    expect(await setup(p).run("x".repeat(500))).toEqual(fallback("blocked"));
    expect(generate).not.toHaveBeenCalled();
  });

  it("texto de terceiros nunca vai a provedor que treina modelo", async () => {
    const generate = vi.fn(good);
    const training = provider(generate, false);
    expect(await setup({ provider: training, accessOf: async () => "paid" }).run()).toEqual(
      fallback("blocked"),
    );
    expect(generate).not.toHaveBeenCalled();
    expect(
      (await setup({ provider: training, accessOf: async () => "free_tier" }).run()).status,
    ).toBe("ok");
  });

  it("não envia identificador nem e-mail ao provedor", async () => {
    const generate = vi.fn(good);
    await setup({ provider: provider(generate) }).run(
      "Write to ana@example.test or (11) 91234-5678",
    );
    const sent = JSON.stringify(generate.mock.calls);
    expect(sent).not.toMatch(/user-123|ana@|91234/);
  });

  it("descarta saída fora do esquema ou das regras", async () => {
    const reply = (output: unknown) => ({
      provider: provider(async () => ({ output, inputTokens: 1, outputTokens: 1 })),
    });
    expect(await setup(reply({ nope: 1 })).run()).toEqual(fallback("invalid_output"));
    expect(await setup(reply({ reply: "the SECRET" })).run()).toEqual(fallback("invalid_output"));
  });

  it("desiste no tempo limite mesmo se o provedor ignorar o cancelamento", async () => {
    const { run, record } = setup({ provider: provider(() => new Promise(() => {})) });
    expect(await run()).toEqual(fallback("timeout"));
    expect(record).toHaveBeenCalledOnce();
  });

  it("tenta de novo uma vez só, e só em erro transitório", async () => {
    const flaky = vi.fn(good).mockRejectedValueOnce(new ProviderError("503", true));
    expect((await setup({ provider: provider(flaky) }).run()).status).toBe("ok");
    const broken = vi.fn(async () => Promise.reject(new ProviderError("400", false)));
    expect(await setup({ provider: provider(broken) }).run()).toEqual(fallback("provider_down"));
    expect(broken).toHaveBeenCalledOnce();
  });

  it("suspende o provedor após 5 falhas e volta depois de 60 s", async () => {
    let clock = 1_000_000;
    const generate = vi.fn(async () => Promise.reject(new ProviderError("400", false)));
    const { run } = setup({ provider: provider(generate), now: () => clock });
    for (let i = 0; i < 7; i++) await run();
    expect(generate).toHaveBeenCalledTimes(5);
    clock += 61_000;
    await run();
    expect(generate).toHaveBeenCalledTimes(6);
  });

  it("o provedor simulado funciona sem rede", async () => {
    const simulated = createSimulatedProvider({ npc: () => ({ reply: "Good evening." }) });
    expect(await setup({ provider: simulated }).run()).toEqual({
      status: "ok",
      data: { reply: "Good evening." },
    });
  });
});

it("remove e-mail, telefone e CPF, e preserva números comuns", () => {
  expect(
    redactPersonalData({ a: ["a.b@c.com", "123.456.789-09", "+55 11 98765-4321"], n: 7 }),
  ).toEqual({
    a: ["[email]", "[document]", "[phone]"],
    n: 7,
  });
  expect(redactPersonalData("I have worked here since 2022, room 1408.")).toBe(
    "I have worked here since 2022, room 1408.",
  );
});

describe("correção de escrita pela OpenAI", () => {
  const input = {
    level: "B1",
    task: "Write a note.",
    taskHintPt: "",
    example: "",
    studentText: "I work here since two years.",
  };
  const review = {
    verdict: "small_fixes",
    corrected: "I've worked here for two years.",
    commentPt: "Boa ideia.",
    notes: [{ excerpt: "since two years", suggestion: "for two years", explanationPt: "Duração." }],
  };
  function openai(body: unknown, status = 200) {
    const fetch = vi.fn(async (_url: unknown, _init?: RequestInit) =>
      Response.json(body, { status }),
    );
    const record = vi.fn(async () => {});
    const gateway = createGateway({
      provider: createOpenAiProvider({ apiKey: "test-key", fetch }),
      isEnabled: async () => true,
      accessOf: async () => "free_tier",
      reserve: async () => true,
      record,
    });
    const run = () =>
      gateway.run(writingReview, { input, userId: "user-123", dataClass: "user_content" });
    return { fetch, run, record };
  }
  const reply = (output: unknown) => ({
    status: "completed",
    output: [
      { type: "reasoning" },
      { type: "message", content: [{ type: "output_text", text: JSON.stringify(output) }] },
    ],
    usage: { input_tokens: 700, output_tokens: 120 },
  });

  it("pede saída estrita, sem guardar nem identificar a pessoa, e conta os tokens", async () => {
    const { fetch, run, record } = openai(reply(review));
    expect(await run()).toEqual({ status: "ok", data: review });
    const sent = JSON.parse(fetch.mock.calls[0]?.[1]?.body as string);
    expect(sent).toMatchObject({ store: false, text: { format: { strict: true } } });
    expect(sent.text.format.schema.additionalProperties).toBe(false);
    expect(JSON.stringify(sent)).not.toContain("user-123");
    expect(sent.instructions).not.toContain(input.studentText);
    expect(record).toHaveBeenCalledWith(
      "user-123",
      expect.objectContaining({ inputTokens: 700, outputTokens: 120 }),
    );
  });

  it("descarta correção de trecho que a pessoa não escreveu", async () => {
    const invented = { ...review, notes: [{ ...review.notes[0], excerpt: "I am working" }] };
    expect(await openai(reply(invented)).run()).toEqual(fallback("invalid_output"));
    const contradictory = { ...review, verdict: "correct" };
    expect(await openai(reply(contradictory)).run()).toEqual(fallback("invalid_output"));
  });

  it("sem saldo, chave errada ou resposta cortada: segue sem IA", async () => {
    for (const status of [401, 429]) {
      const { fetch, run } = openai({ error: {} }, status);
      expect(await run()).toEqual(fallback("provider_down"));
      expect(fetch).toHaveBeenCalledOnce();
    }
    const cut = openai({ ...reply(review), status: "incomplete" });
    expect(await cut.run()).toEqual(fallback("invalid_output"));
  });
});
