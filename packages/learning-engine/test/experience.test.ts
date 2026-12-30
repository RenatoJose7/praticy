import { expect, it } from "vitest";
import { experience } from "../src/index.ts";

const lesson = { exercises: ["e1", "e2"], transfer: ["t1"] };
const answers = (...ids: string[]) =>
  ids.map((refId) => ({
    type: "answer.submitted" as const,
    source: { app: "academy" as const, feature: "lesson", refId, contentVersion: "1" },
  }));

it("XP vem só do que foi concluído, e repetir não soma", () => {
  expect(experience([lesson], [], 0)).toEqual({ stage: 1, current: 0, needed: 100 });
  expect(experience([lesson], answers("e1"), 0).current).toBe(0);
  expect(experience([lesson], answers("e1", "e2"), 0).current).toBe(50);
  expect(experience([lesson], answers("e1", "e2", "e1", "e2"), 0).current).toBe(50);
  expect(experience([lesson], answers("e1", "e2", "t1"), 0).current).toBe(70);
});

it("a etapa muda exatamente ao completar 100 XP, e a sobra continua", () => {
  expect(experience([lesson], answers("e1", "e2"), 1)).toMatchObject({ stage: 2, current: 0 });
  expect(experience([lesson], answers("e1", "e2", "t1"), 1)).toMatchObject({
    stage: 2,
    current: 20,
  });
});

it("aula sem a parte em outra situação não dá XP por ela", () => {
  expect(experience([{ ...lesson, transfer: [] }], answers("e1", "e2"), 0).current).toBe(50);
});
