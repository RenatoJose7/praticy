import { expect, it } from "vitest";
import { type LessonInfo, recommend } from "../src/index.ts";

const lesson: LessonInfo = {
  id: "l1",
  title: "How long?",
  level: "B1",
  unit: "B1-02",
  goalPt: "Dizer há quanto tempo.",
  minutes: 12,
  components: ["grammar.for-since"],
  exercises: ["e1", "e2"],
  transfer: ["t1"],
};
const now = new Date("2027-01-20T12:00:00Z");
type Events = Parameters<typeof recommend>[1];
const event = (daysAgo: number, over: Partial<Events[number]> = {}): Events[number] => ({
  type: "language.error_detected",
  source: { app: "stories", feature: "write", refId: "ctx_1", contentVersion: "1.0.0" },
  occurredAt: new Date(now.getTime() - daysAgo * 86_400_000).toISOString(),
  targets: [{ kind: "component", id: "grammar.for-since" }],
  outcome: "failure",
  evidence: { strength: "free", helpUsed: [], classifier: "rule", confidence: 0.95 },
  contextKey: "ctx_1",
  ...over,
});
const answer = (daysAgo: number, refId: string, over: Partial<Events[number]> = {}) =>
  event(daysAgo, {
    type: "answer.submitted",
    source: { app: "academy", feature: "lesson", refId, contentVersion: "1" },
    outcome: "success",
    evidence: { strength: "guided", helpUsed: [], classifier: "rule", confidence: 1 },
    contextKey: refId,
    ...over,
  });
const kinds = (events: Events) => recommend([lesson], events, now).blocks.map((b) => b.kind);

it("AC-04: um erro vira sugestão leve; três em duas situações viram dificuldade", () => {
  expect(kinds([])).toEqual(["lesson"]);
  expect(recommend([lesson], [event(0)], now).blocks[0]).toMatchObject({
    kind: "suggestion",
    reasonPt: expect.stringContaining("uma vez"),
  });
  expect(kinds([event(1), event(2), event(3)])).toEqual(["suggestion"]);
  expect(kinds([event(1), event(2), event(3, { contextKey: "ctx_2" })])).toEqual(["difficulty"]);
});

it("evidência incerta ou antiga não abre dificuldade", () => {
  const weak: Events[number]["evidence"] = {
    strength: "free",
    helpUsed: [],
    classifier: "ai",
    confidence: 0.6,
  };
  expect(kinds([event(1, { evidence: { ...weak } })])).toEqual(["lesson"]);
  expect(kinds([event(40), event(41), event(42, { contextKey: "ctx_2" })])).toEqual(["lesson"]);
});

it("três acertos em dois dias fecham a dificuldade", () => {
  const errors = [event(9), event(9), event(9, { contextKey: "ctx_2" })];
  expect(kinds([...errors, answer(3, "e1"), answer(3, "e2"), answer(3, "e3")])).toEqual([
    "difficulty",
  ]);
  expect(kinds([...errors, answer(4, "e1"), answer(3, "e2"), answer(3, "e3")])).toEqual([
    "transfer",
  ]);
});

it("AC-05: dias depois, volta em outra situação; feita, sai da lista", () => {
  expect(kinds([answer(0, "e1"), answer(0, "e2")])).toEqual([]);
  expect(kinds([answer(2, "e1"), answer(2, "e2")])).toEqual(["transfer"]);
  expect(kinds([answer(2, "e1"), answer(2, "e2"), answer(0, "t1")])).toEqual([]);
});

it("o painel recebe o avanço da aula e só os dias recentes, um por hora", () => {
  const plan = recommend([lesson], [answer(20, "e1"), answer(1, "e2"), answer(1, "e2")], now);
  expect(plan.lessons).toEqual([
    { id: "l1", unit: "B1-02", title: "How long?", answered: 2, total: 2 },
  ]);
  expect(plan.recent).toEqual(["2027-01-19T12:00:00.000Z"]);
});

it("a aula começada vem antes da nova", () => {
  const fresh = { ...lesson, id: "l0", components: ["other"], exercises: ["x1"], transfer: [] };
  const plan = recommend([fresh, lesson], [answer(0, "e1")], now);
  expect(plan.blocks.map((b) => b.lessonId)).toEqual(["l1", "l0"]);
  expect(plan.blocks[0]?.reasonPt).toBe("Você já fez 1 de 2 exercícios.");
});

it("o teste de nível põe as aulas do nível na frente, mas não passa na frente do que já começou", () => {
  const basic = { ...lesson, id: "l0", level: "A1", components: ["other"], exercises: ["x1"] };
  const order = (events: Events, start?: string) =>
    recommend([basic, lesson], events, now, start).blocks.map((b) => b.lessonId);
  expect(order([])).toEqual(["l0", "l1"]);
  expect(order([], "B1")).toEqual(["l1", "l0"]);
  expect(order([answer(0, "x1"), answer(0, "e1")], "A1")).toEqual(["l1"]);
  expect(recommend([basic, lesson], [], now, "B1").blocks[0]?.reasonPt).toContain("teste de nível");
});
