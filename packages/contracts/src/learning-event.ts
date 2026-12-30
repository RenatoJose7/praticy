import { z } from "zod";

export const LearningEventType = z.enum([
  "answer.submitted",
  "language.error_detected",
  "language.used_correctly",
  "lexicon.lookup",
  "production.written",
  "production.oral",
  "comprehension.demonstrated",
  "review.completed",
  "help.used",
  "assessment.completed",
  "event.voided",
]);

export const Skill = z.enum(["reading", "listening", "speaking", "writing"]);

/** Envelope imutável, emitido só pelo servidor. A pessoa vem da sessão, nunca do corpo. */
export const LearningEvent = z.strictObject({
  id: z.uuid(),
  schemaVersion: z.literal(1),
  type: LearningEventType,
  source: z.strictObject({
    app: z.enum(["academy", "stories"]),
    feature: z.string().min(1).max(64),
    refId: z.string().min(1).max(128),
    contentVersion: z.string().min(1).max(32),
  }),
  occurredAt: z.iso.datetime(),
  receivedAt: z.iso.datetime(),
  idempotencyKey: z.string().min(8).max(128),
  targets: z
    .array(
      z.strictObject({
        kind: z.enum(["objective", "component", "sense"]),
        id: z.string().min(1).max(128),
      }),
    )
    .max(20),
  skill: Skill.optional(),
  outcome: z.enum(["success", "partial", "failure", "uncertain"]).optional(),
  evidence: z.strictObject({
    strength: z.enum(["contact", "recognition", "guided", "free", "transfer"]),
    helpUsed: z.array(z.string().max(32)).max(10),
    classifier: z.enum(["rule", "ai", "self"]),
    confidence: z.number().min(0).max(1),
  }),
  contextKey: z.string().min(1).max(128),
});
export type LearningEvent = z.infer<typeof LearningEvent>;
