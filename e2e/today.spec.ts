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
  // Quem ainda não fez o teste recebe uma história do nível mais fácil.
  await expect(page.getByRole("heading", { name: "Soup for Six" })).toBeVisible();
  await expect(profile.getByText("Etapa 1")).toBeVisible();
  await expect(profile.getByText("0 de 100 XP")).toBeVisible();
  await expect(
    profile.getByText("Faltam 50 XP para esta roupa").filter({ visible: true }),
  ).toHaveCount(1);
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
  await expect(path.getByRole("link", { name: /Pessoas e família/ })).toBeVisible();

  await news.getByRole("link", { name: "Avise um erro" }).click();
  await expect(page).toHaveURL(/\/avisar$/);
});

test("o destaque mostra o teste na primeira vez e, depois, onde a pessoa parou", async ({
  page,
  site,
}, info) => {
  await enter(page, site, `parou-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/academy/`);
  const hero = page.getByRole("region", { name: "Próximo passo" });
  await expect(hero.getByRole("link", { name: "Fazer o teste" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ou comece por uma aula" })).toBeVisible();

  const sent = await page.request.post(`${site.origin}/api/v1/attempts`, {
    data: {
      exerciseId: "ex.b1.u02.l01.e01",
      response: { kind: "choice", optionId: "a" },
      retry: false,
    },
    headers: { origin: site.origin, "idempotency-key": crypto.randomUUID() },
  });
  expect(sent.ok()).toBe(true);
  await page.reload();
  await expect(hero.getByRole("heading", { name: "Continue de onde parou" })).toBeVisible();
  await expect(hero.getByText("1 de 6 exercícios feitos")).toBeVisible();
  await expect(page.getByRole("link", { name: "Fazer o teste" })).toBeVisible();
  await expectAccessible(page);

  await hero.getByRole("link", { name: "Continuar: How long?" }).click();
  await expect(page.getByText("The lift has been broken")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Rever a explicação" }).click();
  await page.getByRole("button", { name: "Praticar" }).click();
  await expect(page.getByText("The lift has been broken")).toBeVisible();
});
