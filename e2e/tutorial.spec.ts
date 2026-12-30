import { enter, expect, expectAccessible, test } from "./site.ts";

test("o tutorial abre no primeiro acesso, não volta depois e pode ser revisto", async ({
  page,
  site,
}, info) => {
  const email = `tutorial-${info.project.name}@example.test`;
  await enter(page, site, email);
  await site.db.query(
    "delete from public.onboarding where user_id = (select id from auth.users where email = $1)",
    [email],
  );
  await page.goto(`${site.origin}/academy/`);
  await expect(page).toHaveURL(/\/tutorial$/);
  await expect(page.getByRole("heading", { name: "Oi, Ana!" })).toBeVisible();
  await expectAccessible(page);

  // Só com o teclado; o foco vai para o título a cada passo, e os botões não saem do lugar.
  const next = page.getByRole("button", { name: "Continuar" });
  const top = async () => (await next.boundingBox())?.y;
  const place = await top();
  for (const title of ["Comece por Hoje", "Pode errar", "Pratique nas histórias"]) {
    await next.press("Enter");
    await expect(page.getByRole("heading", { name: title })).toBeFocused();
    expect(await top()).toBe(place);
  }
  await page.getByRole("button", { name: "Voltar" }).click();
  await expect(page.getByText("Passo 3 de 5")).toBeVisible();
  await next.click();
  await next.click();
  await expectAccessible(page);

  // Sem conexão, avisa e deixa tentar de novo.
  await page.route("**/tutorial/seen", (route) => route.abort());
  await page.getByRole("button", { name: "Ir para Hoje" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.unroute("**/tutorial/seen");
  await page.getByRole("button", { name: "Ir para Hoje" }).click();
  await expect(page.getByRole("heading", { name: "Hoje", exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Hoje", exact: true })).toBeVisible();
  await page.goto(`${site.origin}/academy/conta`);
  await page.getByRole("link", { name: "Ver o tutorial de novo" }).click();
  await expect(page.getByRole("heading", { name: "Oi, Ana!" })).toBeVisible();
  await page.getByRole("button", { name: "Pular tutorial" }).click();
  await expect(page.getByRole("heading", { name: "Hoje", exact: true })).toBeVisible();
});
