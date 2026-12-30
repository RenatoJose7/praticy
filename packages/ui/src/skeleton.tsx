import type { ReactNode } from "react";

/** Bloco cinza no lugar do que está chegando. O tamanho vem de quem usa. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`skeleton block rounded-control bg-line ${className}`} />;
}

type LoadingProps = { label: string; className?: string; children: ReactNode };

/** O leitor de tela ouve só a frase; os blocos são desenho. */
export function Loading({ label, className = "", children }: LoadingProps) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  );
}
