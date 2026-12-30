import { useState } from "react";
import { ApiFailure } from "./api.ts";

/** Envio de formulário: impede clique duplo e guarda a mensagem de falha. */
export function useSubmit(action: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event?: { preventDefault(): void }) {
    event?.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof ApiFailure ? cause.message : "Algo falhou. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, submit };
}
