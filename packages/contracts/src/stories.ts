import { z } from "zod";

export type StoryToken = { text: string; gloss?: string };
export type StoryLine = { speaker?: string; tokens: StoryToken[]; simple?: StoryToken[] };
export type InteractionKind = "choice" | "examine" | "write";

/** Lugares do saguão. As coordenadas ficam no desenho do mapa. */
export const MAP_PLACES = ["desk", "box", "board", "lift", "hall"] as const;
export type MapPlace = (typeof MAP_PLACES)[number];
/** Só quem e o que está visível na cena atual. */
export type SceneMap = {
  people: { look: number; name: string; at: MapPlace }[];
  box: boolean;
  /** Saguão ou a festa em outro andar. */
  party: boolean;
  /** Onde cada ação disponível acontece. */
  targets: Record<string, { at: MapPlace; label: string }>;
};

/** O que o jogador pode ver agora. Nada bloqueado, nenhum destino. */
export type SceneView = {
  playthroughId: string;
  revision: number;
  campaignId: string;
  title: string;
  sceneId: string;
  time?: string;
  lines: StoryLine[];
  reply?: { label: string; kind: InteractionKind; lines: StoryLine[] };
  /** `en` só existe nas expressões; palavra solta tem só a tradução. */
  glosses: Record<string, { term: string; pt: string; en?: string }>;
  /** Música que se ouve na cena: abafada, pelo teto, ou no mesmo ambiente. */
  music?: SceneMusic;
  map?: SceneMap;
  /** Só no fim. */
  rewind?: RewindPoint[];
  interactions: { id: string; kind: InteractionKind; label: StoryToken[]; hintPt?: string }[];
  ended: boolean;
};
export const SCENE_MUSIC = ["faint", "above", "here"] as const;
export type SceneMusic = (typeof SCENE_MUSIC)[number];

export type LanguageNote = {
  component: string;
  excerpt: string;
  suggestion: string;
  explanationPt: string;
};
export type ActionResult = { view: SceneView; notes: LanguageNote[] };

export const STORY_POSES = ["bubble", "pencil", "lantern"] as const;
export type StoryPose = (typeof STORY_POSES)[number];
/** Conversa em que a história se dividiu e à qual dá para voltar depois do fim. */
export type RewindPoint = { point: number; time?: string; line: string };

export type StoryCard = {
  id: string;
  title: string;
  premisePt: string;
  genres: string[];
  level: string;
  minutes: number;
  contentNotes: string[];
  /** Pose do personagem na capa. */
  pose: StoryPose;
  draft: boolean;
  progress: "new" | "playing" | "finished";
};

export const ActionRequest = z.strictObject({
  revision: z.int().min(0),
  interactionId: z.string().max(16),
  text: z.string().trim().min(1).max(500).optional(),
});
export type ActionRequest = z.infer<typeof ActionRequest>;
export const LookupRequest = z.strictObject({ gloss: z.string().max(40) });
export const RewindRequest = z.strictObject({ point: z.int().min(0).max(50) });
