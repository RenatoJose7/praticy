import { expect, it } from "vitest";
import { readEnv } from "./env.ts";

it("recusa a linha seguinte lida como valor, sem mostrar a chave", () => {
  const env = { MODELO: "CHAVE_X=segredo", VAZIA: "  ", BOA: " re_a=b " };
  expect(() => readEnv("MODELO", env)).toThrow(/CHAVE_X\.$/);
  expect(() => readEnv("MODELO", env)).not.toThrow(/segredo/);
  expect(readEnv("VAZIA", env)).toBeUndefined();
  expect(readEnv("BOA", env)).toBe("re_a=b");
});
