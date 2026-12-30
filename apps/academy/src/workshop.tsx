import { type Builder, Character, type Pose } from "@praticy/ui";
import type { CSSProperties } from "react";
import gearBlue from "./art/gear-blue.webp";
import gearYellow from "./art/gear-yellow.webp";
import panorama from "./art/panorama.webp";
import "./workshop.css";

/** Mesmo tamanho, em fila: a do meio gira meio dente (18 graus) à frente para encaixar. */
const GEARS = [
  { image: gearBlue, slot: -1, turn: 0, back: false },
  { image: gearYellow, slot: 0, turn: 18, back: true },
  { image: gearBlue, slot: 1, turn: 0, back: false },
];
type Worker = { pose: Pose; builder: Builder; at: string; flip?: boolean };
const CREW: Worker[] = [
  { pose: "wrench", builder: { helmet: "yellow", mustache: true }, at: "worker-left" },
  { pose: "hammer", builder: { helmet: "white", mustache: true }, at: "worker-middle" },
  { pose: "wrench", builder: { helmet: "blue", mustache: true }, at: "worker-right", flip: true },
];
/** Os dois que só olham, de caneca na mão. */
const WATCHERS: Worker[] = [
  { pose: "mug", builder: { helmet: "white" }, at: "watcher-near" },
  { pose: "mug", builder: { helmet: "yellow", mustache: true }, at: "watcher-far", flip: true },
];

/** A equipe consertando a máquina. Decorativa: leitor de tela a ignora. */
export function Workshop({ fixed }: { fixed: boolean }) {
  const show = ({ pose, builder, at, flip }: Worker) => (
    <div key={at} className={`worker ${at} ${flip ? "-scale-x-100" : ""}`}>
      <Character pose={pose} builder={builder} mood={fixed ? "happy" : "idle"} />
    </div>
  );
  return (
    <div
      aria-hidden="true"
      data-fixed={fixed ? "" : undefined}
      className="workshop relative isolate overflow-hidden rounded-panel"
    >
      <div
        style={{ backgroundImage: `url(${panorama})`, filter: "var(--art)" }}
        className="absolute inset-0 -z-10 bg-cover bg-bottom"
      />
      <div className="beam" />
      {WATCHERS.map(show)}
      {GEARS.map((gear) => (
        <div
          key={gear.slot}
          className="gear"
          style={{ "--slot": gear.slot, rotate: `${gear.turn}deg` } as CSSProperties}
        >
          <img src={gear.image} alt="" className={gear.back ? "gear-back" : ""} />
        </div>
      ))}
      {CREW.map(show)}
    </div>
  );
}
