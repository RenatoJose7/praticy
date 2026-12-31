import { createSimulatedProvider, type Provider } from "@praticy/ai-gateway";
import type { ReviewReply, SceneView, WritingReview } from "@praticy/contracts";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { startTestApp } from "./helpers.ts";

const REVIEW: WritingReview = {
  verdict: "small_fixes",
  corrected: "I'm a designer.",
  commentPt: "Quase lá.",
  notes: [
    { excerpt: "am designer", suggestion: "am a designer", explanationPt: "Falta o artigo." },
  ],
};
const generate = vi.fn<Provider["generate"]>(
  createSimulatedProvider({ writing: () => REVIEW }).generate,
);
let t: Awaited<ReturnType<typeof startTestApp>>;
type Person = Awaited<ReturnType<(typeof t)["newAccount"]>>;
beforeAll(async () => {
  t = await startTestApp({ ai: { model: "simulado", noTraining: true, generate } });
}, 60_000);
afterAll(() => t.db.close());

const json = async <T>(res: Response | Promise<Response>) => (await (await res).json()) as T;
const setAccess = (who: Person, access: "none" | "paid") =>
  t.db.query("update public.profile set ai_access = $2 where id = $1", [who.id, access]);
const play = (who: Person, view: SceneView, id: string, text?: string) =>
  json<{ view: SceneView }>(
    who.send(
      "POST",
      `/playthroughs/${view.playthroughId}/actions`,
      { revision: view.revision, interactionId: id, ...(text ? { text } : {}) },
      { "idempotency-key": crypto.randomUUID() },
    ),
  ).then((r) => r.view);
async function open(who: Person): Promise<SceneView> {
  const { id } = await json<{ id: string }>(
    who.send("POST", "/stories/demo-episode/playthroughs", { restart: true }),
  );
  return json(who.send("GET", `/playthroughs/${id}/view`));
}
/** Sempre a última opção, até escrever ou acabar. */
async function advance(who: Person, view: SceneView, stop: (v: SceneView) => boolean) {
  let now = view;
  for (let i = 0; i < 60 && !stop(now); i++) {
    const next = now.interactions.at(-1) as SceneView["interactions"][number];
    now = await play(who, now, next.id, next.kind === "write" ? "Good night." : undefined);
  }
  expect(stop(now)).toBe(true);
  return now;
}

describe("correção por IA", () => {
  const EXERCISE = {
    kind: "exercise",
    exerciseId: "ex.b1.u02.l01.e06",
    text: "I am designer. Write to me at eu@example.test",
  };

  it("corrige a aula sem mandar quem escreveu nem mexer no progresso", async () => {
    const who = await t.newAccount("ia@example.test");
    const freeText = t.deps.content.lessons
      .flatMap((l) => [...l.exercises, ...l.transfer])
      .find((e) => e.grading.mode === "rubric");
    const reply = await json<ReviewReply>(
      who.send("POST", "/writing/feedback", { ...EXERCISE, exerciseId: freeText?.id }),
    );
    expect(reply).toEqual({ review: REVIEW });
    const sent = JSON.stringify(generate.mock.calls.at(-1)?.[0].input);
    expect(sent).toContain("I am designer");
    expect(sent).not.toMatch(new RegExp(`example\\.test|${who.id}`));
    expect(await t.deps.store.readOwnEvents({ userId: who.id, accessToken: "" })).toEqual([]);
    expect(JSON.stringify(t.logs)).not.toContain("I am designer");
  });

  it("na história, só corrige cena já vista e não manda segredo", async () => {
    const who = await t.newAccount("ia-historia@example.test");
    const start = await open(who);
    const target = await advance(who, start, (v) => v.interactions.some((a) => a.kind === "write"));
    const write = target.interactions.find((a) => a.kind === "write")?.id;
    const body = (playthroughId: string) => ({
      kind: "story",
      playthroughId,
      sceneId: target.sceneId,
      interactionId: write,
      text: "I am designer.",
    });
    expect(await json(who.send("POST", "/writing/feedback", body(target.playthroughId)))).toEqual({
      review: REVIEW,
    });
    const sent = JSON.stringify(generate.mock.calls.at(-1)?.[0].input);
    for (const secret of t.deps.content.campaigns[0]?.secrets ?? [])
      expect(sent).not.toContain(secret.text);
    const fresh = await open(who);
    expect((await who.send("POST", "/writing/feedback", body(fresh.playthroughId))).status).toBe(
      404,
    );
    const other = await t.newAccount("ia-outra@example.test");
    expect((await other.send("POST", "/writing/feedback", body(fresh.playthroughId))).status).toBe(
      404,
    );
  });

  it("sem acesso, sem conta ou acima do teto do dia, a OpenAI não é chamada", async () => {
    const id = t.deps.content.lessons
      .flatMap((l) => [...l.exercises, ...l.transfer])
      .find((e) => e.type === "free_text")?.id;
    const body = { ...EXERCISE, exerciseId: id };
    const guest = await t.newAccount("sem-ia@example.test");
    await setAccess(guest, "none");
    generate.mockClear();
    expect(await json(guest.send("POST", "/writing/feedback", body))).toEqual({
      review: null,
      reason: "not_available",
    });
    expect((await t.browser().send("POST", "/writing/feedback", body)).status).toBe(401);
    expect(generate).not.toHaveBeenCalled();
    await setAccess(guest, "paid");
    const send = (who: Person) => json<ReviewReply>(who.send("POST", "/writing/feedback", body));
    const spent = { review: null, reason: "quota_exhausted" };
    for (let i = 0; i < 10; i++) expect(await send(guest)).toEqual({ review: REVIEW });
    expect(await send(guest)).toEqual(spent);
    expect(generate).toHaveBeenCalledTimes(10);
    // O limite é de cada um: outra pessoa continua, até o teto do site.
    const next = await t.newAccount("ia-vizinha@example.test");
    expect(await send(next)).toEqual({ review: REVIEW });
    await t.db.query("update public.rate_limit set hits = 300 where hits > 10");
    expect(await send(next)).toEqual(spent);
    expect(generate).toHaveBeenCalledTimes(11);
  });
});

describe("voltar a uma conversa", () => {
  it("só depois do fim, só a própria, e de lá a história segue", async () => {
    const who = await t.newAccount("volta@example.test");
    const start = await open(who);
    expect(start.rewind).toBeUndefined();
    const rewind = (person: Person, id: string, point: number) =>
      person.send("POST", `/playthroughs/${id}/rewind`, { point });
    expect((await rewind(who, start.playthroughId, 0)).status).toBe(404);

    const end = await advance(who, start, (v) => v.ended);
    expect(end.rewind?.length).toBeGreaterThan(0);
    const last = end.rewind?.at(-1)?.point as number;
    expect((await rewind(who, end.playthroughId, last + 1)).status).toBe(404);
    const other = await t.newAccount("volta-outra@example.test");
    expect((await rewind(other, end.playthroughId, last)).status).toBe(404);

    const { id } = await json<{ id: string }>(rewind(who, end.playthroughId, last));
    const back = await json<SceneView>(who.send("GET", `/playthroughs/${id}/view`));
    expect(back.ended).toBe(false);
    const again = await advance(who, back, (v) => v.ended);
    expect(again.rewind?.length).toBeGreaterThanOrEqual(last + 1);
  });
});
