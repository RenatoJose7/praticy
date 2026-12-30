import type { MapPlace } from "@praticy/contracts";

/**
 * Medidas do saguão, usadas pelo desenho (tools/art) e pelo jogo. Uma unidade é um pixel.
 * `x` vai da rua ao corredor; `z` é a profundidade, de 0 (parede) para perto de quem vê.
 */
export const STAGE = { w: 960, h: 216, wall: 150, depth: 176 };
/** O chão e o que está perto andam mais rápido que a parede: é isso que dá profundidade. */
export const NEAR = 0.32;
export const scaleAt = (z: number) => 1 + (NEAR * z) / STAGE.depth;
const TILT = (STAGE.h - STAGE.wall) / STAGE.depth;
export const screenY = (z: number) => STAGE.wall + z * TILT;
export const FLOOR_W = Math.ceil(STAGE.w * (1 + NEAR));

/** Recorte de cada móvel no desenho: grupo do shader, posição na tela e profundidade. */
export const PROPS = {
  sofa: { group: 2, x: 150, y: 100, w: 150, h: 80, z: 36 },
  desk: { group: 3, x: 326, y: 90, w: 160, h: 92, z: 66 },
  cooler: { group: 4, x: 722, y: 96, w: 32, h: 66, z: 16 },
  plant: { group: 5, x: 872, y: 82, w: 62, h: 92, z: 34 },
  box: { group: 6, x: 488, y: 142, w: 34, h: 38, z: 62 },
  cart: { group: 7, x: 814, y: 112, w: 48, h: 68, z: 62 },
  doors: { group: 8, x: 650, y: 70, w: 60, h: 82, z: 0 },
} as const;
export type Prop = keyof typeof PROPS;

/** Quadro das pessoas: os pés ficam na linha `foot`. */
export const PERSON = { w: 48, h: 64, foot: 60, rows: 7, idle: 4, side: 8, back: 4, front: 4 };

export type Point = { x: number; z: number };
export type Facing = "up" | "down" | "left" | "right";
/** `stand`: onde o jogador para. `spot`: onde está quem ou o que se procura; `top`: altura do aviso. */
export const PLACES: Record<
  MapPlace,
  { stand: Point; face: Facing; spot: Point; top: number; reach: number }
> = {
  desk: { stand: { x: 392, z: 92 }, face: "up", spot: { x: 392, z: 22 }, top: 62, reach: 46 },
  box: { stand: { x: 504, z: 92 }, face: "up", spot: { x: 505, z: 62 }, top: 30, reach: 30 },
  board: { stand: { x: 582, z: 44 }, face: "up", spot: { x: 582, z: 0 }, top: 98, reach: 32 },
  lift: { stand: { x: 652, z: 66 }, face: "right", spot: { x: 680, z: 38 }, top: 62, reach: 34 },
  hall: { stand: { x: 768, z: 78 }, face: "right", spot: { x: 796, z: 62 }, top: 62, reach: 34 },
};
/** Na festa, quem estaria atrás do balcão ou junto ao quadro vem para o meio da sala. */
export const PARTY_SPOTS: Partial<Record<MapPlace, Point>> = {
  desk: { x: 432, z: 98 },
  board: { x: 520, z: 74 },
};
/** Convidados: linha do desenho e lugar no chão. */
export const GUESTS = [
  [4, 250, 96],
  [5, 296, 86],
  [6, 338, 100],
  [5, 566, 46],
  [4, 600, 60],
  [6, 640, 40],
  [3, 700, 58],
  [4, 742, 44],
] as const;
export const ENTRY: Point = { x: 60, z: 110 };
export const BOUNDS = { left: 34, right: 926, front: 164 };
/** Diante dos móveis da esquerda só se anda na faixa da frente. */
const AISLE = 84;
const BAY = { from: 532, to: 862, back: 26 };
export const backAt = (x: number) => (x > BAY.from && x < BAY.to ? BAY.back : AISLE);

export const clampPoint = (p: Point): Point => {
  const x = Math.min(BOUNDS.right, Math.max(BOUNDS.left, p.x));
  return { x, z: Math.min(BOUNDS.front, Math.max(backAt(x), p.z)) };
};

/** Trechos retos até o destino, saindo pela faixa da frente quando há móvel no meio. */
export function route(from: Point, to: Point): Point[] {
  const end = clampPoint(to);
  const inBay = (p: Point) => backAt(p.x) === BAY.back;
  if ((inBay(from) && inBay(end)) || (from.z >= AISLE && end.z >= AISLE)) return [end];
  const edge = inBay(end) ? (from.x < end.x ? BAY.from + 4 : BAY.to - 4) : from.x;
  if (inBay(end)) return [{ x: edge, z: Math.max(from.z, AISLE + 4) }, end];
  const out = end.x < from.x ? BAY.from + 4 : BAY.to - 4;
  return [{ x: out, z: AISLE + 4 }, end];
}

/** O lugar com algo a fazer mais perto de quem parou aqui. */
export function placeNear(at: Point, open: MapPlace[]): MapPlace | undefined {
  const far = (p: MapPlace) =>
    Math.hypot(PLACES[p].stand.x - at.x, (PLACES[p].stand.z - at.z) * 0.5);
  return open.filter((p) => far(p) <= PLACES[p].reach).sort((a, b) => far(a) - far(b))[0];
}
