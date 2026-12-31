import type {
  LookedUpWord,
  Me,
  Resume,
  StoryCard,
  StudyBlock,
  StudyPlan,
} from "@praticy/contracts";
import {
  Button,
  Card,
  Character,
  dropLockedOutfit,
  Loading,
  Notice,
  OUTFITS,
  ReportLink,
  Skeleton,
  totalXp,
  useResource,
} from "@praticy/ui";
import { type ReactNode, useState } from "react";
import { Link, Redirect } from "wouter";
import landscape from "./art/landscape.webp";
import panorama from "./art/panorama.webp";
import { isCourseLevel } from "./course.ts";
import { Icon } from "./icon.tsx";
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
      <ul aria-hidden="true" className="grid max-w-72 grid-cols-7 gap-1.5 lg:gap-0.5 2xl:gap-1.5">
        {days.map((day) => (
          <li
            key={day.name}
            className={`grid aspect-square place-items-center rounded-full border-2 text-sm font-extrabold ${
              day.done
                ? "border-sun bg-sun text-sun-ink"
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

/** Uma coisa só em destaque: o que ficou no meio, o teste de nível ou a próxima aula. */
function Hero({ children }: { children: ReactNode }) {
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
      <div className="rounded-panel bg-surface p-5 sm:p-7">{children}</div>
    </section>
  );
}

function Continue({ resume }: { resume: Resume }) {
  const lesson = resume.kind === "lesson" ? resume : null;
  const props = { "aria-label": `Continuar: ${resume.title}`, className: BUTTON };
  return (
    <div className="grid gap-3">
      <h2 className="text-2xl">Continue de onde parou</h2>
      <p lang="en" className="text-4xl leading-tight font-extrabold">
        {resume.title}
      </p>
      {lesson ? (
        <>
          <p className="text-secondary">
            Aula, {lesson.answered} de {lesson.total} exercícios feitos
          </p>
          <Bar value={lesson.answered} max={lesson.total} />
          <p>
            <Link href={`/aula/${lesson.lessonId}`} {...props}>
              Continuar
            </Link>
          </p>
        </>
      ) : (
        <>
          <p className="text-secondary">História. Ela continua na mesma cena.</p>
          <p>
            <a href="/stories/" {...props}>
              Continuar
            </a>
          </p>
        </>
      )}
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
  if (block)
    return (
      <div className="grid gap-3">
        <h2 lang="en" className="text-4xl">
          {block.title}
        </h2>
        <p className="text-lg">{block.goalPt}</p>
        {block.reasonPt && <p className="font-bold text-primary">{block.reasonPt}</p>}
        <p className="text-secondary">{detailsOf(block)}</p>
        <p>
          <Link href={lessonPath(block)} aria-label={`Começar: ${block.title}`} className={BUTTON}>
            Começar
          </Link>
        </p>
      </div>
    );
  return (
    <div className="grid gap-3">
      <h2 className="text-3xl">{completed ? "Nada vencido hoje" : "As aulas estão a caminho"}</h2>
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
    </div>
  );
}

function Others({ blocks, title }: { blocks: StudyBlock[]; title: string }) {
  if (!blocks.length) return null;
  return (
    <section aria-labelledby="depois" className="grid gap-3">
      <h2 id="depois" className="text-2xl">
        {title}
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
    <section
      aria-labelledby="palavras"
      className="grid gap-3 rounded-panel border-2 border-line bg-surface p-5"
    >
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

/** `shown`: a história que já está em destaque no centro. `level`: o do teste, se houver. */
function Story({ shown, level }: { shown?: string | undefined; level?: string | undefined }) {
  const { data, error } = useResource<StoryCard[]>("/stories");
  const others = data?.filter((s) => s.id !== shown);
  const story =
    others?.find((s) => s.progress === "playing") ??
    others?.find((s) => s.progress === "new" && s.level === level) ??
    others?.find((s) => s.progress === "new") ??
    others?.[0];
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

/** Barra de avanço. O número sempre está em texto, ao lado. */
function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div aria-hidden="true" className="h-4 overflow-hidden rounded-full bg-tint">
      {value > 0 && (
        <div style={{ width: `${(100 * value) / max}%` }} className="h-full rounded-full bg-sun" />
      )}
    </div>
  );
}

/** O que o XP libera em seguida. */
function NextOutfit({ xp }: { xp: number }) {
  const next = OUTFITS.find((o) => o.xp > xp);
  return (
    <Link
      href="/guarda-roupa"
      className="flex items-center gap-2 rounded-control bg-tint p-2 font-medium text-text no-underline hover:underline"
    >
      {next && (
        <Character
          pose="mug"
          outfit={next.name}
          className="w-14 shrink-0 opacity-60 grayscale 2xl:w-16"
        />
      )}
      <span className="min-w-0 leading-tight">
        <span className="block font-extrabold">{next ? next.label : "Guarda-roupa completo"}</span>
        <span className="block text-sm">
          {next ? `Faltam ${next.xp - xp} XP para esta roupa` : "Você liberou todas as roupas"}
        </span>
      </span>
    </Link>
  );
}

const STATS = {
  lessons:
    "M12 7v13M12 7C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 2 2-2 5-2.5 8.5-2V5C17 4.5 14 5 12 7Z",
  stories: "M8.5 7.500a3.5 3.5 0 0 1 7 0M7 7.500h10l1 11H6ZM5.5 20.500h13",
  words: "M4 5.500h16v11h-8l-4.5 4v-4H4ZM8 9.500h8M8 12.500h5",
  friends:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.500a3.5 3.5 0 0 1 0 6.300M18 14.500c2.2.8 3.5 2.7 3.5 5.5",
};

/** Quem estuda: o mascote no cenário, o XP e o que ele libera, a semana e o que já foi feito. */
function Profile({ me, plan }: { me: Me; plan: StudyPlan }) {
  const { start, placement, wordCount, experience, stories, completed, lessons } = plan;
  const done = [
    {
      name: "Aulas",
      icon: STATS.lessons,
      value: `${completed} de ${lessons.length}`,
      shown: lessons.length > 0,
    },
    {
      name: "Histórias",
      icon: STATS.stories,
      value: `${stories.finished} de ${stories.total}`,
      shown: stories.total > 0,
    },
    { name: "Palavras", icon: STATS.words, value: wordCount, shown: true },
  ].filter((item) => item.shown);
  return (
    <section
      aria-label="Seu perfil"
      className="grid min-w-0 grid-cols-[8.5rem_minmax(0,1fr)] overflow-hidden rounded-panel border-2 border-line bg-surface sm:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-1"
    >
      <div className="relative isolate grid content-end justify-items-center overflow-hidden pt-12 lg:pt-10">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${landscape})`, filter: "var(--art)" }}
          className="absolute inset-0 -z-10 bg-cover bg-bottom"
        />
        <p className="absolute top-3 left-3 rounded-full bg-sun px-3 py-0.5 font-extrabold text-sun-ink">
          Etapa {experience.stage}
        </p>
        <Character pose="bubble" className="w-full max-w-52 lg:w-36 2xl:w-52" />
      </div>
      <div className="grid min-w-0 content-start gap-3 p-4">
        <div>
          <h2 className="text-2xl wrap-anywhere">{me.displayName}</h2>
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
        <div className="grid gap-1">
          <p className="font-extrabold">
            {experience.current} de {experience.needed} XP
          </p>
          <Bar value={experience.current} max={experience.needed} />
        </div>
        <div className="hidden lg:block">
          <NextOutfit xp={totalXp(experience)} />
        </div>
      </div>
      <div className="col-span-full grid gap-4 border-t-2 border-line p-4">
        <div className="lg:hidden">
          <NextOutfit xp={totalXp(experience)} />
        </div>
        <Week recent={plan.recent} />
        {/* Duas colunas no celular: a próxima aula não pode ficar longe. */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1">
          <dl className="contents">
            {done.map(({ name, icon, value }) => (
              <div key={name} className="items-center justify-between lg:flex">
                <dt className="flex items-center gap-2">
                  <span className="text-primary">
                    <Icon path={icon} />
                  </span>
                  {name}
                </dt>
                <dd className="pl-7 font-extrabold lg:pl-0">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-start gap-2 text-secondary">
            <Icon path={STATS.friends} />
            <p className="leading-tight">
              Amigos <span className="block text-sm">Ainda não disponível</span>
            </p>
          </div>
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
  // Antes de desenhar o mascote, que lê a roupa guardada no aparelho.
  if (data) dropLockedOutfit(totalXp(data.experience));
  const resume = data?.resume;
  const invite = data?.placement === "pending";
  const blocks = data?.blocks ?? [];
  const [first] = blocks;
  // O que está em destaque não se repete na lista.
  const others = resume
    ? blocks.filter((b) => resume.kind === "story" || b.lessonId !== resume.lessonId)
    : invite
      ? blocks
      : blocks.slice(1);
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
            <Hero>
              {resume ? (
                <Continue resume={resume} />
              ) : invite ? (
                <PlacementInvite onSkip={reload} />
              ) : (
                <Next block={first} completed={data.completed} stories={data.stories.total} />
              )}
            </Hero>
            {resume && invite && (
              <Card>
                <PlacementInvite onSkip={reload} />
              </Card>
            )}
            <Others
              blocks={others}
              title={invite && !resume ? "Ou comece por uma aula" : "Se sobrar tempo"}
            />
            <Trail level={isCourseLevel(started) ? started : "A1"} lessons={data.lessons} />
          </div>
          <div className={RIGHT}>
            <Story
              level={data?.start ?? undefined}
              shown={resume?.kind === "story" ? resume.storyId : undefined}
            />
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
