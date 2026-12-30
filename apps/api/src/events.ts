import type { LanguageNote } from "@praticy/contracts";
import type { NewEvent } from "@praticy/database";
import type { Finding } from "@praticy/learning-engine";

type Draft = Omit<NewEvent, "id" | "schemaVersion" | "occurredAt">;

/** O que vem da mesma frase leva o mesmo `at`: um acerto nela não é melhora depois do erro. */
export const makeEvent = (draft: Draft, at = new Date().toISOString()): NewEvent => ({
  id: crypto.randomUUID(),
  schemaVersion: 1,
  occurredAt: at,
  ...draft,
});

export const component = (id: string) => ({ kind: "component" as const, id });

export const toNotes = (findings: Finding[]): LanguageNote[] =>
  findings.flatMap((f) =>
    f.ok
      ? []
      : [
          {
            component: f.component,
            excerpt: f.excerpt,
            suggestion: f.suggestion,
            explanationPt: f.explanationPt,
          },
        ],
  );
