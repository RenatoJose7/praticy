import type { SceneView, StoryLine, StoryToken } from "@praticy/contracts";
import { useId, useState } from "react";

type Glosses = SceneView["glosses"];
type Reading = { glosses: Glosses; onLookup: (gloss: string) => void };

/** Cada palavra com a sua tradução, na ordem da frase e sem repetir. */
export function WordList({
  tokens,
  glosses,
  id,
}: {
  tokens: StoryToken[];
  glosses: Glosses;
  id?: string;
}) {
  const seen = [...new Set(tokens.flatMap((t) => t.gloss ?? []))];
  return (
    <ul id={id} className="flex flex-wrap gap-2 rounded-control bg-tint p-3">
      {seen.map((gloss) => (
        <li key={gloss} className="rounded-md bg-surface px-3 py-1">
          <strong lang="en">{glosses[gloss]?.term}</strong>{" "}
          <span className="text-secondary">{glosses[gloss]?.pt}</span>
        </li>
      ))}
    </ul>
  );
}

/** As falas da cena. O significado abre logo abaixo da frase, sem cobri-la. */
export function Lines({
  lines,
  simple,
  ...reading
}: { lines: StoryLine[]; simple: boolean } & Reading) {
  return lines.map((line, i) => {
    const tokens = (simple && line.simple) || line.tokens;
    const text = tokens.map((t) => t.text).join("");
    return (
      <div key={text} className="appear grid gap-2" style={{ animationDelay: `${i * 180}ms` }}>
        <Line speaker={line.speaker} tokens={tokens} {...reading} />
      </div>
    );
  });
}

/** Aberto na última linha visível, o significado ficaria escondido abaixo da caixa. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });

function Line({
  speaker,
  tokens,
  glosses,
  onLookup,
}: { speaker: string | undefined; tokens: StoryToken[] } & Reading) {
  const [open, setOpen] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const list = useId();
  const gloss = open === null ? undefined : glosses[tokens[open]?.gloss ?? ""];
  const toggle = (i: number) => {
    setOpen(i === open ? null : i);
    if (i !== open) onLookup(tokens[i]?.gloss as string);
  };
  return (
    <>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: pelo teclado, o botão logo abaixo mostra todas as palavras */}
      <p
        lang="en"
        className={`text-xl leading-relaxed ${speaker ? "" : "text-secondary"}`}
        onClick={(event) => {
          const word = (event.target as HTMLElement).closest<HTMLElement>("[data-word]");
          if (word) toggle(Number(word.dataset.word));
        }}
      >
        {speaker && <strong className="block text-base text-primary">{speaker}</strong>}
        {tokens.map((t, i) => {
          const key = `${i}${t.text}`;
          if (!t.gloss) return t.text;
          // Expressão tem sublinhado e entra na ordem do Tab; palavra solta só responde ao toque.
          if (glosses[t.gloss]?.en)
            return (
              <button
                key={key}
                type="button"
                aria-expanded={i === open}
                onClick={() => toggle(i)}
                className="cursor-pointer rounded-md underline decoration-primary decoration-dotted decoration-2 underline-offset-6 hover:bg-tint aria-expanded:bg-tint"
              >
                {t.text}
              </button>
            );
          return (
            <span
              key={key}
              data-word={i}
              className={`cursor-pointer rounded-md hover:bg-tint ${i === open ? "bg-tint" : ""}`}
            >
              {t.text}
            </span>
          );
        })}
      </p>
      <button
        type="button"
        aria-expanded={all}
        aria-controls={list}
        onClick={() => setAll(!all)}
        className="sr-only cursor-pointer justify-self-start rounded-md px-2 text-primary focus-visible:not-sr-only"
      >
        Traduzir palavra por palavra
      </button>
      {all && <WordList id={list} tokens={tokens} glosses={glosses} />}
      {gloss && (
        <div ref={reveal} key={open} role="status" className="rounded-control bg-tint px-4 py-3">
          <p>
            <strong lang="en">{gloss.term}</strong>: {gloss.pt}
          </p>
          {gloss.en && (
            <p lang="en" className="text-secondary">
              {gloss.en}
            </p>
          )}
        </div>
      )}
    </>
  );
}
