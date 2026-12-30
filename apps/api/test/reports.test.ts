import type { ProblemReport } from "@praticy/contracts";
import { afterAll, beforeAll, expect, it } from "vitest";
import { startTestApp } from "./helpers.ts";

let t: Awaited<ReturnType<typeof startTestApp>>;
let boss: Awaited<ReturnType<(typeof t)["newAccount"]>>;
beforeAll(async () => {
  t = await startTestApp();
  boss = await t.newAccount("boss@example.test");
  await t.db.query("insert into public.user_role values ($1, 'admin')", [boss.id]);
}, 60_000);
afterAll(() => t.db.close());

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString("base64");
const report = { description: "O botão não responde.", page: "/academy/conta" };
const list = async () =>
  (await (await boss.send("GET", "/admin/reports")).json()) as ProblemReport[];

it("aviso com imagem chega ao painel, que marca como resolvido", async () => {
  const ana = await t.newAccount("ana@example.test");
  const sent = await ana.send("POST", "/reports", { ...report, screenshot: JPEG });
  expect(sent.status).toBe(201);
  const [first] = await list();
  expect(first).toMatchObject({ ...report, hasScreenshot: true, resolved: false });

  const image = await boss.send("GET", `/admin/reports/${first?.id}/screenshot`);
  expect(image.headers.get("content-type")).toBe("image/jpeg");
  expect(Buffer.from(await image.arrayBuffer()).toString("base64")).toBe(JPEG);

  expect((await boss.send("PUT", `/admin/reports/${first?.id}`, { resolved: true })).status).toBe(
    204,
  );
  expect((await list()).find((r) => r.id === first?.id)?.resolved).toBe(true);
});

it("um aviso a cada 3 minutos por conta, mesmo com envios juntos", async () => {
  const bia = await t.newAccount("bia@example.test");
  const both = await Promise.all([
    bia.send("POST", "/reports", report),
    bia.send("POST", "/reports", report),
  ]);
  expect(both.map((r) => r.status).sort()).toEqual([201, 429]);
  const age = (interval: string) =>
    t.db.query(
      "update public.problem_report set created_at = now() - $2::interval where user_id = $1",
      [bia.id, interval],
    );
  await age("2 minutes 50 seconds");
  expect((await bia.send("POST", "/reports", report)).status).toBe(429);
  await age("3 minutes 1 second");
  expect((await bia.send("POST", "/reports", report)).status).toBe(201);
});

it("só a administração lê, e aviso inválido não gasta a vez", async () => {
  const caio = await t.newAccount("caio@example.test");
  for (const bad of [
    { ...report, description: "curto" },
    { ...report, page: "/academy/confirmar#token=segredo" },
    { ...report, page: "https://outro.test/" },
    { ...report, screenshot: Buffer.from("<svg onload=x>").toString("base64") },
    { ...report, screenshot: `/9j/${"A".repeat(700_000)}` },
  ])
    expect((await caio.send("POST", "/reports", bad)).status).toBe(400);
  expect((await caio.send("POST", "/reports", report)).status).toBe(201);

  const id = (await list())[0]?.id;
  expect((await caio.send("GET", "/admin/reports")).status).toBe(403);
  expect((await caio.send("GET", `/admin/reports/${id}/screenshot`)).status).toBe(403);
  expect((await caio.send("PUT", `/admin/reports/${id}`, { resolved: true })).status).toBe(403);
  expect((await t.browser().send("POST", "/reports", report)).status).toBe(401);
  await expect(t.deps.store.listReports(caio.id)).rejects.toMatchObject({ reason: "forbidden" });
});

it("sai junto com os dados da pessoa e vence em 90 dias", async () => {
  const dani = await t.newAccount("dani@example.test");
  await dani.send("POST", "/reports", report);
  const exported = await t.deps.store.exportAccount(dani.id);
  expect(exported.problemReports).toMatchObject([{ description: report.description }]);
  await t.db.query(
    "update public.problem_report set created_at = now() - interval '91 days' where user_id = $1",
    [dani.id],
  );
  await t.deps.store.applyRetention();
  expect((await t.deps.store.exportAccount(dani.id)).problemReports).toEqual([]);
});
