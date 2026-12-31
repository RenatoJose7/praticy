import type { LearningEvent, StudyBlock, StudyPlan } from "@praticy/contracts";

export type LessonInfo = {
  id: string;
  title: string;
  level: string;
  unit: string;
  goalPt: string;
  minutes: number;
  components: string[];
  exercises: string[];
  transfer: string[];
};
type Evidence = Pick<
  LearningEvent,
  "type" | "source" | "occurredAt" | "targets" | "outcome" | "evidence" | "contextKey"
>;

const DAY = 86_400_000;
const STARTS_HERE = "Seu teste de nível sugere começar por aqui.";

export const RULES = {
  /** H-15: abaixo disso, a evidência é incerta e não conta. */
  minConfidence: 0.7,
  difficulty: { failures: 3, contexts: 2, windowDays: 30, closeWith: 3, closeDays: 2 },
  transferAfterDays: 2,
  recentDays: 8,
};

const hits = (e: Evidence, components: string[]) =>
  e.targets.some((t) => t.kind === "component" && components.includes(t.id));

/** Determinístico: mesmos eventos e mesma data dão o mesmo plano. */
export function recommend(
  lessons: LessonInfo[],
  events: Evidence[],
  now: Date,
  /** Nível sugerido pelo teste: só ordena as aulas novas. */
  start?: string,
): Pick<StudyPlan, "blocks" | "completed" | "lessons" | "recent"> {
  const solid = events
    .filter((e) => e.evidence.confidence >= RULES.minConfidence)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
  const age = (e: Evidence) => (now.getTime() - Date.parse(e.occurredAt)) / DAY;
  const done = new Set(
    events.filter((e) => e.type === "answer.submitted").map((e) => e.source.refId),
  );
  let completed = 0;

  const blocks = lessons.flatMap((lesson): (StudyBlock & { order: number })[] => {
    const about = solid.filter((e) => hits(e, lesson.components));
    const failures = about.filter(
      (e) => e.outcome === "failure" && age(e) <= RULES.difficulty.windowDays,
    );
    const lastFailure = failures.at(-1);
    const wins = about.filter(
      (e) =>
        e.outcome === "success" &&
        ["guided", "free", "transfer"].includes(e.evidence.strength) &&
        (!lastFailure || e.occurredAt > lastFailure.occurredAt),
    );
    const closed =
      wins.length >= RULES.difficulty.closeWith &&
      new Set(wins.map((e) => e.occurredAt.slice(0, 10))).size >= RULES.difficulty.closeDays;
    const finished = lesson.exercises.every((id) => done.has(id));
    if (finished) completed++;
    const base = {
      lessonId: lesson.id,
      title: lesson.title,
      level: lesson.level,
      minutes: lesson.minutes,
      goalPt: lesson.goalPt,
    };

    const contexts = new Set(failures.map((e) => e.contextKey)).size;
    if (
      !closed &&
      failures.length >= RULES.difficulty.failures &&
      contexts >= RULES.difficulty.contexts
    )
      return [
        {
          ...base,
          kind: "difficulty",
          order: 0,
          reasonPt: `Apareceu ${failures.length} vezes, em ${contexts} situações diferentes.`,
        },
      ];
    if (lastFailure?.source.app === "stories" && wins.length === 0)
      return [
        {
          ...base,
          kind: "suggestion",
          order: 1,
          reasonPt:
            failures.length === 1
              ? "Apareceu uma vez no que você escreveu em uma história."
              : "Apareceu no que você escreveu em uma história.",
        },
      ];
    const answered = lesson.exercises.filter((id) => done.has(id)).length;
    if (!finished)
      return [
        {
          ...base,
          kind: "lesson",
          // Terminar o que começou vem antes de abrir aula nova.
          order: answered ? 3 : start && lesson.level !== start ? 5 : 4,
          ...(answered
            ? { reasonPt: `Você já fez ${answered} de ${lesson.exercises.length} exercícios.` }
            : lesson.level === start
              ? { reasonPt: STARTS_HERE }
              : {}),
        },
      ];

    const studied = events.filter((e) => lesson.exercises.includes(e.source.refId));
    const rested = studied.every((e) => age(e) >= RULES.transferAfterDays);
    if (rested && !lesson.transfer.every((id) => done.has(id)))
      return [
        {
          ...base,
          kind: "transfer",
          minutes: 3,
          order: 2,
          reasonPt: "Você estudou isto há alguns dias. Agora, em outra situação.",
        },
      ];
    return [];
  });
  const sorted = blocks.sort((a, b) => a.order - b.order);
  const entry = sorted.find((b) => b.reasonPt === STARTS_HERE);
  return {
    blocks: sorted.map(({ order: _, reasonPt, ...block }) =>
      // "Comece por aqui" vale para uma aula só: a primeira do nível.
      reasonPt === undefined || (reasonPt === STARTS_HERE && block.lessonId !== entry?.lessonId)
        ? block
        : { ...block, reasonPt },
    ),
    completed,
    lessons: lessons.map((l) => ({
      id: l.id,
      unit: l.unit,
      title: l.title,
      answered: l.exercises.filter((id) => done.has(id)).length,
      total: l.exercises.length,
    })),
    // Um por hora basta para saber o dia em qualquer fuso de hora cheia.
    recent: [
      ...new Map(
        events
          .filter((e) => age(e) <= RULES.recentDays)
          .map((e) => [e.occurredAt.slice(0, 13), e.occurredAt]),
      ).values(),
    ].sort(),
  };
}
