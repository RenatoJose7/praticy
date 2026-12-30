import { loadContent } from "@praticy/content";
import { TERMS_VERSION } from "@praticy/contracts/terms";
import { createLocalStore, openLocalDatabase } from "@praticy/database/local";
import { createApp } from "../src/app.ts";
import { createLocalAuth } from "../src/auth/local.ts";
import type { Mail } from "../src/auth/provider.ts";
import type { AppDeps } from "../src/deps.ts";

export const ORIGIN = "https://app.test";
export const PASSWORD = "uma senha longa";

export async function startTestApp(extra: Partial<AppDeps> = {}) {
  const db = await openLocalDatabase();
  const inbox: Mail[] = [];
  const logs: Record<string, unknown>[] = [];
  const deps: AppDeps = {
    store: createLocalStore(db),
    content: loadContent({ drafts: true }),
    auth: createLocalAuth(db, (m) => inbox.push(m)),
    origin: ORIGIN,
    rateLimitSecret: "test",
    clientIp: (c) => c.req.header("x-test-ip") ?? "1.1.1.1",
    log: (entry) => logs.push(entry),
    ...extra,
  };
  const app = createApp(deps);

  /** Navegador mínimo: guarda cookies e manda `Origin`. */
  function browser(ip = crypto.randomUUID()) {
    const jar = new Map<string, string>();
    async function send(
      method: string,
      path: string,
      body?: unknown,
      headers: Record<string, string> = {},
    ) {
      const res = await app.request(`${ORIGIN}/api/v1${path}`, {
        method,
        headers: {
          origin: ORIGIN,
          "x-test-ip": ip,
          cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "),
          ...(body === undefined ? {} : { "content-type": "application/json" }),
          ...headers,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      for (const line of res.headers.getSetCookie()) {
        const [pair = ""] = line.split(";");
        const at = pair.indexOf("=");
        if (/max-age=0/i.test(line)) jar.delete(pair.slice(0, at));
        else jar.set(pair.slice(0, at), pair.slice(at + 1));
      }
      return res;
    }
    return { jar, send };
  }

  const signupBody = (email: string) => ({
    email,
    password: PASSWORD,
    displayName: "Ana",
    adultDeclared: true,
    termsVersion: TERMS_VERSION,
  });
  async function newAccount(email: string) {
    const b = browser();
    await b.send("POST", "/auth/signup", signupBody(email));
    const mail = inbox.findLast((m) => m.to === email);
    const res = await b.send("POST", "/auth/confirm", { token: mail?.token });
    if (res.status !== 204) throw new Error(`confirm ${res.status}`);
    const me = (await (await b.send("GET", "/me")).json()) as { id: string };
    return { ...b, id: me.id, email };
  }
  return { app, db, deps, inbox, logs, browser, newAccount, signupBody };
}
