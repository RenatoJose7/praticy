import { cpSync, mkdirSync, rmSync } from "node:fs";

const output = new URL("../dist/", import.meta.url);
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const app of ["academy", "stories", "admin"]) {
  cpSync(new URL(`../apps/${app}/dist/`, import.meta.url), new URL(app, output), {
    recursive: true,
  });
}
// Pages trata todo o diretório _worker.js como código do servidor.
cpSync(new URL("../apps/api/dist/", import.meta.url), new URL("_worker.js/", output), {
  recursive: true,
});
cpSync(new URL("./pages.js", import.meta.url), new URL("_worker.js/index.js", output));
