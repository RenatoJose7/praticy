import { mkdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { serve } from "@hono/node-server";
import { getConnInfo } from "@hono/node-server/conninfo";
import type { Provider } from "@praticy/ai-gateway";
import { loadContent } from "@praticy/content";
import { createPostgrestStore, type SupabaseConfig } from "@praticy/database";
import { createLocalStore, openLocalDatabase } from "@praticy/database/local";
import { createApp } from "./app.ts";
import { createLocalAuth } from "./auth/local.ts";
import type { Mail } from "./auth/provider.ts";
import { createSupabaseAuth } from "./auth/supabase.ts";
import type { AppDeps } from "./deps.ts";
import { useSupabaseIPv4 } from "./local-dns.ts";
import { runDailyMaintenance } from "./maintenance.ts";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
};
const repo = new URL("../../..", import.meta.url).pathname;

/** Entrega `apps/<nome>/dist` em `/<nome>/`, como o Worker fará com ASSETS. */
async function builtAssets(request: Request): Promise<Response> {
  const path = normalize(decodeURIComponent(new URL(request.url).pathname));
  const [, name = "", ...rest] = path.split("/");
  if (!["academy", "stories", "admin"].includes(name))
    return new Response("Não encontrado", { status: 404 });
  // O endereço de uma aula tem pontos (`lesson.b1.u02.l01`) e não é arquivo.
  const isFile = extname(path) in TYPES;
  const file = join(repo, "apps", name, "dist", isFile ? rest.join("/") : "index.html");
  try {
    return new Response(new Uint8Array(await readFile(file)), {
      headers: { "content-type": TYPES[extname(file)] ?? "application/octet-stream" },
    });
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }
}

type ServerOptions = {
  port: number;
  origin: string;
  serveBuilt?: boolean;
  ai?: Provider;
  onMail: (mail: Mail, link: string) => void;
};

function mailer({ origin, onMail }: ServerOptions) {
  return (mail: Mail) => {
    const page = mail.kind === "signup" ? "confirmar" : "nova-senha";
    const hash = new URLSearchParams({ token: mail.token });
    if (mail.name) hash.set("nome", mail.name);
    onMail(mail, `${origin}/academy/${page}#${hash}`);
  };
}

async function listen(
  options: ServerOptions,
  deps: Pick<AppDeps, "store" | "auth" | "rateLimitSecret">,
) {
  await runDailyMaintenance(deps);
  const app = createApp({
    ...deps,
    content: loadContent({ drafts: true }),
    origin: options.origin,
    ...(options.ai ? { ai: options.ai } : {}),
    clientIp: (c) => getConnInfo(c).remote.address ?? "local",
    ...(options.serveBuilt ? { assets: builtAssets } : {}),
  });
  const server = serve({ fetch: app.fetch, port: options.port, hostname: "127.0.0.1" });
  return () => new Promise((done) => server.close(done));
}

/** Servidor no computador, com o banco e o login do projeto Supabase de teste. */
export async function startSupabaseServer(options: ServerOptions & { supabase: SupabaseConfig }) {
  const restore = useSupabaseIPv4(options.supabase.url);
  try {
    const stop = await listen(options, {
      store: createPostgrestStore(options.supabase),
      auth: createSupabaseAuth(options.supabase, { sendMail: mailer(options) }),
      rateLimitSecret: options.supabase.secretKey,
    });
    return () => stop().finally(restore);
  } catch (error) {
    restore();
    throw error;
  }
}

export async function startLocalServer(options: ServerOptions & { dataDir?: string }) {
  if (options.dataDir) mkdirSync(dirname(options.dataDir), { recursive: true });
  const db = await openLocalDatabase(options.dataDir ? { dataDir: options.dataDir } : {});
  const store = createLocalStore(db);
  const provider = createLocalAuth(db, mailer(options));
  const auth: typeof provider = {
    ...provider,
    async confirmEmail(token) {
      const session = await provider.confirmEmail(token);
      // Só no ambiente local: a primeira conta confirmada administra e tem IA.
      if (session) {
        await db.query(
          `with first as (select $1::uuid as id where not exists (select 1 from public.user_role where role = 'admin')),
                promoted as (insert into public.user_role select id, 'admin' from first returning user_id)
           update public.profile set ai_access = 'free_tier' where id in (select user_id from promoted)`,
          [session.user.id],
        );
      }
      return session;
    },
  };
  const stop = await listen(options, { store, auth, rateLimitSecret: "local-only" });
  return {
    db,
    async close() {
      await stop();
      await db.close();
    },
  };
}
