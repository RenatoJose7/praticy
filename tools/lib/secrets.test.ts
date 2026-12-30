import { expect, it } from "vitest";
import { findSecrets } from "./secrets.ts";

it("acha chaves conhecidas e não repete o valor", () => {
  const fake = `AIza${"x".repeat(35)}`;
  const found = findSecrets(
    `ok\nkey=${fake}\nsb_${"secret"}_${"a".repeat(20)}\nre_${"b".repeat(8)}_${"c".repeat(24)}`,
  );
  expect(found).toEqual([
    { kind: "chave do Google", line: 2 },
    { kind: "chave secreta do Supabase", line: 3 },
    { kind: "chave do Resend", line: 4 },
  ]);
  expect(JSON.stringify(found)).not.toContain(fake);
});

it("não acusa texto comum", () => {
  expect(findSecrets("SUPABASE_SECRET_KEY=\nask-me-anything-about-this-long-text")).toEqual([]);
});
