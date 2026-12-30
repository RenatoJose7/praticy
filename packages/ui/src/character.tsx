import type { StoryPose } from "@praticy/contracts";
import { type ReactNode, useEffect, useRef, useState } from "react";
import body from "./art/body.webp";
import boots from "./art/boots.webp";
import bubble from "./art/bubble.webp";
import clothes from "./art/clothes.webp";
import feet from "./art/feet.webp";
import glasses from "./art/glasses.webp";
import hammer from "./art/hammer.webp";
import hand from "./art/hand.webp";
import helmetBlue from "./art/helmet-blue.webp";
import helmetWhite from "./art/helmet-white.webp";
import helmetYellow from "./art/helmet-yellow.webp";
import lantern from "./art/lantern.webp";
import mug from "./art/mug.webp";
import mustache from "./art/mustache.webp";
import overalls from "./art/overalls.webp";
import pencil from "./art/pencil.webp";
import pointer from "./art/pointer.webp";
import tuft from "./art/tuft.webp";
import wrench from "./art/wrench.webp";
import { COSTUMES, type Outfit, readOutfit } from "./outfits.ts";

export type Mood = "idle" | "happy" | "sad";
type Watching = "cover" | "peek" | null;

/** Campo de senha em uso: escondida, ele tapa os olhos; à mostra, espia. */
function watchPassword(): Watching {
  const active = document.activeElement;
  const field =
    active instanceof HTMLInputElement
      ? active
      : active?.matches("[aria-pressed]")
        ? active.parentElement?.querySelector("input")
        : null;
  if (!field?.autocomplete.includes("password")) return null;
  return field.type === "password" ? "cover" : "peek";
}

/** Para onde olhar enquanto a pessoa digita: a altura do campo e o avanço do texto. */
function caretOf(field: Element | null): { x: number; y: number } | null {
  if (!(field instanceof HTMLInputElement) || field.type === "checkbox") return null;
  const box = field.getBoundingClientRect();
  return { x: box.left + Math.min(box.width, field.value.length * 14), y: box.top };
}

/** `teacher` veste paletó, gravata e óculos; as outras só trocam o objeto. */
export type Pose = StoryPose | "teacher" | "wrench" | "hammer" | "mug";
const PROPS: Record<Pose, string> = {
  bubble,
  pencil,
  lantern,
  teacher: pointer,
  wrench,
  hammer,
  mug,
};
/** Roupa de obra: macacão e botas, com capacete na cor escolhida. Combina com qualquer pose. */
export type Builder = { helmet: keyof typeof HELMETS; mustache?: boolean };
const HELMETS = { yellow: helmetYellow, white: helmetWhite, blue: helmetBlue };
const FOREMAN: Builder = { helmet: "yellow", mustache: true };
const AWAKE_MS = 4500;

/**
 * Personagem próprio (peças geradas por `pnpm art`). Decorativo: leitor de tela o ignora.
 * Só se mexe enquanto a pessoa interage e por alguns segundos depois.
 */
export function Character({
  pose = "bubble",
  mood = "idle",
  builder,
  outfit,
  className = "",
}: {
  pose?: Pose;
  mood?: Mood;
  builder?: Builder;
  /** Sem isto, usa a roupa que a pessoa escolheu na Conta. */
  outfit?: Outfit;
  className?: string;
}) {
  const [chosen] = useState(readOutfit);
  const worn = builder ? "builder" : (outfit ?? chosen);
  const work = worn === "builder" ? (builder ?? FOREMAN) : null;
  const costume = worn === "builder" || worn === "none" ? null : COSTUMES[worn];
  const teacher = pose === "teacher" && worn === "none";
  const rig = useRef<HTMLDivElement>(null);
  const [watching, setWatching] = useState<Watching>(null);
  const [burst, setBurst] = useState<Mood | null>(null);
  const [awake, setAwake] = useState(true);

  // Tristeza e susto passam; só "happy" vindo de fora fica.
  useEffect(() => {
    setBurst(mood === "sad" ? "sad" : null);
  }, [mood]);
  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setBurst(null), burst === "sad" ? 1600 : 1100);
    return () => clearTimeout(timer);
  }, [burst]);

  useEffect(() => {
    let frame = 0;
    let sleep = setTimeout(() => setAwake(false), AWAKE_MS);
    const lookAt = (target: { x: number; y: number }) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = rig.current?.getBoundingClientRect();
        if (!box) return;
        const reach = (distance: number) => Math.max(-1, Math.min(1, distance / 320)).toFixed(2);
        rig.current?.style.setProperty("--look-x", reach(target.x - box.left - box.width / 2));
        rig.current?.style.setProperty("--look-y", reach(target.y - box.top - box.height * 0.35));
      });
    };
    const onActivity = (event: Event) => {
      setAwake(true);
      clearTimeout(sleep);
      sleep = setTimeout(() => setAwake(false), AWAKE_MS);
      const caret = caretOf(document.activeElement);
      if (caret) lookAt(caret);
      else if (event instanceof PointerEvent) lookAt({ x: event.clientX, y: event.clientY });
      if (event.type === "pointerdown" && rig.current?.contains(event.target as Node))
        setBurst("happy");
      // Espera o campo trocar de tipo depois do clique em "mostrar".
      if (event.type !== "pointermove") setTimeout(() => setWatching(watchPassword()));
    };
    const events = ["pointermove", "pointerdown", "click", "focusin", "focusout", "input"];
    for (const name of events) addEventListener(name, onActivity, { passive: true });
    return () => {
      for (const name of events) removeEventListener(name, onActivity);
      clearTimeout(sleep);
      cancelAnimationFrame(frame);
    };
  }, []);

  const now = burst ?? (mood === "happy" ? "happy" : (watching ?? "idle"));
  return (
    <div
      ref={rig}
      aria-hidden="true"
      className={`rig ${className}`}
      data-pose={pose}
      data-mood={now}
      data-awake={awake ? "" : undefined}
    >
      <img src={work ? boots : feet} alt="" className="rig-layer" />
      <div className="rig-layer rig-upper">
        <div className="rig-layer rig-breath">
          <div className="rig-layer rig-body">
            {/* Os chapéus das fantasias cobrem o topete. */}
            {!costume && <img src={tuft} alt="" className="rig-layer rig-tuft" />}
            <img src={body} alt="" className="rig-layer" />
            {teacher && <img src={clothes} alt="" className="rig-layer" />}
            {work && <img src={overalls} alt="" className="rig-layer" />}
            {costume && <img src={costume.wear} alt="" className="rig-layer" />}
            <svg viewBox="0 0 100 100" aria-hidden="true" className="rig-layer">
              <g className="rig-gaze">
                <g className="rig-open" fill="#fbfcfe">
                  <ellipse cx="42.1" cy="34.7" rx="6" ry="10" transform="rotate(3 42.1 34.7)" />
                  <ellipse cx="59" cy="34.7" rx="6" ry="10" transform="rotate(-3 59 34.7)" />
                </g>
                <path
                  d="M36.5 37.5q5.5-9 11 0M53.5 37.5q5.5-9 11 0"
                  className="rig-smile"
                  fill="none"
                  stroke="#fbfcfe"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            </svg>
            {teacher && <img src={glasses} alt="" className="rig-layer" />}
            {work?.mustache && <img src={mustache} alt="" className="rig-layer" />}
            {work && <img src={HELMETS[work.helmet]} alt="" className="rig-layer" />}
            {costume && <img src={costume.hat} alt="" className="rig-layer" />}
          </div>
          <img src={PROPS[pose]} alt="" className="rig-layer rig-prop" />
          <div className="rig-hand rig-left">
            <img src={hand} alt="" />
          </div>
          <div className="rig-hand rig-right">
            <img src={hand} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Balão de fala. A ponta fica à esquerda em tela pequena e embaixo em tela grande. */
export function Bubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-panel bg-surface p-4 sm:p-5 lg:p-7 ${className}`}>
      <span
        aria-hidden="true"
        className="absolute bottom-6 -left-2 size-5 rotate-45 rounded-sm bg-surface lg:-bottom-2 lg:left-1/2"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Aviso de tela vazia, dito pelo personagem. */
export function CharacterSays({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-center gap-4 rounded-panel bg-tint p-5 sm:grid-cols-[1fr_auto] sm:p-7">
      <div>{children}</div>
      <Character pose="pencil" className="w-36 justify-self-center sm:w-44" />
    </div>
  );
}
