export type LandscapeOptions = {
  w: number;
  h: number;
  dot: number;
  blur: number;
  quality: number;
  scene?: "fields" | "lobby" | "trail";
};

/** Paisagem própria em pontilhismo. Roda no navegador, por isso não usa nada de fora. */
export function drawLandscape({
  w,
  h,
  dot,
  blur,
  quality,
  scene = "fields",
}: LandscapeOptions): string {
  let seed = 20261229;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const make = () => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
  };
  const [plan, g] = make();
  const vertical = (y0: number, y1: number, ...colors: string[]) => {
    const fill = g.createLinearGradient(0, y0 * h, 0, y1 * h);
    colors.forEach((c, i) => {
      fill.addColorStop(i / (colors.length - 1), c);
    });
    return fill;
  };
  /** Saguão à noite: janelas para a cidade, elevador e balcão com abajur. */
  const paintLobby = () => {
    const box = (x: number, y: number, bw: number, bh: number, fill: string | CanvasGradient) => {
      g.fillStyle = fill;
      g.fillRect(x * w, y * h, bw * w, bh * h);
    };
    const glow = (x: number, y: number, r: number, color: string) => {
      const light = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
      light.addColorStop(0, color);
      light.addColorStop(1, "rgb(0 0 0 / 0)");
      g.fillStyle = light;
      g.fillRect(0, 0, w, h);
    };
    box(0, 0, 1, 1, vertical(0, 0.7, "#122a5c", "#1f4691"));
    // Janela, lua e prédios.
    box(0.05, 0.08, 0.43, 0.56, vertical(0.08, 0.64, "#071433", "#1b3f8c"));
    g.fillStyle = "#fff3c4";
    g.beginPath();
    g.arc(0.39 * w, 0.2 * h, 0.028 * w, 0, 7);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const [x, top] = [0.05 + i * 0.048, 0.3 + random() * 0.2];
      box(x, top, 0.046, 0.64 - top, i % 2 ? "#0b1f4d" : "#102a63");
      for (let y = top + 0.03; y < 0.6; y += 0.045)
        for (const dx of [0.009, 0.026]) if (random() < 0.45) box(x + dx, y, 0.01, 0.02, "#ffcf3f");
    }
    for (const x of [0.043, 0.19, 0.335, 0.478]) box(x, 0.07, 0.009, 0.58, "#7fa9ec");
    for (const y of [0.065, 0.635]) box(0.043, y, 0.444, 0.016, "#7fa9ec");
    // Elevador com o visor aceso.
    box(0.64, 0.16, 0.2, 0.5, "#8fb6f3");
    box(0.655, 0.19, 0.083, 0.47, vertical(0.19, 0.66, "#d6e6ff", "#7ba6ea"));
    box(0.742, 0.19, 0.083, 0.47, vertical(0.19, 0.66, "#c5dbff", "#6b98e2"));
    box(0.705, 0.095, 0.07, 0.045, "#ffc527");
    // Quadro de avisos.
    box(0.53, 0.26, 0.075, 0.16, "#ffd65a");
    box(0.54, 0.28, 0.03, 0.06, "#ffffff");
    box(0.575, 0.31, 0.022, 0.05, "#dbe9ff");
    // Chão, reflexos e planta.
    box(0, 0.66, 1, 0.34, vertical(0.66, 1, "#2a5bb8", "#0f2a63"));
    box(0.66, 0.67, 0.16, 0.16, "rgb(214 230 255 / 0.25)");
    box(0.08, 0.67, 0.38, 0.08, "rgb(127 169 236 / 0.2)");
    tree(0.93, 0.7, 0.2);
    bush(0.93, 0.74, 0.07, "#ffdc6e", "#e79d00");
    // Balcão em primeiro plano.
    box(0.12, 0.76, 0.58, 0.05, "#ffcf3f");
    box(0.14, 0.81, 0.54, 0.19, vertical(0.81, 1, "#d99a1c", "#8a5608"));
    box(0.2, 0.735, 0.13, 0.025, "#ffffff");
    box(0.587, 0.6, 0.008, 0.16, "#0b2a63");
    g.fillStyle = "#ffe48a";
    g.beginPath();
    g.moveTo(0.565 * w, 0.52 * h);
    g.lineTo(0.617 * w, 0.52 * h);
    g.lineTo(0.64 * w, 0.62 * h);
    g.lineTo(0.542 * w, 0.62 * h);
    g.fill();
    glow(0.59, 0.62, 0.24, "rgb(255 214 90 / 0.5)");
    glow(0.74, 0.12, 0.12, "rgb(255 197 39 / 0.35)");
  };
  g.fillStyle = vertical(0, 0.6, "#7fb2fb", "#b9d6ff", "#eaf3ff");
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffffff";
  for (const [x, y, rx, ry] of [
    [0.16, 0.13, 0.17, 0.028],
    [0.27, 0.105, 0.11, 0.032],
    [0.82, 0.25, 0.2, 0.026],
    [0.72, 0.225, 0.1, 0.03],
    [0.5, 0.36, 0.22, 0.016],
  ] as const) {
    g.beginPath();
    g.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, 7);
    g.fill();
  }
  const hill = (
    base: number,
    height: number,
    phase: number,
    waves: number,
    ...colors: string[]
  ) => {
    g.fillStyle = vertical(base - height, base + 0.2, ...colors);
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const t = x / w;
      const y =
        base -
        height *
          (0.55 * Math.sin(phase + t * waves) + 0.25 * Math.sin(phase * 2 + t * waves * 2.3));
      g.lineTo(x, y * h);
    }
    g.lineTo(w, h);
    g.fill();
  };
  const unit = Math.min(w, h);
  const tree = (x: number, y: number, size: number) => {
    const [cx, cy, r] = [x * w, y * h, size * unit];
    g.fillStyle = "#0b2a63";
    g.fillRect(cx - r * 0.07, cy - r * 0.3, r * 0.14, r * 0.5);
    const fill = g.createLinearGradient(cx - r * 0.5, cy - r * 1.6, cx + r * 0.5, cy);
    fill.addColorStop(0, "#3f83f0");
    fill.addColorStop(0.45, "#1a4fb4");
    fill.addColorStop(1, "#0b2558");
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(cx, cy - r * 2);
    g.bezierCurveTo(cx + r * 0.75, cy - r * 1.1, cx + r * 0.62, cy - r * 0.1, cx, cy - r * 0.08);
    g.bezierCurveTo(cx - r * 0.62, cy - r * 0.1, cx - r * 0.75, cy - r * 1.1, cx, cy - r * 2);
    g.fill();
  };
  const bush = (x: number, y: number, size: number, light: string, dark: string) => {
    const [cx, cy, r] = [x * w, y * h, size * unit];
    const fill = g.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r * 1.1);
    fill.addColorStop(0, light);
    fill.addColorStop(1, dark);
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(cx, cy, r, r * 0.72, 0, 0, 7);
    g.fill();
  };
  hill(0.5, 0.1, 0.6, 5.2, "#5b95f3", "#8db9fb");
  hill(0.55, 0.07, 2.6, 4.4, "#ffd65a", "#ffc021");
  tree(0.1, 0.57, 0.12);
  tree(0.22, 0.56, 0.085);
  tree(0.9, 0.56, 0.13);
  hill(0.61, 0.045, 4.1, 5.0, "#ffffff", "#cfe1ff");
  hill(0.665, 0.075, 0.9, 4.2, "#2a6fe6", "#1348a8");
  bush(0.76, 0.655, 0.075, "#8dbafc", "#1f5fd3");
  tree(0.03, 0.74, 0.17);
  hill(0.75, 0.065, 3.2, 3.6, "#ffcf3f", "#f5ac00");
  hill(0.83, 0.05, 1.4, 3.1, "#dbe9ff", "#a9cbff");
  bush(0.97, 0.83, 0.13, "#4d8df4", "#0d2f74");
  bush(0.02, 0.93, 0.15, "#3d80ee", "#0b2861");
  hill(0.97, 0.03, 5.2, 4.0, "#7fb0fb", "#3f7fe8");
  bush(0.9, 0.99, 0.12, "#ffdc6e", "#e79d00");
  bush(0.2, 1.0, 0.09, "#ffdc6e", "#eea600");

  // Flores soltas nos campos claros.
  for (let i = 0; i < 90 && scene === "fields"; i++) {
    const y = 0.8 + random() * 0.17;
    g.fillStyle = random() < 0.55 ? "#ffc527" : "#1f5fd3";
    g.beginPath();
    g.arc(random() * w, y * h, unit * (0.004 + (y - 0.78) * 0.05), 0, 7);
    g.fill();
  }

  /** Campos vistos do alto, um atrás do outro. O fim encaixa no começo, para repetir na vertical. */
  const paintTrail = () => {
    const bands: [number, number, number, number, string, string][] = [
      [0.0, 0.035, 0.6, 5.2, "#dbe9ff", "#a9cbff"],
      [0.13, 0.03, 2.6, 4.4, "#8db9fb", "#5b95f3"],
      [0.26, 0.035, 4.1, 5.0, "#ffd65a", "#ffc021"],
      [0.38, 0.03, 0.9, 4.2, "#ffffff", "#cfe1ff"],
      [0.5, 0.035, 3.2, 3.6, "#7fb0fb", "#3f7fe8"],
      [0.63, 0.03, 1.4, 4.6, "#dbe9ff", "#a9cbff"],
      [0.75, 0.035, 5.2, 4.0, "#ffcf3f", "#f5ac00"],
      [0.88, 0.03, 2.1, 5.0, "#8db9fb", "#5b95f3"],
    ];
    for (const turn of [-1, 0, 1])
      bands.forEach(([y, height, phase, waves, ...tones], i) => {
        hill(y + turn, height, phase, waves, ...tones);
        const right = i % 2 === 0;
        tree(right ? 0.93 : 0.8, y + turn + 0.045, 0.09 + (i % 3) * 0.02);
        bush(right ? 0.72 : 0.96, y + turn + 0.075, 0.07, "#ffdc6e", "#e79d00");
        bush(right ? 0.03 : 0.42, y + turn + 0.08, 0.06, "#4d8df4", "#0d2f74");
      });
  };
  if (scene === "lobby") paintLobby();
  if (scene === "trail") paintTrail();

  const colors = g.getImageData(0, 0, w, h).data;
  const [canvas, c] = make();
  c.filter = "blur(3px) saturate(0.9)";
  c.drawImage(plan, 0, 0);
  c.filter = "none";
  // Três passadas: pontos médios, pontos claros soltos e pontos escuros miúdos.
  for (const [step, size, light, chance] of [
    [1.5, 1, 0, 1],
    [2.2, 0.8, 52, 0.6],
    [2.3, 0.62, -58, 0.55],
  ] as const)
    for (let y = 0; y < h + dot; y += dot * step)
      for (let x = 0; x < w + dot; x += dot * step) {
        if (random() > chance) continue;
        const px = x + (random() - 0.5) * dot * step * 1.5;
        const py = y + (random() - 0.5) * dot * step * 1.5;
        const spread = dot * 2.4;
        const sx = Math.min(w - 1, Math.max(0, Math.round(px + (random() - 0.5) * spread)));
        const sy = Math.min(h - 1, Math.max(0, Math.round(py + (random() - 0.5) * spread)));
        const k = (sy * w + sx) * 4;
        const shift = light + (random() - 0.5) * 34;
        const tone = (i: number) =>
          Math.round(Math.max(0, Math.min(255, (colors[k + i] ?? 0) + shift)));
        c.fillStyle = `rgb(${tone(0)} ${tone(1)} ${tone(2)})`;
        c.beginPath();
        c.arc(px, py, dot * size * (0.55 + random() * 0.4), 0, 7);
        c.fill();
      }
  if (!blur) return canvas.toDataURL("image/webp", quality);
  const [soft, s] = make();
  s.filter = `blur(${blur}px)`;
  s.drawImage(canvas, -blur * 3, -blur * 3, w + blur * 6, h + blur * 6);
  // Véu claro: o fundo acompanha o cartão sem disputar atenção com ele.
  s.filter = "none";
  s.fillStyle = "rgb(255 255 255 / 0.3)";
  s.fillRect(0, 0, w, h);
  return soft.toDataURL("image/webp", quality);
}
