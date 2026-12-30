import { expect, it } from "vitest";
import {
  act,
  annotate,
  Campaign,
  isFork,
  startStory,
  validateCampaign,
  viewOf,
  wordKey,
} from "../src/index.ts";

/** História de brinquedo, só para provar o motor. */
const toy = () =>
  Campaign.parse({
    id: "toy",
    version: "1.0.0",
    status: "draft",
    title: "Toy",
    premise_pt: "Uma porta.",
    genres: ["teste"],
    level: "B1",
    minutes: 1,
    content_notes: [],
    start: "s1",
    facts: ["code"],
    decisive: ["code"],
    speakers: { guard: "Guard" },
    secrets: [{ text: "treasure", scenes: ["s2"] }],
    glossary: [
      { id: "g1", forms: ["figure out", "figured out"], pt: "descobrir", en: "to understand" },
      { id: "g2", forms: ["out"], pt: "fora", en: "not in" },
    ],
    scenes: [
      {
        id: "s1",
        lines: [{ speaker: "guard", text: "I can't figure out this door." }],
        interactions: [
          {
            id: "a1",
            kind: "examine",
            label: "Look.",
            say: [{ text: "It says 42.", facts: ["code"] }],
          },
          { id: "a2", kind: "choice", label: "Ask.", say: [{ text: "Try 42.", facts: ["code"] }] },
          { id: "a3", kind: "choice", label: "Use it.", when: { exposed: "code" }, goto: "s2" },
          { id: "a4", kind: "choice", label: "Leave.", goto: "s3" },
        ],
      },
      { id: "s2", lines: [{ text: "The treasure." }], ending: true },
      { id: "s3", lines: [{ text: "You go home." }], ending: true },
    ],
  });
const problems = (change: (c: Campaign) => void) => {
  const campaign = toy();
  change(campaign);
  return validateCampaign(campaign).problems.join("; ");
};
const scene = (c: Campaign, i: number) => c.scenes[i] as Campaign["scenes"][number];

it("a opção bloqueada não aparece nem pode ser usada", () => {
  const story = toy();
  const start = startStory(story);
  expect(viewOf(story, start).interactions.map((a) => a.id)).toEqual(["a1", "a2", "a4"]);
  expect(JSON.stringify(viewOf(story, start))).not.toContain("Use it");
  expect(act(story, start, "a3")).toBeNull();
  const looked = act(story, start, "a1");
  expect(looked && viewOf(story, looked)).toMatchObject({
    reply: { label: "Look.", lines: [{ tokens: [{ text: "It says 42." }] }] },
    interactions: [{ id: "a2" }, { id: "a3" }, { id: "a4" }],
  });
  expect(start.used).toEqual([]);
});

it("AC-02: a expressão inteira é marcada, não a palavra solta", () => {
  const { glossary } = toy();
  expect(annotate("I couldn't figure out why. Get out.", glossary)).toEqual([
    { text: "I couldn't " },
    { text: "figure out", gloss: "g1" },
    { text: " why. Get " },
    { text: "out", gloss: "g2" },
    { text: "." },
  ]);
});

it("o validador aceita a história certa e recusa cada defeito", () => {
  expect(validateCampaign(toy()).problems).toEqual([]);
  expect(problems((c) => (scene(c, 1).lines[0] = { text: "Hi", speaker: "x" }))).toContain(
    "personagem",
  );
  expect(problems((c) => c.scenes.push({ ...scene(c, 2), id: "s9" }))).toContain(
    "s9: cena inalcançável",
  );
  expect(problems((c) => scene(c, 0).interactions.splice(1, 1))).toContain("duas oportunidades");
  expect(problems((c) => (scene(c, 0).lines[0] = { text: "A treasure!" }))).toContain(
    "antes da hora",
  );
  expect(problems((c) => (c.premise_pt = "Um treasure."))).toContain("parte pública");
  expect(problems((c) => scene(c, 0).interactions.splice(2, 2))).toContain("beco sem saída");
  expect(
    problems((c) => {
      const first = scene(c, 0).interactions[0];
      if (first?.say) first.say = [{ text: "It says 42.", simple: "A number.", facts: ["code"] }];
    }),
  ).toContain("perdeu um dado");
});

it("com dicionário, cada palavra conhecida tem tradução, e a expressão vence a palavra", () => {
  const story = { ...toy(), lexicon: { door: "porta", this: "este" } };
  const view = viewOf(story, startStory(story));
  const tokens = view.lines[0]?.tokens ?? [];
  expect(tokens).toContainEqual({ text: "figure out", gloss: "g1" });
  expect(tokens).toContainEqual({ text: "door", gloss: "w:door" });
  expect(view.glosses["w:door"]).toMatchObject({ pt: "porta" });
  expect(tokens.map((t) => t.text).join("")).toBe("I can't figure out this door.");
  expect(wordKey("Door")).toBe("door");
});

it("só vale voltar a uma cena que leva a lugares diferentes", () => {
  const story = toy();
  const start = startStory(story);
  expect(isFork(story, start)).toBe(false);
  const looked = act(story, start, "a1");
  expect(looked && isFork(story, looked)).toBe(true);
});
