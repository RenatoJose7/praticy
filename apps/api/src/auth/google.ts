import { Email, SignupRequest } from "@praticy/contracts";
import { Hono } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { z } from "zod";
import type { AppDeps } from "../deps.ts";
import { ApiError } from "../errors.ts";
import { limitAttempts, readBody } from "../http.ts";
import { writeSession } from "../session.ts";

const COOKIE = "__Host-google";
const signup = SignupRequest.pick({ adultDeclared: true, termsVersion: true, displayName: true });
const start = z.strictObject({
  destination: z.enum(["/academy/", "/stories/", "/admin/"]),
  signup: signup.optional(),
});
const flow = start.extend({
  state: z.string(),
  nonce: z.string(),
  verifier: z.string(),
  expiry: z.number(),
});
const tokens = z.object({ id_token: z.string().min(1), access_token: z.string().min(1) });
const profile = z.object({ email: Email, email_verified: z.literal(true) });
const digest = async (value: string) =>
  new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));

export function googleRoutes(deps: AppDeps) {
  const routes = new Hono();
  const google = deps.google;
  if (!google) return routes;
  const request = google.fetcher ?? fetch;
  const redirect_uri = `${deps.origin}/api/v1/auth/google/callback`;
  routes.post("/start", async (c) => {
    const input = await readBody(c, start);
    await limitAttempts(c, deps, input.signup ? "signup" : "login");
    if (input.signup && !(await deps.store.readFlags()).signup_open)
      throw new ApiError("SIGNUP_CLOSED");
    const state = crypto.randomUUID();
    const nonce = crypto.randomUUID();
    const verifier = crypto.randomUUID() + crypto.randomUUID();
    await setSignedCookie(
      c,
      COOKIE,
      JSON.stringify({ ...input, state, nonce, verifier, expiry: Date.now() + 600000 }),
      deps.rateLimitSecret,
      { path: "/", maxAge: 600, httpOnly: true, secure: true, sameSite: "Lax" },
    );
    const params = new URLSearchParams({
      client_id: google.clientId,
      redirect_uri,
      response_type: "code",
      scope: "openid email",
      state,
      nonce: Array.from(await digest(nonce), (b) => b.toString(16).padStart(2, "0")).join(""),
      code_challenge: btoa(String.fromCharCode(...(await digest(verifier))))
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replace(/=+$/, ""),
      code_challenge_method: "S256",
    });
    return c.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
  });
  routes.get("/callback", async (c) => {
    const fail = (reason = "failed") => c.redirect(`/academy/entrar?google=${reason}`);
    const raw = await getSignedCookie(c, deps.rateLimitSecret, COOKIE);
    if (!raw) return fail();
    const parsed = flow.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.state !== c.req.query("state")) return fail();
    deleteCookie(c, COOKIE, { path: "/", secure: true });
    const { expiry, verifier, nonce, signup, destination } = parsed.data;
    const code = c.req.query("code");
    if (!code || expiry < Date.now()) return fail();
    try {
      if (signup && !(await deps.store.readFlags()).signup_open) return fail("closed");
      const response = await request("https://oauth2.googleapis.com/token", {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        body: new URLSearchParams({
          client_id: google.clientId,
          client_secret: google.clientSecret,
          code,
          code_verifier: verifier,
          grant_type: "authorization_code",
          redirect_uri,
        }),
      });
      if (!response.ok) return fail();
      const { id_token, access_token } = tokens.parse(await response.json());
      if (signup) {
        const info = await request("https://openidconnect.googleapis.com/v1/userinfo", {
          headers: { authorization: `Bearer ${access_token}` },
          signal: AbortSignal.timeout(8000),
        });
        if (!info.ok) return fail();
        const { email } = profile.parse(await info.json());
        await deps.auth.createGoogleUser?.(email, signup.displayName, signup.termsVersion);
      }
      // O Supabase verifica assinatura, audiência e nonce. O gatilho do banco
      // impede criar um perfil sem declaração pela rota de entrada.
      const session = await deps.auth.googleLogin?.(id_token, nonce, access_token);
      if (!session) return fail();
      const account = await deps.store.readOwnAccount({
        userId: session.user.id,
        accessToken: session.tokens.accessToken,
      });
      if (account?.status !== "active" || account.id !== session.user.id) return fail();
      writeSession(c, session.tokens);
      return c.redirect(destination);
    } catch {
      // Nunca registrar código, tokens, dados do perfil ou respostas dos provedores.
      return fail();
    }
  });
  return routes;
}
