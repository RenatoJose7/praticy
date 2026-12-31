import type { Page } from "@playwright/test";
import { TERMS_VERSION } from "../packages/contracts/src/terms.ts";
import { enter, expect, expectAccessible, PASSWORD, skipTutorial, test } from "./site.ts";

/** Sai da página antes: um pedido em andamento, já sem cookie, levaria de volta para Entrar. */
async function signOut(page: Page) {
  await page.goto("about:blank");
  await page.context().clearCookies();
}

test("a pessoa cria a conta e usa as duas aplicações sem entrar de novo", async ({
  page,
  site,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("401")) errors.push(m.text());
  });
  const email = `${info.project.name}@example.test`;

  await page.goto(`${site.origin}/stories/`);
  await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "been meaning to" }).click();
  await expect(page.getByText("estar querendo fazer algo")).toBeVisible();

  await page.getByRole("link", { name: "Criar conta" }).click();
  await expect(page.getByRole("button", { name: "Once upon a time" })).toBeVisible();
  await expectAccessible(page);
  await page.getByLabel("Como quer ser chamado").fill("Ana");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await expect(page.locator(".rig")).toHaveAttribute("data-mood", "cover");
  await page.getByRole("button", { name: "Mostrar o que digitei" }).click();
  await expect(page.locator(".rig")).toHaveAttribute("data-mood", "peek");
  await page.getByLabel("Tenho 18 anos ou mais.").check();
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { name: "Boas-vindas, Ana!" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reenviar em" })).toBeDisabled();
  await expectAccessible(page);

  const code = site.codes.at(-1) as string;
  const codeField = page.getByLabel("Código do e-mail");
  await codeField.fill(code === "000000" ? "000001" : "000000");
  await page.getByRole("button", { name: "Ativar e entrar" }).click();
  await expect(page.getByRole("alert")).toContainText("Código incorreto ou vencido");
  // Colado com espaço, como alguns leitores de e-mail copiam.
  await codeField.fill(`${code.slice(0, 3)} ${code.slice(3)}`);
  await page.getByRole("button", { name: "Ativar e entrar" }).click();
  await expect(page.getByRole("heading", { name: "Oi, Ana!" })).toBeVisible();
  await page.getByRole("button", { name: "Pular tutorial" }).click();
  await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();
  await expectAccessible(page);

  // AC-01
  await page.getByRole("link", { name: "Stories" }).click();
  await expect(page.getByRole("heading", { name: "Histórias" })).toBeVisible();
  await expectAccessible(page);

  // Preferência sobrevive à recarga.
  await page.getByRole("link", { name: "Conta", exact: true }).click();
  await page.getByLabel("Minutos por dia").fill("45");
  await page.getByRole("button", { name: "Salvar preferências" }).click();
  await expect(page.getByText("Preferências salvas.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Minutos por dia")).toHaveValue("45");
  await expectAccessible(page);
  await page.getByLabel("Aparência (só neste aparelho)").selectOption("dark");
  await expectAccessible(page);

  // Baixar e excluir.
  await page.getByLabel("Confirme sua senha").fill(PASSWORD);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar meus dados" }).click();
  expect((await download).suggestedFilename()).toBe("meus-dados.json");
  await page.getByRole("button", { name: "Excluir conta" }).click();
  await page.getByRole("button", { name: "Excluir para sempre" }).click();
  await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("incorretos");
  expect(errors).toEqual([]);
});

test("depois de entrar, volta só para endereços nossos", async ({ page, site }, info) => {
  const email = `volta-${info.project.name}@example.test`;
  const post = (path: string, data: object) =>
    page.request.post(`${site.origin}/api/v1${path}`, { data, headers: { origin: site.origin } });
  await post("/auth/signup", {
    email,
    password: PASSWORD,
    displayName: "Ana",
    adultDeclared: true,
    termsVersion: TERMS_VERSION,
  });
  const token = new URL(site.links.at(-1) as string).hash.match(/token=([^&]+)/)?.[1];
  expect((await post("/auth/confirm", { token })).status()).toBe(204);
  await skipTutorial(site, email);

  for (const [wanted, landed] of [
    ["https://evil.test/", "/academy/"],
    ["//evil.test/", "/academy/"],
    ["/stories/", "/stories/"],
  ]) {
    await signOut(page);
    await page.goto(`${site.origin}/academy/entrar?volta=${encodeURIComponent(wanted as string)}`);
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha").fill(PASSWORD);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.getByRole("navigation", { name: "Aplicações" })).toBeVisible();
    expect(page.url()).toBe(site.origin + landed);
  }
});

test("avisa um erro com print, e ele chega ao painel", async ({ page, site }, info) => {
  const email = `aviso-${info.project.name}@example.test`;
  await enter(page, site, email);
  await page.goto(`${site.origin}/academy/conta`);
  const print = await page.screenshot();
  await page.getByRole("link", { name: "Achou um erro?" }).click();
  await expect(page.getByRole("heading", { name: "Achou um erro?" })).toBeVisible();
  await expectAccessible(page);

  const what = page.getByLabel("O que aconteceu?");
  await what.fill("Cliquei em salvar e nada aconteceu.");
  await page
    .getByLabel("Print da tela")
    .setInputFiles({ name: "print.png", mimeType: "image/png", buffer: print });
  await expect(page.getByAltText("Print que será enviado")).toBeVisible();
  await page.getByRole("button", { name: "Enviar aviso" }).click();
  await expect(page.getByRole("heading", { name: "Recebemos seu aviso" })).toBeVisible();
  await expectAccessible(page);

  // O segundo aviso espera 3 minutos, sem perder o que foi escrito.
  await page.getByRole("button", { name: "Avisar outro erro" }).click();
  await what.fill("Outro erro logo depois.");
  await page.getByRole("button", { name: "Enviar aviso" }).click();
  await expect(page.getByRole("alert")).toContainText("a cada 3 minutos");
  await expect(what).toHaveValue("Outro erro logo depois.");

  await site.db.query(
    "insert into public.user_role select id, 'admin' from auth.users where email = $1 on conflict do nothing",
    [email],
  );
  await page.goto(`${site.origin}/admin/`);
  await expect(page.getByText("Tela: /academy/conta").first()).toBeVisible();
  await expect(page.getByAltText("Print enviado por Ana").first()).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Marcar como resolvido" }).first().click();
  await expect(page.getByRole("button", { name: "Reabrir" }).first()).toBeVisible();
});

test("o XP libera roupas, e a escolhida veste o mascote nas outras telas", async ({
  page,
  site,
}, info) => {
  await enter(page, site, `roupa-${info.project.name}@example.test`);
  await page.goto(`${site.origin}/academy/guarda-roupa`);
  await expect(page.getByRole("radio", { name: /Pijama/ })).toBeDisabled();
  await expectAccessible(page);
  // 150 XP: libera até Caipira. A conta do XP tem teste próprio.
  let experience = { stage: 2, current: 50, needed: 100 };
  await page.route("**/api/v1/study/today", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...(await response.json()), experience } });
  });
  await page.reload();
  await expect(page.getByRole("radio", { name: /Detetive/ })).toBeDisabled();
  await page.getByText("Caipira", { exact: true }).click();
  await expect(page.getByRole("radio", { name: /Caipira/ })).toBeChecked();
  await expectAccessible(page);
  await page.goto(`${site.origin}/academy/`);
  const hat = page.getByRole("region", { name: "Seu perfil" }).locator('img[src*="caipira-hat"]');
  await expect(hat.first()).toBeVisible();
  // Em conta sem XP, no mesmo aparelho, a roupa não fica.
  experience = { stage: 1, current: 0, needed: 100 };
  await page.reload();
  await expect(page.getByText("0 de 100 XP")).toBeVisible();
  await expect(hat).toHaveCount(0);
});

test("o servidor só entrega arquivos das aplicações", async ({ request, site }) => {
  for (const path of [
    "/academy/%2e%2e%2f%2e%2e%2fpackage.json",
    "/academy/..%2f..%2f..%2fpackage.json",
    "/api/package.json",
  ]) {
    const res = await request.get(site.origin + path);
    expect(await res.text(), path).not.toContain("packageManager");
  }
});

test("o botão do e-mail ativa a conta, e o código troca a senha", async ({ page, site }, info) => {
  const email = `link-${info.project.name}@example.test`;
  const post = (path: string, data: object) =>
    page.request.post(`${site.origin}/api/v1${path}`, { data, headers: { origin: site.origin } });
  await post("/auth/signup", {
    email,
    password: PASSWORD,
    displayName: "Ana",
    adultDeclared: true,
    termsVersion: TERMS_VERSION,
  });
  await page.goto(site.links.at(-1) as string);
  await expect(page.getByRole("heading", { name: "Boas-vindas, Ana!" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Ativar e entrar" }).click();
  await expect(page.getByRole("heading", { name: "Oi, Ana!" })).toBeVisible();
  await page.getByRole("button", { name: "Pular tutorial" }).click();
  await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();

  await signOut(page);
  await page.goto(`${site.origin}/academy/recuperar`);
  await page.getByLabel("E-mail").fill(email);
  await page.clock.install();
  await page.getByRole("button", { name: "Enviar código" }).click();
  await expect(page.getByRole("heading", { name: "Criar nova senha" })).toBeVisible();
  await expectAccessible(page);

  const first = site.codes.length;
  await page.clock.runFor(31_000);
  await page.getByRole("button", { name: "Reenviar código" }).click();
  await expect(page.getByText("Enviamos outro código.")).toBeVisible();
  expect(site.codes.length).toBe(first + 1);

  await page.getByLabel("Código do e-mail").fill(site.codes.at(-1) as string);
  await page.getByLabel("Nova senha").fill("outra frase bem longa");
  await page.getByRole("button", { name: "Salvar e entrar" }).click();
  await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();
});
