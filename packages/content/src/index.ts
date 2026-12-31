import type { Campaign, Stage } from "@praticy/narrative-engine";
import stage from "../sealed/demo-episode.stage.json" with { type: "json" };
import pack from "../sealed/pack.json" with { type: "json" };
import spareKey from "../sealed/spare-key.stage.json" with { type: "json" };
import type { Exercise, Lesson, Placement } from "./schema.ts";

export type { Exercise, Lesson, Placement } from "./schema.ts";
/** `placement` vem completo ou vazio: o teste precisa dos três blocos. */
export type Content = { lessons: Lesson[]; campaigns: Campaign[]; placement: Placement[] };

const stages: Record<string, unknown> = {
  "demo-episode": stage,
  "spare-key": spareKey,
};

const published = (status: string) => status === "pilot" || status === "human_validated";
export const isDraftLesson = (lesson: Lesson) =>
  ![...lesson.exercises, ...lesson.transfer].every((e: Exercise) => published(e.status));

/**
 * Conteúdo compilado por `pnpm content:build`. Só o servidor importa este pacote.
 * Rascunho, sem a segunda revisão, só aparece em ambiente de teste.
 */
export function loadContent({ drafts }: { drafts: boolean }): Content {
  const { lessons, campaigns, placement, lexicon } = pack as unknown as Content & {
    lexicon: Record<string, string>;
  };
  return {
    lessons: lessons.filter((l) => drafts || !isDraftLesson(l)),
    placement: drafts || placement.every((b) => published(b.status)) ? placement : [],
    campaigns: campaigns
      .filter((c) => c.status === "pilot" || (drafts && c.status === "draft"))
      .map((c) => ({
        ...c,
        lexicon,
        ...(stages[c.id] ? { stage: stages[c.id] as Stage } : {}),
      })),
  };
}
