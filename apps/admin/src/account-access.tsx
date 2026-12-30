import type { ManagedAccount } from "@praticy/contracts";
import { api, Button, Card, Notice, TextField, useSubmit } from "@praticy/ui";
import { useState } from "react";

export function AccountAccess() {
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState<ManagedAccount | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const { busy, error, submit } = useSubmit(async () => {
    setMessage("");
    if (confirm && account) {
      const blocked = !account.blocked;
      await api("PUT", "/admin/accounts/block", { id: account.id, blocked });
      setAccount({ ...account, blocked });
      setMessage(blocked ? "Conta bloqueada." : "Conta desbloqueada.");
      setConfirm(false);
    } else {
      setAccount(null);
      setAccount(await api<ManagedAccount>("POST", "/admin/accounts/lookup", { email }));
    }
  });
  return (
    <Card className="grid gap-4">
      <h2 className="text-xl">Acesso à conta</h2>
      <form className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end" onSubmit={submit}>
        <TextField
          label="E-mail da conta"
          type="email"
          autoComplete="off"
          value={email}
          required
          disabled={busy || confirm}
          onChange={(e) => {
            setEmail(e.target.value);
            setAccount(null);
            setMessage("");
          }}
        />
        <Button type="submit" tone="plain" disabled={busy || confirm}>
          Buscar
        </Button>
      </form>
      {account && (
        <div className="grid gap-3 border-t border-line pt-4">
          <p className="wrap-anywhere">
            <strong>{account.displayName}</strong> · {account.blocked ? "Bloqueada" : "Ativa"}
          </p>
          {confirm ? (
            <>
              <p className="wrap-anywhere">
                {account.blocked ? "Permitir que" : "Impedir que"} <strong>{email.trim()}</strong>{" "}
                acesse o Praticy? A mudança vale imediatamente.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button tone={account.blocked ? "primary" : "danger"} onClick={submit} busy={busy}>
                  {account.blocked ? "Confirmar desbloqueio" : "Confirmar bloqueio"}
                </Button>
                <Button tone="plain" disabled={busy} onClick={() => setConfirm(false)}>
                  Cancelar
                </Button>
              </div>
            </>
          ) : (
            <Button
              className="justify-self-start"
              tone="plain"
              onClick={() => {
                setMessage("");
                setConfirm(true);
              }}
            >
              {account.blocked ? "Desbloquear conta" : "Bloquear conta"}
            </Button>
          )}
        </div>
      )}
      {message && <Notice>{message}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </Card>
  );
}
