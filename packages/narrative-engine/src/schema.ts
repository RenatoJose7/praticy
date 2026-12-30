import { MAP_PLACES, SCENE_MUSIC, STORY_POSES } from "@praticy/contracts";
import { z } from "zod";

const Text = z.string().trim().min(1);
/** IDs opacos: vão ao navegador, então não podem descrever o que acontece. */
const Opaque = z.string().regex(/^[a-z]\d{1,4}$/, "ID opaco: uma letra e números");
const Name = z.string().regex(/^[a-z][a-z0-9_]*$/);
const Value = z.union([z.boolean(), z.string(), z.int()]);

export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { eq: [string, z.infer<typeof Value>] }
  | { exposed: string }
  | { visited: string };
export const Condition: z.ZodType<Condition> = z.lazy(() =>
  z.union([
    z.strictObject({ all: z.array(Condition).min(1) }),
    z.strictObject({ any: z.array(Condition).min(1) }),
    z.strictObject({ not: Condition }),
    z.strictObject({ eq: z.tuple([Name, Value]) }),
    z.strictObject({ exposed: Name }),
    z.strictObject({ visited: Opaque }),
  ]),
);
const Effect = z.union([
  z.strictObject({ set: z.tuple([Name, Value]) }),
  z.strictObject({ expose: Name }),
]);

const Line = z.strictObject({
  speaker: Name.optional(),
  facts: z.array(Name).optional(),
  text: Text,
  simple: Text.optional(),
});
const Interaction = z
  .strictObject({
    id: Opaque,
    kind: z.enum(["choice", "examine", "write"]),
    label: Text,
    hint_pt: Text.optional(),
    /** Só para `write`: regra que confere a língua. Nunca muda a história. */
    rule: z.enum(["duration"]).optional(),
    when: Condition.optional(),
    effects: z.array(Effect).optional(),
    goto: Opaque.optional(),
    say: z.array(Line).min(1).optional(),
  })
  .refine((a) => (a.goto === undefined) !== (a.say === undefined), "use `goto` ou `say`");
const Scene = z.strictObject({
  id: Opaque,
  time: Text.optional(),
  music: z.enum(SCENE_MUSIC).optional(),
  lines: z.array(Line).min(1),
  interactions: z.array(Interaction).default([]),
  ending: z.boolean().default(false),
});

const Place = z.enum(MAP_PLACES);
/** Encenação no mapa: quem aparece em cada cena e onde cada ação acontece. */
export const Stage = z.record(
  Opaque,
  z.strictObject({
    people: z.array(z.strictObject({ speaker: Name, look: z.int().min(1), at: Place })),
    box: z.boolean(),
    party: z.boolean().default(false),
    actions: z.record(Opaque, Place),
  }),
);
export type Stage = z.infer<typeof Stage>;

export const Gloss = z.strictObject({
  id: Opaque,
  forms: z.array(Text).min(1),
  pt: Text,
  en: Text,
});
export const CampaignPublic = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  status: z.enum(["draft", "pilot", "retired"]),
  title: Text,
  premise_pt: Text,
  genres: z.array(Text).min(1),
  level: Text,
  minutes: z.int().positive(),
  pose: z.enum(STORY_POSES).default("bubble"),
  content_notes: z.array(Text),
});
export const CampaignWorld = z.strictObject({
  start: Opaque,
  facts: z.array(Name),
  /** Fatos que mudam o final: exigem ao menos duas oportunidades. */
  decisive: z.array(Name).default([]),
  vars: z.record(Name, z.array(Value).min(1)).default({}),
  speakers: z.record(Name, Text),
  secrets: z.array(z.strictObject({ text: Text, scenes: z.array(Opaque).min(1) })),
  scenes: z.array(Scene).min(1),
  glossary: z.array(Gloss),
  stage: Stage.optional(),
  /** Tradução das palavras soltas, comum a todas as histórias. */
  lexicon: z.record(z.string(), Text).optional(),
});
export const Campaign = CampaignPublic.extend(CampaignWorld.shape);

export type Gloss = z.infer<typeof Gloss>;
export type Line = z.infer<typeof Line>;
export type Interaction = z.infer<typeof Interaction>;
export type Scene = z.infer<typeof Scene>;
export type Campaign = z.infer<typeof Campaign>;
export type Effect = z.infer<typeof Effect>;
export type VarValue = z.infer<typeof Value>;
