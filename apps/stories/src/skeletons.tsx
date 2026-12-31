import { Loading, Skeleton } from "@praticy/ui";
import { SLIDE, TRACK } from "./carousel.tsx";

export function CatalogSkeleton() {
  return (
    <Loading label="Carregando as histórias" className={`${TRACK} overflow-hidden`}>
      {["a", "b"].map((key) => (
        <div
          key={key}
          className={`${SLIDE} overflow-hidden rounded-panel border-2 border-line bg-surface`}
        >
          <Skeleton className="aspect-2/1 rounded-none!" />
          <div className="grid gap-4 p-5">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
      ))}
    </Loading>
  );
}

/** Mesma disposição da partida: cena em cima, falas e opções embaixo. */
export function SceneSkeleton() {
  return (
    <main className="theme-night min-h-dvh">
      <Loading label="Abrindo a história" className="mx-auto max-w-6xl px-4">
        <div className="flex h-15 items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-28" />
        </div>
        <Skeleton className="h-[38dvh] rounded-panel! lg:h-[48dvh]" />
        <div className="grid gap-6 pt-6 lg:grid-cols-[3fr_2fr] lg:gap-x-8">
          <div className="grid content-start gap-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-6" />
            <Skeleton className="h-6 w-5/6" />
          </div>
          <div className="grid content-start gap-3">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        </div>
      </Loading>
    </main>
  );
}
