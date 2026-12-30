import type { ReportRequest } from "@praticy/contracts";
import { api, Button, Card, Notice, TextArea, useSubmit } from "@praticy/ui";
import { type ClipboardEvent, useId, useState } from "react";
import { shrinkImage } from "./screenshot.ts";
import { Workshop } from "./workshop.tsx";

/** A tela de onde a pessoa veio, sem busca nem `#`. */
function originPage(): string {
  const from = new URLSearchParams(location.search).get("de") ?? "";
  return /^\/(academy|stories|admin)\/[\w./-]{0,180}$/.test(from) ? from : "/academy/";
}

export function Report() {
  const [description, setDescription] = useState("");
  const [shot, setShot] = useState<string | null>(null);
  const [shotError, setShotError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const picker = useId();

  const attach = async (file: Blob | null | undefined) => {
    if (!file) return;
    setShotError(null);
    try {
      setShot(await shrinkImage(file));
    } catch (error) {
      setShotError((error as Error).message);
    }
  };
  const paste = (event: ClipboardEvent) => {
    const image = [...event.clipboardData.files].find((f) => f.type.startsWith("image/"));
    if (!image) return;
    event.preventDefault();
    void attach(image);
  };
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/reports", {
      description,
      page: originPage(),
      ...(shot ? { screenshot: shot.slice(shot.indexOf(",") + 1) } : {}),
    } satisfies ReportRequest);
    setDescription("");
    setShot(null);
    setSent(true);
  });

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div>
        <h1 className="text-3xl">{sent ? "Recebemos seu aviso" : "Achou um erro?"}</h1>
        <p className="mt-1 text-lg text-secondary">
          {sent
            ? "Obrigado! A equipe já está com a mão na massa. Quer dizer, quase toda."
            : "Conte o que aconteceu que a gente conserta."}
        </p>
      </div>
      <Workshop fixed={sent} />
      {sent ? (
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => location.assign(originPage())}>Voltar</Button>
          <Button tone="plain" onClick={() => setSent(false)}>
            Avisar outro erro
          </Button>
        </div>
      ) : (
        <Card>
          <form onSubmit={submit} onPaste={paste} className="grid gap-5">
            <TextArea
              label="O que aconteceu?"
              hint="Diga o que você fez e o que apareceu na tela."
              required
              minLength={10}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="grid justify-items-start gap-2">
              <label htmlFor={picker} className="font-bold">
                Print da tela (opcional)
              </label>
              <input
                id={picker}
                type="file"
                accept="image/*"
                className="w-full cursor-pointer rounded-control border-2 border-dashed border-border p-3 text-secondary file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-control file:border-0 file:bg-tint file:px-4 file:font-extrabold file:text-primary"
                onChange={(e) => {
                  void attach(e.target.files?.[0]);
                  // Permite escolher de novo o mesmo arquivo depois de tirar.
                  e.target.value = "";
                }}
              />
              {shot && (
                <div className="flex flex-wrap items-end gap-3">
                  <img
                    src={shot}
                    alt="Print que será enviado"
                    className="max-h-48 rounded-control border-2 border-line"
                  />
                  <Button tone="plain" onClick={() => setShot(null)}>
                    Tirar o print
                  </Button>
                </div>
              )}
              {shotError && <Notice tone="error">{shotError}</Notice>}
            </div>
            <p className="text-secondary">
              Vão junto a tela em que você estava e o navegador que você usa. Quem administra o
              Praticy lê o aviso e vê o print, então não mostre senhas nem conversas. Apagamos tudo
              em até 90 dias.
            </p>
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" busy={busy} className="justify-self-start">
              Enviar aviso
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
