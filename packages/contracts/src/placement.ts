import { z } from "zod";

export const PlacementLevel = z.enum(["A1", "A2", "B1"]);
export type PlacementLevel = z.infer<typeof PlacementLevel>;
export const PLACEMENT_SKILLS = ["vocabulary", "grammar", "reading"] as const;
export type PlacementSkill = (typeof PLACEMENT_SKILLS)[number];

/** Sem gabarito: a correção é do servidor. */
export type PlacementBlock = {
  level: PlacementLevel;
  passage: { titlePt: string; textEn: string };
  items: {
    id: string;
    skill: PlacementSkill;
    promptEn: string;
    options: { id: string; text: string }[];
  }[];
};

/** Faixa, nunca um nível exato: `start` é quem está começando. */
export type PlacementBand = "start" | "A1-A2" | "A2-B1" | "B1+";
export type PlacementResult = {
  /** Onde as aulas começam. Não prova domínio de nada. */
  start: "A1" | "B1";
  /** Escuta, escrita e fala não entram: ainda não sabemos. */
  skills: Record<PlacementSkill, { band: PlacementBand; confidence: "low" | "medium" }>;
};

export const PlacementAnswers = z.strictObject({
  level: PlacementLevel,
  /** `null` é "Não sei". */
  answers: z.record(z.string().max(128), z.string().max(16).nullable()),
});
export type PlacementAnswers = z.infer<typeof PlacementAnswers>;
export const PlacementRequest = z.strictObject({ blocks: z.array(PlacementAnswers).min(1).max(2) });
export type PlacementRequest = z.infer<typeof PlacementRequest>;
/** Vem o próximo bloco ou, no fim, o resultado. */
export type PlacementStep = { block: PlacementBlock } | { result: PlacementResult };

export type PlacementState = {
  /** `null` enquanto o conteúdo não passou pela segunda revisão. */
  first: PlacementBlock | null;
  result: PlacementResult | null;
};
