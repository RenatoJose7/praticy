type Pixels = {
  parts: { url: string; x: number }[];
  w: number;
  h: number;
  colors: number;
  /** Largura de cada quadro com contorno escuro. Zero: sem contorno. */
  outline: number;
};

/** Reduz a imagem a poucas cores escolhidas dela mesma, com pontilhado leve. Roda no navegador. */
export async function toPixelArt({ parts, w, h, colors, outline }: Pixels): Promise<string> {
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  for (const part of parts) {
    const image = new Image();
    image.src = part.url;
    await image.decode();
    g.drawImage(image, part.x, 0);
  }
  const image = g.getImageData(0, 0, w, h);
  const d = image.data;
  const at = (i: number) => d[i] as number;
  const solid: number[] = [];
  for (let i = 0; i < d.length; i += 4) {
    // Vidro continua translúcido; o resto é cheio ou vazio, sem borda borrada.
    if (at(i + 3) > 40) d[i + 3] = at(i + 3) >= 118 ? 255 : 0;
    if (at(i + 3) === 255) solid.push(i);
  }
  // Agrupamento de cores (k-means), começando em pontos espalhados por brilho.
  const light = (i: number) => at(i) * 0.3 + at(i + 1) * 0.6 + at(i + 2) * 0.1;
  const sample = solid.filter((_, i) => i % Math.ceil(solid.length / 9000) === 0);
  sample.sort((a, b) => light(a) - light(b));
  let palette = Array.from({ length: colors }, (_, k) => {
    const i = sample[Math.floor(((k + 0.5) / colors) * sample.length)] as number;
    return [at(i), at(i + 1), at(i + 2)] as [number, number, number];
  });
  const nearest = (r: number, gr: number, b: number) => {
    let [best, far] = [0, Number.POSITIVE_INFINITY];
    for (const [k, c] of palette.entries()) {
      const e = 2 * (c[0] - r) ** 2 + 4 * (c[1] - gr) ** 2 + 3 * (c[2] - b) ** 2;
      if (e < far) [best, far] = [k, e];
    }
    return best;
  };
  for (let round = 0; round < 14; round++) {
    const sums = palette.map(() => [0, 0, 0, 0]);
    for (const i of sample) {
      const s = sums[nearest(at(i), at(i + 1), at(i + 2))] as number[];
      for (let c = 0; c < 3; c++) s[c] = (s[c] as number) + at(i + c);
      s[3] = (s[3] as number) + 1;
    }
    palette = palette.map((old, k) => {
      const [r = 0, gr = 0, b = 0, n = 0] = sums[k] as number[];
      return n ? [r / n, gr / n, b / n] : old;
    });
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (const i of solid) {
    const p = i / 4;
    // Pessoas têm cor chapada: pontilhado só no cenário.
    const push =
      (outline ? 0 : 1) *
      (((bayer[(Math.floor(p / w) % 4) * 4 + ((p % w) % 4)] as number) + 0.5) / 16 - 0.5) *
      7;
    const c = palette[nearest(at(i) + push, at(i + 1) + push, at(i + 2) + push)] as number[];
    for (let k = 0; k < 3; k++) d[i + k] = Math.round(c[k] as number);
  }
  if (outline) {
    const filled = new Set(solid);
    for (let y = 1; y < h - 1; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (filled.has(i)) continue;
        // Sem olhar o quadro vizinho: o contorno de um não pode vazar para o outro.
        const sides = [i - 4 * w, i + 4 * w];
        if (x % outline > 0) sides.push(i - 4);
        if (x % outline < outline - 1) sides.push(i + 4);
        if (sides.some((j) => filled.has(j))) d.set([12, 14, 30, 255], i);
      }
  }
  g.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

/** A cidade do outro lado do vidro: céu, lua e duas fileiras de prédios. Roda no navegador. */
export function drawCity(): string {
  let seed = 7;
  const random = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const [w, h] = [420, 150];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const r = (x: number, y: number, rw: number, rh: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), rw, rh);
  };
  const sky = ["#050b1f", "#081230", "#0b1a41", "#102452", "#173163", "#22406f", "#335078"];
  for (const [i, color] of sky.entries()) r(0, i * 16, w, 60, color);
  for (let i = 0; i < 60; i++)
    r(random() * w, random() * 60, 1, 1, random() < 0.3 ? "#cfe0ff" : "#4d6aa6");
  for (const [size, color] of [
    [13, "#14285a"],
    [10, "#24407a"],
    [7, "#f4e7bd"],
  ] as const)
    for (let y = -size; y <= size; y++) {
      const half = Math.floor(Math.sqrt(size * size - y * y));
      r(128 - half, 38 + y, half * 2 + 1, 1, color);
    }
  r(125, 36, 2, 2, "#d3c594");
  r(130, 40, 3, 2, "#d3c594");
  for (const [front, top, low, wall, side] of [
    [0, 52, 40, "#0d1c44", "#13265a"],
    [1, 78, 34, "#060d24", "#0b1534"],
  ] as const)
    for (let x = -6; x < w; ) {
      const bw = 16 + Math.floor(random() * 20);
      const y = top + Math.floor(random() * low);
      r(x, y, bw, h, wall);
      r(x, y, 2, h, side);
      if (random() < 0.4) r(x + bw / 2, y - 7, 1, 7, wall);
      for (let wy = y + 5; wy < h; wy += 6)
        for (let wx = x + 4; wx < x + bw - 3; wx += 5)
          if (random() < (front ? 0.3 : 0.22))
            r(wx, wy, 2, 3, random() < 0.75 ? (front ? "#ffcf6a" : "#8f7b55") : "#7fa6d8");
      x += bw + (front ? Math.floor(random() * 5) : 0);
    }
  return canvas.toDataURL("image/png");
}
