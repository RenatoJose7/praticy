import type { StoryCard } from "@praticy/contracts";
import {
  api,
  Button,
  Character,
  CharacterSays,
  Notice,
  ReportLink,
  useResource,
  useSubmit,
} from "@praticy/ui";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Carousel, SLIDE } from "./carousel.tsx";
import { coverOf } from "./covers.ts";
import { ALL, Filters, matches } from "./filters.tsx";
import { CatalogSkeleton } from "./skeletons.tsx";

export function Catalog() {
  const { data, error, reload } = useResource<StoryCard[]>("/stories");
  const [filter, setFilter] = useState(ALL);
  const shown = data?.filter((story) => matches(story, filter)) ?? [];
  useEffect(() => {
    if (!data?.length) return;
    // O catálogo não depende do mapa. Se falhar, a partida tenta de novo.
    import("./map/scene.ts").then(({ prepareMap }) => prepareMap()).catch(() => {});
  }, [data]);
  return (
    <div className="grid grid-cols-1 gap-6">
      <h1 className="text-center text-4xl">Histórias</h1>
      {error && (
        <div className="grid justify-items-center gap-4">
          <Notice tone="error">{error}</Notice>
          <Button onClick={reload}>Tentar de novo</Button>
        </div>
      )}
      {!data && !error && <CatalogSkeleton />}
      {data?.length === 0 && (
        <CharacterSays>
          <p className="text-lg">Nenhuma história publicada ainda. A primeira está em revisão.</p>
        </CharacterSays>
      )}
      {data && data.length > 0 && (
        <>
          <Filters stories={data} value={filter} onChange={setFilter} />
          {shown.length > 0 ? (
            // A chave volta à primeira página quando o filtro muda.
            <Carousel key={Object.values(filter).join("|")} label="Catálogo">
              {shown.map((story) => (
                <li key={story.id} className={SLIDE}>
                  <Story story={story} />
                </li>
              ))}
            </Carousel>
          ) : (
            <div className="grid justify-items-center gap-4 py-10 text-center">
              <p className="text-lg">Ainda não tem história com esses filtros.</p>
              <Button onClick={() => setFilter(ALL)}>Limpar filtros</Button>
            </div>
          )}
        </>
      )}
      <p className="text-center">
        <ReportLink>Achou um erro? Avise a gente</ReportLink>
      </p>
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
    <article className="flex h-full flex-col overflow-hidden rounded-panel border-2 border-line bg-surface">
      <div className="relative">
        <img
          src={coverOf(story.id)}
          alt=""
          className="aspect-2/1 w-full object-cover [filter:var(--art)]"
        />
        <Character pose={story.pose} className="absolute! right-[4%] -bottom-[6%] w-[38%]" />
      </div>
      <div className="flex grow flex-col gap-3 p-5">
        <h2 lang="en" className="text-2xl">
          {story.title}
        </h2>
        <p>{story.premisePt}</p>
        <p className="text-sm text-secondary">
          {[...story.genres, `inglês ${story.level}`, `cerca de ${story.minutes} min`].join(", ")}
        </p>
        {story.draft && (
          <p className="text-secondary">
            Episódio de teste. O inglês ainda não passou pela segunda revisão.
          </p>
        )}
        {failure && <Notice tone="error">{failure}</Notice>}
        <div className="mt-auto flex flex-wrap gap-3">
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
