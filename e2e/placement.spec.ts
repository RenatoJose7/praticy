import type { Page } from "@playwright/test";
import { enter, expect, expectAccessible, test } from "./site.ts";

async function answer(page: Page, position: number, option: string | RegExp) {
  await expect(page.getByRole("heading", { name: `Pergunta ${position} de 26` })).toBeVisible();
  await page.getByRole("radio", { name: option, exact: true }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
}

test("faz o teste de nível, recarrega no meio e recebe o ponto de partida", async ({
  page,
  site,
}, info) => {
  await enter(page, site, `nivel-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/academy/`);
  await expect(page.getByRole("heading", { name: "Por onde você começa?" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Fazer o teste" }).click();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Começar o teste" }).click();

  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("alert")).toContainText("Não sei");
  await answer(page, 1, "Não sei");
  await answer(page, 2, "Não sei");
  await expect(page.getByRole("heading", { name: "Pergunta 3 de 26" })).toBeVisible();
  await page.reload();
  for (let i = 3; i <= 10; i++) await answer(page, i, "Não sei");
  await expect(page.getByText("Last Saturday, Marina")).toBeVisible();
  await expectAccessible(page);
  for (let i = 11; i <= 26; i++) await answer(page, i, "Não sei");

  await expect(page.getByRole("heading", { name: "Seu ponto de partida" })).toBeVisible();
  await expect(page.getByText("Suas aulas começam pelo A1")).toBeVisible();
  await expect(page.getByText("Ainda não sabemos")).toHaveCount(3);
  await expect(page.getByText("Não é certificação")).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Voltar para Hoje" }).click();
  await expect(page.getByText("Seu teste de nível sugere começar por aqui.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Por onde você começa?" })).toHaveCount(0);
});

test("pula o teste, e o convite não volta", async ({ page, site }, info) => {
  await enter(page, site, `pular-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/academy/`);
  await page.getByRole("button", { name: "Pular por agora" }).click();
  await expect(page.getByRole("heading", { name: "Por onde você começa?" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Por onde você começa?" })).toHaveCount(0);
  await page.getByRole("link", { name: "Conta", exact: true }).click();
  await page.getByRole("link", { name: "Ver meu nível" }).click();
  await expect(page.getByRole("button", { name: "Começar o teste" })).toBeVisible();
});
