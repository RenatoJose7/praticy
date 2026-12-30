import type { ProblemReport } from "@praticy/contracts";
import { api, Button, Card, Loading, Notice, Skeleton, useResource, useSubmit } from "@praticy/ui";

const WHEN = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function ReportCard({
  report,
  onChange,
}: {
  report: ProblemReport;
  onChange: () => Promise<void>;
}) {
  const image = `/api/v1/admin/reports/${report.id}/screenshot`;
  const { busy, error, submit } = useSubmit(async () => {
    await api("PUT", `/admin/reports/${report.id}`, { resolved: !report.resolved });
    await onChange();
  });
  return (
    <Card className="grid gap-3">
      <div className="flex flex-wrap justify-between gap-x-4">
        <h3 className="font-extrabold">{report.displayName}</h3>
        <p className="text-secondary">
          {report.resolved && "Resolvido · "}
          {WHEN.format(new Date(report.createdAt))}
        </p>
      </div>
      <p className="whitespace-pre-line wrap-anywhere">{report.description}</p>
      {report.hasScreenshot && (
        <a href={image} target="_blank" rel="noreferrer" className="justify-self-start">
          <img
            src={image}
            alt={`Print enviado por ${report.displayName}`}
            loading="lazy"
            className="max-h-64 rounded-control border-2 border-line"
          />
        </a>
      )}
      <p className="text-sm text-secondary wrap-anywhere">
        Tela: {report.page}
        <br />
        Navegador: {report.device || "não informado"}
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      <Button tone="plain" onClick={submit} busy={busy} className="justify-self-start">
        {report.resolved ? "Reabrir" : "Marcar como resolvido"}
      </Button>
    </Card>
  );
}

/** Avisos enviados pelas pessoas: primeiro os abertos, do mais novo ao mais antigo. */
export function Reports() {
  const { data, error, reload } = useResource<ProblemReport[]>("/admin/reports");
  const open = data?.filter((r) => !r.resolved).length ?? 0;
  return (
    <section className="grid gap-4">
      <h2 className="text-2xl">Erros avisados{open > 0 && ` (${open} em aberto)`}</h2>
      {error && <Notice tone="error">{error}</Notice>}
      {!data && !error && (
        <Loading label="Carregando os avisos">
          <Skeleton className="h-40 rounded-panel!" />
        </Loading>
      )}
      {data?.length === 0 && <p className="text-secondary">Ninguém avisou de erro até agora.</p>}
      {data?.map((report) => (
        <ReportCard key={report.id} report={report} onChange={reload} />
      ))}
    </section>
  );
}
