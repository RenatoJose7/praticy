import { createOpenAiProvider } from "@praticy/ai-gateway";
import { loadContent } from "@praticy/content";
import { createPostgrestStore } from "@praticy/database";
import { createApp } from "./app.ts";
import { createSupabaseAuth } from "./auth/supabase.ts";
import { runDailyMaintenance } from "./maintenance.ts";

type Env = {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  SUPABASE_SECRET_KEY: string;
  RATE_LIMIT_SECRET: string;
  APP_ORIGIN: string;
  /** Opcional: sem ela, o site funciona sem IA. */
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  ASSETS: { fetch(request: Request): Promise<Response> };
};

function connect(env: Env) {
  const config = {
    url: env.SUPABASE_URL,
    publishableKey: env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: env.SUPABASE_SECRET_KEY,
  };
  return { store: createPostgrestStore(config), auth: createSupabaseAuth(config) };
}

/** Entrada para Cloudflare Workers. Ainda não publicada (Fase 1). */
export default {
  fetch(request: Request, env: Env) {
    return createApp({
      ...connect(env),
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
  scheduled(_event: unknown, env: Env) {
    return runDailyMaintenance(connect(env));
  },
};
