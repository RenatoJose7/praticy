import { Skill } from "@praticy/contracts";
import { z } from "zod";

const Level = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
const Id = z.string().regex(/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/, "ID: minúsculas, pontos e hífens");
const PlainText = z
  .string()
  .trim()
  .min(1)
  .refine((text) => !/<\/?[a-z][^>]*>/i.test(text), "HTML não entra em conteúdo");
const Unit = z.string().regex(/^(A1|A2|B1|B2|C1|C2)-\d{2}$/);

export const Taxonomy = z.strictObject({
  components: z.array(z.strictObject({ id: Id, level: Level, replaces: Id.optional() })),
  objectives: z.array(
    z.strictObject({
      id: Id,
      unit: Unit,
      skills: z.array(Skill).min(1),
      components: z.array(Id).min(1),
      replaces: Id.optional(),
    }),
  ),
});

const Exercise = z.strictObject({
  id: Id.regex(/^ex\./),
  type: z.enum(["choice", "free_text", "speech"]),
  objective: Id,
  components: z.array(Id).min(1),
  strength: z.enum(["recognition", "guided", "free", "transfer"]),
  prompt_en: PlainText,
  support_pt: PlainText.optional(),
  options: z
    .array(z.strictObject({ id: z.string().regex(/^[a-z]$/), text: PlainText }))
    .min(2)
    .optional(),
  hint_pt: PlainText.optional(),
  explain_pt: PlainText.optional(),
  grading: z.strictObject({
    mode: z.enum(["key", "accepted_list", "rubric"]),
    rule: z.enum(["duration", "introduction"]).optional(),
    must_have: z.array(PlainText).optional(),
    accept: z.array(PlainText).min(1),
    notes: PlainText.optional(),
  }),
  status: z.enum(["draft", "ai_reviewed", "pilot", "human_validated", "retired"]),
  review: z.strictObject({
    grammar: PlainText.nullable(),
    naturalness: PlainText.nullable(),
    level: PlainText.nullable(),
    human: PlainText.nullable(),
  }),
});
export type Exercise = z.infer<typeof Exercise>;

export const Lesson = z.strictObject({
  id: Id,
  unit: Unit,
  title: PlainText,
  goal_pt: PlainText,
  minutes: z.int().positive(),
  components: z.array(Id).min(1),
  intro: z.array(
    z.strictObject({
      title_pt: PlainText,
      body_pt: PlainText,
      examples: z.array(z.strictObject({ en: PlainText, pt: PlainText })),
    }),
  ),
  exercises: z.array(Exercise).min(1),
  transfer: z.array(Exercise),
});
export type Lesson = z.infer<typeof Lesson>;
