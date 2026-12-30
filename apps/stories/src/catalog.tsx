import type { StoryCard } from "@praticy/contracts";
import { api, Button, Character, CharacterSays, Notice, useResource, useSubmit } from "@praticy/ui";
import { useEffect } from "react";
import { useLocation } from "wouter";
import lobby from "./art/lobby.webp";
import { CatalogSkeleton } from "./skeletons.tsx";

export function Catalog() {
  const { data, error, reload } = useResource<StoryCard[]>("/stories");
  useEffect(() => {
    if (!data?.length) return;
    // O catálogo não depende do mapa. Se falhar, a partida tenta de novo.
    import("./map/scene.ts").then(({ prepareMap }) => prepareMap()).catch(() => {});
  }, [data]);
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <h1 className="text-3xl">Histórias</h1>
      {error && (
        <>
          <Notice tone="error">{error}</Notice>
          <Button onClick={reload}>Tentar de novo</Button>
        </>
      )}
      {!data && !error && <CatalogSkeleton />}
      {data?.length === 0 && (
        <CharacterSays>
          <p className="text-lg">Nenhuma história publicada ainda. A primeira está em revisão.</p>
        </CharacterSays>
      )}
      {data?.map((story) => (
        <Story key={story.id} story={story} />
      ))}
    </div>
  );
}

function Story({ story }: { story: StoryCard }) {
  const [, navigate] = useLocation();
  const start = (restart: boolean) => async () => {
    const { id } = await api<{ id: string }>("POST", `/stories/${story.id}/playthroughs`, {
      restart,
    });
    navigate(`/jogar/${id}`);
  };
  const go = useSubmit(start(false));
  const again = useSubmit(start(true));
  const failure = go.error ?? again.error;
  return (
    <article className="overflow-hidden rounded-panel border-2 border-line bg-surface">
      <div className="relative">
        <img src={lobby} alt="" className="aspect-2/1 w-full object-cover [filter:var(--art)]" />
        <Character pose={story.pose} className="absolute! right-[4%] -bottom-[6%] w-[38%]" />
      </div>
      <div className="grid gap-4 p-5 sm:p-7">
        <h2 lang="en" className="text-2xl sm:text-3xl">
          {story.title}
        </h2>
        <p className="text-lg">{story.premisePt}</p>
        <p className="text-secondary">
          {[...story.genres, `inglês ${story.level}`, `cerca de ${story.minutes} min`].join(", ")}
        </p>
        {story.draft && (
          <p className="text-secondary">
            Episódio de teste. O inglês ainda não passou pela segunda revisão.
          </p>
        )}
        {failure && <Notice tone="error">{failure}</Notice>}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => go.submit()} busy={go.busy}>
            {{ new: "Começar", playing: "Continuar", finished: "Jogar de novo" }[story.progress]}
          </Button>
          {story.progress === "playing" && (
            <Button tone="plain" onClick={() => again.submit()} busy={again.busy}>
              Recomeçar
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
