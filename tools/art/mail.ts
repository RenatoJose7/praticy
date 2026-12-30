// Capa dos e-mails: paisagem e personagem numa imagem só, porque leitor de e-mail não anima.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url));
const art = (path: string) => `data:image/webp;base64,${file(path).toString("base64")}`;
const part = (name: string) => art(`packages/ui/src/art/${name}.webp`);
const layer = (name: string, extra = "") => `<img src="${part(name)}" class="rig-layer ${extra}">`;
const eye = (x: number, turn: number) =>
  `<ellipse cx="${x}" cy="34.7" rx="6" ry="10" transform="rotate(${turn} ${x} 34.7)"/>`;

const html = `<style>
${file("packages/ui/src/character.css")}
body { margin: 0; }
.scene { position: relative; width: 992px; height: 400px; overflow: hidden;
  background: url(${art("apps/academy/src/art/panorama.webp")}) center bottom / cover; }
.scene .rig { position: absolute; left: 306px; top: 14px; width: 380px; }
.rig, .rig * { animation: none !important; transition: none !important; }
</style>
<div class="scene"><div class="rig" data-pose="pencil">
${layer("feet")}
<div class="rig-layer rig-upper"><div class="rig-layer rig-body">
${layer("tuft", "rig-tuft")}${layer("body")}
<svg viewBox="0 0 100 100" class="rig-layer" fill="#fbfcfe">${eye(42.1, 3)}${eye(59, -3)}</svg>
</div>${layer("pencil", "rig-prop")}
<div class="rig-hand rig-left"><img src="${part("hand")}"></div>
<div class="rig-hand rig-right"><img src="${part("hand")}"></div>
</div></div></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 992, height: 400 } });
await page.setContent(html, { waitUntil: "load" });
const image = await page.screenshot({ type: "jpeg", quality: 82 });
writeFileSync(new URL("../../apps/academy/public/email.jpg", import.meta.url), image);
console.log(`email.jpg: ${Math.round(image.length / 1024)} kB`);
await browser.close();
