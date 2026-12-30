const PATTERNS: [string, RegExp][] = [
  ["chave privada", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ["JWT", /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/],
  ["chave secreta do Supabase", /\bsb_secret_[\w-]{10,}/],
  ["chave do Google", /\bAIza[\w-]{35}/],
  ["token do GitHub", /\b(?:gh[pousr]_\w{30,}|github_pat_\w{30,})/],
  ["chave de API", /\bsk-[\w-]{20,}/],
  ["chave do Resend", /\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}\b/],
  ["chave AWS", /\bAKIA[A-Z0-9]{16}\b/],
];

/** Diz o tipo e a linha, nunca o valor encontrado. */
export function findSecrets(text: string): { kind: string; line: number }[] {
  return text.split("\n").flatMap((content, i) =>
    PATTERNS.filter(([, pattern]) => pattern.test(content)).map(([kind]) => ({
      kind,
      line: i + 1,
    })),
  );
}
