import type { SceneView, StudyPlan } from "@praticy/contracts";
import { act, available, startStory, viewOf } from "@praticy/narrative-engine";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { startTestApp } from "./helpers.ts";

let t: Awaited<ReturnType<typeof startTestApp>>;
type Person = Awaited<ReturnType<(typeof t)["newAccount"]>>;
let ana: Person;
beforeAll(async () => {
  t = await startTestApp();
  ana = await t.newAccount("ana@example.test");
}, 60_000);
afterAll(() => t.db.close());

const key = () => ({ "idempotency-key": crypto.randomUUID() });
const json = async <T>(res: Response | Promise<Response>) => (await (await res).json()) as T;
const campaign = () => t.deps.content.campaigns[0] as (typeof t.deps.content.campaigns)[number];

async function open(who: Person, restart = false): Promise<SceneView> {
  const { id } = await json<{ id: string }>(
    who.send("POST", "/stories/demo-episode/playthroughs", { restart }),
  );
  return json(who.send("GET", `/playthroughs/${id}/view`));
}
const play = (who: Person, view: SceneView, id: string, text?: string, headers = key()) =>
  who.send(
    "POST",
    `/playthroughs/${view.playthroughId}/actions`,
    { revision: view.revision, interactionId: id, ...(text ? { text } : {}) },
    headers,
  );
const today = (who: Person) => json<StudyPlan>(who.send("GET", "/study/today"));
const events = (who: Person) => t.deps.store.readOwnEvents({ userId: who.id, accessToken: "" });

/** Passa pelas cenas sempre pela última opção, até poder escrever. */
async function toWriting(who: Person): Promise<SceneView> {
  let view = await open(who, true);
  while (!view.interactions.some((a) => a.kind === "write"))
    view = (
      await json<{ view: SceneView }>(play(who, view, view.interactions.at(-1)?.id as string))
    ).view;
  return view;
}

describe("Stories", () => {
  it("AC-06 e AC-08: sem IA, chega ao fim, e nenhum segredo sai antes da hora", async () => {
    let view = await open(ana);
    const seen: { scene: string; body: string }[] = [];
    for (let i = 0; !view.ended && i < 60; i++) {
      const next = view.interactions[0] as SceneView["interactions"][number];
      const res = await play(ana, view, next.id, next.kind === "write" ? "Hello." : undefined);
      expect(res.status).toBe(200);
      const body = await res.text();
      view = (JSON.parse(body) as { view: SceneView }).view;
      seen.push({ scene: view.sceneId, body });
    }
    expect(view.ended).toBe(true);
    const catalog = await (await ana.send("GET", "/stories")).text();
    for (const secret of campaign().secrets) {
      expect(catalog).not.toContain(secret.text);
      expect(JSON.stringify(t.logs)).not.toContain(secret.text);
      for (const { scene, body } of seen)
        if (!secret.scenes.includes(scene)) expect(body.includes(secret.text), scene).toBe(false);
    }
    const cards = JSON.parse(catalog) as { id: string; progress: string }[];
    expect(cards.find((s) => s.id === campaign().id)?.progress).toBe("finished");
    const total = t.deps.content.campaigns.length;
    const earned = { experience: { stage: 1, current: 50 }, stories: { finished: 1, total } };
    expect(await today(ana)).toMatchObject(earned);
    // Recomeçar não tira o que já foi ganho.
    await open(ana, true);
    expect(await today(ana)).toMatchObject(earned);
  });

  it("a visão não traz destino, condição nem fato", () => {
    const story = campaign();
    const shown = JSON.stringify(viewOf(story, startStory(story)));
    for (const word of ["goto", "when", "facts", "effects", "exposed", "secrets"])
      expect(shown).not.toContain(`"${word}"`);
  });

  it("AC-07: retoma de outro aparelho, e só a primeira ação vale", async () => {
    const view = await open(ana, true);
    const first = view.interactions[0]?.id as string;
    const headers = key();
    const done = await json<{ view: SceneView }>(play(ana, view, first, undefined, headers));
    expect((await open(ana)).revision).toBe(done.view.revision);
    expect(await json(play(ana, view, first, undefined, headers))).toEqual(done);
    const late = await play(ana, view, view.interactions[1]?.id as string);
    expect(late.status).toBe(409);
  });

  it("ação que não está na tela é recusada", async () => {
    const view = await open(ana, true);
    expect((await play(ana, view, "a99")).status).toBe(400);
    expect((await play(ana, view, view.interactions[0]?.id as string, "texto")).status).toBe(400);
  });

  it("uma pessoa não abre a partida da outra", async () => {
    const view = await open(ana);
    const bia = await t.newAccount("bia@example.test");
    const path = `/playthroughs/${view.playthroughId}`;
    expect((await bia.send("GET", `${path}/view`)).status).toBe(404);
    expect((await play(bia, view, view.interactions[0]?.id as string)).status).toBe(404);
  });

  it("AC-02: consultar uma expressão registra só o contato", async () => {
    const leo = await t.newAccount("leo@example.test");
    const view = await open(leo);
    const [gloss] = Object.entries(view.glosses).find(([, g]) => g.term === "figure out") ?? [];
    const path = `/playthroughs/${view.playthroughId}/lookups`;
    expect((await leo.send("POST", path, { gloss })).status).toBe(204);
    await leo.send("POST", path, { gloss });
    expect(await events(leo)).toMatchObject([
      { type: "lexicon.lookup", evidence: { strength: "contact" } },
    ]);
    expect((await leo.send("POST", path, { gloss: "g999" })).status).toBe(404);
    // O painel lembra a palavra consultada e conta o dia, sem criar aula nem domínio.
    const plan = await today(leo);
    expect(plan.words).toEqual([{ term: "figure out", pt: "descobrir, entender" }]);
    expect(plan.wordCount).toBe(1);
    expect(plan.recent).toHaveLength(1);
    expect(plan.completed).toBe(0);
  });
});

describe("da história para a aula", () => {
  it("AC-03 e AC-04: o erro não para a cena, é gravado uma vez e vira sugestão", async () => {
    const rui = await t.newAccount("rui@example.test");
    expect(new Set((await today(rui)).blocks.map((b) => b.kind))).toEqual(new Set(["lesson"]));
    const view = await toWriting(rui);
    const write = view.interactions.find((a) => a.kind === "write")?.id as string;
    const text = "I've been studying English since two years.";
    const headers = key();
    const result = await json<{ view: SceneView; notes: { suggestion: string }[] }>(
      play(rui, view, write, text, headers),
    );
    expect(result.view.sceneId).not.toBe(view.sceneId);
    expect(result.notes).toMatchObject([{ suggestion: "for two years" }]);
    await play(rui, view, write, text, headers);
    const errors = (await events(rui)).filter((e) => e.type === "language.error_detected");
    expect(errors).toHaveLength(1);
    // O texto da pessoa não entra no evento.
    expect(JSON.stringify(errors)).not.toContain("studying");

    const [block] = (await today(rui)).blocks;
    expect(block).toMatchObject({ kind: "suggestion", lessonId: "lesson.b1.u02.l01" });
    expect(block?.reasonPt).toContain("uma vez");
  });
});

describe("Academy", () => {
  const answer = (who: Person, exerciseId: string, text: string, retry = false, headers = key()) =>
    who.send("POST", "/attempts", { exerciseId, response: { kind: "text", text }, retry }, headers);

  it("a aula vai sem gabarito, pista nem explicação", async () => {
    const body = await (await ana.send("GET", "/lessons/lesson.b1.u02.l01")).text();
    for (const word of ["accept", "grading", "hint", "explain"]) expect(body).not.toContain(word);
    expect(JSON.parse(body)).toMatchObject({ level: "B1", draft: false });
  });

  it("guarda onde a pessoa parou: aula ou história, a mais recente", async () => {
    const rui = await t.newAccount("parou@example.test");
    const lesson = "lesson.b1.u02.l01";
    const resumeAt = async () =>
      (await json<{ resumeAt: number }>(rui.send("GET", `/lessons/${lesson}`))).resumeAt;
    expect(await today(rui)).toMatchObject({ resume: null });
    expect(await resumeAt()).toBe(0);
    for (const [id, optionId] of [
      ["ex.b1.u02.l01.e01", "a"],
      ["ex.b1.u02.l01.e02", "b"],
    ]) {
      const response = { kind: "choice", optionId };
      const body = { exerciseId: id, response, retry: false };
      expect((await rui.send("POST", "/attempts", body, key())).status).toBe(200);
    }
    expect((await today(rui)).resume).toMatchObject({
      kind: "lesson",
      lessonId: lesson,
      answered: 2,
    });
    expect(await resumeAt()).toBe(2);
    // Só abrir uma história não passa à frente; escrever nela, sim.
    const view = await toWriting(rui);
    expect((await today(rui)).resume?.kind).toBe("lesson");
    const write = view.interactions.find((a) => a.kind === "write")?.id as string;
    await play(rui, view, write, "I've been studying English since two years.");
    expect((await today(rui)).resume).toMatchObject({ kind: "story", storyId: "demo-episode" });
  });

  it("primeiro a pista, depois a forma; repetir o envio não conta de novo", async () => {
    const id = "ex.b1.u02.l01.e04";
    const headers = key();
    const first = await json(answer(ana, id, "I am work here since two years", false, headers));
    expect(first).toMatchObject({ verdict: "incorrect", hintPt: expect.any(String) });
    expect(first).not.toHaveProperty("model");
    const before = (await events(ana)).length;
    expect(await json(answer(ana, id, "outra coisa", false, headers))).toEqual(first);
    expect(await events(ana)).toHaveLength(before);
    expect(await json(answer(ana, id, "I work here since two years", true))).toMatchObject({
      verdict: "incorrect",
      model: "I've worked here for two years.",
    });
    expect(await json(answer(ana, id, "i’ve been working here for two years"))).toMatchObject({
      verdict: "correct",
    });
  });

  it("todo gabarito passa na própria correção", async () => {
    const { grade } = await import("@praticy/learning-engine");
    for (const lesson of t.deps.content.lessons)
      for (const e of [...lesson.exercises, ...lesson.transfer])
        for (const accepted of e.grading.accept) {
          const response =
            e.type === "choice"
              ? { kind: "choice" as const, optionId: accepted }
              : { kind: "text" as const, text: accepted };
          expect(grade(e.grading, response).verdict, `${e.id}: ${accepted}`).toBe("correct");
          if (e.grading.rule)
            expect(
              grade({ ...e.grading, accept: [] }, response).verdict,
              `${e.id} pela regra: ${accepted}`,
            ).toBe("correct");
        }
  });

  it("sem chave de envio ou com tipo trocado, recusa", async () => {
    expect((await answer(ana, "ex.b1.u02.l01.e04", "x", false, {} as never)).status).toBe(400);
    expect((await answer(ana, "ex.b1.u02.l01.e01", "x")).status).toBe(400);
    expect((await answer(ana, "ex.nada", "x")).status).toBe(404);
  });
});

it("o mapa cobre todas as ações e não mostra segredo antes da hora", async () => {
  const { Stage, validateCampaign } = await import("@praticy/narrative-engine");
  expect(Stage.safeParse(campaign().stage).success).toBe(true);
  expect(validateCampaign(campaign()).problems).toEqual([]);
});

it("o conteúdo da v1 está liberado, e aula com exercício não liberado conta como rascunho", async () => {
  const { isDraftLesson, loadContent } = await import("@praticy/content");
  const { lessons, campaigns, placement } = loadContent({ drafts: false });
  expect([lessons.length, campaigns.length, placement.length]).toEqual([13, 4, 3]);
  const [lesson] = lessons as [(typeof lessons)[number]];
  const [first, ...rest] = lesson.exercises;
  const pending = { ...first, status: "ai_reviewed" } as (typeof lesson.exercises)[number];
  expect(isDraftLesson({ ...lesson, exercises: [pending, ...rest] })).toBe(true);
});

it("toda opção da história pode ser percorrida", () => {
  const story = campaign();
  const start = startStory(story);
  for (const a of available(story, start)) expect(act(story, start, a.id)).not.toBeNull();
});

it("acerto e erro da mesma frase têm o mesmo horário, e a sugestão não some", async () => {
  const bia = await t.newAccount("bia-horario@example.test");
  const view = await toWriting(bia);
  const write = view.interactions.find((a) => a.kind === "write")?.id as string;
  // Relógio que anda 1 ms a cada leitura: o caso raro acontece sempre.
  const real = Date.prototype.toISOString;
  let ticks = 0;
  const clock = vi.spyOn(Date.prototype, "toISOString").mockImplementation(function (this: Date) {
    return real.call(new Date(this.getTime() + ticks++));
  });
  try {
    await play(bia, view, write, "I've been studying English since two years.");
  } finally {
    clock.mockRestore();
  }
  expect((await today(bia)).blocks[0]?.kind).toBe("suggestion");
});
