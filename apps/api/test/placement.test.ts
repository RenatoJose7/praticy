import type {
  PlacementBlock,
  PlacementLevel,
  PlacementState,
  PlacementStep,
  StudyPlan,
} from "@praticy/contracts";
import { afterAll, beforeAll, expect, it } from "vitest";
import { startTestApp } from "./helpers.ts";

let t: Awaited<ReturnType<typeof startTestApp>>;
type Person = Awaited<ReturnType<(typeof t)["newAccount"]>>;
beforeAll(async () => {
  t = await startTestApp();
}, 60_000);
afterAll(() => t.db.close());

const json = async <T>(res: Response | Promise<Response>) => (await (await res).json()) as T;
const today = (who: Person) => json<StudyPlan>(who.send("GET", "/study/today"));
const answersOf = (level: PlacementLevel, right: boolean) => ({
  level,
  answers: Object.fromEntries(
    t.deps.content.placement
      .find((b) => b.level === level)
      ?.items.map((i) => [i.id, right ? i.answer : null]) ?? [],
  ),
});
const send = (who: Person, blocks: object[], key = crypto.randomUUID()) =>
  who.send("POST", "/placement", { blocks }, { "idempotency-key": key });

it("sobe para o B1, guarda o resultado e muda a ordem das aulas", async () => {
  const ana = await t.newAccount("ana@example.test");
  const before = await today(ana);
  expect(before).toMatchObject({ placement: "pending" });
  expect(before.blocks[0]?.level).toBe("A1");
  const state = await json<PlacementState>(ana.send("GET", "/placement"));
  expect(state).toMatchObject({ first: { level: "A2" }, result: null });

  const a2 = answersOf("A2", true);
  const { block } = await json<{ block: PlacementBlock }>(send(ana, [a2]));
  expect(block.level).toBe("B1");
  // O gabarito nunca sai do servidor.
  expect(JSON.stringify([state, block])).not.toContain('"answer"');

  const key = crypto.randomUUID();
  const blocks = [a2, answersOf("B1", true)];
  const step = await json<PlacementStep>(send(ana, blocks, key));
  expect(step).toMatchObject({ result: { start: "B1", skills: { grammar: { band: "B1+" } } } });
  // Reenviar não grava de novo.
  expect(await json(send(ana, blocks, key))).toEqual(step);
  const { rows } = await t.db.query("select 1 from public.placement where user_id = $1", [ana.id]);
  expect(rows).toHaveLength(1);
  const events = await t.deps.store.readOwnEvents({ userId: ana.id, accessToken: "" });
  expect(events).toMatchObject([{ type: "assessment.completed", targets: [] }]);

  const plan = await today(ana);
  expect(plan).toMatchObject({ placement: "done", start: "B1", wordCount: 0 });
  expect(plan.blocks[0]).toMatchObject({ level: "B1", kind: "lesson" });
  // O convite para começar aparece em uma aula só, e não em todas as do nível.
  expect(plan.blocks.filter((b) => b.reasonPt?.includes("começar por aqui"))).toHaveLength(1);
  expect(plan.completed).toBe(0);
});

it("desce para o A1; refazer vale o mais novo e a exportação leva os dois", async () => {
  const bia = await t.newAccount("bia@example.test");
  await send(bia, [answersOf("A2", false), answersOf("A1", false)]);
  await send(bia, [answersOf("A2", false), answersOf("A1", true)]);
  expect(await json(bia.send("GET", "/placement"))).toMatchObject({
    result: { start: "A1", skills: { vocabulary: { band: "A1-A2" } } },
  });
  const data = await t.deps.store.exportAccount(bia.id);
  expect(data.placements).toHaveLength(2);
});

it("pular vale na conta e não impede de fazer depois", async () => {
  const caio = await t.newAccount("caio@example.test");
  for (let i = 0; i < 2; i++) expect((await caio.send("POST", "/placement/skip")).status).toBe(204);
  expect((await today(caio)).placement).toBe("skipped");
  await send(caio, [answersOf("A2", true), answersOf("B1", false)]);
  expect((await today(caio)).placement).toBe("done");
});

it("recusa bloco fora da ordem, incompleto ou com opção inventada", async () => {
  const davi = await t.newAccount("davi@example.test");
  const a2 = answersOf("A2", true);
  const [id = ""] = Object.keys(a2.answers);
  const { [id]: _, ...missing } = a2.answers;
  for (const blocks of [
    [],
    [answersOf("B1", true)],
    [a2, answersOf("A1", true)],
    [{ level: "A2", answers: missing }],
    [{ level: "A2", answers: { ...a2.answers, [id]: "z" } }],
    [{ level: "A2", answers: { ...missing, "ex.other": "a" } }],
  ])
    expect((await send(davi, blocks)).status).toBe(400);
  expect((await today(davi)).placement).toBe("pending");
});

it("sem a segunda revisão, o teste não aparece", async () => {
  const other = await startTestApp({ content: { ...t.deps.content, placement: [] } });
  const eva = await other.newAccount("eva@example.test");
  expect((await json<StudyPlan>(eva.send("GET", "/study/today"))).placement).toBe("unavailable");
  expect(await json(eva.send("GET", "/placement"))).toEqual({ first: null, result: null });
  expect((await send(eva, [answersOf("A2", true)])).status).toBe(404);
  await other.db.close();
}, 60_000);

it("o tutorial abre uma vez por conta, e repetir o aviso não falha", async () => {
  const [eva, leo] = [
    await t.newAccount("eva@example.test"),
    await t.newAccount("leo@example.test"),
  ];
  expect((await today(eva)).tutorialSeen).toBe(false);
  for (let i = 0; i < 2; i++) expect((await eva.send("POST", "/tutorial/seen")).status).toBe(204);
  expect(await today(eva)).toMatchObject({ tutorialSeen: true, placement: "pending" });
  expect((await today(leo)).tutorialSeen).toBe(false);
});
