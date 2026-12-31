import { Loading, Skeleton } from "@praticy/ui";

const CARD = "rounded-panel border-2 border-line p-5 sm:p-7";

/** Hoje: uma coluna no celular e no tablet, três no computador. */
export const COLUMNS =
  "grid items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)_16rem] xl:grid-cols-[15rem_minmax(0,1fr)_18rem] 2xl:grid-cols-[18rem_minmax(0,1fr)_22rem] 2xl:gap-x-12";
/**
 * As laterais ficam paradas sob o menu (62 px + 40 px de respiro) e só o centro rola.
 * Em janela baixa, a lateral que não couber rola sozinha, para nada ficar inacessível.
 */
const SIDE =
  "min-w-0 lg:sticky lg:top-[6.375rem] lg:row-span-3 lg:row-start-1 lg:-mx-1 lg:max-h-[calc(100dvh-8.875rem)] lg:overflow-y-auto lg:px-1 lg:[scrollbar-width:thin]";
export const TITLE = "min-w-0 lg:col-start-2 lg:row-start-1";
export const LEFT = `${SIDE} lg:col-start-1`;
export const CENTER = "grid min-w-0 content-start gap-8 lg:col-start-2 lg:row-start-2";
export const RIGHT = `${SIDE} grid content-start gap-10 lg:col-start-3`;

/** Cada desenho repete as medidas da tela real, para nada pular quando ela chega. */
export function TodaySkeleton() {
  return (
    <Loading label="Carregando seu dia" className={COLUMNS}>
      <div className={TITLE}>
        <Skeleton className="h-17 w-72 max-w-full" />
      </div>
      <div className={LEFT}>
        <div className="grid content-start gap-5">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 lg:grid-cols-1 lg:gap-2">
            <Skeleton className="size-28 rounded-full! sm:size-36 lg:size-48 2xl:size-60" />
            <Skeleton className="h-20" />
          </div>
          <Skeleton className="h-15" />
          <Skeleton className="h-28 lg:h-48" />
        </div>
      </div>
      <div className={CENTER}>
        <div className="rounded-panel bg-tint p-4 pb-14 sm:p-6 sm:pb-20">
          <div className="grid gap-4 rounded-panel bg-surface p-5 sm:p-7">
            <Skeleton className="h-10 w-3/5" />
            <Skeleton className="h-5" />
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 rounded-panel!" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-150 rounded-panel!" />
      </div>
      <div className={RIGHT}>
        <Skeleton className="h-47 rounded-panel!" />
        <Skeleton className="h-64 rounded-panel!" />
      </div>
    </Loading>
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
