import type { Me } from "@praticy/contracts";
import type { ReactNode } from "react";
import { NAV_ICONS } from "./nav-icons.tsx";

type AppName = "academy" | "stories" | "admin";
type Place = keyof typeof NAV_ICONS;
const PLACES: Record<Place, { name: string; href: string }> = {
  academy: { name: "Academy", href: "/academy/" },
  stories: { name: "Stories", href: "/stories/" },
  outfits: { name: "Roupas", href: "/academy/guarda-roupa" },
  admin: { name: "Painel", href: "/admin/" },
};
const ACCOUNT = "/academy/conta";

function placeOf(app: AppName): Place | null {
  if (location.pathname === ACCOUNT) return null;
  return location.pathname === PLACES.outfits.href ? "outfits" : app;
}

/** `wide`: telas em colunas, com o menu parado no topo e o aviso de erro na própria tela. */
type FrameProps = { app: AppName; me?: Me; wide?: boolean; children: ReactNode };

/** Sem `me`, a conta ainda está carregando: o menu aparece e o Painel espera. */
export function AppFrame({ app, me, wide = false, children }: FrameProps) {
  const width = wide ? "max-w-[112rem]" : "max-w-4xl";
  const isAdmin = me ? me.roles.includes("admin") : app === "admin";
  const places: Place[] = ["academy", "stories", "outfits", ...(isAdmin ? ["admin" as const] : [])];
  const current = placeOf(app);
  return (
    <div className={wide ? "min-h-dvh bg-page" : undefined}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:bg-surface focus:p-3"
      >
        Ir para o conteúdo
      </a>
      <header
        className={`border-b-2 border-line bg-surface ${wide ? "lg:sticky lg:top-0 lg:z-10" : ""}`}
      >
        {/* As pontas têm a mesma largura: o menu fica no centro da tela, e não do que sobra. */}
        <div
          className={`mx-auto grid h-18 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 sm:grid-cols-[1fr_auto_1fr] sm:px-4 ${width}`}
        >
          <a
            href="/academy/"
            aria-label="Praticy, início"
            className="hidden min-h-11 items-center gap-2 justify-self-start text-xl font-extrabold text-text no-underline sm:flex"
          >
            <img src="/academy/favicon.svg" alt="" className="size-9" />
            <span className="hidden md:inline">Praticy</span>
          </a>
          <nav aria-label="Aplicações" className="flex justify-around gap-1 sm:gap-2">
            {places.map((place) => (
              <a
                key={place}
                href={PLACES[place].href}
                aria-current={place === current ? "page" : undefined}
                className="grid min-h-14 min-w-15 content-center justify-items-center gap-0.5 rounded-control px-1.5 text-sm leading-tight font-extrabold text-secondary no-underline hover:bg-tint hover:text-text aria-[current=page]:bg-tint aria-[current=page]:text-primary sm:min-w-22"
              >
                {NAV_ICONS[place]}
                {PLACES[place].name}
              </a>
            ))}
          </nav>
          <a
            href={ACCOUNT}
            aria-label="Conta"
            aria-current={location.pathname === ACCOUNT ? "page" : undefined}
            className="group flex min-h-11 min-w-0 items-center gap-2 justify-self-end font-extrabold text-text no-underline"
          >
            <span className="hidden max-w-40 truncate group-hover:underline md:inline">
              {me?.displayName}
            </span>
            <span
              aria-hidden="true"
              className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-primary bg-tint text-lg text-primary group-aria-[current=page]:bg-primary group-aria-[current=page]:text-on-primary"
            >
              {me ? [...me.displayName][0]?.toUpperCase() : ""}
            </span>
          </a>
        </div>
      </header>
      <main id="conteudo" className={`mx-auto overflow-x-clip px-4 py-10 ${width}`}>
        {children}
      </main>
      {!wide && location.pathname !== REPORT_PAGE && (
        <footer className="mx-auto max-w-4xl px-4 pb-8 text-center">
          <ReportLink>Achou um erro? Avise a gente</ReportLink>
        </footer>
      )}
    </div>
  );
}

const REPORT_PAGE = "/academy/avisar";

/** Leva ao aviso de erro e conta de que tela a pessoa veio. */
export function ReportLink({ children }: { children: ReactNode }) {
  return (
    <a
      href={`${REPORT_PAGE}?de=${encodeURIComponent(location.pathname)}`}
      className="inline-flex min-h-11 items-center font-bold"
    >
      {children}
    </a>
  );
}
