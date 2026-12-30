export type Finding = { component: string; excerpt: string; confidence: number } & (
  | { ok: true }
  | { ok: false; suggestion: string; explanationPt: string }
);
