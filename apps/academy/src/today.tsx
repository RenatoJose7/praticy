import type { LookedUpWord, Me, StoryCard, StudyBlock, StudyPlan } from "@praticy/contracts";
import { Button, Character, Loading, Notice, ReportLink, Skeleton, useResource } from "@praticy/ui";
import { useState } from "react";
import { Link, Redirect } from "wouter";
import panorama from "./art/panorama.webp";
import { isCourseLevel } from "./course.ts";
import { Icon, LOCK } from "./icon.tsx";
import { NEWS, NEWS_ICONS } from "./news.ts";
import { PlacementInvite } from "./placement.tsx";
import { CENTER, COLUMNS, LEFT, RIGHT, TITLE, TodaySkeleton } from "./skeletons.tsx";
import { Trail } from "./trail.tsx";

const KIND: Record<StudyBlock["kind"], string> = {
  difficulty: "Para reforçar",
  suggestion: "Sugestão",
  transfer: "De volta, em outra situação",
  lesson: "Aula",
};
const lessonPath = (block: StudyBlock) =>
  `/aula/${block.lessonId}${block.kind === "transfer" ? "?parte=outra-situacao" : ""}`;
const detailsOf = (block: StudyBlock) =>
  `${KIND[block.kind]}, nível ${block.level}, cerca de ${block.minutes} min`;

/** Mesma aparência do `Button`, para o que leva a outra tela. */
const BUTTON =
  "mb-1 inline-flex min-h-12 items-center rounded-control border-2 border-primary bg-primary px-6 py-2 font-extrabold text-on-primary no-underline shadow-[0_4px_0_var(--primary-edge)] active:translate-y-1 active:shadow-none";

const DAYS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

/** Só registra: dia sem estudo não quebra nada nem é cobrado. */
function Week({ recent }: { recent: string[] }) {
  const today = new Date();
  const position = (today.getDay() + 6) % 7;
  const studied = new Set(recent.map((at) => new Date(at).toDateString()));
  const days = DAYS.map((name, i) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i - position);
    return { name, done: studied.has(date.toDateString()), today: i === position };
  });
  const count = days.filter((d) => d.done).length;
  return (
    <div>
      <ul aria-hidden="true" className="grid max-w-72 grid-cols-7 gap-1.5 lg:gap-1">
        {days.map((day) => (
          <li
            key={day.name}
            className={`grid aspect-square place-items-center rounded-full border-2 text-sm font-extrabold ${
              day.done
                ? "border-primary bg-primary text-on-primary"
                : day.today
                  ? "border-primary text-primary"
                  : "border-line text-secondary"
            }`}
          >
            {day.name[0]?.toUpperCase()}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-sm text-secondary">
        {count === 0
          ? "Sua semana começa quando você quiser."
          : `Você praticou em ${count} ${count === 1 ? "dia" : "dias"} nesta semana.`}
      </p>
    </div>
  );
}

function Next({
  block,
  completed,
  stories,
}: {
  block: StudyBlock | undefined;
  completed: number;
  /** Histórias publicadas: sem nenhuma, o botão levaria a uma tela vazia. */
  stories: number;
}) {
  return (
    <section
      aria-label="Próximo passo"
      className="relative isolate overflow-hidden rounded-panel p-4 pb-14 sm:p-6 sm:pb-20"
    >
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${panorama})`, filter: "var(--art)" }}
        className="absolute inset-0 -z-10 bg-cover bg-bottom"
      />
      <div className="grid gap-3 rounded-panel bg-surface p-5 sm:p-7">
        {block ? (
          <>
            <h2 lang="en" className="text-4xl">
              {block.title}
            </h2>
            <p className="text-lg">{block.goalPt}</p>
            {block.reasonPt && <p className="font-bold text-primary">{block.reasonPt}</p>}
            <p className="text-secondary">{detailsOf(block)}</p>
            <p>
              <Link
                href={lessonPath(block)}
                aria-label={`Começar: ${block.title}`}
                className={BUTTON}
              >
                Começar
              </Link>
            </p>
          </>
        ) : (
          <>
            <h2 className="text-3xl">
              {completed ? "Nada vencido hoje" : "As aulas estão a caminho"}
            </h2>
            <p className="text-lg">
              {completed
                ? "Daqui a uns dias, o que você estudou volta em outra situação."
                : stories
                  ? "As primeiras ainda estão em revisão. Enquanto isso, dá para praticar com uma história."
                  : "As primeiras aulas e histórias ainda estão em revisão. Enquanto isso, veja o que vem no seu caminho."}
            </p>
            {stories > 0 && (
              <p>
                <a href="/stories/" className={BUTTON}>
                  Jogar uma história
                </a>
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Others({ blocks }: { blocks: StudyBlock[] }) {
  if (!blocks.length) return null;
  return (
    <section aria-labelledby="depois" className="grid gap-3">
      <h2 id="depois" className="text-2xl">
        Se sobrar tempo
      </h2>
      <ul className={`grid gap-3 ${blocks.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {blocks.slice(0, 4).map((block) => (
          <li key={block.lessonId}>
            <Link
              href={lessonPath(block)}
              className="mb-1 grid h-full content-start gap-1 rounded-panel border-2 border-line bg-surface p-5 font-medium text-text no-underline shadow-[0_4px_0_var(--line)] hover:bg-tint active:translate-y-1 active:shadow-none"
            >
              <span lang="en" className="text-xl font-extrabold">
                {block.title}
              </span>
              <span>{block.reasonPt ?? block.goalPt}</span>
              <span className="text-sm text-secondary">{detailsOf(block)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Tentar lembrar antes de ver. Não vira evidência: é só um convite. */
function Words({ words }: { words: LookedUpWord[] }) {
  const [open, setOpen] = useState<string[]>([]);
  if (!words.length) return null;
  return (
    <section aria-labelledby="palavras" className="grid gap-3">
      <div>
        <h2 id="palavras" className="text-2xl">
          Você lembra?
        </h2>
        <p className="text-secondary">Palavras que você consultou nas histórias.</p>
      </div>
      <ul className="grid gap-2">
        {words.map(({ term, pt }) => {
          const shown = open.includes(term);
          return (
            <li key={term}>
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen(shown ? open.filter((t) => t !== term) : [...open, term])}
                className="flex min-h-12 w-full cursor-pointer flex-wrap items-baseline justify-between gap-x-3 rounded-control border-2 border-line px-4 py-2 text-left hover:bg-tint aria-expanded:bg-tint"
              >
                <span
                  lang="en"
                  className="text-lg font-extrabold underline decoration-primary decoration-dotted decoration-2 underline-offset-4"
                >
                  {term}
                </span>
                <span className={shown ? "" : "text-sm text-secondary"}>{shown ? pt : "Ver"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const STORY: Record<StoryCard["progress"], string> = {
  new: "Uma história para praticar o que você estuda.",
  playing: "Você parou no meio. Ela continua de onde estava.",
  finished: "Você já terminou. Dá para voltar e escolher diferente.",
};

function Story() {
  const { data, error } = useResource<StoryCard[]>("/stories");
  const story = data?.find((s) => s.progress === "playing") ?? data?.[0];
  if (!data && !error)
    return (
      <Loading label="Carregando a história">
        <Skeleton className="h-47 rounded-panel!" />
      </Loading>
    );
  if (!story) return null;
  return (
    <section
      aria-labelledby="historia"
      className="theme-night grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 overflow-hidden rounded-panel border-2 border-line p-5"
    >
      <div className="grid gap-2">
        <h2 id="historia" lang="en" className="text-2xl">
          {story.title}
        </h2>
        <p className="text-secondary">{STORY[story.progress]}</p>
        <p>
          <a href="/stories/">
            {story.progress === "playing" ? "Continuar a história" : "Abrir a história"}
          </a>
        </p>
      </div>
      <Character pose={story.pose} className="-mr-2 -mb-2 w-28" />
    </section>
  );
}

/** O mascote dentro da roda, que enche até a próxima etapa. O número está no texto ao lado. */
function Ring({ current, needed }: { current: number; needed: number }) {
  return (
    <div className="relative aspect-square w-28 sm:w-36 lg:w-full lg:max-w-48 2xl:max-w-60">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r="46" fill="none" stroke="var(--line)" strokeWidth="7" />
        {current > 0 && (
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="7"
            strokeLinecap="round"
            pathLength={needed}
            strokeDasharray={`${current} ${needed}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <Character pose="teacher" className="w-[68%]" />
      </div>
    </div>
  );
}

/** Quem estuda: o mascote na roda de XP, o ponto de partida, a semana e o que já foi feito. */
function Profile({ me, plan }: { me: Me; plan: StudyPlan }) {
  const { start, placement, wordCount, experience, stories, completed, lessons } = plan;
  const done = [
    { name: "Aulas", value: `${completed} de ${lessons.length}`, shown: lessons.length > 0 },
    {
      name: "Histórias",
      value: `${stories.finished} de ${stories.total}`,
      shown: stories.total > 0,
    },
    { name: "Palavras consultadas", value: wordCount, shown: true },
  ].filter((item) => item.shown);
  return (
    <section aria-label="Seu perfil" className="grid min-w-0 grid-cols-1 content-start gap-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 lg:grid-cols-1 lg:gap-3">
        <Ring current={experience.current} needed={experience.needed} />
        <div>
          <h2 className="text-2xl wrap-anywhere">{me.displayName}</h2>
          <p className="font-bold">
            <span className="text-primary">Etapa {experience.stage}</span> · {experience.current} de{" "}
            {experience.needed} XP
          </p>
          <p className="text-secondary">
            {start ? `Aulas a partir do ${start}` : "Nível: ainda não sabemos"}
          </p>
          {/* Com o convite na tela, o link seria repetido. */}
          {(start || placement === "skipped") && (
            <Link href="/nivel" className="inline-flex min-h-11 items-center">
              {start ? "Ver meu nível" : "Descobrir meu nível"}
            </Link>
          )}
        </div>
      </div>
      <Week recent={plan.recent} />
      {/* Duas colunas no celular: a próxima aula não pode ficar longe. */}
      <div className="grid grid-cols-2 gap-x-6 lg:grid-cols-1">
        <dl className="contents">
          {done.map(({ name, value }) => (
            <div
              key={name}
              className="flex items-center justify-between gap-3 border-t-2 border-line py-2"
            >
              <dt>{name}</dt>
              <dd className="shrink-0 font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between gap-3 border-t-2 border-line py-2 text-secondary">
          <p>
            Amigos <span className="block text-sm">Ainda não disponível</span>
          </p>
          <Icon path={LOCK} />
        </div>
      </div>
    </section>
  );
}

function News({ placement }: { placement: StudyPlan["placement"] }) {
  const shown = NEWS.filter(
    (n) => !n.needsPlacement || placement === "skipped" || placement === "done",
  ).slice(0, 3);
  return (
    <section
      aria-labelledby="novidades"
      className="overflow-hidden rounded-panel border-2 border-line bg-surface"
    >
      <h2 id="novidades" className="px-5 pt-5 pb-3 text-2xl">
        Novidades
      </h2>
      <ul>
        {shown.map(({ title, text, href, icon }) => (
          <li key={title} className="border-t-2 border-line">
            <Link
              href={href}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-4 font-medium text-text no-underline -outline-offset-4 hover:bg-tint"
            >
              <span className="grid size-11 place-items-center rounded-control bg-tint text-primary">
                <Icon path={NEWS_ICONS[icon]} />
              </span>
              <span>
                <span className="block font-extrabold">{title}</span>
                <span className="block text-sm text-secondary">{text}</span>
              </span>
              <span className="text-secondary">
                <Icon path="m9 6 6 6-6 6" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Today({ me }: { me: Me }) {
  const { data, error, reload } = useResource<StudyPlan>("/study/today");
  if (!data && !error) return <TodaySkeleton />;
  if (data && !data.tutorialSeen) return <Redirect to="/tutorial" replace />;
  const [first, ...others] = data?.blocks ?? [];
  const started = first?.level ?? data?.start ?? data?.lessons.at(-1)?.unit.slice(0, 2);
  return (
    <div className={COLUMNS}>
      <div className={TITLE}>
        <h1 className="text-4xl">Hoje</h1>
        <p className="text-secondary">
          Seu tempo diário é de {me.preferences.dailyMinutes} minutos.{" "}
          <Link href="/conta">Mudar</Link>
        </p>
        {error && (
          <div className="mt-6 grid justify-items-start gap-4">
            <Notice tone="error">{error}</Notice>
            <Button onClick={reload}>Tentar de novo</Button>
          </div>
        )}
      </div>
      {data && (
        <>
          <div className={LEFT}>
            <Profile me={me} plan={data} />
          </div>
          <div className={CENTER}>
            {data.placement === "pending" && <PlacementInvite onSkip={reload} />}
            <Next block={first} completed={data.completed} stories={data.stories.total} />
            <Others blocks={others} />
            <Trail level={isCourseLevel(started) ? started : "A1"} lessons={data.lessons} />
          </div>
          <div className={RIGHT}>
            <Story />
            <Words words={data.words} />
            <News placement={data.placement} />
          </div>
        </>
      )}
      <p className="text-center lg:col-start-2">
        <ReportLink>Achou um erro? Avise a gente</ReportLink>
      </p>
    </div>
  );
}
