import type { MapPlace, SceneMap, SceneView, StoryLine, StoryToken } from "@praticy/contracts";
import { available, type StoryState, sceneOf } from "./engine.ts";
import type { Campaign, Gloss, Line } from "./schema.ts";

const matchers = new WeakMap<Gloss[], { pattern: RegExp; byForm: Map<string, string> }>();
function matcherFor(glossary: Gloss[]) {
  let found = matchers.get(glossary);
  if (!found) {
    const byForm = new Map(glossary.flatMap((g) => g.forms.map((f) => [f.toLowerCase(), g.id])));
    // Mais longa primeiro: a expressão ganha da palavra solta.
    const forms = [...byForm.keys()]
      .sort((a, b) => b.length - a.length)
      .map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const pattern = forms.length
      ? new RegExp(`(?<![\\w'])(?:${forms.join("|")})(?![\\w])`, "gi")
      : /(?!)/g;
    found = { pattern, byForm };
    matchers.set(glossary, found);
  }
  return found;
}

/** Marca expressões inteiras do glossário. Sem IA. */
export function annotate(text: string, glossary: Gloss[]): StoryToken[] {
  const { pattern, byForm } = matcherFor(glossary);
  const tokens: StoryToken[] = [];
  let at = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > at) tokens.push({ text: text.slice(at, match.index) });
    tokens.push({ text: match[0], gloss: byForm.get(match[0].toLowerCase()) as string });
    at = match.index + match[0].length;
  }
  if (at < text.length) tokens.push({ text: text.slice(at) });
  return tokens;
}

/** Palavra de um texto, com a contração inteira: "I've" é uma só. */
export const WORD = /[A-Za-z]+(?:['’][A-Za-z]+)?/g;
export const wordKey = (word: string) => word.toLowerCase().replace("’", "'");

/** O que não é expressão do glossário vira palavra solta, com a tradução do dicionário. */
function withWords(tokens: StoryToken[], lexicon: Record<string, string> = {}): StoryToken[] {
  return tokens.flatMap((token) => {
    if (token.gloss) return [token];
    const parts: StoryToken[] = [];
    let at = 0;
    for (const { 0: word, index } of token.text.matchAll(WORD)) {
      if (!Object.hasOwn(lexicon, wordKey(word))) continue;
      if (index > at) parts.push({ text: token.text.slice(at, index) });
      parts.push({ text: word, gloss: `w:${wordKey(word)}` });
      at = index + word.length;
    }
    if (at < token.text.length) parts.push({ text: token.text.slice(at) });
    return parts;
  });
}

const PLACE_LABELS: Record<MapPlace, string> = {
  desk: "The desk",
  box: "The box",
  board: "The notice board",
  lift: "The lift",
  hall: "The hall",
};
function mapOf(campaign: Campaign, state: StoryState): SceneMap | undefined {
  const stage = campaign.stage?.[state.scene];
  if (!stage) return undefined;
  const people = stage.people.map((p) => ({
    look: p.look,
    name: campaign.speakers[p.speaker] as string,
    at: p.at,
  }));
  return {
    people,
    box: stage.box,
    party: stage.party ?? false,
    targets: Object.fromEntries(
      available(campaign, state).map((a) => {
        const at = stage.actions[a.id] as MapPlace;
        return [a.id, { at, label: people.find((p) => p.at === at)?.name ?? PLACE_LABELS[at] }];
      }),
    ),
  };
}

/** O único recorte da história que pode sair do servidor. */
export function viewOf(
  campaign: Campaign,
  state: StoryState,
): Omit<SceneView, "playthroughId" | "revision"> {
  const scene = sceneOf(campaign, state.scene);
  const read = (text: string) => withWords(annotate(text, campaign.glossary), campaign.lexicon);
  const line = (l: Line): StoryLine => ({
    ...(l.speaker ? { speaker: campaign.speakers[l.speaker] as string } : {}),
    tokens: read(l.text),
    ...(l.simple ? { simple: read(l.simple) } : {}),
  });
  const lines = scene.lines.map(line);
  const last = scene.interactions.find((a) => a.id === state.last);
  const reply = last?.say
    ? { label: last.label, kind: last.kind, lines: last.say.map(line) }
    : undefined;
  const map = mapOf(campaign, state);
  const interactions = available(campaign, state).map((a) => ({
    id: a.id,
    kind: a.kind,
    label: read(a.label),
    ...(a.hint_pt ? { hintPt: a.hint_pt } : {}),
  }));
  const used = new Set(
    [...lines, ...(reply?.lines ?? [])]
      .flatMap((l) => [...l.tokens, ...(l.simple ?? [])])
      .concat(interactions.flatMap((a) => a.label))
      .flatMap((t) => t.gloss ?? []),
  );
  return {
    campaignId: campaign.id,
    title: campaign.title,
    sceneId: scene.id,
    ...(scene.time ? { time: scene.time } : {}),
    lines,
    ...(reply ? { reply } : {}),
    ...(scene.music ? { music: scene.music } : {}),
    glosses: Object.fromEntries([
      ...campaign.glossary
        .filter((g) => used.has(g.id))
        .map((g) => [g.id, { term: g.forms[0] as string, pt: g.pt, en: g.en }]),
      ...[...used]
        .filter((id) => id.startsWith("w:"))
        .map((id) => [id, { term: id.slice(2), pt: campaign.lexicon?.[id.slice(2)] as string }]),
    ]),
    ...(map ? { map } : {}),
    interactions,
    ended: scene.ending,
  };
}
