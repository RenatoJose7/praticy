import type { Campaign, Condition, Interaction, Scene, VarValue } from "./schema.ts";

export type StoryState = {
  scene: string;
  vars: Record<string, VarValue>;
  exposed: string[];
  visited: string[];
  /** Interações já usadas na cena atual. */
  used: string[];
  /** Última interação que respondeu sem sair da cena. */
  last: string | null;
};

export function sceneOf(campaign: Campaign, id: string): Scene {
  const scene = campaign.scenes.find((s) => s.id === id);
  if (!scene) throw new Error("unknown scene");
  return scene;
}

export function holds(condition: Condition, state: StoryState): boolean {
  if ("all" in condition) return condition.all.every((c) => holds(c, state));
  if ("any" in condition) return condition.any.some((c) => holds(c, state));
  if ("not" in condition) return !holds(condition.not, state);
  if ("eq" in condition) return state.vars[condition.eq[0]] === condition.eq[1];
  if ("exposed" in condition) return state.exposed.includes(condition.exposed);
  return state.visited.includes(condition.visited);
}

const add = (list: string[], ...items: string[]) => [...new Set([...list, ...items])].sort();

function enter(campaign: Campaign, state: StoryState, id: string): StoryState {
  const facts = sceneOf(campaign, id).lines.flatMap((l) => l.facts ?? []);
  return {
    ...state,
    scene: id,
    exposed: add(state.exposed, ...facts),
    visited: add(state.visited, id),
    used: [],
    last: null,
  };
}

export function startStory(campaign: Campaign): StoryState {
  const vars = Object.fromEntries(
    Object.entries(campaign.vars).map(([name, values]) => [name, values[0] as VarValue]),
  );
  const empty = { scene: campaign.start, vars, exposed: [], visited: [], used: [], last: null };
  return enter(campaign, empty, campaign.start);
}

/** Só o que está disponível. O que está bloqueado nunca sai daqui. */
export function available(campaign: Campaign, state: StoryState): Interaction[] {
  return sceneOf(campaign, state.scene).interactions.filter(
    (a) => !state.used.includes(a.id) && (!a.when || holds(a.when, state)),
  );
}

/** Pura e determinística. `null` quando a ação não está disponível. */
export function act(campaign: Campaign, state: StoryState, id: string): StoryState | null {
  const action = available(campaign, state).find((a) => a.id === id);
  if (!action) return null;
  const next: StoryState = {
    ...state,
    vars: { ...state.vars },
    exposed: add(state.exposed, ...(action.say ?? []).flatMap((l) => l.facts ?? [])),
    used: add(state.used, id),
    last: action.say ? id : null,
  };
  for (const effect of action.effects ?? []) {
    if ("set" in effect) next.vars[effect.set[0]] = effect.set[1];
    else next.exposed = add(next.exposed, effect.expose);
  }
  return action.goto ? enter(campaign, next, action.goto) : next;
}

/** Aqui a história se divide: há escolhas que levam a lugares diferentes. */
export const isFork = (campaign: Campaign, state: StoryState) =>
  new Set(available(campaign, state).flatMap((a) => a.goto ?? [])).size > 1;

export const isEnded = (campaign: Campaign, state: StoryState) =>
  sceneOf(campaign, state.scene).ending;
