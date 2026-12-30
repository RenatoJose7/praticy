import type { LearningEvent, StudyPlan } from "@praticy/contracts";
import type { LessonInfo } from "./recommend.ts";

/** Por esforço concluído: errar não tira XP, e repetir não soma (T-55). */
export const XP = { lesson: 50, transfer: 20, story: 50, stage: 100 };

/** Calculado do histórico, sem saldo guardado: o que já foi feito também conta. */
export function experience(
  lessons: Pick<LessonInfo, "exercises" | "transfer">[],
  events: Pick<LearningEvent, "type" | "source">[],
  /** Histórias diferentes que a pessoa terminou. */
  storiesFinished: number,
): StudyPlan["experience"] {
  const answered = new Set(
    events.filter((e) => e.type === "answer.submitted").map((e) => e.source.refId),
  );
  const finished = (ids: string[]) => ids.length > 0 && ids.every((id) => answered.has(id));
  const total =
    lessons.filter((l) => finished(l.exercises)).length * XP.lesson +
    lessons.filter((l) => finished(l.transfer)).length * XP.transfer +
    storiesFinished * XP.story;
  return {
    stage: Math.floor(total / XP.stage) + 1,
    current: total % XP.stage,
    needed: XP.stage,
  };
}
