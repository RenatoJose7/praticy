import {
  ActionRequest,
  type ActionResult,
  LookupRequest,
  RewindRequest,
  type SceneView,
  type StoryCard,
} from "@praticy/contracts";
import type { NewEvent, Playthrough } from "@praticy/database";
import { StoreError } from "@praticy/database";
import { checkDuration } from "@praticy/learning-engine";
import {
  act,
  available,
  type Campaign,
  isEnded,
  isFork,
  type StoryState,
  sceneOf,
  startStory,
  viewOf,
} from "@praticy/narrative-engine";
import type { Hono, MiddlewareHandler } from "hono";
import { z } from "zod";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { component, makeEvent, toNotes } from "./events.ts";
import { idempotencyKey, readBody } from "./http.ts";
import type { SessionEnv } from "./session.ts";

/** O que fica guardado: o ponto atual e as conversas em que a história se dividiu. */
type Saved = StoryState & { forks?: StoryState[] };
const split = ({ forks = [], ...state }: Saved) => ({ state, forks });

const OpenRequest = z.strictObject({ restart: z.boolean() });
/** Código opaco (learning-events, regra 3): identifica a situação sem contar a cena. */
const contextOf = (campaign: Campaign, place: string) => `ctx_${campaign.id}_${place}`;

function eventsFor(campaign: Campaign, place: string, text: string, key: string): NewEvent[] {
  const contextKey = contextOf(campaign, place);
  const at = new Date().toISOString();
  return checkDuration(text).map((finding) =>
    makeEvent(
      {
        type: finding.ok ? "language.used_correctly" : "language.error_detected",
        source: {
          app: "stories",
          feature: "write",
          refId: contextKey,
          contentVersion: campaign.version,
        },
        idempotencyKey: `${key}:${finding.component}:${finding.ok ? "ok" : "erro"}`,
        targets: [component(finding.component)],
        skill: "writing",
        outcome: finding.ok ? "success" : "failure",
        evidence: {
          strength: "free",
          helpUsed: [],
          classifier: "rule",
          confidence: finding.confidence,
        },
        contextKey,
      },
      at,
    ),
  );
}

export function storyRoutes(
  api: Hono<SessionEnv>,
  deps: AppDeps,
  account: MiddlewareHandler<SessionEnv>,
): void {
  const { store, content } = deps;

  async function load(userId: string, id: string, key: string) {
    if (!z.uuid().safeParse(id).success) throw new ApiError("NOT_FOUND");
    const play = await store.readPlaythrough(userId, id, key);
    if (!play) throw new ApiError("NOT_FOUND");
    const campaign = content.campaigns.find((c) => c.id === play.campaignId);
    // Partida de uma versão que não existe mais: melhor recomeçar que continuar errado.
    if (campaign?.version !== play.version) throw new ApiError("CONTENT_WITHDRAWN");
    return { play, campaign, ...split(play.state as Saved) };
  }
  const show = (
    campaign: Campaign,
    play: Playthrough,
    state: StoryState,
    forks: StoryState[],
  ): SceneView => ({
    playthroughId: play.id,
    revision: play.revision,
    ...viewOf(campaign, state),
    ...(isEnded(campaign, state)
      ? {
          rewind: forks.map((fork, point) => {
            const { time, lines } = sceneOf(campaign, fork.scene);
            const line = (lines.find((l) => l.speaker) ?? lines[0])?.text as string;
            return { point, ...(time ? { time } : {}), line };
          }),
        }
      : {}),
  });

  api.get("/stories", account, async (c) => {
    const plays = await store.listPlaythroughs(c.get("account").id);
    const has = (id: string, status: string) =>
      plays.some((p) => p.campaignId === id && p.status === status);
    return c.json(
      // Do nível mais fácil ao mais difícil; dentro do nível, na ordem do conteúdo.
      [...content.campaigns]
        .sort((a, b) => a.level.localeCompare(b.level))
        .map(
          (s): StoryCard => ({
            id: s.id,
            title: s.title,
            premisePt: s.premise_pt,
            genres: s.genres,
            level: s.level,
            minutes: s.minutes,
            contentNotes: s.content_notes,
            pose: s.pose ?? "bubble",
            draft: s.status === "draft",
            progress: has(s.id, "playing") ? "playing" : has(s.id, "finished") ? "finished" : "new",
          }),
        ),
    );
  });

  api.post("/stories/:id/playthroughs", account, async (c) => {
    const { restart } = await readBody(c, OpenRequest);
    const campaign = content.campaigns.find((s) => s.id === c.req.param("id"));
    if (!campaign) throw new ApiError("NOT_FOUND");
    const id = await store.openPlaythrough(c.get("account").id, {
      campaignId: campaign.id,
      version: campaign.version,
      state: startStory(campaign),
      restart,
    });
    return c.json({ id }, 201);
  });

  api.get("/playthroughs/:id/view", account, async (c) => {
    const { play, campaign, state, forks } = await load(c.get("account").id, c.req.param("id"), "");
    return c.json(show(campaign, play, state, forks));
  });

  /** Depois do fim, recomeça de uma conversa por onde a pessoa já passou. */
  api.post("/playthroughs/:id/rewind", account, async (c) => {
    const { point } = await readBody(c, RewindRequest);
    const userId = c.get("account").id;
    const { campaign, state, forks } = await load(userId, c.req.param("id"), "");
    const back = forks[point];
    if (!back || !isEnded(campaign, state)) throw new ApiError("NOT_FOUND");
    const id = await store.openPlaythrough(userId, {
      campaignId: campaign.id,
      version: campaign.version,
      state: { ...back, forks: forks.slice(0, point) } satisfies Saved,
      restart: true,
    });
    return c.json({ id }, 201);
  });

  api.post("/playthroughs/:id/actions", account, async (c) => {
    const userId = c.get("account").id;
    const key = idempotencyKey(c);
    const input = await readBody(c, ActionRequest);
    const { play, campaign, state, forks } = await load(userId, c.req.param("id"), key);
    const notes = input.text ? toNotes(checkDuration(input.text)) : [];
    if (play.replayed)
      return c.json({ view: show(campaign, play, state, forks), notes } satisfies ActionResult);
    if (play.revision !== input.revision) throw new ApiError("REVISION_CONFLICT");

    const action = available(campaign, state).find((a) => a.id === input.interactionId);
    const next = act(campaign, state, input.interactionId);
    if (!action || !next || (action.kind === "write") !== Boolean(input.text))
      throw new ApiError("VALIDATION_FAILED");
    const passed =
      next.scene !== state.scene && isFork(campaign, state) ? [...forks, state] : forks;
    const events =
      input.text && action.rule
        ? eventsFor(campaign, `${state.scene}${action.id}`, input.text, key)
        : [];
    try {
      const revision = await store.commitAction(userId, {
        id: play.id,
        revision: input.revision,
        key,
        payload: { action: action.id, ...(input.text ? { text: input.text } : {}) },
        state: { ...next, forks: passed } satisfies Saved,
        finished: isEnded(campaign, next),
        events,
      });
      const view = show(campaign, { ...play, revision }, next, passed);
      return c.json({ view, notes: action.rule ? notes : [] } satisfies ActionResult);
    } catch (error) {
      if (error instanceof StoreError && ["conflict", "not_found"].includes(error.reason))
        throw new ApiError("REVISION_CONFLICT");
      throw error;
    }
  });

  api.post("/playthroughs/:id/lookups", account, async (c) => {
    const { gloss } = await readBody(c, LookupRequest);
    const userId = c.get("account").id;
    const { play, campaign, state } = await load(userId, c.req.param("id"), "");
    const found = viewOf(campaign, state).glosses[gloss];
    if (!found) throw new ApiError("NOT_FOUND");
    const contextKey = contextOf(campaign, state.scene);
    await store.recordEvents(userId, [
      makeEvent({
        type: "lexicon.lookup",
        source: {
          app: "stories",
          feature: "dictionary",
          refId: contextKey,
          contentVersion: campaign.version,
        },
        idempotencyKey: `${play.id}:${state.scene}:${gloss}`,
        targets: [{ kind: "sense", id: `sense:${found.term.replaceAll(" ", "-")}` }],
        skill: "reading",
        evidence: { strength: "contact", helpUsed: [], classifier: "rule", confidence: 1 },
        contextKey,
      }),
    ]);
    return c.body(null, 204);
  });
}
