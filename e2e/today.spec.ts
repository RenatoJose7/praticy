import { enter, expect, expectAccessible, test } from "./site.ts";

test("Hoje: três colunas no computador, uma no celular, sem nada por cima de nada", async ({
  page,
  site,
}, info) => {
  await enter(page, site, `hoje-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/academy/`);
  const profile = page.getByRole("region", { name: "Seu perfil" });
  const next = page.getByRole("region", { name: "Próximo passo" });
  const news = page.getByRole("region", { name: "Novidades" });
  await expect(profile.getByRole("heading", { name: "Ana" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Late Desk" })).toBeVisible();
  await expect(profile.getByText("Etapa 1 · 0 de 100 XP")).toBeVisible();
  await expect(profile.getByText("Ainda não disponível")).toBeVisible();

  const boxOf = async (part: typeof profile) =>
    (await part.boundingBox()) as { x: number; y: number; width: number; height: number };
  const widths = info.project.name === "computador" ? [1024, 1280, 1600] : [null];
  for (const width of widths) {
    if (width) await page.setViewportSize({ width, height: 800 });
    const [left, center, right] = [await boxOf(profile), await boxOf(next), await boxOf(news)];
    if (width) {
      expect(left.x + left.width).toBeLessThan(center.x);
      expect(center.x + center.width).toBeLessThan(right.x);
    } else {
      expect(left.y + left.height).toBeLessThan(center.y);
      expect(center.y + center.height).toBeLessThan(right.y);
    }
    // Nada do perfil passa da coluna dele: a semana já ficou atrás da aula uma vez.
    const outside = await profile.evaluate((part) => {
      const edge = part.getBoundingClientRect().right + 0.5;
      return [...part.querySelectorAll("li, p, a, h2, dt, dd, svg")]
        .filter((e) => e.getBoundingClientRect().right > edge)
        .map((e) => e.outerHTML.slice(0, 120));
    });
    expect(outside).toEqual([]);
    await expectAccessible(page);
  }
  // Só o centro rola: as laterais e o menu não saem do lugar, nem no fim da página.
  if (info.project.name === "computador") {
    await page.setViewportSize({ width: 1280, height: 800 });
    const menu = page.getByRole("navigation", { name: "Aplicações" });
    const places = async () => [
      (await boxOf(profile)).y,
      (await boxOf(news)).y,
      (await boxOf(menu)).y,
    ];
    const before = await places();
    const center = (await boxOf(next)).y;
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(async () => (await boxOf(next)).y).toBeLessThan(center - 300);
    expect(await places()).toEqual(before);
    await page.evaluate(() => scrollTo(0, 0));
  }

  // Nível sem aula aparece trancado, com cenário, e nada nele abre.
  const path = page.getByRole("region", { name: "Seu caminho" });
  for (const name of [
    "Básico (A2), ainda sem aula",
    "Intermediário avançado (B2), ainda sem aula",
  ]) {
    await path.getByRole("button", { name }).click();
    await expect(path.getByText("Nível ainda não disponível")).toBeVisible();
    await expect(path.getByRole("link")).toHaveCount(0);
    await expectAccessible(page);
  }
  await path.getByRole("button", { name: "Do zero (A1)" }).click();
  await expect(path.getByText("2. Pessoas e família (ainda não disponível)")).toBeVisible();

  await news.getByRole("link", { name: "Avise um erro" }).click();
  await expect(page).toHaveURL(/\/avisar$/);
});
