import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { findSecrets } from "./lib/secrets.ts";

// O que iria para o repositório: rastreados e novos, sem os ignorados.
const list = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
  encoding: "utf8",
});
let found = 0;
for (const path of new Set(list.split("\0").filter(Boolean))) {
  if (!existsSync(path)) continue;
  if (/(^|\/)\.env(\.|$)/.test(path) && !path.endsWith(".env.example")) {
    console.error(`${path}: arquivo de ambiente não pode ser enviado`);
    found++;
  }
  for (const { kind, line } of findSecrets(readFileSync(path, "utf8"))) {
    console.error(`${path}:${line}: ${kind}`);
    found++;
  }
}
console.log(found ? `${found} possível(is) segredo(s).` : "Nenhum segredo encontrado.");
process.exitCode = found ? 1 : 0;
