// Valida e compila. Sem `--escrever`, só confere se o pacote está em dia.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { parse } from "yaml";
import { z } from "zod";
import { checkDuration } from "../packages/learning-engine/src/index.ts";
import {
  annotate,
  Campaign,
  validateCampaign,
  WORD,
  wordKey,
} from "../packages/narrative-engine/src/index.ts";
import { validateCurriculum } from "./lib/content.ts";

const root = new URL("../content/", import.meta.url).pathname;
const target = new URL("../packages/content/sealed/pack.json", import.meta.url);
const read = (path: string) => readFile(root + path, "utf8");

const names = (await readdir(`${root}curriculum`, { recursive: true }))
  .filter((n) => n.endsWith(".yaml"))
  .sort();
const files = await Promise.all(
  names.map(async (path) => ({ path, text: await read(`curriculum/${path}`) })),
);
const problems = validateCurriculum(files);

const Lexicon = z.strictObject({
  names: z.array(z.string()),
  words: z.record(z.string().regex(/^[a-z]+(?:'[a-z]+)?$/), z.string().trim().min(1)),
});
const { names: people, words: lexicon } = Lexicon.parse(parse(await read("lexicon/words.yaml")));

// Das campanhas saem só IDs opacos: esta saída pode ser lida por quem vai jogar.
const campaigns: Campaign[] = [];
for (const name of (await readdir(`${root}campaigns`)).sort()) {
  const parts = await Promise.all(
    ["public.yaml", "sealed/world.yaml"].map(async (f) =>
      parse(await read(`campaigns/${name}/${f}`)),
    ),
  );
  const result = Campaign.safeParse({ ...parts[0], ...parts[1] });
  if (!result.success) {
    for (const issue of result.error.issues)
      problems.push(`${name}: ${issue.path.join(".")}: formato inválido`);
    continue;
  }
  const report = validateCampaign(result.data);
  problems.push(...report.problems.map((p) => `${name}: ${p}`));
  // O inglês que ensinamos pelo exemplo precisa passar nas nossas próprias regras.
  for (const scene of result.data.scenes)
    for (const line of [...scene.lines, ...scene.interactions.flatMap((a) => a.say ?? [])])
      for (const text of [line.text, line.simple ?? ""])
        if (checkDuration(text).some((f) => !f.ok))
          problems.push(`${name}: ${scene.id}: a regra de duração acusa erro em uma fala`);
  // Toda palavra em inglês que a pessoa lê tem tradução. Só nome próprio fica de fora.
  const known = new Set([
    ...Object.keys(lexicon),
    ...people,
    ...Object.values(result.data.speakers).map(wordKey),
  ]);
  const missing = new Set<string>();
  for (const scene of result.data.scenes)
    for (const text of [
      ...scene.lines.flatMap((l) => [l.text, l.simple ?? ""]),
      ...scene.interactions.flatMap((a) => [
        a.label,
        ...(a.say ?? []).flatMap((l) => [l.text, l.simple ?? ""]),
      ]),
    ])
      for (const token of annotate(text, result.data.glossary))
        if (!token.gloss)
          for (const [word] of token.text.matchAll(WORD))
            if (!known.has(wordKey(word))) missing.add(wordKey(word));
  // Fora da ordem da história: a lista não conta nada do enredo.
  if (missing.size)
    problems.push(
      `${name}: palavras sem tradução em lexicon/words.yaml: ${[...missing].sort().join(", ")}`,
    );
  campaigns.push(result.data);
  console.log(`${name}: ${report.states} estados percorridos.`);
}

if (!problems.length) {
  const lessons = files.filter((f) => f.path.includes("/lessons/")).map((f) => parse(f.text));
  const placement = files.filter((f) => f.path.includes("placement/")).map((f) => parse(f.text));
  const pack = `${JSON.stringify({ lessons, campaigns, placement, lexicon })}\n`;
  if (process.argv.includes("--escrever")) await writeFile(target, pack);
  else if (pack !== (await readFile(target, "utf8").catch(() => "")))
    problems.push("Pacote desatualizado: rode `pnpm content:build`.");
}
for (const problem of problems) console.error(problem);
console.log(
  problems.length
    ? `${problems.length} problema(s).`
    : `Conteúdo válido: ${files.length} arquivos de currículo, ${campaigns.length} história(s).`,
);
process.exitCode = problems.length ? 1 : 0;
