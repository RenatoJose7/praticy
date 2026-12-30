import type { Role } from "@praticy/contracts";
import type { OwnAccount } from "@praticy/database";
import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { AuthUser, Tokens } from "./auth/provider.ts";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";

export type SessionEnv = {
  Variables: { account: OwnAccount; email: string; accessToken: string };
};

// O prefixo __Host- prende o cookie a este endereço e exige Secure e Path=/.
const ACCESS = "__Host-access";
const REFRESH = "__Host-refresh";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export function writeSession(c: Context, tokens: Tokens): void {
  const options = {
    path: "/",
    secure: true,
    httpOnly: true,
    sameSite: "Lax",
    maxAge: THIRTY_DAYS,
  } as const;
  setCookie(c, ACCESS, tokens.accessToken, options);
  setCookie(c, REFRESH, tokens.refreshToken, options);
}

export function clearSession(c: Context): void {
  deleteCookie(c, ACCESS, { path: "/", secure: true });
  deleteCookie(c, REFRESH, { path: "/", secure: true });
}

/** A resposta precisa levar os Set-Cookie que apagam a sessão, inclusive no erro. */
export async function rejectSession(c: Context, message?: string) {
  clearSession(c);
  const response = new ApiError("UNAUTHENTICATED", message).toResponse();
  return c.body(await response.text(), 401, { "content-type": "application/json" });
}

export function requireAccount(deps: AppDeps): MiddlewareHandler<SessionEnv> {
  return async (c, next) => {
    let accessToken = getCookie(c, ACCESS);
    let refreshed: Tokens | undefined;
    let user: AuthUser | null = null;
    let account: OwnAccount | null | undefined;
    if (accessToken && deps.store.readAccountByToken) {
      const [identity, profile] = await Promise.allSettled([
        deps.auth.getUser(accessToken),
        deps.store.readAccountByToken(accessToken),
      ]);
      if (identity.status === "rejected") throw identity.reason;
      user = identity.value;
      // Um token vencido também pode falhar na RLS. Descarte essa leitura ao renovar.
      if (user) {
        if (profile.status === "rejected") throw profile.reason;
        account = profile.value;
      }
    } else if (accessToken) {
      user = await deps.auth.getUser(accessToken);
    }
    if (!user || !accessToken) {
      const refreshToken = getCookie(c, REFRESH);
      const renewed = refreshToken ? await deps.auth.refresh(refreshToken) : null;
      if (!renewed) {
        return rejectSession(c);
      }
      refreshed = renewed.tokens;
      user = renewed.user;
      accessToken = renewed.tokens.accessToken;
    }
    if (account === undefined) {
      account = await deps.store.readOwnAccount({ userId: user.id, accessToken });
    }
    if (account?.status !== "active" || account.id !== user.id) {
      return rejectSession(c);
    }
    if (refreshed) writeSession(c, refreshed);
    c.set("account", account);
    c.set("email", user.email);
    c.set("accessToken", accessToken);
    await next();
  };
}

export function requireRole(role: Role): MiddlewareHandler<SessionEnv> {
  return async (c, next) => {
    if (!c.get("account").roles.includes(role)) throw new ApiError("FORBIDDEN");
    await next();
  };
}
