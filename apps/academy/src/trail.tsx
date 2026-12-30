import type { CourseLesson } from "@praticy/contracts";
import { Button } from "@praticy/ui";
import { useState } from "react";
import { Link } from "wouter";
import landscape from "./art/trail.webp";
import { COURSE, type CourseLevel, unitId } from "./course.ts";

const ROW = 116;
const NODE = 64;
/** A trilha vai e volta de leve, sem empurrar o texto para fora da tela do celular. */
const shift = (i: number) => Math.round(26 * (1 - Math.cos((i * Math.PI) / 2.5)));
const center = (i: number) => [NODE / 2 + shift(i), ROW / 2 + i * ROW] as const;

/** Uma estrada clara sobre a paisagem, com pontilhado: azul onde a pessoa já passou. */
function Line({ from, to, walked }: { from: number; to: number; walked: boolean }) {
  const [x1, y1] = center(from);
  const [x2, y2] = center(to);
  const bend = (y2 - y1) / 2;
  const d = `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} strokeWidth="20" className="stroke-bg" />
      <path
        d={d}
        strokeWidth="6"
        strokeDasharray="0 13"
        className={walked ? "stroke-success" : "stroke-border"}
      />
    </g>
  );
}

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-8">
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Legenda em cartão, para o texto continuar legível sobre a paisagem. */
const LABEL = "min-w-0 rounded-control bg-bg px-3 py-2";
const CIRCLE =
  "grid size-16 shrink-0 place-items-center rounded-full border-2 text-xl font-extrabold";

function Stop({
  index,
  title,
  situation,
  lessons,
}: {
  index: number;
  title: string;
  situation: string;
  lessons: CourseLesson[];
}) {
  const next = lessons.find((l) => l.answered < l.total) ?? lessons[0];
  const finished = lessons.length > 0 && lessons.every((l) => l.answered >= l.total);
  const row = "flex items-center gap-3";
  const place = { height: ROW, paddingLeft: shift(index) };
  if (!next)
    return (
      <li style={place} className={row}>
        <span
          aria-hidden="true"
          className={`${CIRCLE} border-dashed border-border bg-bg text-secondary`}
        >
          {index + 1}
        </span>
        <span className={`${LABEL} text-secondary`}>
          <span className="block leading-tight font-bold">{title}</span>
          <span className="block text-sm leading-snug">{situation}</span>
        </span>
      </li>
    );
  return (
    <li style={place}>
      <Link
        href={`/aula/${next.id}`}
        className={`group ${row} h-full rounded-panel font-medium text-text no-underline`}
      >
        <span
          className={`${CIRCLE} border-bg shadow-[0_5px_0_var(--edge)] group-active:translate-y-1 group-active:shadow-none ${
            finished
              ? "bg-success text-on-primary [--edge:var(--border)]"
              : "bg-primary text-on-primary [--edge:var(--primary-edge)]"
          }`}
        >
          {finished ? <Check /> : <span aria-hidden="true">{index + 1}</span>}
        </span>
        <span className={LABEL}>
          <span className="block text-lg leading-tight font-extrabold group-hover:underline">
            {title}
          </span>
          <span lang="en" className="block leading-snug">
            {next.title}
          </span>
          <span
            className={`block text-sm ${finished ? "font-bold text-success" : "text-secondary"}`}
          >
            {finished
              ? "Aula concluída"
              : next.answered
                ? `${next.answered} de ${next.total} exercícios feitos`
                : "Aula pronta para começar"}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function Trail({ level: first, lessons }: { level: CourseLevel; lessons: CourseLesson[] }) {
  const [level, setLevel] = useState(first);
  const [all, setAll] = useState(false);
  const { units } = COURSE[level];
  const byUnit = units.map((_, i) => lessons.filter((l) => l.unit === unitId(level, i)));
  const ready = byUnit.filter((l) => l.length).length;
  const lastReady = byUnit.findLastIndex((l) => l.length);
  const shown = all ? units.length : Math.min(units.length, Math.max(5, lastReady + 4));
  const passed = (i: number) =>
    Boolean(byUnit[i]?.length && byUnit[i]?.every((l) => l.answered >= l.total));
  return (
    <section aria-labelledby="curso" className="grid content-start gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="curso" className="text-2xl">
          Seu caminho
        </h2>
        <div className="flex rounded-control border-2 border-line p-1">
          {(Object.keys(COURSE) as CourseLevel[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === level}
              aria-label={COURSE[name].name}
              onClick={() => {
                setLevel(name);
                setAll(false);
              }}
              className="min-h-11 min-w-14 cursor-pointer rounded-[10px] px-3 font-extrabold text-secondary hover:text-text aria-pressed:bg-tint aria-pressed:text-primary"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <p className="text-secondary">
        {COURSE[level].name}: {units.length} unidades previstas,{" "}
        {ready === 0
          ? "nenhuma com aula ainda."
          : ready === 1
            ? "1 já com aula."
            : `${ready} já com aula.`}
      </p>
      <div className="relative isolate overflow-hidden rounded-panel p-3 sm:p-5">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${landscape})`, filter: "var(--art)" }}
          className="absolute inset-0 -z-10 bg-[length:100%_auto]"
        />
        <div className="relative isolate">
          <svg
            aria-hidden="true"
            width={NODE + 60}
            height={shown * ROW}
            className="absolute top-0 left-0 -z-10"
          >
            {units.slice(1, shown).map(([title], i) => (
              <Line key={title} from={i} to={i + 1} walked={passed(i)} />
            ))}
          </svg>
          <ol>
            {units.slice(0, shown).map(([title, situation], i) => (
              <Stop
                key={title}
                index={i}
                title={title}
                situation={situation}
                lessons={byUnit[i] ?? []}
              />
            ))}
          </ol>
        </div>
      </div>
      {shown < units.length && (
        <Button tone="plain" onClick={() => setAll(true)} className="justify-self-start">
          Ver as {units.length} unidades
        </Button>
      )}
    </section>
  );
}
