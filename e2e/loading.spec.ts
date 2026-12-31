import { enter, expect, expectAccessible, test } from "./site.ts";

test("enquanto carrega, os blocos ocupam o lugar da tela", async ({ page, site }, info) => {
  await enter(page, site, `blocos-${info.project.name}@example.test`);
  let release = () => {};
  const held = new Promise<void>((done) => {
    release = done;
  });
  // A conta responde; o conteúdo fica preso até o teste soltar.
  await page.route(/api\/v1\/(study|lessons|stories)/, async (route) => {
    await held;
    await route.continue();
  });

  await page.goto(`${site.origin}/academy/`);
  await expect(page.getByRole("status")).toHaveText("Carregando seu dia");
  await expect(page.getByRole("link", { name: "Conta", exact: true })).toBeVisible();
  await expectAccessible(page);

  await page.goto(`${site.origin}/academy/aula/lesson.b1.u02.l01`);
  await expect(page.getByRole("status")).toHaveText("Carregando a aula");
  await page.goto(`${site.origin}/stories/`);
  await expect(page.getByRole("status")).toHaveText("Carregando as histórias");
  await expectAccessible(page);

  release();
  await expect(page.getByRole("heading", { name: "The Late Desk" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
});
