import { z } from "zod";
import type { PlacementResult } from "./placement.ts";
import type { LanguageNote } from "./stories.ts";

export type PublicExercise = {
  id: string;
  type: "choice" | "free_text";
  promptEn: string;
  supportPt?: string;
  options?: { id: string; text: string }[];
};
export type PublicLesson = {
  id: string;
  title: string;
  level: string;
  goalPt: string;
  draft: boolean;
  /** Primeiro exercício sem resposta, se a aula parou no meio; senão, 0. */
  resumeAt: number;
  intro: { titlePt: string; bodyPt: string; examples: { en: string; pt: string }[] }[];
  exercises: PublicExercise[];
};

export type StudyBlock = {
  kind: "difficulty" | "suggestion" | "transfer" | "lesson";
  lessonId: string;
  title: string;
  level: string;
  minutes: number;
  goalPt: string;
  reasonPt?: string;
};
export type CourseLesson = {
  id: string;
  /** Unidade do currículo, como `B1-02`. */
  unit: string;
  title: string;
  /** Exercícios já respondidos, certos ou não. */
  answered: number;
  total: number;
};
/** O que ficou no meio, se houver: o mais recente entre aula e história. */
export type Resume =
  | { kind: "lesson"; lessonId: string; title: string; answered: number; total: number }
  | { kind: "story"; storyId: string; title: string };
export type LookedUpWord = { term: string; pt: string };
export type StudyPlan = {
  /** O que fazer, do mais importante para o menos. */
  blocks: StudyBlock[];
  resume: Resume | null;
  completed: number;
  lessons: CourseLesson[];
  /** Momentos de estudo dos últimos dias. O dia depende do fuso, que só o aparelho sabe. */
  recent: string[];
  /** Consultadas nas histórias, da mais nova para a mais antiga. */
  words: LookedUpWord[];
  /** Total de palavras diferentes já consultadas; `words` traz só as últimas. */
  wordCount: number;
  /** Onde as aulas começam, pelo teste de nível. `null` antes dele. */
  start: PlacementResult["start"] | null;
  /** `unavailable`: o teste ainda não foi publicado. */
  placement: "unavailable" | "pending" | "skipped" | "done";
  /** Etapa de XP, sem relação com o nível de inglês. `current` de `needed` até a próxima. */
  experience: { stage: number; current: number; needed: number };
  /** Histórias terminadas ao menos uma vez, entre as publicadas. */
  stories: { finished: number; total: number };
  /** Já viu ou pulou o tutorial. */
  tutorialSeen: boolean;
};

export const AttemptRequest = z.strictObject({
  exerciseId: z.string().max(128),
  response: z.discriminatedUnion("kind", [
    z.strictObject({ kind: z.literal("choice"), optionId: z.string().max(16) }),
    z.strictObject({ kind: z.literal("text"), text: z.string().trim().min(1).max(1000) }),
  ]),
  /** Segunda tentativa, depois da pista (T-32). */
  retry: z.boolean(),
});
export type AttemptRequest = z.infer<typeof AttemptRequest>;
export type AttemptResult = {
  verdict: "correct" | "incorrect" | "uncertain";
  notes: LanguageNote[];
  hintPt?: string;
  /** Só depois da segunda tentativa ou do acerto. */
  model?: string;
  explanationPt?: string;
  /** Vale pedir a correção da IA para este texto. */
  reviewable?: boolean;
};
