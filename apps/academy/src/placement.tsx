import type {
  PlacementAnswers,
  PlacementBand,
  PlacementBlock,
  PlacementRequest,
  PlacementResult,
  PlacementState,
  PlacementStep,
} from "@praticy/contracts";
import { api, Button, Card, Character, Notice, useResource, useSubmit } from "@praticy/ui";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { LessonSkeleton } from "./skeletons.tsx";

/** Convite na tela Hoje. Pular vale para a conta toda, não só para este aparelho. */
export function PlacementInvite({ onSkip }: { onSkip: () => Promise<void> }) {
  const { busy, error, submit } = useSubmit(async () => {
    await api("POST", "/placement/skip");
    await onSkip();
  });
  return (
    <div className="grid gap-3">
      <h2 className="text-3xl">Por onde você começa?</h2>
      <p className="text-lg">
        Um teste de uns 10 minutos escolhe suas primeiras aulas. Não vale nota.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/nivel"
          className="mb-1 inline-flex min-h-12 items-center rounded-control border-2 border-primary bg-primary px-5 py-2 font-extrabold text-on-primary no-underline shadow-[0_4px_0_var(--primary-edge)] active:translate-y-1 active:shadow-none"
        >
          Fazer o teste
        </Link>
        <Button tone="plain" onClick={submit} busy={busy}>
          Pular por agora
        </Button>
      </div>
    </div>
  );
}

type Progress = {
  key: string;
  done: PlacementAnswers[];
  block: PlacementBlock;
  answers: PlacementAnswers["answers"];
};
const savedAt = (userId: string) => `praticy.placement.${userId}`;
/** Fica só nesta aba e nesta conta: recarregar no meio não perde o que já foi respondido. */
function readProgress(userId: string): Progress | null {
  try {
    return JSON.parse(sessionStorage.getItem(savedAt(userId)) ?? "null") as Progress | null;
  } catch {
    return null;
  }
}
function saveProgress(userId: string, progress: Progress | null) {
  try {
    if (progress) sessionStorage.setItem(savedAt(userId), JSON.stringify(progress));
    else sessionStorage.removeItem(savedAt(userId));
  } catch {
    // Sem armazenamento, o teste segue normalmente.
  }
}

export function PlacementPage({ userId }: { userId: string }) {
  const { data, error, reload } = useResource<PlacementState>("/placement");
  const [progress, setProgress] = useState(() => readProgress(userId));
  const [fresh, setFresh] = useState<PlacementResult | null>(null);
  const change = (next: Progress | null) => {
    saveProgress(userId, next);
    setProgress(next);
  };
  if (error)
    return (
      <div className="mx-auto grid max-w-xl gap-4">
        <Notice tone="error">{error}</Notice>
        <Button onClick={reload}>Tentar de novo</Button>
      </div>
    );
  if (!data) return <LessonSkeleton />;
  const { first } = data;
  const result = fresh ?? data.result;
  const start = () => {
    if (first) change({ key: crypto.randomUUID(), done: [], block: first, answers: {} });
  };

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      {!first ? (
        <>
          <h1 className="text-3xl">Teste de nível</h1>
          <p className="text-lg">
            O teste ainda está em revisão. Por enquanto, comece pelas aulas.
          </p>
          <Back />
        </>
      ) : progress ? (
        <Questions
          progress={progress}
          onChange={change}
          onResult={(done) => {
            setFresh(done);
            change(null);
          }}
        />
      ) : result ? (
        <Result result={result} onRetake={start} />
      ) : (
        <Intro onStart={start} />
      )}
    </div>
  );
}

const Back = () => (
  <Link href="/" className="flex min-h-11 items-center">
    Voltar para Hoje
  </Link>
);

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <div className="grid grid-cols-[1fr_auto] items-end gap-4">
        <h1 className="text-3xl">Vamos achar o seu ponto de partida</h1>
        <Character pose="pencil" className="w-28 sm:w-36" />
      </div>
      <Card className="grid gap-4">
        <ul className="grid list-disc gap-2 pl-5">
          <li>São 26 perguntas de vocabulário, gramática e leitura, em uns 10 minutos.</li>
          <li>Responda sem dicionário nem tradutor.</li>
          <li>Se não souber, marque “Não sei”. Chutar atrapalha o resultado.</li>
        </ul>
        <Button onClick={onStart} className="justify-self-start">
          Começar o teste
        </Button>
      </Card>
      <Back />
    </>
  );
}

const UNKNOWN = "unknown";

function Questions({
  progress,
  onChange,
  onResult,
}: {
  progress: Progress;
  onChange: (next: Progress) => void;
  onResult: (result: PlacementResult) => void;
}) {
  const { key, done, block, answers } = progress;
  const [choice, setChoice] = useState("");
  const [empty, setEmpty] = useState(false);
  const index = block.items.findIndex((i) => !(i.id in answers));
  // Com tudo respondido, a última continua na tela enquanto o bloco é enviado.
  const item = block.items.at(index) as PlacementBlock["items"][number];
  const before = done.reduce((sum, b) => sum + Object.keys(b.answers).length, 0);
  const position = before + (index < 0 ? block.items.length - 1 : index);
  const total = before + block.items.length * (done.length ? 1 : 2);

  const top = useRef<HTMLHeadingElement>(null);
  const shown = useRef(item.id);
  useEffect(() => {
    if (shown.current === item.id) return;
    shown.current = item.id;
    scrollTo({ top: 0 });
    top.current?.focus({ preventScroll: true });
  }, [item.id]);

  const { busy, error, submit } = useSubmit(async () => {
    let all = answers;
    if (index >= 0) {
      if (!choice) return setEmpty(true);
      all = { ...answers, [item.id]: choice === UNKNOWN ? null : choice };
      if (Object.keys(all).length < block.items.length) {
        onChange({ ...progress, answers: all });
        return setChoice("");
      }
    }
    const blocks = [...done, { level: block.level, answers: all }];
    const step = await api<PlacementStep>(
      "POST",
      "/placement",
      { blocks } satisfies PlacementRequest,
      key,
    );
    if ("result" in step) return onResult(step.result);
    setChoice("");
    onChange({ key, done: blocks, block: step.block, answers: {} });
  });

  return (
    <>
      <div className="grid gap-2">
        <h1 ref={top} tabIndex={-1} className="text-xl outline-none">
          Pergunta {position + 1} de {total}
        </h1>
        <progress
          aria-label="Andamento do teste"
          value={position}
          max={total}
          className="h-3 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-all"
        />
      </div>
      <form onSubmit={submit} className="grid gap-5">
        <Card className="grid gap-4">
          {item.skill === "reading" ? (
            <div className="rounded-control bg-tint px-4 py-3">
              <h2 className="font-extrabold">{block.passage.titlePt}</h2>
              <p lang="en" className="mt-1 text-lg">
                {block.passage.textEn}
              </p>
            </div>
          ) : (
            <p id="task">Complete a frase.</p>
          )}
          <p lang="en" id="prompt" className="text-2xl font-extrabold">
            {item.promptEn}
          </p>
          <fieldset
            aria-labelledby={item.skill === "reading" ? "prompt" : "task prompt"}
            className="grid min-w-0 gap-3"
          >
            {[...item.options, { id: UNKNOWN, text: "Não sei" }].map((option) => (
              <label
                key={option.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-control border-2 border-border px-4 py-2 text-lg font-bold has-checked:border-primary has-checked:bg-tint"
              >
                <input
                  type="radio"
                  name="answer"
                  value={option.id}
                  checked={choice === option.id}
                  onChange={() => {
                    setChoice(option.id);
                    setEmpty(false);
                  }}
                  className="size-5 accent-primary"
                />
                <span lang={option.id === UNKNOWN ? undefined : "en"}>{option.text}</span>
              </label>
            ))}
          </fieldset>
        </Card>
        {empty && <Notice tone="error">Escolha uma opção. Vale marcar “Não sei”.</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" busy={busy}>
          Continuar
        </Button>
      </form>
    </>
  );
}

const BAND: Record<PlacementBand, string> = {
  start: "Começando, até A1",
  "A1-A2": "Entre A1 e A2",
  "A2-B1": "Entre A2 e B1",
  "B1+": "B1 ou acima",
};
const SKILLS = [
  ["vocabulary", "Vocabulário"],
  ["grammar", "Gramática"],
  ["reading", "Leitura"],
] as const;
const START = {
  A1: "Suas aulas começam pelo A1, para firmar a base.",
  B1: "Suas aulas começam pelo B1.",
};

function Result({ result, onRetake }: { result: PlacementResult; onRetake: () => void }) {
  const rows = [
    ...SKILLS.map(([id, name]) => {
      const { band, confidence } = result.skills[id];
      return [name, BAND[band], confidence === "medium" ? "Confiança média" : "Confiança baixa"];
    }),
    ...["Escuta", "Escrita", "Fala"].map((name) => [name, "Ainda não sabemos", ""]),
  ];
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => top.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <div className="grid grid-cols-[1fr_auto] items-end gap-4">
        <div className="grid gap-2">
          <h1 ref={top} tabIndex={-1} className="text-3xl outline-none">
            Seu ponto de partida
          </h1>
          <p className="text-lg">{START[result.start]}</p>
        </div>
        <Character pose="pencil" mood="happy" className="w-28 sm:w-36" />
      </div>
      <Card>
        <dl className="grid gap-4">
          {rows.map(([name, band, confidence]) => (
            <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <dt className="font-extrabold">{name}</dt>
              <dd className="text-right">
                {band}
                {confidence && <span className="block text-sm text-secondary">{confidence}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      <p className="text-secondary">
        Estimativa pedagógica. Não é certificação. As perguntas foram revisadas só por IA, e as
        aulas vão refinar o resultado.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Back />
        <Button tone="plain" onClick={onRetake}>
          Refazer o teste
        </Button>
      </div>
    </>
  );
}
