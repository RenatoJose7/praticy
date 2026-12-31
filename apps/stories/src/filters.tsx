import type { StoryCard } from "@praticy/contracts";

/** Sempre à vista, mesmo antes de ter história. Tema novo em uma história entra sozinho. */
const GENRES = ["cotidiano", "humor", "mistério", "suspense", "trabalho", "viagem"];
const LEVELS = ["A1", "A2", "B1"];
const PROGRESS: Record<StoryCard["progress"], string> = {
  new: "Novas",
  playing: "Em andamento",
  finished: "Terminadas",
};
export type Filter = { genre: string; level: string; progress: string };
export const ALL: Filter = { genre: "", level: "", progress: "" };

export const matches = (story: StoryCard, { genre, level, progress }: Filter) =>
  (!genre || story.genres.includes(genre)) &&
  (!level || story.level === level) &&
  (!progress || story.progress === progress);

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function Filters({
  stories,
  value,
  onChange,
}: {
  stories: StoryCard[];
  value: Filter;
  onChange: (value: Filter) => void;
}) {
  const levels = [...new Set([...LEVELS, ...stories.map((s) => s.level)])].sort();
  const groups = [
    {
      key: "genre" as const,
      label: "Tema",
      options: [...new Set([...GENRES, ...stories.flatMap((s) => s.genres)])]
        .sort((a, b) => a.localeCompare(b, "pt-BR"))
        .map((name) => [name, capital(name)] as const),
    },
    { key: "level" as const, label: "Nível", options: levels.map((l) => [l, l] as const) },
    {
      key: "progress" as const,
      label: "Situação",
      options: Object.entries(PROGRESS),
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-x-8">
      {groups.map(({ key, label, options }) => (
        // biome-ignore lint/a11y/useSemanticElements: `fieldset` não aceita a legenda na mesma linha
        <div
          key={key}
          role="group"
          aria-label={label}
          className="flex items-center gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:flex-wrap"
        >
          <span aria-hidden="true" className="text-secondary">
            {label}
          </span>
          {[["", "Todos"] as const, ...options].map(([name, text]) => (
            <button
              key={name}
              type="button"
              aria-pressed={value[key] === name}
              onClick={() => onChange({ ...value, [key]: name })}
              className="min-h-11 shrink-0 cursor-pointer rounded-full border-2 border-line bg-surface px-4 font-extrabold text-secondary hover:text-text aria-pressed:border-primary aria-pressed:bg-tint aria-pressed:text-primary"
            >
              {!name && key === "progress" ? "Todas" : text}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
