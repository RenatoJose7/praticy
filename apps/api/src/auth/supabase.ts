import type { SupabaseConfig } from "@praticy/database";
import {
  type AuthProvider,
  type AuthSession,
  AuthUnavailable,
  type Mail,
  type Proof,
  type SendMail,
} from "./provider.ts";

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  user?: { id: string; email?: string };
};

function toSession(body: TokenResponse | null): AuthSession | null {
  if (!body?.access_token || !body.refresh_token || !body.user) return null;
  return {
    user: { id: body.user.id, email: body.user.email ?? "" },
    tokens: { accessToken: body.access_token, refreshToken: body.refresh_token },
  };
}

/**
 * Supabase Auth por HTTP. Com `sendMail`, o link e o código são pedidos ao Supabase e entregues por nós.
 * Sem ele, quem envia é o Supabase, e os modelos de e-mail precisam usar `{{ .TokenHash }}`.
 */
export function createSupabaseAuth(
  config: SupabaseConfig,
  { fetcher = fetch, sendMail }: { fetcher?: typeof fetch; sendMail?: SendMail } = {},
): AuthProvider {
  async function call<T>(
    method: string,
    path: string,
    options: { body?: unknown; bearer?: string; admin?: boolean } = {},
  ): Promise<T | null> {
    const key = options.admin ? config.secretKey : config.publishableKey;
    let res: Response;
    try {
      res = await fetcher(`${config.url}/auth/v1${path}`, {
        method,
        headers: {
          apikey: key,
          ...(options.bearer ? { authorization: `Bearer ${options.bearer}` } : {}),
          "content-type": "application/json",
        },
        ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new AuthUnavailable("auth unreachable");
    }
    if (res.status === 429 || res.status >= 500) throw new AuthUnavailable(`auth ${res.status}`);
    if (!res.ok) return null;
    const text = await res.text();
    return (text ? JSON.parse(text) : {}) as T;
  }
  const captcha = (token?: string) =>
    token ? { gotrue_meta_security: { captcha_token: token } } : {};

  const verify = async (type: "email" | "recovery", proof: Proof) =>
    toSession(
      await call("POST", "/verify", {
        body:
          "token" in proof
            ? { type, token_hash: proof.token }
            : { type, email: proof.email, token: proof.code },
      }),
    );

  async function deliver(mail: Omit<Mail, "token" | "code">, extra: object = {}): Promise<void> {
    const link = await call<{ hashed_token: string; email_otp: string }>(
      "POST",
      "/admin/generate_link",
      {
        admin: true,
        body: { type: mail.kind, email: mail.to, ...extra },
      },
    );
    if (link) await sendMail?.({ ...mail, token: link.hashed_token, code: link.email_otp });
  }

  return {
    async googleLogin(idToken, nonce, accessToken) {
      return toSession(
        await call("POST", "/token?grant_type=id_token", {
          body: { provider: "google", id_token: idToken, nonce, access_token: accessToken },
        }),
      );
    },
    async createGoogleUser(email, displayName, termsVersion) {
      // Só após conferir o e-mail no Google. Nunca atualiza uma conta já existente.
      await call("POST", "/admin/users", {
        admin: true,
        body: {
          email,
          email_confirm: true,
          user_metadata: {
            display_name: displayName,
            adult_declared: true,
            terms_version: termsVersion,
          },
        },
      });
    },
    async signup({ email, password, displayName, termsVersion, captchaToken }) {
      const data = {
        display_name: displayName,
        adult_declared: true,
        terms_version: termsVersion,
      };
      if (sendMail) {
        return deliver({ to: email, kind: "signup", name: displayName }, { password, data });
      }
      await call("POST", "/signup", { body: { email, password, data, ...captcha(captchaToken) } });
    },
    async login({ email, password, captchaToken }) {
      return toSession(
        await call("POST", "/token?grant_type=password", {
          body: { email, password, ...captcha(captchaToken) },
        }),
      );
    },
    confirmEmail: (proof) => verify("email", proof),
    async requestRecovery({ email, captchaToken }) {
      if (sendMail) return deliver({ to: email, kind: "recovery" });
      await call("POST", "/recover", { body: { email, ...captcha(captchaToken) } });
    },
    async resetPassword(proof, password) {
      const session = await verify("recovery", proof);
      if (!session) return null;
      const bearer = session.tokens.accessToken;
      if (!(await call("PUT", "/user", { bearer, body: { password } }))) return null;
      await call("POST", "/logout?scope=others", { bearer });
      return session;
    },
    async getUser(accessToken) {
      const user = await call<{ id: string; email?: string }>("GET", "/user", {
        bearer: accessToken,
      });
      return user ? { id: user.id, email: user.email ?? "" } : null;
    },
    async refresh(refreshToken) {
      return toSession(
        await call("POST", "/token?grant_type=refresh_token", {
          body: { refresh_token: refreshToken },
        }),
      );
    },
    async logout(accessToken, scope) {
      await call("POST", `/logout?scope=${scope}`, { bearer: accessToken });
    },
    async deleteUser(userId) {
      await call("DELETE", `/admin/users/${userId}`, { admin: true });
    },
  };
}
