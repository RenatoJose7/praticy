import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { PGlite } from "@praticy/database/local";
import type { AuthProvider, AuthSession, AuthUser, Mail } from "./provider.ts";

const ACCESS_MINUTES = 60;
const sha = (value: string) => createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(32).toString("base64url");

function hashPassword(password: string, salt = randomBytes(16).toString("hex")): string {
  return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
}
function passwordMatches(password: string, stored: string): boolean {
  const salt = stored.split(":")[0] as string;
  return timingSafeEqual(Buffer.from(hashPassword(password, salt)), Buffer.from(stored));
}

/** Login só para desenvolvimento e testes. Em vez de e-mail, chama `sendMail`. */
export function createLocalAuth(db: PGlite, sendMail: (mail: Mail) => void): AuthProvider {
  async function openSession(user: AuthUser): Promise<AuthSession> {
    const tokens = { accessToken: secret(), refreshToken: secret() };
    await db.query(
      `insert into auth.local_session (access_hash, refresh_hash, user_id, access_expires_at)
       values ($1, $2, $3, now() + make_interval(mins => $4))`,
      [sha(tokens.accessToken), sha(tokens.refreshToken), user.id, ACCESS_MINUTES],
    );
    return { user, tokens };
  }
  async function sendToken(userId: string, { to, kind, name }: Omit<Mail, "token">): Promise<void> {
    const token = secret();
    await db.query(
      "insert into auth.local_token values ($1, $2, $3, now() + make_interval(hours => $4))",
      [sha(token), userId, kind, kind === "signup" ? 24 : 1],
    );
    sendMail({ to, kind, token, ...(name ? { name } : {}) });
  }
  async function spendToken(token: string, kind: Mail["kind"]): Promise<AuthUser | null> {
    const { rows } = await db.query<AuthUser>(
      `delete from auth.local_token t using auth.users u
       where t.token_hash = $1 and t.kind = $2 and t.expires_at > now() and u.id = t.user_id
       returning u.id, u.email`,
      [sha(token), kind],
    );
    return rows[0] ?? null;
  }

  return {
    // Cadastro repetido só reenvia o link enquanto a conta não foi ativada.
    async signup({ email, password, displayName, termsVersion }) {
      const { rows } = await db.query<{ id: string }>(
        `insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, $3)
         on conflict (email) do update set encrypted_password = excluded.encrypted_password
           where users.email_confirmed_at is null
         returning id`,
        [
          email,
          hashPassword(password),
          { display_name: displayName, adult_declared: true, terms_version: termsVersion },
        ],
      );
      if (rows[0]) await sendToken(rows[0].id, { to: email, kind: "signup", name: displayName });
    },
    async login({ email, password }) {
      const { rows } = await db.query<AuthUser & { encrypted_password: string }>(
        "select id, email, encrypted_password from auth.users where email = $1 and email_confirmed_at is not null",
        [email],
      );
      const user = rows[0];
      if (!user || !passwordMatches(password, user.encrypted_password)) return null;
      return openSession({ id: user.id, email: user.email });
    },
    async confirmEmail(token) {
      const user = await spendToken(token, "signup");
      if (!user) return null;
      await db.query("update auth.users set email_confirmed_at = now() where id = $1", [user.id]);
      return openSession(user);
    },
    async requestRecovery({ email }) {
      const { rows } = await db.query<{ id: string }>(
        "select id from auth.users where email = $1 and email_confirmed_at is not null",
        [email],
      );
      if (rows[0]) await sendToken(rows[0].id, { to: email, kind: "recovery" });
    },
    async resetPassword(token, password) {
      const user = await spendToken(token, "recovery");
      if (!user) return null;
      await db.query("update auth.users set encrypted_password = $2 where id = $1", [
        user.id,
        hashPassword(password),
      ]);
      await db.query("delete from auth.local_session where user_id = $1", [user.id]);
      return openSession(user);
    },
    async getUser(accessToken) {
      const { rows } = await db.query<AuthUser>(
        `select u.id, u.email from auth.local_session s join auth.users u on u.id = s.user_id
         where s.access_hash = $1 and s.access_expires_at > now()`,
        [sha(accessToken)],
      );
      return rows[0] ?? null;
    },
    async refresh(refreshToken) {
      const { rows } = await db.query<AuthUser>(
        `delete from auth.local_session s using auth.users u
         where s.refresh_hash = $1 and u.id = s.user_id returning u.id, u.email`,
        [sha(refreshToken)],
      );
      return rows[0] ? openSession(rows[0]) : null;
    },
    async logout(accessToken, scope) {
      const own = "select user_id from auth.local_session where access_hash = $1";
      await db.query(
        scope === "global"
          ? `delete from auth.local_session where user_id in (${own})`
          : "delete from auth.local_session where access_hash = $1",
        [sha(accessToken)],
      );
    },
    async deleteUser(userId) {
      await db.query("delete from auth.users where id = $1", [userId]);
    },
  };
}
