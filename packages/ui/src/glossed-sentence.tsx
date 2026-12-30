import { useId, useState } from "react";

type Props = { before: string; expression: string; after: string; gloss: string; note: string };

/** O gesto comum às duas aplicações: sublinhado pontilhado indica trecho consultável. */
export function GlossedSentence({ before, expression, after, gloss, note }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p lang="en" className="text-xl leading-snug font-extrabold sm:text-2xl lg:text-4xl">
        {before}
        {/* biome-ignore lint/a11y/useSemanticElements: <button> não quebra de linha como texto e deixa a pontuação solta */}
        <span
          role="button"
          tabIndex={0}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            setOpen(!open);
          }}
          className="cursor-pointer rounded-lg box-decoration-clone text-primary underline decoration-dotted decoration-3 underline-offset-8 hover:bg-tint aria-expanded:bg-tint"
        >
          {expression}
        </span>
        {after}
      </p>
      <div id={id} aria-live="polite" className="mt-2 lg:mt-4 lg:min-h-20">
        {open ? (
          <>
            <p className="text-lg font-bold">{gloss}</p>
            <p className="text-secondary">{note}</p>
          </>
        ) : (
          <p className="text-secondary">Toque no trecho sublinhado para ver o que significa.</p>
        )}
      </div>
    </div>
  );
}
