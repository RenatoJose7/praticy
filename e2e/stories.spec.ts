import type { Page } from "@playwright/test";
import type { ActionResult, SceneView } from "../packages/contracts/src/index.ts";
import { enter, expect, expectAccessible, test } from "./site.ts";

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

test("episódio: traduzir, andar, errar, continuar, acabar e voltar a uma conversa", async ({
  page,
  site,
}, info) => {
  const errors = watchErrors(page);
  await enter(page, site, `historia-${info.project.name}@example.test`);

  await page.goto(`${site.origin}/stories/`);
  await expect(page.getByRole("heading", { name: "The Late Desk" })).toBeVisible();
  await expectAccessible(page);
  await page
    .getByRole("article")
    .filter({ hasText: "The Late Desk" })
    .getByRole("button", { name: "Começar" })
    .click();

  // AC-02: a expressão inteira abre com um toque.
  await page.getByRole("button", { name: "figure out" }).click();
  await expect(page.getByText("descobrir, entender")).toBeVisible();
  await expectAccessible(page);

  // Toda palavra tem tradução, e não só as expressões marcadas.
  await page
    .locator("[data-word]", { hasText: /^morning$/ })
    .first()
    .click();
  await expect(page.getByText("manhã")).toBeVisible();
  await expectAccessible(page);

  // Andar pelo teclado até um lugar abre o que dá para fazer nele; E entra nas opções.
  await expect(page.locator("[data-map]")).toHaveAttribute("data-ready", "true");
  const place = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(place("Dana")).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(3500); // a caminhada de entrada até o balcão
  await page.evaluate(() => scrollTo(0, 0));
  await page.keyboard.down("KeyD");
  await expect(place("The box")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.up("KeyD");
  const look = page.getByRole("button", { name: "Look at the box.", exact: true });
  await expect(look).toBeVisible();
  // Com a máquina ocupada, a primeira tecla pode chegar antes de o passo terminar.
  await expect(async () => {
    if (!(await look.evaluate((button) => button === document.activeElement)))
      await page.keyboard.press("KeyE");
    await expect(look).toBeFocused({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  await expectAccessible(page);

  const main = page.getByRole("main");
  const field = page.getByRole("textbox");
  const end = page.getByRole("heading", { name: "Fim" });
  let wrote = 0;
  for (let i = 0; i < 20 && !(await end.isVisible()); i++) {
    const before = await main.innerText();
    if (await field.isVisible()) {
      await field.fill(wrote++ ? "Good night." : "I've been studying English since two years.");
      await page.getByRole("button", { name: "Escrever" }).click();
      if (wrote === 1) {
        await expect(page.getByText("for two years").first()).toBeVisible();
        await expect(page.getByText("Deu para entender bem.")).toBeVisible();
        await expectAccessible(page);
        // AC-07: recarregar volta ao mesmo ponto.
        const place = await main.getByRole("button").allInnerTexts();
        await page.reload();
        await expect(main.getByRole("button").first()).toBeVisible();
        expect(await main.getByRole("button").allInnerTexts()).toEqual(place);
      }
    } else await main.locator("button[data-option]").last().click();
    await expect.poll(() => main.innerText()).not.toBe(before);
  }
  await expect(end).toBeVisible();
  await expectAccessible(page);

  // Voltar a uma conversa abre a história de novo, sem apagar o que já foi aprendido.
  await main.locator("button[lang=en]", { hasText: "p.m." }).last().click();
  await expect(main.locator("button[data-option]").first()).toBeVisible();
  await expect(end).toBeHidden();

  expect(errors).toEqual([]);
});

test("a história rola na própria caixa, sem esticar a página", async ({ page, site }, info) => {
  await enter(page, site, `rolagem-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/stories/`);
  await page
    .getByRole("article")
    .filter({ hasText: "The Late Desk" })
    .getByRole("button", { name: "Começar" })
    .click();
  const story = page.getByRole("region", { name: "História" });
  const options = page.locator("[data-option]");
  const said = story.getByText(/^You: /);
  const size = page.viewportSize() as { width: number; height: number };

  await expect(story).toBeVisible();
  for (let i = 0; i < 8 && !(await said.isVisible()); i++) {
    const before = await story.innerText();
    if (await page.getByRole("textbox").isVisible()) {
      await page.getByRole("textbox").fill("Good night.");
      await page.getByRole("button", { name: "Escrever" }).click();
    } else await options.first().click();
    await expect.poll(() => story.innerText()).not.toBe(before);
  }
  // A resposta nova aparece sem a pessoa precisar rolar, e a caixa continua do mesmo tamanho.
  await expect(said).toBeInViewport();
  const box = await story.evaluate((e) => ({ inner: e.scrollHeight, outer: e.clientHeight }));
  expect(box.inner).toBeGreaterThan(box.outer);
  expect(box.outer).toBeLessThan(size.height / 2);
  // No computador, o texto não conta para a altura da página: sem ele, ela fica igual.
  if (size.width >= 1024) {
    const [full, empty] = await story.evaluate((e) => {
      const height = () => document.documentElement.scrollHeight;
      const before = height();
      const text = e.firstElementChild as HTMLElement;
      text.style.display = "none";
      const after = height();
      text.style.display = "";
      return [before, after];
    });
    expect(full).toBe(empty);
  }

  // Pelo teclado também dá para reler o começo e voltar.
  await story.focus();
  await page.keyboard.press("Home");
  await expect.poll(() => story.evaluate((e) => e.scrollTop)).toBe(0);
  await page.keyboard.press("End");
  await expect.poll(() => story.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
  await expectAccessible(page);
});

test("da história à aula: receber a sugestão e estudar", async ({ page, site }, info) => {
  const errors = watchErrors(page);
  await enter(page, site, `aula-${info.project.name}@example.test`);
  // O erro da história entra pela API; a tela dela tem teste próprio.
  const post = async <T>(path: string, data: object): Promise<T> => {
    const headers = { origin: site.origin, "idempotency-key": crypto.randomUUID() };
    const res = await page.request.post(`${site.origin}/api/v1${path}`, { data, headers });
    expect(res.ok()).toBe(true);
    return res.json();
  };
  const { id } = await post<{ id: string }>("/stories/demo-episode/playthroughs", {
    restart: true,
  });
  let view: SceneView = await (
    await page.request.get(`${site.origin}/api/v1/playthroughs/${id}/view`)
  ).json();
  const gloss = Object.entries(view.glosses).find(([, g]) => g.term === "figure out")?.[0];
  const looked = await page.request.post(`${site.origin}/api/v1/playthroughs/${id}/lookups`, {
    data: { gloss },
    headers: { origin: site.origin },
  });
  expect(looked.status()).toBe(204);
  for (let wrote = false; !wrote; ) {
    const next = view.interactions.at(-1);
    wrote = next?.kind === "write";
    const body = {
      revision: view.revision,
      interactionId: next?.id,
      ...(wrote ? { text: "I've been studying English since two years." } : {}),
    };
    ({ view } = await post<ActionResult>(`/playthroughs/${id}/actions`, body));
  }

  await page.goto(`${site.origin}/academy/`);
  await expect(page.getByText("Apareceu uma vez no que você escreveu")).toBeVisible();
  await expectAccessible(page);
  // O caminho mostra o nível da aula sugerida, e o outro a um toque.
  await expect(page.getByRole("link", { name: /Há quanto tempo/ })).toBeVisible();
  await page.getByRole("button", { name: "Ver as 18 unidades" }).click();
  await expect(page.getByRole("button", { name: "Ver as 18 unidades" })).toHaveCount(0);
  await page.getByRole("button", { name: "Do zero (A1)" }).click();
  await expect(page.getByRole("link", { name: /Apresentar-se/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Um dia com visitante/ })).toBeVisible();
  // Lembrar uma palavra consultada na história, antes de ver a tradução.
  const word = page.getByRole("button", { name: /^figure out/ });
  await expect(page.getByText("descobrir, entender")).toHaveCount(0);
  await word.click();
  await expect(page.getByText("descobrir, entender")).toBeVisible();
  await expectAccessible(page);
  // A história ficou no meio: é ela que está em destaque, e a aula sugerida vem logo abaixo.
  await expect(page.getByRole("link", { name: "Continuar: The Late Desk" })).toBeVisible();
  const spare = page.getByRole("region", { name: "Se sobrar tempo" });
  await spare.getByRole("link", { name: /How long\?/ }).click();
  await expect(
    page.getByRole("heading", { name: "For mede, since aponta o começo" }),
  ).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Praticar" }).click();

  const check = page.getByRole("button", { name: "Conferir" });
  const next = page.getByRole("button", { name: "Continuar" });
  await page.getByLabel("A pessoa morou lá e já se mudou.").check();
  await check.click();
  await expect(page.getByText("Ainda não.")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await page.getByLabel("A pessoa ainda mora na rua.").check();
  await check.click();
  await expect(page.getByText("Certo!")).toBeVisible();
  await next.click();
  await page.getByLabel("since").check();
  await check.click();
  await next.click();
  for (const text of [
    "for",
    "I've worked here for two years",
    "How long have you played?",
    "I'm a designer. I've done this for six years.",
  ]) {
    await page.getByRole("textbox").fill(text);
    await check.click();
    await expect(page.getByText("Certo!")).toBeVisible();
    await next.click();
  }
  await expect(page.getByRole("heading", { name: "Aula concluída" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Voltar para Hoje" }).click();
  await expect(spare.getByRole("link", { name: /Nice to meet you/ })).toBeVisible();
  await expect(page.getByText("Você praticou em 1 dia nesta semana.")).toBeVisible();
  await page.getByRole("button", { name: "Intermediário (B1)" }).click();
  await expect(page.getByRole("link", { name: /How long\?.*Aula concluída/ })).toBeVisible();
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test("catálogo: quatro por tela no computador, páginas de lado e filtros", async ({
  page,
  site,
}, info) => {
  await enter(page, site, `catalogo-${info.project.name}@example.test`);
  // Dez cartões de mentira, para o carrossel ter o que passar.
  await page.route("**/api/v1/stories", async (route) => {
    const response = await route.fetch();
    const [card] = await response.json();
    const json = Array.from({ length: 10 }, (_, i) => ({
      ...card,
      id: `story-${i}`,
      title: `Story ${i + 1}`,
      genres: i % 5 ? ["cotidiano"] : ["viagem"],
      progress: i === 9 ? "finished" : "new",
    }));
    await route.fulfill({ response, json });
  });
  await page.goto(`${site.origin}/stories/`);
  const catalog = page.getByRole("region", { name: "Catálogo" });
  const next = page.getByRole("button", { name: "Próximas histórias" });
  await expect(catalog.getByRole("heading", { name: "Story 1", exact: true })).toBeInViewport();
  const perPage = { celular: 1, tablet: 2, computador: 4 }[info.project.name] as number;
  await expect(
    catalog.getByRole("heading", { name: `Story ${perPage}`, exact: true }),
  ).toBeInViewport({ ratio: 1 });
  await expect(
    catalog.getByRole("heading", { name: `Story ${perPage + 1}`, exact: true }),
  ).not.toBeInViewport({ ratio: 1 });
  await expectAccessible(page);

  await next.click();
  await expect(
    catalog.getByRole("heading", { name: `Story ${perPage + 1}`, exact: true }),
  ).toBeInViewport({ ratio: 1 });
  while (await next.isEnabled()) {
    const place = await catalog.getByText(/^\d+ de \d+$/).innerText();
    await next.click();
    await expect(catalog.getByText(place, { exact: true })).toHaveCount(0);
  }
  await expect(catalog.getByRole("heading", { name: "Story 10" })).toBeInViewport({ ratio: 1 });

  // Tema e nível sem história também ficam à vista.
  await expect(page.getByRole("button", { name: "Humor" })).toBeVisible();
  await expect(page.getByRole("button", { name: "A2" })).toBeVisible();
  await page.getByRole("button", { name: "Viagem" }).click();
  await expect(catalog.getByRole("heading")).toHaveCount(2);
  await page.getByRole("button", { name: "Terminadas" }).click();
  await expect(page.getByText("Ainda não tem história")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await expect(catalog.getByRole("heading")).toHaveCount(10);
});
