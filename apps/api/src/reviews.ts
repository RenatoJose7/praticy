import { createGateway, writingReview } from "@praticy/ai-gateway";
import { type ReviewReply, ReviewRequest } from "@praticy/contracts";
import type { StoryState } from "@praticy/narrative-engine";
import type { Hono, MiddlewareHandler } from "hono";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { hashKey, readBody } from "./http.ts";
import type { SessionEnv } from "./session.ts";

/** Por pessoa, para ninguém gastar sozinho a cota de todos. */
const PER_PERSON = 10;
/** Teto do site inteiro. Com os textos no tamanho máximo, fica abaixo de US$ 0,40 por dia. */
const PER_DAY = 300;
const DAY = 24 * 60 * 60;

export function reviewRoutes(
  api: Hono<SessionEnv>,
  deps: AppDeps,
  account: MiddlewareHandler<SessionEnv>,
): void {
  const { store, content, ai } = deps;
  const access = new Map<string, "none" | "free_tier" | "paid">();
  const take = async (key: string, limit: number) =>
    store.takeRateLimit(await hashKey(deps.rateLimitSecret, key), limit, DAY);
  const gateway =
    ai &&
    createGateway({
      provider: ai,
      isEnabled: async () => (await store.readFlags()).ai_enabled,
      accessOf: async (userId) => access.get(userId) ?? "none",
      // A pessoa primeiro: quem já passou do seu limite não consome o do site.
      reserve: async (userId) =>
        (await take(`ai:day:${userId}`, PER_PERSON)) && (await take("ai:day", PER_DAY)),
      record: (userId, usage) => store.recordAiUsage(userId, usage),
    });

  /** Só o enunciado que a pessoa já viu. Nada mais da história sai daqui. */
  async function taskOf(userId: string, input: ReviewRequest) {
    if (input.kind === "exercise") {
      const lesson = content.lessons.find((l) =>
        [...l.exercises, ...l.transfer].some((e) => e.id === input.exerciseId),
      );
      const exercise = [...(lesson?.exercises ?? []), ...(lesson?.transfer ?? [])].find(
        (e) => e.id === input.exerciseId,
      );
      if (!lesson || exercise?.type !== "free_text") throw new ApiError("NOT_FOUND");
      return {
        level: lesson.unit.slice(0, 2),
        task: exercise.prompt_en,
        taskHintPt: exercise.support_pt ?? "",
        example: exercise.grading.accept[0] ?? "",
      };
    }
    const play = await store.readPlaythrough(userId, input.playthroughId, "");
    const campaign = content.campaigns.find((s) => s.id === play?.campaignId);
    const visited = (play?.state as StoryState | undefined)?.visited ?? [];
    const action = campaign?.scenes
      .find((s) => s.id === input.sceneId && visited.includes(s.id))
      ?.interactions.find((a) => a.id === input.interactionId && a.kind === "write");
    if (!campaign || !action) throw new ApiError("NOT_FOUND");
    return {
      level: campaign.level,
      task: action.label,
      taskHintPt: action.hint_pt ?? "",
      example: "",
    };
  }

  api.post("/writing/feedback", account, async (c) => {
    const input = await readBody(c, ReviewRequest);
    const { id, aiAccess } = c.get("account");
    const task = await taskOf(id, input);
    if (!gateway) return c.json({ review: null, reason: "not_available" } satisfies ReviewReply);
    access.set(id, aiAccess);
    const result = await gateway.run(writingReview, {
      input: { ...task, studentText: input.text },
      userId: id,
      dataClass: "user_content",
    });
    return c.json(
      (result.status === "ok"
        ? { review: result.data }
        : { review: null, reason: result.reason }) satisfies ReviewReply,
    );
  });
}
