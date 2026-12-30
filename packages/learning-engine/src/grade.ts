import type { AttemptRequest } from "@praticy/contracts";
import { checkDuration } from "./duration.ts";
import type { Finding } from "./finding.ts";
import { checkIntroduction } from "./introduction.ts";

export type Grading = {
  mode: "key" | "accepted_list" | "rubric";
  accept: string[];
  rule?: "duration" | "introduction" | undefined;
};
export type Grade = {
  verdict: "correct" | "incorrect" | "uncertain";
  confidence: number;
  findings: Finding[];
};

const CONTRACTIONS: [RegExp, string][] = [
  [/\b(i)'m\b/g, "$1 am"],
  [/\b(you|we|they)'re\b/g, "$1 are"],
  [/\b(i|you|we|they)'ve\b/g, "$1 have"],
  [/\b(name|where|what|this)'s\b/g, "$1 is"],
  [/\b(he|she|it)'s (?=been|worked|lived|known|had)/g, "$1 has "],
  [/\b(he|she|it)'s\b/g, "$1 is"],
];
/** Compara sentido de escrita, não tipografia: caixa, pontuação e contração não contam. */
export function normalize(text: string): string {
  let out = text.toLowerCase().replace(/[’‘`]/g, "'");
  for (const [from, to] of CONTRACTIONS) out = out.replace(from, to);
  return out
    .replace(/[.,!?;:"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function grade(grading: Grading, response: AttemptRequest["response"]): Grade {
  if (response.kind === "choice") {
    const right = grading.accept.includes(response.optionId);
    return { verdict: right ? "correct" : "incorrect", confidence: 1, findings: [] };
  }
  const given = normalize(response.text);
  if (grading.accept.some((a) => normalize(a) === given))
    return { verdict: "correct", confidence: 1, findings: [] };
  if (grading.mode === "accepted_list")
    return { verdict: "incorrect", confidence: 0.9, findings: [] };
  if (!grading.rule) return { verdict: "uncertain", confidence: 0, findings: [] };

  const check = grading.rule === "duration" ? checkDuration : checkIntroduction;
  const findings = check(response.text);
  if (findings.some((f) => !f.ok)) return { verdict: "incorrect", confidence: 0.85, findings };
  const complete =
    grading.rule === "duration"
      ? new Set(findings.map((f) => f.component)).size === 2
      : findings.length >= 3;
  return { verdict: complete ? "correct" : "uncertain", confidence: complete ? 0.9 : 0, findings };
}
