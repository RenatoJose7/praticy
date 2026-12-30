import { Loading, Skeleton } from "@praticy/ui";

const CARD = "rounded-panel border-2 border-line p-5 sm:p-7";

/** Cada desenho repete as medidas da tela real, para nada pular quando ela chega. */
export function TodaySkeleton() {
  return (
    <div className="grid gap-8 sm:gap-10">
      <h1 className="text-4xl">Hoje</h1>
      <Loading label="Carregando seu dia" className="-mt-8 grid gap-8 sm:-mt-10 sm:gap-10">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <Skeleton className="h-6 w-72" />
          <Skeleton className="h-15 w-72 sm:-mt-9" />
        </div>
        <div className="rounded-panel bg-tint p-4 sm:p-6">
          <div className="grid gap-4 rounded-panel bg-surface p-5 sm:max-w-lg sm:p-7">
            <Skeleton className="h-12 w-3/5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
        <div className="grid gap-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 rounded-panel!" />
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid content-start gap-4">
            <Skeleton className="h-8 w-40" />
            <div className="grid gap-13 rounded-panel bg-tint p-5 py-11">
              {["w-2/5", "w-1/2", "w-2/5", "w-3/5"].map((width, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: desenho fixo
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-16 shrink-0 rounded-full!" />
                  <Skeleton className={`h-14 ${width}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="grid content-start gap-3">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </Loading>
    </div>
  );
}

export function LessonSkeleton() {
  return (
    <Loading label="Carregando a aula" className="mx-auto grid max-w-xl gap-6">
      <Skeleton className="h-9 w-3/5" />
      <Skeleton className="h-5 w-4/5" />
      <div className={`grid gap-4 ${CARD}`}>
        <Skeleton className="h-6 w-2/5" />
        <Skeleton className="h-5" />
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-16" />
      </div>
      <Skeleton className="h-13" />
    </Loading>
  );
}

export function AccountSkeleton() {
  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <h1 className="text-3xl">Conta</h1>
      <Loading label="Carregando sua conta" className="grid gap-6">
        <div className={`grid gap-4 ${CARD}`}>
          <Skeleton className="h-7 w-2/5" />
          <Skeleton className="h-96" />
        </div>
        <div className={`grid gap-4 ${CARD}`}>
          <Skeleton className="h-7 w-2/5" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
        <div className={`grid gap-4 ${CARD}`}>
          <Skeleton className="h-7 w-1/5" />
          <Skeleton className="h-5" />
        </div>
      </Loading>
    </div>
  );
}

export function ReportSkeleton() {
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div>
        <h1 className="text-3xl">Achou um erro?</h1>
        <p className="mt-1 text-lg text-secondary">Conte o que aconteceu que a gente conserta.</p>
      </div>
      <Loading label="Carregando" className="grid gap-6">
        <Skeleton className="aspect-video h-auto! rounded-panel! sm:aspect-5/2" />
        <Skeleton className="h-96 rounded-panel!" />
      </Loading>
    </div>
  );
}
