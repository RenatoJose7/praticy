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
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="cursor-pointer rounded-lg text-primary underline decoration-dotted decoration-3 underline-offset-8 hover:bg-tint aria-expanded:bg-tint"
        >
          {expression}
        </button>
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
