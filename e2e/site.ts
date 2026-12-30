import AxeBuilder from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";
import { startLocalServer } from "../apps/api/src/local.ts";
import type { WritingReview } from "../packages/contracts/src/index.ts";
import { TERMS_VERSION } from "../packages/contracts/src/terms.ts";

export { expect };

/** Resposta fixa: o teste cobre a tela, não o modelo. */
const REVIEW: WritingReview = {
  verdict: "small_fixes",
  corrected: "I've been studying English for two years.",
  commentPt: "Deu para entender bem.",
  notes: [],
};

type Site = {
  origin: string;
  links: string[];
  codes: string[];
  db: Awaited<ReturnType<typeof startLocalServer>>["db"];
};

// Cada processo tem servidor e banco próprios, em memória, com os arquivos construídos.
export const test = base.extend<object, { site: Site }>({
  site: [
    // biome-ignore lint/correctness/noEmptyPattern: assinatura exigida pelo Playwright
    async ({}, use, info) => {
      const port = 4300 + info.parallelIndex;
      const origin = `http://localhost:${port}`;
      const links: string[] = [];
      const codes: string[] = [];
      const server = await startLocalServer({
        port,
        origin,
        serveBuilt: true,
        ai: {
          model: "simulado",
          noTraining: true,
          generate: async () => ({ output: REVIEW, inputTokens: 1, outputTokens: 1 }),
        },
        onMail: (mail, link) => {
          links.push(link);
          codes.push(mail.code);
        },
      });
      await use({ origin, links, codes, db: server.db });
      await server.close();
    },
    { scope: "worker", timeout: 60_000 },
  ],
});

export const PASSWORD = "uma frase bem longa";
export async function expectAccessible(page: Page) {
  // Texto surgindo ainda está transparente: mede só depois que o efeito acaba.
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY)
        .map((a) => a.finished),
    ),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  // Diz quais elementos passam da largura, não só que algo passou.
  const wide = await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth
      ? []
      : [...document.querySelectorAll("body *")]
          .filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5)
          .map((e) => e.outerHTML.slice(0, 120)),
  );
  expect(wide).toEqual([]);
}

/** O tutorial tem teste próprio; nos outros, ele só ficaria na frente. */
export async function skipTutorial(site: Site, email: string) {
  await site.db.query(
    "insert into public.onboarding (user_id, step) select id, 'tutorial_seen' from auth.users where email = $1",
    [email],
  );
}

/** Cria e ativa uma conta pela API; o navegador fica com a sessão. */
export async function enter(page: Page, site: Site, email: string) {
  const post = (path: string, data: object) =>
    page.request.post(`${site.origin}/api/v1${path}`, { data, headers: { origin: site.origin } });
  // Vários testes dividem o servidor: o limite de contas por endereço tem teste próprio na API.
  await site.db.query("delete from public.rate_limit");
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
  // Sem isto, só a primeira conta de cada servidor teria IA, e a ordem dos testes varia.
  await site.db.query("update public.profile set ai_access = 'paid'");
}
