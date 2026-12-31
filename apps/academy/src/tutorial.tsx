import { api, Button, Card, Character, Notice, type Pose, useSubmit } from "@praticy/ui";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

const STEPS: { pose: Pose; title: (name: string) => string; text: string }[] = [
  {
    pose: "bubble",
    title: (name) => `Oi, ${name}!`,
    text: "Em menos de um minuto, mostro onde fica cada coisa.",
  },
  {
    pose: "teacher",
    title: () => "Comece por Hoje",
    text: "A próxima aula já está escolhida. Se ela veio de um erro seu, o motivo aparece junto.",
  },
  {
    pose: "pencil",
    title: () => "Pode errar",
    text: "No primeiro erro, você recebe uma pista. No segundo, vê uma resposta possível.",
  },
  {
    pose: "lantern",
    title: () => "Pratique nas histórias",
    text: "Toque em uma palavra em inglês para ver a tradução. Depois, ela volta em “Você lembra?”.",
  },
  {
    pose: "mug",
    title: () => "Deixe do seu jeito",
    text: "Aula e história dão XP, e o XP libera roupas para mim. Na Conta, você muda o tempo por dia e revê este tutorial.",
  },
];

/** Abre sozinho no primeiro acesso. Pular e terminar valem o mesmo: não abre de novo. */
export function Tutorial({ name }: { name: string }) {
  const [, navigate] = useLocation();
  const [index, setIndex] = useState(0);
  const step = STEPS[index] as (typeof STEPS)[number];
  const last = index === STEPS.length - 1;
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/tutorial/seen");
    navigate("/", { replace: true });
  });
  const top = useRef<HTMLHeadingElement>(null);
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    top.current?.focus({ preventScroll: true });
  }, [index]);

  return (
    <div className="mx-auto grid max-w-xl gap-5">
      <Card className="grid justify-items-center gap-4 text-center">
        <Character key={step.pose} pose={step.pose} className="w-44 sm:w-52" />
        <p className="text-sm text-secondary">
          Passo {index + 1} de {STEPS.length}
        </p>
        {/* Altura fixa para dois textos de tamanhos diferentes não moverem os botões. */}
        <div className="grid min-h-44 content-start gap-2 sm:min-h-32">
          <h1 ref={top} tabIndex={-1} className="text-3xl wrap-anywhere outline-none">
            {step.title(name)}
          </h1>
          <p className="text-lg">{step.text}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {index > 0 && (
            <Button tone="plain" onClick={() => setIndex(index - 1)}>
              Voltar
            </Button>
          )}
          <Button
            onClick={() => (last ? submit() : setIndex(index + 1))}
            busy={last && busy}
            className="min-w-36"
          >
            {last ? "Ir para Hoje" : "Continuar"}
          </Button>
        </div>
      </Card>
      {error && <Notice tone="error">{error}</Notice>}
      {!last && (
        <button
          type="button"
          onClick={submit}
          aria-disabled={busy}
          className="min-h-11 cursor-pointer justify-self-center px-3 font-bold text-primary underline underline-offset-4"
        >
          Pular tutorial
        </button>
      )}
    </div>
  );
}
