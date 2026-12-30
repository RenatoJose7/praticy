import type { Finding } from "./finding.ts";

const COUNT =
  "(?:\\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|many|several|some|a few|a couple of)";
const UNIT = "(?:minute|hour|day|night|week|month|year|decade|semester)s?";
const ABOUT = "(?:about |almost |nearly |over |around |more than |the last |the past )?";
const LENGTH = `${ABOUT}(?:${COUNT} ${UNIT}|a long time|a while|ages)`;
const DAY =
  "(?:january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)";
const POINT = `(?:(?:early |late )?(?:${DAY}|(?:19|20)\\d\\d)|last \\w+|yesterday|(?:this|that) (?:morning|afternoon|evening)|midday|noon|midnight|then|birth|childhood|\\d{1,2} ?(?:am|pm|o'clock)|\\d{1,2}:\\d\\d|(?:i|he|she|we|they|you|it) (?:was|were|started|began|moved|left|arrived|came|joined|finished|got|met))`;
const PERFECT =
  "(?:have|has|'ve|haven't|hasn't|(?:he|she|it|\\w+)'s been)(?: \\w+){0,3}? ?(?:been|\\w+ed|known|had|done|kept|taught|written|built|run|made|felt|slept|seen|spent|worked)?\\b";
const PRESENT =
  "\\b(?:i|you|we|they|he|she|it)(?:'m|'re| am| is| are| works?| lives?| stud(?:y|ies)| knows?| teach(?:es)?| plays?| speaks?| learns?| do| does)\\b";
const HABIT = /\b(?:every|each|usually|always|often|sometimes|per|a day|a week|plan|will)\b/;

const PARTICIPLES: Record<string, string> = {
  work: "worked",
  live: "lived",
  stud: "studied",
  know: "known",
  teach: "taught",
  play: "played",
  speak: "spoken",
  learn: "learned",
  do: "done",
};
/** "I study" vira "I've studied"; qualquer forma de be vira "been". */
function toPerfect(present: string): string {
  const [, subject = "", verb = ""] = /^(\w+)[' ]*(\w+)$/.exec(present) ?? [];
  const participle = Object.entries(PARTICIPLES).find(([base]) => verb.startsWith(base))?.[1];
  const third = /^(?:he|she|it)$/i.test(subject);
  return `${subject}${third ? " has" : "'ve"} ${participle ?? "been"}`;
}

const find = (pattern: string, text: string) => new RegExp(pattern, "i").exec(text);

/**
 * Regra fixa para for/since e duração até o presente. Conservadora: só aponta erro
 * quando o trecho inteiro é reconhecido; na dúvida, não devolve nada.
 */
export function checkDuration(input: string): Finding[] {
  const findings: Finding[] = [];
  const ok = (component: string, excerpt: string) =>
    findings.push({ component, ok: true, excerpt, confidence: 0.9 });
  for (const sentence of input.replace(/[’‘]/g, "'").split(/[.!?;\n]+/)) {
    const text = sentence.trim();
    const perfect = find(PERFECT, text);
    const badSince = find(`\\bsince (${LENGTH})\\b(?! ago)`, text);
    const goodSince = badSince ? null : find(`\\bsince ${POINT}\\b`, text);
    const goodFor = find(`\\bfor ${LENGTH}\\b`, text);
    const badFor = perfect ? find(`\\bfor (${POINT})\\b`, text) : null;
    if (/\bit(?:'s| is| has been)\b.*\bsince\b/i.test(text) && !badSince) continue;

    if (badSince)
      findings.push({
        component: "grammar.for-since",
        ok: false,
        excerpt: badSince[0],
        suggestion: `for ${badSince[1]}`,
        explanationPt: "Com a duração (dois anos, uma semana), use for. Since pede o começo.",
        confidence: 0.95,
      });
    if (badFor)
      findings.push({
        component: "grammar.for-since",
        ok: false,
        excerpt: badFor[0],
        suggestion: `since ${badFor[1]}`,
        explanationPt: "Com o momento em que começou (2020, Monday), use since.",
        confidence: 0.85,
      });
    const time = badSince ?? goodSince ?? badFor ?? goodFor;
    if (!time) continue;
    if (!badSince && !badFor) ok("grammar.for-since", time[0]);

    if (perfect) {
      ok("grammar.present-perfect-duration", perfect[0]);
      continue;
    }
    const present = find(PRESENT, text);
    if (!present || HABIT.test(text.toLowerCase())) continue;
    // "I'm here for two weeks" pode estar certo. Só anos e since não deixam dúvida.
    const certain =
      !goodFor ||
      (/year|decade|long time|ages/i.test(goodFor[0]) && !/'|am|is|are/.test(present[0]));
    if (certain)
      findings.push({
        component: "grammar.present-perfect-duration",
        ok: false,
        excerpt: present[0],
        suggestion: toPerfect(present[0]),
        explanationPt:
          "Começou no passado e continua até agora: em inglês, use have + particípio. O português usa o presente (trabalho há…).",
        confidence: 0.85,
      });
  }
  return findings;
}
