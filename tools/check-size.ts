/** Orçamentos de peso da docs/design/mobile-experience.md, seção 3. Rodar depois do build. */
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const KB = 1024;
const sizeOf = (app: string, pattern: RegExp) => {
  const folder = new URL(`../apps/${app}/dist/assets/`, import.meta.url);
  return readdirSync(folder)
    .filter((name) => pattern.test(name))
    .reduce((sum, name) => {
      const file = readFileSync(new URL(name, folder));
      return sum + (/\.(?:js|css)$/.test(name) ? gzipSync(file).length : file.length);
    }, 0);
};
const budgets = [
  ["Academy, JavaScript", sizeOf("academy", /\.js$/), 200 * KB],
  ["Stories, JavaScript com Phaser", sizeOf("stories", /\.js$/), 600 * KB],
  ["Stories, tudo", sizeOf("stories", /./), 4 * KB * KB],
] as const;
for (const [name, size, limit] of budgets) {
  const ok = size <= limit;
  console.log(
    `${ok ? "  ok  " : " ACIMA"} ${name}: ${Math.round(size / KB)} de ${Math.round(limit / KB)} KB`,
  );
  if (!ok) process.exitCode = 1;
}
