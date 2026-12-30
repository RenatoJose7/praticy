import { expect, it } from "vitest";
import { validateCurriculum } from "./content.ts";

const taxonomy = {
  path: "c/taxonomy.yaml",
  text: `
components: [{ id: grammar.for-since, level: B1 }]
objectives: [{ id: obj.b1.duration, unit: B1-02, skills: [writing], components: [grammar.for-since] }]`,
};
const lesson = (over: Record<string, unknown> = {}, path = "c/lessons/01.yaml") => ({
  path,
  text: JSON.stringify({
    id: `lesson.${path.length}`,
    unit: "B1-02",
    title: "How long",
    goal_pt: "Dizer há quanto tempo.",
    minutes: 10,
    components: ["grammar.for-since"],
    intro: [],
    transfer: [],
    exercises: [
      {
        id: "ex.b1.one",
        type: "free_text",
        objective: "obj.b1.duration",
        components: ["grammar.for-since"],
        strength: "free",
        prompt_en: "Say how long.",
        grading: { mode: "rubric", accept: ["For two years."] },
        status: "draft",
        review: { grammar: null, naturalness: null, level: null, human: null },
        ...over,
      },
    ],
  }),
});
const check = (over: Record<string, unknown>) =>
  validateCurriculum([taxonomy, lesson(over)]).join("\n");
const done = { grammar: "ok", naturalness: "ok", level: "ok", human: null };

it("aceita conteúdo correto", () => {
  expect(validateCurriculum([taxonomy, lesson()])).toEqual([]);
  expect(check({ status: "pilot", review: done })).toBe("");
});

it("recusa referência que não existe, ID repetido, campo desconhecido e HTML", () => {
  expect(check({ objective: "obj.b1.nope" })).toContain("objetivo inexistente");
  expect(check({ components: ["grammar.nope"] })).toContain("componente inexistente");
  expect(check({ extra: 1 })).toContain("extra");
  expect(check({ prompt_en: "Hi <b>you</b>" })).toContain("HTML");
  expect(
    validateCurriculum([taxonomy, lesson(), lesson({}, "c/lessons/002.yaml")]).join(),
  ).toContain("ID repetido ex.b1.one");
});

it("nada é publicado sem revisão, nem chamado de validado sem uma pessoa", () => {
  expect(check({ status: "pilot" })).toContain("três revisões");
  expect(check({ status: "human_validated", review: done })).toContain("quem conferiu");
});

it("explica YAML quebrado e taxonomia ausente", () => {
  expect(validateCurriculum([{ ...taxonomy, text: "a: [" }]).join()).toContain("YAML inválido");
  expect(validateCurriculum([])).toEqual(["taxonomy.yaml não encontrado"]);
});

it("o teste de nível exige os três blocos, a resposta entre as opções e a revisão", () => {
  const block = (level: string, over: Record<string, unknown> = {}) => ({
    path: `c/placement/${level}.yaml`,
    text: JSON.stringify({
      id: `placement.${level.toLowerCase()}`,
      level,
      passage: { title_pt: "Um recado", text_en: "Hi!" },
      items: ["vocabulary", "grammar", "reading"].map((skill) => ({
        id: `ex.placement.${level.toLowerCase()}.${skill}`,
        skill,
        prompt_en: "Hi",
        options: [
          { id: "a", text: "Hi" },
          { id: "b", text: "Bye" },
        ],
        answer: "a",
        ...over,
      })),
      status: over.answer ? "draft" : "pilot",
      review: over.answer ? { ...done, grammar: null } : done,
    }),
  });
  const [a1, a2, b1] = [block("A1"), block("A2"), block("B1")];
  expect(validateCurriculum([taxonomy, a1, a2, b1])).toEqual([]);
  expect(validateCurriculum([taxonomy, a1, b1]).join()).toContain("um de A2");
  expect(validateCurriculum([taxonomy, a1, a2, block("B1", { answer: "z" })]).join()).toContain(
    "sem a resposta",
  );
  const unseen = { ...a1, text: a1.text.replace('"grammar":"ok"', '"grammar":null') };
  expect(validateCurriculum([taxonomy, unseen, a2, b1]).join()).toContain("três revisões");
});
