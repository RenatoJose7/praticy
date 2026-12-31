// Gera as imagens da identidade visual. Uso: pnpm art [character|landscape|stage|people|builder|outfits|icon]
// Uma roupa só: pnpm art outfits pirate. Uma paisagem só: pnpm art landscape trail-a2. Rápido, para olhar: acrescente --rascunho.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { FLOOR_W, NEAR, PERSON, PROPS, STAGE } from "../../apps/stories/src/map/layout.ts";
import { COVERS } from "./covers.ts";
import { drawLandscape, type LandscapeOptions } from "./landscape.ts";
import { drawCity, toPixelArt } from "./pixels.ts";

const characterFolder = new URL("../../packages/ui/src/art/", import.meta.url);
const landscapeFolder = new URL("../../apps/academy/src/art/", import.meta.url);
const storyFolder = new URL("../../apps/stories/src/art/", import.meta.url);
const shader = readFileSync(new URL("character.glsl", import.meta.url), "utf8");
const only = process.argv[2];
const quick = process.argv.includes("--rascunho");

/** Roda no navegador: várias passadas com deslocamento, para bordas suaves. */
function renderShader(args: {
  shader: string;
  ints?: Record<string, number>;
  floats?: Record<string, number[]>;
  /** Imagem sem perda, para virar pixel art; sem isto, sai em WebP. */
  exact?: boolean;
  w: number;
  h: number;
  n: number;
}) {
  const { w, h, n } = args;
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, alpha: true });
  if (!gl) throw new Error("WebGL indisponível");
  const program = gl.createProgram();
  const vertex =
    "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}";
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, args.shader],
  ] as const) {
    const s = gl.createShader(type) as WebGLShader;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform2f(at("uSize"), w, h);
  for (const [name, value] of Object.entries(args.ints ?? {})) gl.uniform1i(at(name), value);
  for (const [name, v] of Object.entries(args.floats ?? {}))
    [gl.uniform1fv, gl.uniform2fv, gl.uniform3fv][v.length - 1]?.call(gl, at(name), v);
  gl.enable(gl.SCISSOR_TEST);
  const sum = new Float32Array(w * h * 4);
  const px = new Uint8Array(w * h * 4);
  for (let i = 0; i < n * n; i++) {
    gl.uniform2f(at("uJitter"), ((i % n) + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5);
    for (let y = 0; y < h; y += 64) {
      gl.scissor(0, y, w, 64);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();
    }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let k = 0; k < px.length; k += 4) {
      const a = px[k + 3] as number;
      for (let c = 0; c < 3; c++) sum[k + c] = (sum[k + c] as number) + (px[k + c] as number) * a;
      sum[k + 3] = (sum[k + 3] as number) + a;
    }
  }
  const flat = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = flat.getContext("2d") as CanvasRenderingContext2D;
  const image = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const from = ((h - 1 - y) * w + x) * 4;
      const to = (y * w + x) * 4;
      const a = sum[from + 3] as number;
      for (let c = 0; c < 3; c++) image.data[to + c] = a ? (sum[from + c] as number) / a : 0;
      image.data[to + 3] = a / (n * n);
    }
  ctx.putImageData(image, 0, 0);
  return args.exact ? flat.toDataURL("image/png") : flat.toDataURL("image/webp", 0.88);
}

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const save = (folder: URL, name: string, url: string) => {
  const bytes = Buffer.from(url.split(",")[1] as string, "base64");
  writeFileSync(new URL(name, folder), bytes);
  console.log(`${name}: ${Math.round(bytes.length / 1024)} kB`);
};
const page = async () => {
  const p = await browser.newPage();
  await p.addInitScript("globalThis.__name = (f) => f");
  await p.goto("about:blank");
  return p;
};
const read = (name: string) => readFileSync(new URL(name, import.meta.url), "utf8");
/** O saguão em camadas: parede, chão, móveis e pessoas, tudo na mesma paleta reduzida. */
function stageJobs(peopleOnly: boolean): Promise<void>[] {
  const room = read("shapes.glsl") + read("stage.glsl");
  const cast = read("shapes.glsl") + read("people.glsl");
  const n = quick ? 1 : 2;
  const layer = async (group: number, x: number, y: number, w: number, h: number) =>
    (await page()).evaluate(renderShader, {
      shader: room,
      ints: { uGroup: group },
      floats: { uOrigin: [x, y], uNear: [NEAR] },
      exact: true,
      w,
      h,
      n,
    });
  const pixels = async (
    parts: { url: string; x: number }[],
    w: number,
    h: number,
    colors: number,
    outline = 0,
  ) => (await page()).evaluate(toPixelArt, { parts, w, h, colors, outline });
  const columns = PERSON.idle + PERSON.side + PERSON.back + PERSON.front;
  const people = async () => {
    const [w, h] = [PERSON.w * columns, PERSON.h * PERSON.rows];
    const url = await (await page()).evaluate(renderShader, {
      shader: cast,
      floats: { uFrame: [PERSON.w, PERSON.h, PERSON.foot] },
      exact: true,
      w,
      h,
      n: quick ? 2 : 3,
    });
    save(storyFolder, "people.png", await pixels([{ url, x: 0 }], w, h, 64, PERSON.w));
  };
  if (peopleOnly) return [people()];
  return [
    people(),
    (async () => {
      const cut = 4;
      const w = STAGE.w / cut;
      const parts = await Promise.all(
        Array.from({ length: cut }, async (_, i) => ({
          url: await layer(0, i * w, 0, w, STAGE.wall),
          x: i * w,
        })),
      );
      save(storyFolder, "wall.png", await pixels(parts, STAGE.w, STAGE.wall, 72));
    })(),
    (async () => {
      const h = STAGE.h - STAGE.wall;
      const url = await layer(1, 0, STAGE.wall, FLOOR_W, h);
      save(storyFolder, "floor.png", await pixels([{ url, x: 0 }], FLOOR_W, h, 48));
    })(),
    (async () => {
      let x = 0;
      const list = Object.values(PROPS).map((p) => {
        const at = x;
        x += p.w;
        return { ...p, at };
      });
      const parts = await Promise.all(
        list.map(async (p) => ({ url: await layer(p.group, p.x, p.y, p.w, p.h), x: p.at })),
      );
      const h = Math.max(...list.map((p) => p.h));
      save(storyFolder, "props.png", await pixels(parts, x, h, 72));
    })(),
    (async () => save(storyFolder, "city.png", await (await page()).evaluate(drawCity)))(),
  ];
}
const jobs: Promise<void>[] = [];
const whole: [number, number, number] = [0, 0, 1];
if (!only || only === "character")
  for (const [part, name, window] of [
    [0, "feet", whole],
    [1, "body", whole],
    [2, "tuft", whole],
    [3, "hand", [0, 0, 0.3]],
    [4, "bubble", whole],
    [5, "pencil", whole],
    [7, "lantern", whole],
    [8, "clothes", whole],
    [9, "glasses", whole],
    [10, "pointer", whole],
  ] as [number, string, [number, number, number]][])
    jobs.push(
      (async () => {
        const w = Math.round((quick ? 360 : 760) * (name === "hand" ? 0.3 : 1));
        const args = {
          shader,
          ints: { uPart: part },
          floats: { uWindow: window },
          w,
          h: w,
          n: quick ? 1 : 3,
        };
        save(characterFolder, `${name}.webp`, await (await page()).evaluate(renderShader, args));
      })(),
    );
/** Peças da obra e roupas completas. O último número é a cor ou a roupa (`uTint`). */
const extras: [part: number, name: string, tint: number][] = [];
if (!only || only === "character" || only === "builder")
  extras.push(
    [11, "overalls", 0],
    [12, "helmet-yellow", 0],
    [12, "helmet-white", 1],
    [12, "helmet-blue", 2],
    [13, "mustache", 0],
    [14, "boots", 0],
    [15, "wrench", 0],
    [16, "hammer", 0],
    [17, "mug", 0],
    [18, "gear-yellow", 0],
    [18, "gear-blue", 2],
  );
const one = process.argv[3];
const OUTFITS = "chef detective astronaut pajama pirate wizard king caipira".split(" ");
if (!only || only === "character" || only === "outfits")
  extras.push(
    ...OUTFITS.flatMap((name, i): typeof extras =>
      !one || one.startsWith("--") || one === name
        ? [
            [19, `${name}-wear`, i],
            [20, `${name}-hat`, i],
          ]
        : [],
    ),
  );
for (const [part, name, tint] of extras)
  jobs.push(
    (async () => {
      const w = quick ? 360 : 600;
      // Peça e roupa fixas no código: o compilador descarta o resto do desenho.
      const args = {
        shader: shader
          .replace("uniform int uPart;", `const int uPart = ${part};`)
          .replace("uniform int uTint;", `const int uTint = ${tint};`),
        floats: { uWindow: whole },
        w,
        h: w,
        n: quick ? 1 : 3,
      };
      save(
        part === 18 ? landscapeFolder : characterFolder,
        `${name}.webp`,
        await (await page()).evaluate(renderShader, args),
      );
    })(),
  );
if (!only || only === "stage" || only === "people") jobs.push(...stageJobs(only === "people"));
const COVER = { w: 1280, h: 640, dot: 3.4, blur: 0, quality: 0.6 };
const TRAIL = { w: 960, h: 1600, dot: 4.4, blur: 0, quality: 0.5 };
if (!only || only === "landscape")
  for (const [name, options] of Object.entries<LandscapeOptions>({
    "landscape.webp": { w: 900, h: 1150, dot: 4.2, blur: 0, quality: 0.6 },
    "panorama.webp": { w: 1300, h: 480, dot: 3.6, blur: 0, quality: 0.6 },
    "trail-a1.webp": { ...TRAIL, scene: "trail" },
    "trail-a2.webp": { ...TRAIL, scene: "beach" },
    "trail-b1.webp": { ...TRAIL, scene: "mountains" },
    "trail-b2.webp": { ...TRAIL, scene: "city" },
    "backdrop.webp": { w: 1280, h: 800, dot: 5, blur: 18, quality: 0.5 },
    "lobby.webp": { ...COVER, scene: "lobby" },
    ...Object.fromEntries(
      Object.entries(COVERS).map(([id, shapes]) => [`cover-${id}.webp`, { ...COVER, shapes }]),
    ),
  }))
    if (!one || one.startsWith("--") || name.startsWith(one))
      jobs.push(
        (async () =>
          save(
            /^(lobby|cover-)/.test(name) ? storyFolder : landscapeFolder,
            name,
            await (await page()).evaluate(drawLandscape, options),
          ))(),
      );
if (!only || only === "icon")
  jobs.push(
    (async () => {
      const folder = new URL("../../apps/academy/public/", import.meta.url);
      // O iPhone arredonda sozinho: o ícone dele vai com os cantos cheios.
      const svg = readFileSync(new URL("favicon.svg", folder), "utf8").replace(' rx="15"', "");
      const p = await page();
      await p.setViewportSize({ width: 180, height: 180 });
      await p.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
      writeFileSync(new URL("apple-touch-icon.png", folder), await p.screenshot());
    })(),
  );
await Promise.all(jobs);
await browser.close();
