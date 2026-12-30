import { act, available, isEnded, type StoryState, startStory } from "./engine.ts";
import type { Campaign, Condition, Line } from "./schema.ts";
import { viewOf } from "./view.ts";

const MAX_STATES = 200_000;

function reads(condition: Condition | undefined): Condition[] {
  if (!condition) return [];
  if ("all" in condition) return condition.all.flatMap(reads);
  if ("any" in condition) return condition.any.flatMap(reads);
  if ("not" in condition) return reads(condition.not);
  return [condition];
}
const details = (text: string) =>
  (text.match(/\d+|\b[A-Z][a-z]+\b/g) ?? []).filter((w, i) => /\d/.test(w) || i > 0);

/**
 * Prova a estrutura, não a qualidade da história. As mensagens usam só IDs opacos:
 * podem aparecer na tela sem contar nada do enredo.
 */
export function validateCampaign(campaign: Campaign): { problems: string[]; states: number } {
  const problems = new Set<string>();
  const scenes = new Map(campaign.scenes.map((s) => [s.id, s]));
  const facts = new Set(campaign.facts);
  if (scenes.size !== campaign.scenes.length) problems.add("cena com ID repetido");
  if (!scenes.has(campaign.start)) return { problems: ["cena inicial inexistente"], states: 0 };

  const chances = new Map<string, Set<string>>();
  const checkLine = (line: Line, where: string) => {
    if (line.speaker && !campaign.speakers[line.speaker])
      problems.add(`${where}: personagem inexistente`);
    for (const fact of line.facts ?? []) {
      if (!facts.has(fact)) problems.add(`${where}: fato inexistente`);
      chances.set(fact, (chances.get(fact) ?? new Set()).add(where));
    }
    if (line.simple && line.facts?.length)
      for (const word of details(line.text))
        if (!line.simple.includes(word)) problems.add(`${where}: versão simples perdeu um dado`);
  };
  for (const scene of campaign.scenes) {
    for (const line of scene.lines) checkLine(line, scene.id);
    if (scene.ending !== (scene.interactions.length === 0))
      problems.add(`${scene.id}: final não tem ações, e só final não tem`);
    if (new Set(scene.interactions.map((a) => a.id)).size !== scene.interactions.length)
      problems.add(`${scene.id}: ação com ID repetido`);
    for (const action of scene.interactions) {
      const where = `${scene.id}/${action.id}`;
      for (const line of action.say ?? []) checkLine(line, where);
      if (action.goto && !scenes.has(action.goto)) problems.add(`${where}: destino inexistente`);
      if (action.rule && action.kind !== "write") problems.add(`${where}: regra só em escrita`);
      for (const effect of action.effects ?? []) {
        if ("expose" in effect && !facts.has(effect.expose))
          problems.add(`${where}: fato inexistente`);
        if ("set" in effect && !campaign.vars[effect.set[0]]?.includes(effect.set[1]))
          problems.add(`${where}: valor inexistente`);
      }
      for (const c of reads(action.when)) {
        if ("exposed" in c && !facts.has(c.exposed)) problems.add(`${where}: fato inexistente`);
        if ("visited" in c && !scenes.has(c.visited)) problems.add(`${where}: cena inexistente`);
        if ("eq" in c && !campaign.vars[c.eq[0]]?.includes(c.eq[1]))
          problems.add(`${where}: valor inexistente`);
      }
    }
  }
  for (const [id, stage] of Object.entries(campaign.stage ?? {})) {
    const actions = scenes.get(id)?.interactions.map((a) => a.id) ?? [];
    if ([...actions].sort().join() !== Object.keys(stage.actions).sort().join())
      problems.add(`${id}: o mapa não cobre exatamente as ações da cena`);
    if (stage.people.some((p) => !campaign.speakers[p.speaker]))
      problems.add(`${id}: personagem inexistente no mapa`);
    if (new Set(stage.people.map((p) => p.at)).size !== stage.people.length)
      problems.add(`${id}: duas pessoas no mesmo lugar do mapa`);
  }
  for (const fact of campaign.decisive)
    if ((chances.get(fact)?.size ?? 0) < 2)
      problems.add("fato decisivo com menos de duas oportunidades");
  const open = JSON.stringify([campaign.title, campaign.premise_pt, campaign.content_notes]);
  if (campaign.secrets.some((s) => open.includes(s.text))) problems.add("segredo na parte pública");
  if (problems.size) return { problems: [...problems], states: 0 };

  // Exploração de todos os estados alcançáveis.
  const first = startStory(campaign);
  const seen = new Map<string, StoryState>([[JSON.stringify(first), first]]);
  const parents = new Map<string, string[]>();
  const queue = [first];
  const offered = new Set<string>();
  const endings: string[] = [];
  for (let state = queue.shift(); state; state = queue.shift()) {
    const key = JSON.stringify(state);
    const shown = JSON.stringify(viewOf(campaign, state));
    for (const secret of campaign.secrets)
      if (shown.includes(secret.text) && !secret.scenes.includes(state.scene))
        problems.add(`${state.scene}: mostra um segredo antes da hora`);
    if (isEnded(campaign, state)) endings.push(key);
    for (const action of available(campaign, state)) {
      offered.add(`${state.scene}/${action.id}`);
      const next = act(campaign, state, action.id) as StoryState;
      const nextKey = JSON.stringify(next);
      parents.set(nextKey, [...(parents.get(nextKey) ?? []), key]);
      if (seen.has(nextKey)) continue;
      seen.set(nextKey, next);
      queue.push(next);
    }
    if (seen.size > MAX_STATES)
      return { problems: ["estados demais: dividir em capítulos"], states: seen.size };
  }
  const reached = new Set([...seen.values()].map((s) => s.scene));
  for (const scene of campaign.scenes) {
    if (!reached.has(scene.id)) problems.add(`${scene.id}: cena inalcançável`);
    else
      for (const action of scene.interactions)
        if (!offered.has(`${scene.id}/${action.id}`))
          problems.add(`${scene.id}/${action.id}: nunca fica disponível`);
  }
  // De trás para a frente: quem não chega a nenhum final está preso.
  const safe = new Set(endings);
  for (let key = endings.pop(); key; key = endings.pop())
    for (const parent of parents.get(key) ?? [])
      if (!safe.has(parent)) {
        safe.add(parent);
        endings.push(parent);
      }
  for (const [key, state] of seen)
    if (!safe.has(key)) problems.add(`${state.scene}: beco sem saída`);
  return { problems: [...problems], states: seen.size };
}
