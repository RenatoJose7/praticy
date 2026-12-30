import { z } from "zod";
import { AiState } from "./ai.ts";
import { TERMS_VERSION } from "./terms.ts";

export const Email = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const Password = z.string().min(10).max(128);

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const SignupRequest = z.strictObject({
  email: Email,
  password: Password,
  displayName: z.string().trim().min(1).max(60),
  adultDeclared: z.literal(true),
  termsVersion: z.literal(TERMS_VERSION),
  captchaToken: z.string().max(4096).optional(),
});
export type SignupRequest = z.infer<typeof SignupRequest>;

export const LoginRequest = z.strictObject({
  email: Email,
  password: z.string().min(1).max(128),
  captchaToken: z.string().max(4096).optional(),
});
export type LoginRequest = z.infer<typeof LoginRequest>;

export const RecoverRequest = z.strictObject({
  email: Email,
  captchaToken: z.string().max(4096).optional(),
});

const OneTimeToken = z.string().min(20).max(512);
/** O código sozinho não identifica ninguém: vale só junto do e-mail que o recebeu. */
const OneTimeCode = z.string().regex(/^\d{6,10}$/);
export const ConfirmRequest = z.union([
  z.strictObject({ token: OneTimeToken }),
  z.strictObject({ email: Email, code: OneTimeCode }),
]);
export const ResetPasswordRequest = z.union([
  z.strictObject({ token: OneTimeToken, password: Password }),
  z.strictObject({ email: Email, code: OneTimeCode, password: Password }),
]);

export const PasswordCheck = z.strictObject({ password: z.string().min(1).max(128) });

export const CorrectionMode = z.enum(["immersive", "balanced", "intensive"]);
export const SupportLanguage = z.enum(["pt", "en"]);

export const Preferences = z.strictObject({
  dailyMinutes: z.int().min(5).max(180),
  correctionMode: CorrectionMode,
  supportLanguage: SupportLanguage,
  audioEnabled: z.boolean(),
  timezone: z.string().max(64).refine(isTimeZone),
});
export type Preferences = z.infer<typeof Preferences>;

export const PreferencesPatch = Preferences.partial().refine((v) => Object.keys(v).length > 0);
export type PreferencesPatch = z.infer<typeof PreferencesPatch>;

export const Role = z.enum(["learner", "editor", "admin"]);
export type Role = z.infer<typeof Role>;

export const Me = z.object({
  id: z.uuid(),
  email: z.string(),
  displayName: z.string(),
  roles: z.array(Role),
  preferences: Preferences,
  ai: AiState,
});
export type Me = z.infer<typeof Me>;

export const PublicConfig = z.object({
  signupOpen: z.boolean(),
  googleEnabled: z.boolean().optional(),
});
export type PublicConfig = z.infer<typeof PublicConfig>;

export const FlagKey = z.enum(["signup_open", "ai_enabled"]);
export type FlagKey = z.infer<typeof FlagKey>;
export const Flags = z.record(FlagKey, z.boolean());
export type Flags = z.infer<typeof Flags>;
export const SetFlagRequest = z.strictObject({ value: z.boolean() });

export const AccountLookup = z.strictObject({ email: Email });
export const AccountBlock = z.strictObject({ id: z.uuid(), blocked: z.boolean() });
export type ManagedAccount = z.infer<typeof AccountBlock> & { displayName: string };
