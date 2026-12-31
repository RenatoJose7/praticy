import { type ReactNode, useEffect, useRef, useState } from "react";

/** Uma no celular, com a próxima aparecendo na beirada; duas no tablet; quatro no computador. */
export const SLIDE =
  "w-[86%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] xl:w-[calc((100%-3.75rem)/4)]";
export const TRACK = "flex gap-5 [justify-content:safe_center]";

const ARROW =
  "grid size-12 cursor-pointer place-items-center rounded-full border-2 border-line bg-surface text-primary hover:bg-tint disabled:cursor-default disabled:opacity-40";

function Arrow({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Quantos cartões inteiros cabem e quanto andar para mostrar os seguintes. */
function pageOf(list: HTMLElement) {
  const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
  const slide = (list.firstElementChild?.getBoundingClientRect().width ?? list.clientWidth) + gap;
  // A folga evita perder um cartão por arredondamento.
  const perPage = Math.max(1, Math.floor((list.clientWidth + gap) / slide + 0.02));
  return { perPage, step: perPage * slide };
}

/** Páginas que deslizam de lado, no dedo, no teclado ou nas setas. As setas somem com uma só. */
export function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [{ page, pages }, setPlace] = useState({ page: 1, pages: 1 });
  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const measure = () => {
      const { perPage, step } = pageOf(list);
      const pages = Math.max(1, Math.ceil(list.childElementCount / perPage));
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
      const page = atEnd ? pages : Math.min(pages, Math.round(list.scrollLeft / step) + 1);
      setPlace((old) => (old.page === page && old.pages === pages ? old : { page, pages }));
    };
    const resized = new ResizeObserver(measure);
    resized.observe(list);
    // Filtrar muda os cartões sem mudar o tamanho da lista.
    const changed = new MutationObserver(measure);
    changed.observe(list, { childList: true });
    list.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      resized.disconnect();
      changed.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, []);
  const turn = (by: number) => {
    const list = track.current;
    if (!list) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: by * pageOf(list).step, behavior: calm ? "auto" : "smooth" });
  };
  return (
    <section aria-label={label} className="grid min-w-0 gap-4">
      <ul
        ref={track}
        className={`${TRACK} snap-x snap-mandatory overflow-x-auto pb-2 [scrollbar-width:none]`}
      >
        {children}
      </ul>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Histórias anteriores"
            disabled={page === 1}
            onClick={() => turn(-1)}
            className={ARROW}
          >
            <Arrow path="m15 6-6 6 6 6" />
          </button>
          <p aria-live="polite" className="font-extrabold">
            {page} de {pages}
          </p>
          <button
            type="button"
            aria-label="Próximas histórias"
            disabled={page === pages}
            onClick={() => turn(1)}
            className={ARROW}
          >
            <Arrow path="m9 6 6 6-6 6" />
          </button>
        </div>
      )}
    </section>
  );
}
