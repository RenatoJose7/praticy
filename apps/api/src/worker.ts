import { createOpenAiProvider } from "@praticy/ai-gateway";
import { loadContent } from "@praticy/content";
import { createPostgrestStore } from "@praticy/database";
import { createApp } from "./app.ts";
import { createSupabaseAuth } from "./auth/supabase.ts";
import { createResendMailer, linkOf } from "./mail.ts";
import { runDailyMaintenance } from "./maintenance.ts";

type Env = {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SECRET_KEY: string;
  RATE_LIMIT_SECRET: string;
  APP_ORIGIN: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Opcional: sem ela, o site funciona sem IA. */
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  /** Com as duas, os e-mails saem pelo Resend; sem elas, pelo Supabase. */
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  ASSETS: { fetch(request: Request): Promise<Response> };
};

type Background = { waitUntil(work: Promise<unknown>): void };

function connect(env: Env, background: Background) {
  const config = {
    url: env.SUPABASE_URL,
    publishableKey: env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: env.SUPABASE_SECRET_KEY,
  };
  const { RESEND_API_KEY: apiKey, MAIL_FROM: from, APP_ORIGIN: origin } = env;
  const send = apiKey && from ? createResendMailer({ apiKey, from }) : null;
  const image = { src: `${origin}/academy/email.jpg` };
  return {
    store: createPostgrestStore(config),
    auth: createSupabaseAuth(
      config,
      // Envia depois de responder: nem falha nem demora revelam quem tem conta.
      send
        ? {
            sendMail: (mail) =>
              background.waitUntil(
                send(mail, linkOf(mail, origin), image).catch((error: Error) =>
                  console.error(JSON.stringify({ level: "error", message: error.message })),
                ),
              ),
          }
        : {},
    ),
  };
}

/** Entrada para Cloudflare Workers. Ainda não publicada (Fase 1). */
export default {
  fetch(request: Request, env: Env, ctx: Background) {
    return createApp({
      ...connect(env, ctx),
      ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
        : {}),
      content: loadContent({ drafts: false }),
      ...(env.OPENAI_API_KEY
        ? { ai: createOpenAiProvider({ apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL }) }
        : {}),
      origin: env.APP_ORIGIN,
      rateLimitSecret: env.RATE_LIMIT_SECRET,
      clientIp: (c) => c.req.header("cf-connecting-ip") ?? "unknown",
      assets: (req) => env.ASSETS.fetch(req),
    }).fetch(request);
  },
  scheduled(_event: unknown, env: Env, ctx: Background) {
    return runDailyMaintenance(connect(env, ctx));
  },
};
