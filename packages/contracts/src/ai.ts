import { z } from "zod";

export const AiFeature = z.enum(["npc", "tutor", "writing", "gloss", "exercise"]);
export type AiFeature = z.infer<typeof AiFeature>;

export const FallbackReason = z.enum([
  "not_available",
  "disabled",
  "quota_exhausted",
  "provider_down",
  "timeout",
  "invalid_output",
  "blocked",
  "uncertain",
]);
export type FallbackReason = z.infer<typeof FallbackReason>;

const Text = z.string().trim().min(1).max(1000);
/** Pede a correção de um texto já respondido pela regra fixa. */
export const ReviewRequest = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("exercise"), exerciseId: z.string().max(128), text: Text }),
  z.strictObject({
    kind: z.literal("story"),
    playthroughId: z.uuid(),
    sceneId: z.string().max(16),
    interactionId: z.string().max(16),
    text: Text,
  }),
]);
export type ReviewRequest = z.infer<typeof ReviewRequest>;
export const WritingReview = z.strictObject({
  verdict: z.enum(["correct", "small_fixes", "incorrect", "off_task"]),
  corrected: z.string(),
  commentPt: z.string(),
  notes: z.array(
    z.strictObject({ excerpt: z.string(), suggestion: z.string(), explanationPt: z.string() }),
  ),
});
export type WritingReview = z.infer<typeof WritingReview>;
/** `null`: a IA não respondeu a tempo ou respondeu fora das regras. */
export type ReviewReply = { review: WritingReview | null; reason?: FallbackReason };

export const AiState = z.enum([
  "on",
  "not_available",
  "disabled",
  "quota_exhausted",
  "provider_down",
]);
export type AiState = z.infer<typeof AiState>;
