import { parse } from "yaml";
import type { z } from "zod";
import { type Exercise, Lesson, Placement, Taxonomy } from "../../packages/content/src/schema.ts";
import { PLACEMENT_SKILLS } from "../../packages/contracts/src/index.ts";

export type ContentFile = { path: string; text: string };

/** Devolve a lista de problemas, vazia quando o currículo pode ser publicado. */
export function validateCurriculum(files: ContentFile[]): string[] {
  const problems: string[] = [];

  function read<T>(file: ContentFile, schema: z.ZodType<T>): T | null {
    let raw: unknown;
    try {
      raw = parse(file.text);
    } catch (error) {
      problems.push(`${file.path}: YAML inválido (${(error as Error).message.split("\n")[0]})`);
      return null;
    }
    const result = schema.safeParse(raw);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      problems.push(`${file.path}: ${issue.path.join(".")}: ${issue.message}`);
    }
    return null;
  }

  const taxonomyFile = files.find((f) => f.path.endsWith("taxonomy.yaml"));
  if (!taxonomyFile) return ["taxonomy.yaml não encontrado"];
  const taxonomy = read(taxonomyFile, Taxonomy);
  if (!taxonomy) return problems;

  const owners = new Map<string, string>();
  const claim = (id: string, path: string) => {
    const first = owners.get(id);
    if (first) problems.push(`${path}: ID repetido ${id} (já em ${first})`);
    else owners.set(id, path);
  };
  for (const item of [...taxonomy.components, ...taxonomy.objectives])
    claim(item.id, taxonomyFile.path);

  const components = new Set(taxonomy.components.map((c) => c.id));
  const objectives = new Set(taxonomy.objectives.map((o) => o.id));
  const checkComponents = (ids: string[], where: string) => {
    for (const id of ids)
      if (!components.has(id)) problems.push(`${where}: componente inexistente ${id}`);
  };
  for (const objective of taxonomy.objectives) {
    checkComponents(objective.components, `${taxonomyFile.path}: ${objective.id}`);
  }

  const checkReview = (part: Pick<Exercise, "status" | "review">, where: string) => {
    const { grammar, naturalness, level, human } = part.review;
    if (!["draft", "retired"].includes(part.status) && !(grammar && naturalness && level))
      problems.push(`${where}: ${part.status} exige as três revisões preenchidas`);
    if (part.status === "human_validated" && !human)
      problems.push(`${where}: human_validated exige quem conferiu`);
  };

  for (const file of files.filter((f) => f.path.includes("/lessons/"))) {
    const lesson = read(file, Lesson);
    if (!lesson) continue;
    claim(lesson.id, file.path);
    checkComponents(lesson.components, `${file.path}: ${lesson.id}`);
    for (const exercise of [...lesson.exercises, ...lesson.transfer] as Exercise[]) {
      const where = `${file.path}: ${exercise.id}`;
      claim(exercise.id, file.path);
      checkComponents(exercise.components, where);
      if (!objectives.has(exercise.objective)) {
        problems.push(`${where}: objetivo inexistente ${exercise.objective}`);
      }
      const options = exercise.options?.map((o) => o.id);
      if (exercise.type === "choice" && !exercise.grading.accept.every((a) => options?.includes(a)))
        problems.push(`${where}: a resposta não está entre as opções`);
      if ((exercise.grading.mode === "key") !== (exercise.type === "choice"))
        problems.push(`${where}: \`key\` é só para múltipla escolha`);
      checkReview(exercise, where);
    }
  }

  const levels: string[] = [];
  for (const file of files.filter((f) => f.path.includes("placement/"))) {
    const block = read(file, Placement);
    if (!block) continue;
    claim(block.id, file.path);
    levels.push(block.level);
    checkReview(block, `${file.path}: ${block.id}`);
    for (const item of block.items) {
      claim(item.id, file.path);
      const ids = item.options.map((o) => o.id);
      if (!ids.includes(item.answer) || new Set(ids).size < ids.length)
        problems.push(`${file.path}: ${item.id}: opções repetidas ou sem a resposta`);
    }
    for (const skill of PLACEMENT_SKILLS)
      if (!block.items.some((i) => i.skill === skill))
        problems.push(`${file.path}: falta item de ${skill}`);
  }
  if (levels.length && levels.sort().join() !== "A1,A2,B1")
    problems.push("placement: precisa de um bloco de A1, um de A2 e um de B1");
  return problems;
}
