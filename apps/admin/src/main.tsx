import "@praticy/ui/styles.css";
import type { FlagKey, Flags } from "@praticy/contracts";
import {
  AppFrame,
  api,
  Button,
  Card,
  Loading,
  mountApp,
  Notice,
  SessionGate,
  Skeleton,
  useSubmit,
} from "@praticy/ui";
import { useCallback, useEffect, useState } from "react";
import { AccountAccess } from "./account-access.tsx";
import { Reports } from "./reports.tsx";

const FLAGS: {
  key: FlagKey;
  name: string;
  on: string;
  off: string;
  turnOn: string;
  turnOff: string;
}[] = [
  {
    key: "signup_open",
    name: "Cadastro",
    on: "Aberto: qualquer adulto pode criar conta.",
    off: "Fechado: ninguém cria conta nova.",
    turnOn: "Abrir cadastro",
    turnOff: "Fechar cadastro",
  },
  {
    key: "ai_enabled",
    name: "IA",
    on: "Ligada para todas as contas: 10 correções por pessoa e 300 no site, por dia.",
    off: "Desligada para todos. As alternativas escritas assumem.",
    turnOn: "Ligar IA",
    turnOff: "Desligar IA",
  },
];

function FlagRow({
  flag,
  value,
  onChange,
}: {
  flag: (typeof FLAGS)[number];
  value: boolean;
  onChange: () => Promise<void>;
}) {
  const { busy, error, submit } = useSubmit(async () => {
    await api("PUT", `/admin/flags/${flag.key}`, { value: !value });
    await onChange();
  });
  return (
    <Card className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <h2 className="text-xl">{flag.name}</h2>
        <p role="status">{value ? flag.on : flag.off}</p>
      </div>
      <Button tone="plain" onClick={submit} busy={busy}>
        {value ? flag.turnOff : flag.turnOn}
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
    </Card>
  );
}

const PanelSkeleton = () => (
  <Loading label="Carregando o painel" className="grid gap-6">
    <Skeleton className="h-26 rounded-panel!" />
    <Skeleton className="h-26 rounded-panel!" />
  </Loading>
);

function Panel() {
  const [flags, setFlags] = useState<Flags | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => setFlags(await api<Flags>("GET", "/admin/flags")), []);
  useEffect(() => {
    load().catch((e: Error) => setError(e.message));
  }, [load]);
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <h1 className="text-3xl">Painel</h1>
      {error && <Notice tone="error">{error}</Notice>}
      {!flags && !error && <PanelSkeleton />}
      {flags &&
        FLAGS.map((flag) => (
          <FlagRow key={flag.key} flag={flag} value={flags[flag.key]} onChange={load} />
        ))}
      <AccountAccess />
      <Reports />
    </div>
  );
}

mountApp(
  "/admin",
  <SessionGate
    loading={
      <AppFrame app="admin">
        <div className="mx-auto grid max-w-2xl gap-6">
          <h1 className="text-3xl">Painel</h1>
          <PanelSkeleton />
        </div>
      </AppFrame>
    }
  >
    {(me) => (
      <AppFrame app="admin" me={me}>
        {me.roles.includes("admin") ? (
          <Panel />
        ) : (
          <Notice tone="error">Sua conta não tem acesso ao painel.</Notice>
        )}
      </AppFrame>
    )}
  </SessionGate>,
);
