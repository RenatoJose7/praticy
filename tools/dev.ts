import { readFileSync } from "node:fs";
import { createServer } from "vite";
import { startLocalServer, startSupabaseServer } from "../apps/api/src/local.ts";
import { createResendMailer } from "../apps/api/src/mail.ts";
import { createOpenAiProvider } from "../packages/ai-gateway/src/index.ts";
import { readSupabaseConfig } from "./lib/supabase.ts";

const PORT = Number(process.env.PORT ?? 4200);
const [STORIES, ADMIN, API_PORT] = [PORT + 1, PORT + 2, PORT + 3];
const repo = new URL("..", import.meta.url).pathname;
const origin = `http://localhost:${PORT}`;

const useSupabase = process.argv.includes("--supabase");
const aiKey = process.env.OPENAI_API_KEY?.trim();
const mailKey = useSupabase ? process.env.RESEND_API_KEY?.trim() : undefined;
/** Sem domínio próprio, o Resend só entrega ao e-mail do dono da conta. */
const send = mailKey
  ? createResendMailer({
      apiKey: mailKey,
      from: process.env.MAIL_FROM?.trim() || "Praticy <onboarding@resend.dev>",
    })
  : null;
const cover = readFileSync(`${repo}apps/academy/public/email.jpg`).toString("base64");
const options: Parameters<typeof startLocalServer>[0] = {
  port: API_PORT,
  origin,
  ...(aiKey
    ? { ai: createOpenAiProvider({ apiKey: aiKey, model: process.env.OPENAI_MODEL?.trim() }) }
    : {}),
  onMail: async (mail, link) => {
    const what = mail.kind === "signup" ? "ativação" : "nova senha";
    try {
      await send?.(mail, link, { base64: cover });
      if (send) return console.log(`\n  E-mail de ${what} entregue ao Resend.\n`);
    } catch (error) {
      console.log(`\n  O e-mail não saiu (${(error as Error).message}). Use o código daqui:`);
    }
    console.log(`\n  Código de ${what} para ${mail.to}: ${mail.code}\n  Ou o link: ${link}\n`);
  },
};
if (useSupabase) await startSupabaseServer({ ...options, supabase: readSupabaseConfig() });
else await startLocalServer({ ...options, dataDir: `${repo}.data/postgres` });

const api = { target: `http://127.0.0.1:${API_PORT}` };
const inner = (port: number) => ({ target: `http://localhost:${port}`, ws: true });
for (const [name, port, proxy] of [
  ["stories", STORIES, {}],
  ["admin", ADMIN, {}],
  [
    "academy",
    PORT,
    { "^/$": api, "/api": api, "/stories": inner(STORIES), "/admin": inner(ADMIN) },
  ],
] as const) {
  const server = await createServer({
    root: `${repo}apps/${name}`,
    server: { port, strictPort: true, host: "localhost", proxy },
    logLevel: "warn",
  });
  await server.listen();
}
console.log(
  aiKey ? "\n  Correção por IA ligada." : "\n  Sem OPENAI_API_KEY: correção por IA desligada.",
);
if (useSupabase)
  console.log(
    send ? "  E-mails pelo Resend." : "  Sem RESEND_API_KEY: o código aparece aqui no terminal.",
  );
console.log(
  useSupabase
    ? `\n  Pronto: ${origin}\n  Usando o projeto Supabase do arquivo .env.\n`
    : `\n  Pronto: ${origin}\n  A primeira conta ativada neste computador vira administradora.\n`,
);
