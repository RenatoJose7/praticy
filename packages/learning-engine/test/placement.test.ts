import { PLACEMENT_SKILLS, type PlacementLevel } from "@praticy/contracts";
import { expect, it } from "vitest";
import { gradePlacement, nextPlacementLevel, placementResult } from "../src/index.ts";

const items = PLACEMENT_SKILLS.flatMap((skill) =>
  Array.from({ length: skill === "reading" ? 3 : 5 }, (_, i) => ({
    id: `${skill}${i}`,
    skill,
    answer: "a",
  })),
);
/** Acertos em vocabulário, gramática e leitura; o resto é "Não sei". */
const block = (level: PlacementLevel, ...right: [number, number, number]) =>
  gradePlacement(
    level,
    items,
    Object.fromEntries(
      items.map((item) => [
        item.id,
        Number(item.id.at(-1)) < (right[PLACEMENT_SKILLS.indexOf(item.skill)] as number)
          ? "a"
          : null,
      ]),
    ),
  );

it("quem vai bem no A2 sobe; quem não vai desce", () => {
  expect(nextPlacementLevel(block("A2", 3, 3, 2))).toBe("B1");
  expect(nextPlacementLevel(block("A2", 3, 3, 1))).toBe("A1");
  expect(nextPlacementLevel(block("A2", 0, 0, 0))).toBe("A1");
});

it("tudo certo é B1 ou acima; tudo em branco é começando", () => {
  const top = placementResult(block("A2", 5, 5, 3), block("B1", 5, 5, 3));
  expect(top.start).toBe("B1");
  expect(top.skills.grammar).toEqual({ band: "B1+", confidence: "medium" });
  // Três perguntas de leitura não bastam para confiança média.
  expect(top.skills.reading).toEqual({ band: "B1+", confidence: "low" });
  const zero = placementResult(block("A2", 0, 0, 0), block("A1", 0, 0, 0));
  expect(zero).toMatchObject({ start: "A1", skills: { vocabulary: { band: "start" } } });
});

it("cada competência tem a sua faixa, sem média entre elas", () => {
  const { start, skills } = placementResult(block("A2", 5, 1, 3), block("B1", 4, 0, 1));
  expect(start).toBe("B1");
  expect(skills).toEqual({
    vocabulary: { band: "B1+", confidence: "medium" },
    grammar: { band: "A1-A2", confidence: "medium" },
    reading: { band: "A2-B1", confidence: "low" },
  });
});

it("resultado contraditório ou perto do corte tem confiança baixa", () => {
  const { skills } = placementResult(block("A2", 0, 3, 0), block("A1", 5, 5, 3));
  expect(skills.vocabulary).toEqual({ band: "A1-A2", confidence: "medium" });
  expect(skills.grammar).toEqual({ band: "A2-B1", confidence: "low" });
  const odd = placementResult(block("A2", 5, 0, 0), block("A1", 0, 5, 3));
  expect(odd.skills.vocabulary).toEqual({ band: "A1-A2", confidence: "low" });
});
