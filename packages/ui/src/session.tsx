import type { Me } from "@praticy/contracts";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { ApiFailure, api } from "./api.ts";
import { Button, Notice } from "./controls.tsx";

type State =
  | { status: "loading" }
  | { status: "out" }
  | { status: "in"; me: Me }
  | { status: "failed"; message: string };
type Session = { state: State; reload: () => Promise<void> };

/** Trocar de tela não espera a conta de novo: mostra a última e confere em segundo plano. */
let lastMe: Me | null = null;

const SessionContext = createContext<Session | null>(null);

function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(
    lastMe ? { status: "in", me: lastMe } : { status: "loading" },
  );
  const reload = useCallback(async () => {
    try {
      lastMe = await api<Me>("GET", "/me");
      setState({ status: "in", me: lastMe });
    } catch (error) {
      lastMe = null;
      if (error instanceof ApiFailure && error.code === "UNAUTHENTICATED")
        setState({ status: "out" });
      else setState({ status: "failed", message: (error as Error).message });
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return <SessionContext value={{ state, reload }}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionProvider ausente");
  return session;
}

type GateProps = { children: (me: Me) => ReactNode; loading: ReactNode };

/** Mostra o conteúdo só para quem entrou; os outros vão para a entrada única. */
export function SessionGate({ children, loading }: GateProps) {
  return (
    <SessionProvider>
      <Gate loading={loading}>{children}</Gate>
    </SessionProvider>
  );
}

function Gate({ children, loading }: GateProps) {
  const { state, reload } = useSession();
  const out = state.status === "out";
  useEffect(() => {
    if (!out) return;
    const here = `/${location.pathname.split("/")[1]}/`;
    location.replace(`/academy/entrar?volta=${encodeURIComponent(here)}`);
  }, [out]);

  if (state.status === "in") return children(state.me);
  if (state.status === "failed") {
    return (
      <main className="mx-auto grid max-w-md gap-4 px-4 py-16">
        <Notice tone="error">{state.message}</Notice>
        <Button onClick={reload}>Tentar de novo</Button>
      </main>
    );
  }
  return loading;
}
