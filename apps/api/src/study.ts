import { type Exercise, isDraftLesson, type Lesson } from "@praticy/content";
import {
  AttemptRequest,
  type AttemptResult,
  type CourseLesson,
  type LearningEvent,
  type PublicExercise,
  type PublicLesson,
  type Resume,
  type StudyPlan,
} from "@praticy/contracts";
import { experience, grade, recommend } from "@praticy/learning-engine";
import type { Hono, MiddlewareHandler } from "hono";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { component, makeEvent, toNotes } from "./events.ts";
import { idempotencyKey, readBody } from "./http.ts";
import type { SessionEnv } from "./session.ts";

const CONTENT_VERSION = "1";
const WORDS_SHOWN = 6;
const levelOf = (lesson: Lesson) => lesson.unit.slice(0, 2);

/** Sem gabarito, pista nem explicação: chegam só com a correção. */
const toPublic = (e: Exercise): PublicExercise => ({
  id: e.id,
  type: e.type === "choice" ? "choice" : "free_text",
  promptEn: e.prompt_en,
  ...(e.support_pt ? { supportPt: e.support_pt } : {}),
  ...(e.options ? { options: e.options } : {}),
});

export function studyRoutes(
  api: Hono<SessionEnv>,
  deps: AppDeps,
  account: MiddlewareHandler<SessionEnv>,
): void {
  const { store, content } = deps;
  const infos = content.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    level: levelOf(l),
    unit: l.unit,
    goalPt: l.goal_pt,
    minutes: l.minutes,
    components: l.components,
    exercises: l.exercises.map((e) => e.id),
    transfer: l.transfer.map((e) => e.id),
  }));

  // O evento guarda só o sentido consultado; a tradução vem do conteúdo atual.
  const senses = new Map(
    content.campaigns
      .flatMap((s) => [
        ...Object.entries(s.lexicon ?? {}).map(([term, pt]) => ({ term, pt })),
        ...s.glossary.map((g) => ({ term: g.forms[0] as string, pt: g.pt })),
      ])
      .map((word) => [`sense:${word.term.replaceAll(" ", "-")}`, word]),
  );
  const wordsOf = (events: Omit<LearningEvent, "receivedAt">[]) => {
    const ids = events
      .filter((e) => e.type === "lexicon.lookup")
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
      .flatMap((e) => e.targets.map((t) => t.id));
    const words = [...new Set(ids)].flatMap((id) => senses.get(id) ?? []);
    return { words: words.slice(0, WORDS_SHOWN), wordCount: words.length };
  };

  type Events = Awaited<ReturnType<typeof store.readOwnEvents>>;
  const resumeOf = (
    lessons: CourseLesson[],
    events: Events,
    plays: Awaited<ReturnType<typeof store.listPlaythroughs>>,
  ): Resume | null => {
    const lastAt = (mine: (e: Events[number]) => boolean) =>
      events
        .filter(mine)
        .map((e) => e.occurredAt)
        .sort()
        .at(-1) ?? "";
    const open = [
      ...lessons
        .filter((l) => l.answered > 0 && l.answered < l.total)
        .map((l) => {
          const ids = content.lessons.find((x) => x.id === l.id)?.exercises.map((e) => e.id) ?? [];
          const { id: lessonId, title, answered, total } = l;
          return {
            at: lastAt((e) => ids.includes(e.source.refId)),
            what: { kind: "lesson" as const, lessonId, title, answered, total },
          };
        }),
      // História só deixa evento quando a pessoa escreve ou consulta; sem isso, a aula vem antes.
      ...content.campaigns
        .filter((s) => plays.some((p) => p.campaignId === s.id && p.status === "playing"))
        .map((s) => ({
          at: lastAt((e) => e.source.refId.startsWith(`ctx_${s.id}_`)),
          what: { kind: "story" as const, storyId: s.id, title: s.title },
        })),
    ];
    return open.sort((a, b) => b.at.localeCompare(a.at))[0]?.what ?? null;
  };

  api.get("/study/today", account, async (c) => {
    const userId = c.get("account").id;
    const [events, onboarding, plays] = await Promise.all([
      store.readOwnEvents({ userId, accessToken: c.get("accessToken") }),
      store.readOnboarding(userId),
      store.listPlaythroughs(userId),
    ]);
    const finished = content.campaigns.filter((s) =>
      plays.some((p) => p.campaignId === s.id && p.status === "finished"),
    ).length;
    // Com o teste fora do ar, um resultado antigo não muda a ordem das aulas.
    const start = content.placement.length ? onboarding.placement?.start : undefined;
    const skipped = onboarding.steps.includes("placement_skipped");
    const plan = recommend(infos, events, new Date(), start);
    return c.json({
      ...plan,
      resume: resumeOf(plan.lessons, events, plays),
      ...wordsOf(events),
      start: start ?? null,
      placement: !content.placement.length
        ? "unavailable"
        : onboarding.placement
          ? "done"
          : skipped
            ? "skipped"
            : "pending",
      experience: experience(infos, events, finished),
      stories: { finished, total: content.campaigns.length },
      tutorialSeen: onboarding.steps.includes("tutorial_seen"),
    } satisfies StudyPlan);
  });

  api.post("/tutorial/seen", account, async (c) => {
    await store.markOnboarding(c.get("account").id, "tutorial_seen");
    return c.body(null, 204);
  });

  api.get("/lessons/:id", account, async (c) => {
    const lesson = content.lessons.find((l) => l.id === c.req.param("id"));
    if (!lesson) throw new ApiError("NOT_FOUND");
    const transfer = c.req.query("parte") === "outra-situacao";
    const shown = transfer ? lesson.transfer : lesson.exercises;
    const events = await store.readOwnEvents({
      userId: c.get("account").id,
      accessToken: c.get("accessToken"),
    });
    const done = new Set(
      events.filter((e) => e.type === "answer.submitted").map((e) => e.source.refId),
    );
    return c.json({
      id: lesson.id,
      title: lesson.title,
      level: levelOf(lesson),
      goalPt: lesson.goal_pt,
      draft: isDraftLesson(lesson),
      // Aula já terminada (-1) recomeça do início.
      resumeAt: Math.max(
        0,
        shown.findIndex((e) => !done.has(e.id)),
      ),
      intro: transfer
        ? []
        : lesson.intro.map((i) => ({
            titlePt: i.title_pt,
            bodyPt: i.body_pt,
            examples: i.examples,
          })),
      exercises: shown.map(toPublic),
    } satisfies PublicLesson);
  });

  api.post("/attempts", account, async (c) => {
    const key = idempotencyKey(c);
    const input = await readBody(c, AttemptRequest);
    const exercise = content.lessons
      .flatMap((l) => [...l.exercises, ...l.transfer])
      .find((e) => e.id === input.exerciseId);
    if (!exercise) throw new ApiError("NOT_FOUND");
    if ((exercise.type === "choice") !== (input.response.kind === "choice"))
      throw new ApiError("VALIDATION_FAILED");

    const { verdict, confidence, findings } = grade(exercise.grading, input.response);
    // T-32: primeiro a pista; a forma pronta só depois da segunda tentativa.
    const reveal = verdict !== "incorrect" || input.retry;
    const model =
      exercise.type === "choice"
        ? exercise.options?.find((o) => exercise.grading.accept.includes(o.id))?.text
        : exercise.grading.accept[0];
    const result: AttemptResult = {
      verdict,
      notes: reveal || exercise.strength === "free" ? toNotes(findings) : [],
      ...(!reveal && exercise.hint_pt ? { hintPt: exercise.hint_pt } : {}),
      ...(reveal && model && verdict !== "correct" ? { model } : {}),
      ...(reveal && exercise.explain_pt ? { explanationPt: exercise.explain_pt } : {}),
    };
    if (exercise.grading.mode === "rubric" && reveal && confidence < 1) result.reviewable = true;
    // Com regra, cada componente recebe o seu resultado; sem regra, vale o do exercício.
    const failed = findings.filter((f) => !f.ok).map((f) => f.component);
    const targets = failed.length ? failed : exercise.components;
    const saved = await store.recordAttempt(
      c.get("account").id,
      key,
      {
        exerciseId: exercise.id,
        contentVersion: CONTENT_VERSION,
        response: input.response,
        result,
      },
      [
        makeEvent({
          type: "answer.submitted",
          source: {
            app: "academy",
            feature: "lesson",
            refId: exercise.id,
            contentVersion: CONTENT_VERSION,
          },
          idempotencyKey: key,
          targets: [
            { kind: "objective", id: exercise.objective },
            ...[...new Set(targets)].map(component),
          ],
          skill: exercise.type === "choice" ? "reading" : "writing",
          outcome:
            verdict === "correct" ? "success" : verdict === "incorrect" ? "failure" : "uncertain",
          evidence: {
            strength: exercise.strength,
            helpUsed: input.retry ? ["hint"] : [],
            classifier: "rule",
            confidence,
          },
          contextKey: exercise.id,
        }),
      ],
    );
    return c.json(saved);
  });
}
