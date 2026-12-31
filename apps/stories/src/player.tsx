import type {
  ActionResult,
  LanguageNote,
  MapPlace,
  Preferences,
  ReviewRequest,
  RewindPoint,
  SceneView,
  StoryToken,
} from "@praticy/contracts";
import {
  AiReview,
  ApiFailure,
  api,
  Button,
  Notice,
  playSound,
  ReportLink,
  setSound,
  useResource,
  useSubmit,
} from "@praticy/ui";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { coverOf } from "./covers.ts";
import { Lines, WordList } from "./lines.tsx";
import { StoryMap } from "./map/story-map.tsx";
import { useMusic } from "./music.ts";
import { SceneSkeleton } from "./skeletons.tsx";

type Mode = Preferences["correctionMode"];
type Pending = { interactionId: string; text?: string; revision: number; key: string };

export function Player({
  id,
  mode,
  sound,
  ai,
}: {
  id: string;
  mode: Mode;
  sound: boolean;
  ai: boolean;
}) {
  const { data, error: loadError, reload } = useResource<SceneView>(`/playthroughs/${id}/view`);
  const [moved, setMoved] = useState<ActionResult | null>(null);
  const [review, setReview] = useState<ReviewRequest | null>(null);
  const [simple, setSimple] = useState(false);
  const [audible, setAudible] = useState(sound);
  const [sending, setSending] = useState<string | null>(null);
  const busy = sending !== null;
  const [error, setError] = useState<string | null>(null);
  // A ação que falhou volta com a mesma chave: se já tinha chegado, não se repete.
  const pending = useRef<Pending | null>(null);
  const view = moved && (!data || moved.view.revision >= data.revision) ? moved.view : data;
  useMusic(view ? (view.music ?? "calm") : undefined, audible);
  useEffect(() => setSound(audible), [audible]);
  const top = useRef<HTMLHeadingElement>(null);
  const [went, setWent] = useState<{ scene: string; at: MapPlace } | null>(null);
  const targets = view?.map?.targets ?? {};
  const places = new Map(Object.values(targets).map((t) => [t.at, t.label]));
  // Cada cena começa no primeiro lugar com algo a fazer; dali a pessoa escolhe aonde ir.
  const place =
    went && went.scene === view?.sceneId && places.has(went.at) ? went.at : [...places.keys()][0];
  const go = (at: MapPlace) => view && setWent({ scene: view.sceneId, at });
  const options = useRef<HTMLDivElement>(null);
  const sceneId = view?.sceneId;
  const firstScene = useRef(true);
  useEffect(() => {
    if (!sceneId) return;
    if (!firstScene.current) {
      scrollTo({ top: 0 });
      top.current?.focus({ preventScroll: true });
    }
    firstScene.current = false;
  }, [sceneId]);
  // A história rola dentro da própria caixa: cena nova começa do alto, resposta nova vem à vista.
  const story = useRef<HTMLElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const answered = view?.reply ? view.revision : null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `sceneId` e `answered` pedem a rolagem
  useEffect(() => {
    const box = story.current;
    if (!box) return;
    const from = latest.current?.getBoundingClientRect().top;
    box.scrollTop = from === undefined ? 0 : box.scrollTop + from - box.getBoundingClientRect().top;
  }, [sceneId, answered]);

  async function send(interactionId: string, text?: string) {
    if (!view || busy) return;
    const old = pending.current;
    const same =
      old?.interactionId === interactionId && old.text === text && old.revision === view.revision;
    const next: Pending = same
      ? (old as Pending)
      : {
          interactionId,
          revision: view.revision,
          key: crypto.randomUUID(),
          ...(text ? { text } : {}),
        };
    pending.current = next;
    setSending(interactionId);
    playSound("choose");
    setError(null);
    const { key, ...body } = next;
    try {
      setMoved(await api<ActionResult>("POST", `/playthroughs/${id}/actions`, body, key));
      playSound("line");
      pending.current = null;
      // Na imersão, a correção espera a aula: a história não para.
      setReview(
        text && ai && mode !== "immersive"
          ? { kind: "story", playthroughId: id, sceneId: view.sceneId, interactionId, text }
          : null,
      );
    } catch (cause) {
      const conflict = cause instanceof ApiFailure && cause.code === "REVISION_CONFLICT";
      if (conflict) {
        pending.current = null;
        setMoved(null);
        setReview(null);
        await reload();
      }
      setError(
        conflict
          ? "A história continuou em outro aparelho. Este é o ponto atual."
          : `${(cause as Error).message} Sua escolha ainda não foi enviada.`,
      );
    } finally {
      setSending(null);
    }
  }

  if (!view && !loadError) return <SceneSkeleton />;
  if (!view)
    return (
      <main className="theme-night grid min-h-dvh content-center justify-items-center gap-4 p-6">
        <Notice tone="error">{loadError}</Notice>
        <Button onClick={reload}>Tentar de novo</Button>
        <Link href="/">Voltar às histórias</Link>
      </main>
    );
  const here = view.interactions.filter((a) => !targets[a.id] || targets[a.id]?.at === place);
  const hasSimple = [...view.lines, ...(view.reply?.lines ?? [])].some((l) => l.simple);
  const lookup = (gloss: string) =>
    void api("POST", `/playthroughs/${id}/lookups`, { gloss }).catch(() => {});

  const feedback = (
    <>
      {moved && moved.notes.length > 0 && <Notes notes={moved.notes} mode={mode} />}
      {review && <AiReview key={JSON.stringify(review)} request={review} />}
    </>
  );

  return (
    <div className="theme-night flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
        <div className="flex flex-wrap gap-x-5">
          <Link href="/" className="flex min-h-11 items-center">
            Sair da história
          </Link>
          <ReportLink>Avisar erro</ReportLink>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button tone="plain" onClick={() => setAudible(!audible)} className="min-h-11 text-sm">
            {audible ? "Desligar som" : "Ligar som"}
          </Button>
          {hasSimple && (
            <Button
              tone="plain"
              aria-pressed={simple}
              onClick={() => setSimple(!simple)}
              className="min-h-11 text-sm aria-pressed:bg-tint"
            >
              {simple ? "Ver texto original" : "Ver texto mais simples"}
            </Button>
          )}
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-6xl grow content-start items-start gap-6 px-4 pb-6 lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_1fr] lg:content-stretch lg:gap-x-8">
        <div className="relative overflow-hidden rounded-panel lg:col-span-2">
          {view.map && !view.ended ? (
            <StoryMap
              map={view.map}
              place={place}
              trip={went}
              options={options}
              onPlace={(at) => {
                go(at);
                // No celular as opções ficam abaixo da dobra: sem isto o toque parece não fazer nada.
                requestAnimationFrame(() => options.current?.scrollIntoView({ block: "nearest" }));
              }}
            />
          ) : (
            <img
              src={coverOf(view.campaignId)}
              alt=""
              className="h-[38dvh] w-full object-cover lg:h-[48dvh]"
            />
          )}
          {view.time && (
            <p
              lang="en"
              className="pointer-events-none absolute bottom-3 left-3 rounded-control bg-bg px-3 py-1 font-extrabold"
            >
              {view.time}
            </p>
          )}
        </div>
        {/* No computador a altura vem do espaço que sobra, nunca do tamanho do texto. */}
        <div className="flex min-w-0 flex-col gap-3 lg:h-full lg:min-h-60 lg:[contain:size]">
          <h1 ref={top} tabIndex={-1} lang="en" className="text-xl text-secondary outline-none">
            {view.title}
          </h1>
          <section
            ref={story}
            aria-label="História"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: sem foco, o teclado não rola a caixa
            tabIndex={0}
            className="relative max-h-[36dvh] min-h-40 overflow-y-auto rounded-control border-2 border-line p-4 [scrollbar-color:var(--border)_transparent] lg:max-h-none lg:min-h-0 lg:grow"
          >
            <div aria-live="polite" className="grid gap-6">
              {!view.reply && feedback}
              <Lines
                key={view.sceneId}
                lines={view.lines}
                glosses={view.glosses}
                simple={simple}
                onLookup={lookup}
              />
              {view.reply && (
                <div
                  ref={latest}
                  key={view.reply.label}
                  className="grid gap-4 border-t-2 border-line pt-6"
                >
                  {feedback}
                  <p lang="en" className="text-secondary">
                    {view.reply.kind === "choice" ? `You: “${view.reply.label}”` : view.reply.label}
                  </p>
                  <Lines
                    lines={view.reply.lines}
                    glosses={view.glosses}
                    simple={simple}
                    onLookup={lookup}
                  />
                </div>
              )}
            </div>
          </section>
        </div>
        <div className="grid min-w-0 gap-4">
          {error && <Notice tone="error">{error}</Notice>}
          {view.ended ? (
            <Ending id={id} points={view.rewind ?? []} />
          ) : (
            <div ref={options} className="grid gap-3">
              {places.size > 1 && (
                // biome-ignore lint/a11y/useSemanticElements: não é um grupo de campos de formulário
                <div role="group" aria-label="Aonde ir" className="flex flex-wrap gap-2">
                  {[...places].map(([at, label]) => (
                    <Button
                      key={at}
                      tone="plain"
                      lang="en"
                      aria-pressed={at === place}
                      onClick={() => go(at)}
                      className="min-h-11 text-sm aria-pressed:bg-tint"
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              )}
              {here.map((a) =>
                a.kind === "write" ? (
                  <Write
                    key={`${view.sceneId}${a.id}`}
                    label={textOf(a.label)}
                    hint={a.hintPt}
                    busy={busy}
                    onSend={(text) => send(a.id, text)}
                  />
                ) : (
                  <Choice
                    key={`${view.sceneId}${a.id}`}
                    label={a.label}
                    glosses={view.glosses}
                    busy={busy}
                    sending={sending === a.id}
                    onChoose={() => send(a.id)}
                  />
                ),
              )}
              {view.map && (
                <p className="hidden text-secondary pointer-fine:block">
                  Ande com WASD ou as setas. Perto de um aviso amarelo, aperte E para interagir.
                </p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const textOf = (tokens: StoryToken[]) => tokens.map((t) => t.text).join("");

function Choice(props: {
  label: StoryToken[];
  glosses: SceneView["glosses"];
  busy: boolean;
  sending: boolean;
  onChoose: () => void;
}) {
  const [open, setOpen] = useState(false);
  const text = textOf(props.label);
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <Button
        data-option
        tone="plain"
        lang="en"
        busy={props.busy}
        aria-busy={props.sending}
        onClick={props.onChoose}
        className="text-left text-lg aria-busy:translate-y-1 aria-busy:shadow-none"
      >
        {text}
      </Button>
      <Button
        tone="plain"
        aria-expanded={open}
        aria-label={`Traduzir as palavras de: ${text}`}
        onClick={() => setOpen(!open)}
        className="px-3 text-sm aria-expanded:bg-tint"
      >
        PT
      </Button>
      {open && (
        <div className="col-span-2">
          <WordList tokens={props.label} glosses={props.glosses} />
        </div>
      )}
    </div>
  );
}

function Write(props: {
  label: string;
  hint: string | undefined;
  busy: boolean;
  onSend: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [empty, setEmpty] = useState(false);
  return (
    <form
      className="grid gap-3 rounded-panel border-2 border-line bg-surface p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) props.onSend(text.trim());
        else setEmpty(true);
      }}
    >
      <label htmlFor="write" lang="en" className="text-lg font-extrabold">
        {props.label}
      </label>
      {props.hint && (
        <p id="write-hint" className="text-secondary">
          {props.hint} Escreva em inglês, do seu jeito.
        </p>
      )}
      <textarea
        id="write"
        data-option
        lang="en"
        rows={3}
        maxLength={500}
        spellCheck={false}
        autoCapitalize="sentences"
        aria-describedby={props.hint ? "write-hint" : undefined}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="w-full rounded-control border-2 border-border bg-surface px-4 py-3 text-lg focus:border-primary"
      />
      {empty && !text.trim() && <Notice tone="error">Escreva pelo menos uma frase.</Notice>}
      <Button type="submit" busy={props.busy} className="justify-self-start">
        Escrever
      </Button>
    </form>
  );
}

/** Fora da fala dos personagens: ninguém na história vira professor. */
function Notes({ notes, mode }: { notes: LanguageNote[]; mode: Mode }) {
  if (mode === "immersive")
    return <p className="text-secondary">Uma construção sua foi guardada para a revisão.</p>;
  return (
    <aside className="appear grid gap-3 rounded-control border-2 border-warning px-4 py-3">
      <h2 className="text-base text-warning">Sobre o que você escreveu</h2>
      {notes.map((n) => (
        <div key={n.component + n.excerpt}>
          <p>
            <q lang="en">{n.excerpt}</q> fica melhor como{" "}
            <strong lang="en" className="text-success">
              {n.suggestion}
            </strong>
          </p>
          {mode === "intensive" && <p className="text-secondary">{n.explanationPt}</p>}
        </div>
      ))}
    </aside>
  );
}

function Rewind({ id, point }: { id: string; point: RewindPoint }) {
  const [, navigate] = useLocation();
  const { busy, error, submit } = useSubmit(async () => {
    const { id: next } = await api<{ id: string }>("POST", `/playthroughs/${id}/rewind`, {
      point: point.point,
    });
    navigate(`/jogar/${next}`);
  });
  return (
    <>
      <Button tone="plain" lang="en" busy={busy} onClick={() => submit()} className="text-left">
        {point.time && <span className="block text-sm text-secondary">{point.time}</span>}
        {point.line}
      </Button>
      {error && <Notice tone="error">{error}</Notice>}
    </>
  );
}

function Ending({ id, points }: { id: string; points: RewindPoint[] }) {
  return (
    <div className="grid gap-4 rounded-panel bg-tint p-5 sm:p-7">
      <h2 className="text-2xl">Fim</h2>
      <p>
        A noite poderia ter sido diferente. O que você escreveu já ajuda a escolher sua próxima
        aula.
      </p>
      {points.length > 0 && (
        <>
          <h3 className="font-extrabold">Volte a uma conversa e escolha diferente</h3>
          {points.map((point) => (
            <Rewind key={point.point} id={id} point={point} />
          ))}
        </>
      )}
      <p className="flex flex-wrap gap-x-6 gap-y-2">
        <a href="/academy/" className="flex min-h-11 items-center">
          Ver minha próxima aula
        </a>
        <Link href="/" className="flex min-h-11 items-center">
          Voltar às histórias
        </Link>
      </p>
    </div>
  );
}
