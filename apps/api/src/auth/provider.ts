export type Tokens = { accessToken: string; refreshToken: string };
export type AuthUser = { id: string; email: string };
export type AuthSession = { user: AuthUser; tokens: Tokens };

export type SignupInput = {
  email: string;
  password: string;
  displayName: string;
  termsVersion: string;
  captchaToken?: string | undefined;
};

/** Provedor fora do ar. Diferente de credencial inválida, que devolve `null`. */
export class AuthUnavailable extends Error {}

export interface AuthProvider {
  /** Não revela se o e-mail já existe. */
  signup(input: SignupInput): Promise<void>;
  login(input: {
    email: string;
    password: string;
    captchaToken?: string | undefined;
  }): Promise<AuthSession | null>;
  confirmEmail(token: string): Promise<AuthSession | null>;
  /** Não revela se o e-mail existe. */
  requestRecovery(input: { email: string; captchaToken?: string | undefined }): Promise<void>;
  /** Troca a senha e encerra as outras sessões. */
  resetPassword(token: string, password: string): Promise<AuthSession | null>;
  /** Confere no provedor, para que sessão encerrada valha na hora. */
  getUser(accessToken: string): Promise<AuthUser | null>;
  refresh(refreshToken: string): Promise<AuthSession | null>;
  logout(accessToken: string, scope: "local" | "global"): Promise<void>;
  deleteUser(userId: string): Promise<void>;
}

/** Link de uso único a entregar à pessoa. */
export type Mail = { to: string; kind: "signup" | "recovery"; token: string; name?: string };
