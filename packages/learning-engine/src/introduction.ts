import type { Finding } from "./finding.ts";

const BE = "grammar.be-present";

/** Nome, origem e profissão. Aponta só a falta do verbo be, que é inequívoca. */
export function checkIntroduction(input: string): Finding[] {
  const text = input.replace(/[’‘]/g, "'");
  const missing = /\bI (?:from\b|an? \w+)|\bmy name (?!is\b|'s\b)\w+/i.exec(text);
  if (missing)
    return [
      {
        component: BE,
        ok: false,
        excerpt: missing[0],
        suggestion: /name/i.test(missing[0])
          ? missing[0].replace(/name/i, "name is")
          : missing[0].replace(/^I/i, "I'm"),
        explanationPt: "Falta o verbo be. Em inglês, ele aparece sempre: I'm, my name is.",
        confidence: 0.95,
      },
    ];
  return [
    /\b(?:my name(?:'s| is)|I'm|I am) (?!from\b|an? |in\b)[\p{L}]+/iu,
    /\bI(?:'m| am) from [\p{L}]+/iu,
    /\bI(?:'m| am) an? [\p{L}]+|\bI work (?:as|in|at|with|for) [\p{L}]+/iu,
  ].flatMap((pattern) => {
    const match = pattern.exec(text);
    return match ? [{ component: BE, ok: true as const, excerpt: match[0], confidence: 0.9 }] : [];
  });
}
