import type { StudyPlan } from "@praticy/contracts";
import {
  Button,
  Character,
  dropLockedOutfit,
  Notice,
  OUTFITS,
  readOutfit,
  totalXp,
  useResource,
  writeOutfit,
} from "@praticy/ui";
import { useState } from "react";
import landscape from "./art/landscape.webp";
import { Icon, LOCK } from "./icon.tsx";
import { WardrobeSkeleton } from "./skeletons.tsx";

export function Wardrobe() {
  const { data, error, reload } = useResource<StudyPlan>("/study/today");
  if (data) return <Closet xp={totalXp(data.experience)} />;
  if (!error) return <WardrobeSkeleton />;
  return (
    <div className="grid justify-items-start gap-4">
      <Notice tone="error">{error}</Notice>
      <Button onClick={reload}>Tentar de novo</Button>
    </div>
  );
}

/** Vale na hora, sem botão de salvar, e só neste aparelho. */
function Closet({ xp }: { xp: number }) {
  const [outfit, setOutfit] = useState(() => {
    dropLockedOutfit(xp);
    return readOutfit();
  });
  const worn = OUTFITS.find(({ name }) => name === outfit);
  const next = OUTFITS.find((o) => o.xp > xp);
  return (
    <div className="grid gap-8">
      <div className="relative isolate grid justify-items-center overflow-hidden rounded-panel px-4 pt-6">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${landscape})`, filter: "var(--art)" }}
          className="absolute inset-0 -z-10 bg-cover bg-bottom"
        />
        <div className="rounded-panel bg-surface px-6 py-3 text-center">
          <h1 className="text-3xl">Guarda-roupa</h1>
          <p>
            {next
              ? `Você tem ${xp} XP. Com mais ${next.xp - xp}, libera: ${next.label}.`
              : `Você tem ${xp} XP e liberou todas as roupas.`}
          </p>
        </div>
        {/* A chave refaz o mascote, que entra em cena com a roupa nova. */}
        <Character
          key={outfit}
          pose="mug"
          outfit={outfit}
          mood="happy"
          className="mt-8 w-56 sm:w-64"
        />
        <p aria-live="polite" className="sr-only">
          Vestindo: {worn?.label}
        </p>
      </div>
      <fieldset>
        <legend className="mb-4 text-secondary">
          Aulas e histórias dão XP. A roupa escolhida vale só neste aparelho.
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {OUTFITS.map(({ name, label, xp: price }) => {
            const locked = price > xp;
            return (
              <label
                key={name}
                className="grid cursor-pointer justify-items-center rounded-panel border-2 border-line bg-surface p-3 text-center has-checked:border-primary has-checked:bg-tint has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
              >
                <input
                  type="radio"
                  name="outfit"
                  className="sr-only"
                  disabled={locked}
                  checked={outfit === name}
                  onChange={() => {
                    writeOutfit(name);
                    setOutfit(name);
                  }}
                />
                <Character
                  pose="mug"
                  outfit={name}
                  className={`w-full max-w-28 ${locked ? "opacity-40 grayscale" : ""}`}
                />
                <span className="font-extrabold">{label}</span>
                <span className="flex min-h-6 items-center gap-1 text-sm text-secondary">
                  {locked && <Icon path={LOCK} className="size-4" />}
                  {locked ? `${price} XP` : outfit === name ? "Vestindo" : "Liberada"}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
