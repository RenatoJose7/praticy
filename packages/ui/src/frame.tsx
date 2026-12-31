import type { Me } from "@praticy/contracts";
import type { ReactNode } from "react";

type AppName = "academy" | "stories" | "admin";
const NAMES: Record<AppName, string> = { academy: "Academy", stories: "Stories", admin: "Painel" };

/** `wide`: telas em colunas, com o menu parado no topo e o aviso de erro na própria tela. */
type FrameProps = { app: AppName; me?: Me; wide?: boolean; children: ReactNode };

/** Sem `me`, a conta ainda está carregando: o menu aparece e o Painel espera. */
export function AppFrame({ app, me, wide = false, children }: FrameProps) {
  const width = wide ? "max-w-[112rem]" : "max-w-4xl";
  const apps: AppName[] = (me ? me.roles.includes("admin") : app === "admin")
    ? ["academy", "stories", "admin"]
    : ["academy", "stories"];
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:bg-surface focus:p-3"
      >
        Ir para o conteúdo
      </a>
      <header
        className={`border-b-2 border-line bg-surface ${wide ? "lg:sticky lg:top-0 lg:z-10" : ""}`}
      >
        <div className={`mx-auto flex flex-wrap items-center gap-x-2 px-4 py-2 ${width}`}>
          <nav aria-label="Aplicações" className="flex gap-1">
            {apps.map((name) => (
              <a
                key={name}
                href={`/${name}/`}
                aria-current={name === app ? "page" : undefined}
                className="flex min-h-11 items-center rounded-control px-3 font-extrabold text-secondary no-underline hover:text-text aria-[current=page]:bg-tint aria-[current=page]:text-primary sm:px-4"
              >
                {NAMES[name]}
              </a>
            ))}
          </nav>
          <a
            href="/academy/conta"
            className="ml-auto flex min-h-11 items-center px-2 font-extrabold no-underline hover:underline"
          >
            Conta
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
    </>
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
