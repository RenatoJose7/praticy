import type { Context, MiddlewareHandler } from "hono";
import type { z } from "zod";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";

/** Escrita só do nosso próprio endereço. Sem `Origin`, recusa. */
export function requireOrigin(origin: string): MiddlewareHandler {
  return async (c, next) => {
    const isWrite = !["GET", "HEAD", "OPTIONS"].includes(c.req.method);
    if (isWrite && c.req.header("origin") !== origin) throw new ApiError("FORBIDDEN");
    await next();
  };
}

export async function readBody<T>(c: Context, schema: z.ZodType<T>): Promise<T> {
  const raw = await c.req.json().catch(() => undefined);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    // Só o caminho do campo: o valor recebido não volta nem vai a log.
    throw new ApiError("VALIDATION_FAILED", undefined, {
      fields: [...new Set(parsed.error.issues.map((i) => i.path.join(".")))],
    });
  }
  return parsed.data;
}

export async function hashKey(secret: string, value: string): Promise<string> {
  const encode = (text: string) => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey(
    "raw",
    encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encode(value));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Reenviar com a mesma chave não repete o efeito. */
export function idempotencyKey(c: Context): string {
  const key = c.req.header("idempotency-key") ?? "";
  if (!/^[\w-]{8,64}$/.test(key))
    throw new ApiError("VALIDATION_FAILED", undefined, { fields: ["Idempotency-Key"] });
  return key;
}

const MINUTES = 60;
const LIMITS = {
  login: { ip: 30, account: 10, window: 15 * MINUTES },
  signup: { ip: 5, account: 3, window: 60 * MINUTES },
  recover: { ip: 10, account: 3, window: 60 * MINUTES },
  token: { ip: 20, account: 20, window: 15 * MINUTES },
  // Código curto dá para adivinhar: poucas tentativas por e-mail, venham de onde vierem.
  code: { ip: 20, account: 6, window: 15 * MINUTES },
} as const;

export async function limitAttempts(
  c: Context,
  deps: AppDeps,
  kind: keyof typeof LIMITS,
  account?: string,
): Promise<void> {
  const { ip, account: perAccount, window } = LIMITS[kind];
  const take = async (scope: string, value: string, limit: number) =>
    deps.store.takeRateLimit(
      await hashKey(deps.rateLimitSecret, `${kind}:${scope}:${value}`),
      limit,
      window,
    );
  const allowed =
    (await take("ip", deps.clientIp(c), ip)) &&
    (account === undefined || (await take("account", account, perAccount)));
  if (!allowed) throw new ApiError("RATE_LIMITED");
}
