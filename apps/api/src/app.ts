import {
  AccountBlock,
  AccountLookup,
  type AiState,
  ConfirmRequest,
  FlagKey,
  LoginRequest,
  type Me,
  PasswordCheck,
  PreferencesPatch,
  type PublicConfig,
  RecoverRequest,
  ResetPasswordRequest,
  SetFlagRequest,
  SignupRequest,
} from "@praticy/contracts";
import type { OwnAccount } from "@praticy/database";
import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import { googleRoutes } from "./auth/google.ts";
import { type AuthSession, AuthUnavailable, type Proof } from "./auth/provider.ts";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { limitAttempts, readBody, requireOrigin } from "./http.ts";
import { finishDeletions } from "./maintenance.ts";
import { placementRoutes } from "./placement.ts";
import { reportRoutes } from "./reports.ts";
import { reviewRoutes } from "./reviews.ts";
import {
  clearSession,
  rejectSession,
  requireAccount,
  requireRole,
  type SessionEnv,
  writeSession,
} from "./session.ts";
import { storyRoutes } from "./stories.ts";
import { studyRoutes } from "./study.ts";

function aiStateOf(account: OwnAccount, enabled: boolean, ready: boolean): AiState {
  if (account.aiAccess === "none" || !ready) return "not_available";
  return enabled ? "on" : "disabled";
}

export function createApp(deps: AppDeps) {
  const log = deps.log ?? ((entry) => console.error(JSON.stringify(entry)));
  const app = new Hono<SessionEnv>();

  app.use(
    secureHeaders({
      contentSecurityPolicy: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      },
      referrerPolicy: "no-referrer",
      xFrameOptions: "DENY",
    }),
  );

  app.onError((error, c) => {
    if (error instanceof ApiError) return error.toResponse();
    // Sem corpo, e-mail ou token: só o necessário para achar a falha.
    log({
      level: "error",
      method: c.req.method,
      route: c.req.path,
      name: error.name,
      message: error.message,
    });
    const down = error instanceof AuthUnavailable;
    return new ApiError(
      "INTERNAL",
      down ? "O login está fora do ar. Tente em instantes." : undefined,
    ).toResponse();
  });

  const api = new Hono<SessionEnv>();
  api.use(async (c, next) => {
    await next();
    c.header("cache-control", "no-store");
  });
  api.use(requireOrigin(deps.origin));
  const upTo = (kilobytes: number) =>
    bodyLimit({
      maxSize: kilobytes * 1024,
      onError: () => new ApiError("VALIDATION_FAILED").toResponse(),
    });
  const [common, withImage] = [upTo(64), upTo(800)];
  api.use((c, next) => (c.req.path === "/api/v1/reports" ? withImage(c, next) : common(c, next)));

  api.get("/config", async (c) => {
    const flags = await deps.store.readFlags();
    return c.json({
      signupOpen: flags.signup_open,
      ...(deps.google ? { googleEnabled: true } : {}),
    } satisfies PublicConfig);
  });

  // Entrada e saída ------------------------------------------------------
  const signIn = async (c: Context, session: AuthSession | null, failure: string) => {
    if (!session) throw new ApiError("UNAUTHENTICATED", failure);
    const profile = await deps.store.readOwnAccount({
      userId: session.user.id,
      accessToken: session.tokens.accessToken,
    });
    if (profile?.status !== "active" || profile.id !== session.user.id) {
      return rejectSession(c, "Esta conta não está disponível.");
    }
    writeSession(c, session.tokens);
    return c.body(null, 204);
  };

  const limitProof = (c: Context, proof: Proof) =>
    "code" in proof ? limitAttempts(c, deps, "code", proof.email) : limitAttempts(c, deps, "token");
  const refusal = (proof: Proof) =>
    "code" in proof
      ? "Código incorreto ou vencido. Confira os números ou peça outro."
      : "Este link venceu ou já foi usado.";

  api.route("/auth/google", googleRoutes(deps));
  api.post("/auth/signup", async (c) => {
    const input = await readBody(c, SignupRequest);
    await limitAttempts(c, deps, "signup", input.email);
    if (!(await deps.store.readFlags()).signup_open) throw new ApiError("SIGNUP_CLOSED");
    await deps.auth.signup(input);
    return c.body(null, 202);
  });
  api.post("/auth/confirm", async (c) => {
    const proof = await readBody(c, ConfirmRequest);
    await limitProof(c, proof);
    return signIn(c, await deps.auth.confirmEmail(proof), refusal(proof));
  });
  api.post("/auth/login", async (c) => {
    const input = await readBody(c, LoginRequest);
    await limitAttempts(c, deps, "login", input.email);
    return signIn(
      c,
      await deps.auth.login(input),
      "E-mail ou senha incorretos, ou e-mail ainda não confirmado.",
    );
  });
  api.post("/auth/recover", async (c) => {
    const input = await readBody(c, RecoverRequest);
    await limitAttempts(c, deps, "recover", input.email);
    await deps.auth.requestRecovery(input);
    return c.body(null, 202);
  });
  api.post("/auth/reset", async (c) => {
    const { password, ...proof } = await readBody(c, ResetPasswordRequest);
    await limitProof(c, proof);
    return signIn(c, await deps.auth.resetPassword(proof, password), refusal(proof));
  });

  const account = requireAccount(deps);
  for (const [path, scope] of [
    ["/auth/logout", "local"],
    ["/auth/logout-all", "global"],
  ] as const) {
    api.post(path, account, async (c) => {
      await deps.auth.logout(c.get("accessToken"), scope);
      clearSession(c);
      return c.body(null, 204);
    });
  }

  // Minha conta ----------------------------------------------------------
  api.get("/me", account, async (c) => {
    const own = c.get("account");
    const flags = await deps.store.readFlags();
    return c.json({
      id: own.id,
      email: c.get("email"),
      displayName: own.displayName,
      roles: own.roles,
      preferences: own.preferences,
      ai: aiStateOf(own, flags.ai_enabled, Boolean(deps.ai)),
    } satisfies Me);
  });
  api.patch("/me/preferences", account, async (c) => {
    await deps.store.updatePreferences(c.get("account").id, await readBody(c, PreferencesPatch));
    return c.body(null, 204);
  });

  /** Pede a senha de novo e devolve a sessão extra que essa conferência abriu. */
  async function confirmPassword(c: Context<SessionEnv>): Promise<void> {
    const { password } = await readBody(c, PasswordCheck);
    const email = c.get("email");
    await limitAttempts(c, deps, "login", email);
    const checked = await deps.auth.login({ email, password });
    if (checked?.user.id !== c.get("account").id)
      throw new ApiError("FORBIDDEN", "Senha incorreta.");
    await deps.auth.logout(checked.tokens.accessToken, "local");
  }
  api.post("/me/export", account, async (c) => {
    await confirmPassword(c);
    const data = await deps.store.exportAccount(c.get("account").id);
    c.header("content-disposition", 'attachment; filename="meus-dados.json"');
    return c.json({ exportedAt: new Date().toISOString(), email: c.get("email"), ...data });
  });
  api.delete("/me", account, async (c) => {
    await confirmPassword(c);
    const { id } = c.get("account");
    await deps.store.beginAccountDeletion(id);
    clearSession(c);
    // A conta já está bloqueada. Se o apagamento falhar, a rotina diária termina.
    await finishDeletions(deps, [id]).catch((error: Error) =>
      log({ level: "error", route: "delete-account", message: error.message }),
    );
    return c.body(null, 202);
  });

  storyRoutes(api, deps, account);
  studyRoutes(api, deps, account);
  placementRoutes(api, deps, account);
  reviewRoutes(api, deps, account);

  // Administração --------------------------------------------------------
  const admin = requireRole("admin");
  reportRoutes(api, deps, account, admin);
  api.post("/admin/accounts/lookup", account, admin, async (c) => {
    const { email } = await readBody(c, AccountLookup);
    const result = await deps.store.findManagedAccount(c.get("account").id, email);
    if (!result)
      throw new ApiError("NOT_FOUND", "Nenhuma conta disponível para alteração com esse e-mail.");
    return c.json(result);
  });
  api.put("/admin/accounts/block", account, admin, async (c) => {
    const { id, blocked } = await readBody(c, AccountBlock);
    if (!(await deps.store.setAccountBlocked(c.get("account").id, id, blocked)))
      throw new ApiError("NOT_FOUND");
    return c.body(null, 204);
  });
  api.get("/admin/flags", account, admin, async (c) => c.json(await deps.store.readFlags()));
  api.put("/admin/flags/:key", account, admin, async (c) => {
    const key = FlagKey.safeParse(c.req.param("key"));
    if (!key.success) throw new ApiError("NOT_FOUND");
    const { value } = await readBody(c, SetFlagRequest);
    await deps.store.setFlag(c.get("account").id, key.data, value);
    return c.body(null, 204);
  });

  api.all("*", () => new ApiError("NOT_FOUND").toResponse());
  app.route("/api/v1", api);
  app.all("/api/*", () => new ApiError("NOT_FOUND").toResponse());
  app.get("/", (c) => c.redirect("/academy/"));
  if (deps.assets) {
    const { assets } = deps;
    app.get("*", async (c) => {
      const res = await assets(c.req.raw);
      return new Response(res.body, res);
    });
  }
  return app;
}
