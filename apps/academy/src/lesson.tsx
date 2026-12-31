import type {
  AttemptResult,
  PublicExercise,
  PublicLesson,
  ReviewRequest,
} from "@praticy/contracts";
import {
  AiReview,
  api,
  Button,
  Card,
  Character,
  Notice,
  playSound,
  setSound,
  useResource,
  useSubmit,
} from "@praticy/ui";
import { useEffect, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { LessonSkeleton } from "./skeletons.tsx";

export function LessonPage({ id, ai, sound }: { id: string; ai: boolean; sound: boolean }) {
  useEffect(() => setSound(sound), [sound]);
  const elsewhere = new URLSearchParams(useSearch()).get("parte") === "outra-situacao";
  const { data, error, reload } = useResource<PublicLesson>(
    `/lessons/${id}${elsewhere ? "?parte=outra-situacao" : ""}`,
  );
  // -1 é a explicação; depois, um exercício por vez.
  const [chosen, setStep] = useState<number | null>(null);
  const resumeAt = data?.resumeAt ?? 0;
  // Quem parou no meio volta ao exercício em que estava, sem passar pela explicação.
  const step = chosen ?? (elsewhere ? resumeAt : resumeAt || -1);
  const top = useRef<HTMLHeadingElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    scrollTo({ top: 0 });
    top.current?.focus({ preventScroll: true });
  }, [step]);

  if (error)
    return (
      <div className="mx-auto grid max-w-xl gap-4">
        <Notice tone="error">{error}</Notice>
        <Button onClick={reload}>Tentar de novo</Button>
      </div>
    );
  if (!data) return <LessonSkeleton />;
  const exercise = data.exercises[step];
  const total = data.exercises.length;

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <div className="grid gap-2">
        <h1 ref={top} tabIndex={-1} lang="en" className="text-3xl outline-none">
          {data.title}
        </h1>
        {step < 0 && <p className="text-lg">{data.goalPt}</p>}
        {data.draft && step < 0 && (
          <p className="text-secondary">
            Aula de teste. O conteúdo ainda não passou pela segunda revisão.
          </p>
        )}
        {step >= 0 && (
          <progress
            aria-label="Andamento da aula"
            value={Math.min(step, total)}
            max={total}
            className="h-3 w-full appearance-none overflow-hidden rounded-full [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-all"
          />
        )}
      </div>
      {step < 0 && (
        <>
          {data.intro.map((part) => (
            <Card key={part.titlePt} className="grid gap-3">
              <h2 className="text-xl">{part.titlePt}</h2>
              <p>{part.bodyPt}</p>
              <ul className="grid gap-2">
                {part.examples.map((example) => (
                  <li key={example.en} className="rounded-control bg-tint px-4 py-3">
                    <p lang="en" className="text-lg font-extrabold">
                      {example.en}
                    </p>
                    <p className="text-secondary">{example.pt}</p>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <Button onClick={() => setStep(resumeAt)}>Praticar</Button>
        </>
      )}
      {exercise && (
        <Exercise key={exercise.id} exercise={exercise} ai={ai} onDone={() => setStep(step + 1)} />
      )}
      {!elsewhere && chosen === null && step > 0 && (
        <Button tone="plain" onClick={() => setStep(-1)} className="justify-self-center">
          Rever a explicação
        </Button>
      )}
      {step >= total && (
        <Card className="grid justify-items-center gap-4 text-center">
          <Character pose="pencil" mood="happy" className="w-44" />
          <h2 className="text-2xl">{elsewhere ? "Feito" : "Aula concluída"}</h2>
          <p>
            {elsewhere
              ? "Você usou a mesma ideia fora da aula. É isso que mostra que ela ficou."
              : "Daqui a uns dias, esta ideia volta em outra situação."}
          </p>
          <Link href="/" className="flex min-h-11 items-center">
            Voltar para Hoje
          </Link>
        </Card>
      )}
    </div>
  );
}

const VERDICT = {
  correct: { tone: "success", text: "Certo!" },
  incorrect: { tone: "error", text: "Ainda não." },
  uncertain: { tone: "info", text: "Não tenho certeza desta. Ela não afeta seu progresso." },
} as const;

function Exercise({
  exercise,
  ai,
  onDone,
}: {
  exercise: PublicExercise;
  ai: boolean;
  onDone: () => void;
}) {
  const [review, setReview] = useState<ReviewRequest | null>(null);
  const [answer, setAnswer] = useState("");
  const [retry, setRetry] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [empty, setEmpty] = useState(false);
  const key = useRef(crypto.randomUUID());
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (result) next.current?.focus();
  }, [result]);

  const { busy, error, submit } = useSubmit(async () => {
    if (!answer.trim()) return setEmpty(true);
    const response =
      exercise.type === "choice"
        ? { kind: "choice", optionId: answer }
        : { kind: "text", text: answer.trim() };
    const body = { exerciseId: exercise.id, response, retry };
    const graded = await api<AttemptResult>("POST", "/attempts", body, key.current);
    setResult(graded);
    playSound(graded.verdict);
    if (ai && graded.reviewable)
      setReview({ kind: "exercise", exerciseId: exercise.id, text: answer.trim() });
    key.current = crypto.randomUUID();
  });
  const again = result?.verdict === "incorrect" && !retry;
  const change = (value: string) => {
    setAnswer(value);
    setEmpty(false);
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <Card className="grid gap-4">
        {exercise.supportPt && <p id="support">{exercise.supportPt}</p>}
        <p lang="en" id="prompt" className="text-2xl font-extrabold">
          {exercise.promptEn}
        </p>
        {exercise.options ? (
          <fieldset
            aria-labelledby="support prompt"
            disabled={Boolean(result)}
            className="grid min-w-0 gap-3"
          >
            {exercise.options.map((option) => (
              <label
                key={option.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-control border-2 border-border px-4 py-2 text-lg font-bold has-checked:border-primary has-checked:bg-tint"
              >
                <input
                  type="radio"
                  name="answer"
                  value={option.id}
                  checked={answer === option.id}
                  onChange={() => change(option.id)}
                  className="size-5 accent-primary"
                />
                {option.text}
              </label>
            ))}
          </fieldset>
        ) : (
          <textarea
            aria-labelledby="support prompt"
            lang="en"
            rows={2}
            maxLength={1000}
            spellCheck={false}
            readOnly={Boolean(result)}
            value={answer}
            onChange={(event) => change(event.target.value)}
            className="w-full rounded-control border-2 border-border bg-surface px-4 py-3 text-lg focus:border-primary"
          />
        )}
      </Card>
      {empty && <Notice tone="error">Responda antes de conferir.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      {result && <Result result={result} />}
      {result && review && <AiReview request={review} />}
      {result ? (
        // Chaves diferentes: sem elas o clique viraria envio do formulário.
        <Button
          key="next"
          ref={next}
          onClick={() => {
            if (!again) return onDone();
            setRetry(true);
            setResult(null);
          }}
        >
          {again ? "Tentar de novo" : "Continuar"}
        </Button>
      ) : (
        <Button key="check" type="submit" busy={busy}>
          Conferir
        </Button>
      )}
    </form>
  );
}

function Result({ result }: { result: AttemptResult }) {
  const { tone, text } = VERDICT[result.verdict];
  const mood = { correct: "happy", incorrect: "sad", uncertain: "idle" } as const;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-3">
      <div className="grid gap-3">
        <Notice tone={tone}>
          <strong>{text}</strong>
        </Notice>
        {result.hintPt && <p>{result.hintPt}</p>}
        {result.notes.map((n) => (
          <p key={n.component + n.excerpt}>
            <q lang="en">{n.excerpt}</q> fica melhor como <strong lang="en">{n.suggestion}</strong>.{" "}
            {n.explanationPt}
          </p>
        ))}
        {result.model && (
          <p>
            Uma resposta possível: <strong lang="en">{result.model}</strong>
          </p>
        )}
        {result.explanationPt && <p>{result.explanationPt}</p>}
      </div>
      <Character mood={mood[result.verdict]} className="w-24 sm:w-32" />
    </div>
  );
}
