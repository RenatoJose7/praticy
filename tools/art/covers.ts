import type { Shape } from "./landscape.ts";

/**
 * Capa de cada história, que também é o cenário de quem joga sem mapa.
 * Medidas de 0 a 1. O mascote fica à direita, de 0,55 a 0,95: ali só vai fundo.
 */
const box = (x: number, y: number, w: number, h: number, ...fill: string[]): Shape => ({
  fill,
  points: [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ],
});
const shape = (fill: string, ...points: [number, number][]): Shape => ({ fill: [fill], points });
const oval = (x: number, y: number, rx: number, ry: number, ...fill: string[]): Shape => ({
  fill,
  oval: [x, y, rx, ry],
});
const glow = (x: number, y: number, r: number, color: string): Shape => ({
  fill: [color],
  glow: [x, y, r],
});
const times = <T>(n: number, make: (i: number) => T | T[]): T[] =>
  Array.from({ length: n }, (_, i) => make(i)).flat() as T[];

/** Prédio na chuva: uma janela acesa, a porta com toldo e a rua molhada. */
const spareKey: Shape[] = [
  box(0, 0, 1, 1, "#0a1a40", "#1c3d86"),
  ...times(7, (i) => box(i * 0.15 - 0.02, 0.2 + (i % 3) * 0.08, 0.13, 0.6, "#0c2354")),
  box(0.12, 0.04, 0.42, 0.76, "#3566c4", "#234c9e"),
  box(0.1, 0.02, 0.46, 0.035, "#7fa9ec"),
  ...times(12, (i) => {
    const [x, y] = [0.155 + (i % 4) * 0.095, 0.1 + Math.floor(i / 4) * 0.16];
    const lit = i === 2;
    return [
      box(x - 0.007, y - 0.012, 0.069, 0.124, "#8fb6f3"),
      box(x, y, 0.055, 0.1, lit ? "#ffe48a" : "#0d2558", lit ? "#ffc527" : "#17377a"),
    ];
  }),
  glow(0.372, 0.15, 0.13, "rgb(255 214 90 / 0.55)"),
  box(0.285, 0.6, 0.1, 0.2, "#ffd65a", "#e79d00"),
  box(0.333, 0.6, 0.004, 0.2, "#8a5608"),
  shape("#ffc527", [0.26, 0.6], [0.41, 0.6], [0.43, 0.65], [0.24, 0.65]),
  glow(0.335, 0.72, 0.16, "rgb(255 197 39 / 0.45)"),
  box(0, 0.8, 1, 0.2, "#23499a", "#0b1f4d"),
  box(0.27, 0.81, 0.13, 0.17, "rgb(255 214 90 / 0.5)", "rgb(255 214 90 / 0)"),
  oval(0.5, 0.93, 0.13, 0.022, "rgb(143 182 243 / 0.45)"),
  oval(0.12, 0.89, 0.09, 0.016, "rgb(143 182 243 / 0.4)"),
  box(0.045, 0.3, 0.009, 0.52, "#0b1a3d"),
  oval(0.05, 0.29, 0.024, 0.04, "#fff3c4"),
  glow(0.05, 0.3, 0.14, "rgb(255 228 138 / 0.6)"),
  ...times(70, (i) => {
    const [x, y] = [((i * 37) % 101) / 100, ((i * 53) % 97) / 100];
    return shape("rgb(200 222 255 / 0.6)", [x, y], [x + 0.004, y], [x - 0.012, y + 0.1]);
  }),
];

const suitcase = (x: number, y: number, body: string, dark: string): Shape[] => [
  box(x + 0.03, y - 0.05, 0.035, 0.05, dark),
  box(x + 0.037, y - 0.035, 0.021, 0.035, "#9cc3fb"),
  box(x, y, 0.095, 0.2, body),
  box(x + 0.02, y, 0.008, 0.2, dark),
  box(x + 0.067, y, 0.008, 0.2, dark),
];
/** Aeroporto de manhã: o avião lá fora e duas malas iguais na esteira. */
const wrongBag: Shape[] = [
  box(0, 0, 1, 1, "#dbe9ff", "#b9d6ff"),
  box(0, 0.06, 1, 0.56, "#6ea8fa", "#ffe9b0"),
  oval(0.83, 0.42, 0.045, 0.09, "#fff3c4"),
  glow(0.83, 0.42, 0.2, "rgb(255 228 138 / 0.7)"),
  oval(0.16, 0.17, 0.12, 0.03, "#ffffff"),
  oval(0.62, 0.13, 0.13, 0.026, "#ffffff"),
  box(0, 0.55, 1, 0.07, "#8fb6f3"),
  shape("#2a5bb8", [0.15, 0.36], [0.11, 0.17], [0.155, 0.17], [0.215, 0.36]),
  oval(0.32, 0.4, 0.2, 0.065, "#ffffff", "#c5dbff"),
  shape("#ffc527", [0.28, 0.41], [0.37, 0.41], [0.29, 0.56], [0.24, 0.56]),
  ...times(8, (i) => oval(0.22 + i * 0.03, 0.385, 0.006, 0.013, "#1b3f8c")),
  ...times(6, (i) => box(i * 0.198, 0.04, 0.012, 0.6, "#2a5bb8")),
  box(0, 0.03, 1, 0.035, "#2a5bb8"),
  box(0, 0.62, 1, 0.38, "#cfe0fb", "#7ba6ea"),
  box(0.05, 0.86, 0.9, 0.12, "#1b3f8c", "#0b1f4d"),
  oval(0.5, 0.86, 0.47, 0.05, "#16316d"),
  ...suitcase(0.12, 0.64, "#1b5fe0", "#0b2a6b"),
  ...suitcase(0.42, 0.64, "#1b5fe0", "#0b2a6b"),
  box(0.27, 0.72, 0.1, 0.13, "#ffc527"),
  box(0.3, 0.69, 0.04, 0.03, "#b87400"),
  box(0.27, 0.77, 0.1, 0.012, "#fff3c4"),
];

const stall = (x: number, w: number, a: string, b: string, fruit: string[]): Shape[] => {
  const stripe = w / 6;
  return [
    box(x + 0.01, 0.4, 0.01, 0.42, "#8a5608"),
    box(x + w - 0.02, 0.4, 0.01, 0.42, "#8a5608"),
    box(x + 0.02, 0.42, w - 0.04, 0.22, "#1b3f8c"),
    ...times(6, (i) => {
      const [left, color] = [x + i * stripe, i % 2 ? a : b];
      return [
        shape(
          color,
          [left + 0.012, 0.26],
          [left + stripe + 0.004, 0.26],
          [left + stripe, 0.42],
          [left, 0.42],
        ),
        oval(left + stripe / 2, 0.42, stripe / 2, 0.035, color),
      ];
    }),
    box(x, 0.68, w, 0.17, "#d99a1c", "#8a5608"),
    ...times(3, (n) =>
      times(4, (i) =>
        oval(
          x + (n + 0.13 + (i % 4) * 0.24) * (w / 3),
          0.665 - (i % 2) * 0.03,
          0.0135,
          0.027,
          fruit[n] ?? "#ffc527",
        ),
      ),
    ),
    ...times(2, (n) => box(x + ((n + 1) * w) / 3 - 0.002, 0.62, 0.005, 0.22, "#6b4206")),
  ];
};
/** Feira ao meio-dia: barracas listradas, bandeirinhas e caixotes cheios. */
const soupForSix: Shape[] = [
  box(0, 0, 1, 1, "#5b9bf8", "#d6e6ff"),
  oval(0.9, 0.12, 0.05, 0.1, "#fff3c4"),
  glow(0.9, 0.12, 0.2, "rgb(255 228 138 / 0.8)"),
  oval(0.3, 0.1, 0.12, 0.025, "#ffffff"),
  ...times(8, (i) => {
    const [x, top] = [i * 0.13 - 0.02, 0.2 + ((i * 5) % 4) * 0.045];
    return [
      box(x, top, 0.125, 0.55, i % 2 ? "#eaf3ff" : "#ffe9b0"),
      ...times(4, (n) =>
        box(
          x + 0.025 + (n % 2) * 0.05,
          top + 0.05 + Math.floor(n / 2) * 0.13,
          0.024,
          0.07,
          "#4d86dd",
        ),
      ),
    ];
  }),
  ...times(17, (i) => {
    const [x, y] = [i * 0.06, 0.09 + 0.05 * Math.sin((i / 16) * Math.PI)];
    return shape(i % 2 ? "#ffc527" : "#1b5fe0", [x, y], [x + 0.036, y], [x + 0.018, y + 0.07]);
  }),
  box(0, 0.7, 1, 0.3, "#ffe3a0", "#e9b95a"),
  ...stall(0.03, 0.27, "#ffffff", "#1b5fe0", ["#ff9a2e", "#58a65c", "#e2543f"]),
  ...stall(0.34, 0.27, "#ffffff", "#ffc527", ["#e2543f", "#ffd65a", "#58a65c"]),
  ...stall(0.72, 0.27, "#ffffff", "#1b5fe0", ["#58a65c", "#ff9a2e", "#ffd65a"]),
  oval(0.3, 0.95, 0.3, 0.03, "rgb(138 86 8 / 0.25)"),
];

export const COVERS: Record<string, Shape[]> = {
  "spare-key": spareKey,
  "wrong-bag": wrongBag,
  "soup-for-six": soupForSix,
};
