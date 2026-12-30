import {
  PLACEMENT_SKILLS,
  type PlacementBand,
  type PlacementLevel,
  type PlacementResult,
  type PlacementSkill,
} from "@praticy/contracts";

/** H-27: cortes iniciais, sem calibração com alunos. */
export const PLACEMENT = {
  first: "A2",
  pass: 0.6,
  /** Longe do corte e com itens bastantes, a confiança sobe para média. Nunca alta. */
  clear: 0.2,
  minItems: 5,
} as const;

type Item = { id: string; skill: PlacementSkill; answer: string };
export type GradedBlock = {
  level: PlacementLevel;
  score: number;
  skills: Record<PlacementSkill, { score: number; items: number }>;
};

export function gradePlacement(
  level: PlacementLevel,
  items: Item[],
  answers: Record<string, string | null>,
): GradedBlock {
  const rate = (some: Item[]) => ({
    score: some.length ? some.filter((i) => answers[i.id] === i.answer).length / some.length : 0,
    items: some.length,
  });
  return {
    level,
    score: rate(items).score,
    skills: Object.fromEntries(
      PLACEMENT_SKILLS.map((skill) => [skill, rate(items.filter((i) => i.skill === skill))]),
    ) as GradedBlock["skills"],
  };
}

const passed = (score: number) => score >= PLACEMENT.pass;

/** Começa no meio: quem vai bem sobe, quem não vai desce. */
export const nextPlacementLevel = (first: GradedBlock): PlacementLevel =>
  passed(first.score) ? "B1" : "A1";

export function placementResult(first: GradedBlock, second: GradedBlock): PlacementResult {
  const [low, high] = second.level === "A1" ? [second, first] : [first, second];
  const skills = Object.fromEntries(
    PLACEMENT_SKILLS.map((skill) => {
      const [below, above] = [low.skills[skill], high.skills[skill]];
      const count = Number(passed(below.score)) + Number(passed(above.score));
      const bands: PlacementBand[] =
        low.level === "A1" ? ["start", "A1-A2", "A2-B1"] : ["A1-A2", "A2-B1", "B1+"];
      // Acertar o difícil e errar o fácil é contradição: sinal de chute ou distração.
      const consistent = passed(below.score) || !passed(above.score);
      const clear = [below, above].every(
        (s) =>
          s.items >= PLACEMENT.minItems &&
          // A folga evita que 0,8 - 0,6 perca do corte no arredondamento.
          Math.abs(s.score - PLACEMENT.pass) >= PLACEMENT.clear - 1e-9,
      );
      return [
        skill,
        { band: bands[count], confidence: consistent && clear ? "medium" : "low" },
      ] as const;
    }),
  ) as PlacementResult["skills"];
  // O A2 ainda não tem aulas: quem não o demonstra começa pelo A1.
  return { start: passed(first.score) ? "B1" : "A1", skills };
}
