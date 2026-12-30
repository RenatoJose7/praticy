import { describe, expect, it } from "vitest";
import { checkDuration, checkIntroduction, grade, normalize } from "../src/index.ts";

const summary = (text: string) =>
  checkDuration(text).map((f) => `${f.ok ? "+" : "-"}${f.component.replace("grammar.", "")}`);
const [FS, PP] = ["for-since", "present-perfect-duration"];

describe("for e since", () => {
  it.each([
    ["I've worked here for three years.", [`+${FS}`, `+${PP}`]],
    ["I have been studying English since 2019", [`+${FS}`, `+${PP}`]],
    ["She has lived here since last May.", [`+${FS}`, `+${PP}`]],
    ["I’ve known him since I was ten.", [`+${FS}`, `+${PP}`]],
    ["The box has been here for about two hours.", [`+${FS}`, `+${PP}`]],
    ["I've been studying English since two years.", [`-${FS}`, `+${PP}`]],
    ["I've worked here for 2020.", [`-${FS}`, `+${PP}`]],
    ["I work with computers since two years.", [`-${FS}`, `-${PP}`]],
    ["I study English since 2020.", [`+${FS}`, `-${PP}`]],
    ["I work here for five years.", [`+${FS}`, `-${PP}`]],
  ])("%s", (text, expected) => {
    expect(summary(text)).toEqual(expected);
  });

  it.each([
    ["I study English since 2020.", "I've studied"],
    ["She works here since May.", "She has worked"],
    ["I'm a nurse since 2019.", "I've been"],
  ])("sugere a forma certa: %s", (text, suggestion) => {
    expect(checkDuration(text).find((f) => !f.ok)).toMatchObject({ suggestion });
  });

  // Frases corretas, ou que a regra não sabe julgar: nunca viram erro.
  it.each([
    "I study for two hours every day.",
    "I'm here for two weeks.",
    "I worked there for two years.",
    "The meeting is for Monday.",
    "Since you asked, I like it.",
    "It's two years since we met.",
    "I started two years ago.",
    "I am new here.",
    "",
  ])("não acusa: %s", (text) => {
    expect(checkDuration(text).filter((f) => !f.ok)).toEqual([]);
  });
});

it("apresentação: aponta a falta do be e reconhece as três partes", () => {
  expect(checkIntroduction("I from Recife.")).toMatchObject([
    { ok: false, suggestion: "I'm from" },
  ]);
  expect(checkIntroduction("My name Ana")).toMatchObject([{ suggestion: "My name is Ana" }]);
  expect(checkIntroduction("Hi! I'm Zoë. I'm from Brazil and I'm a nurse.")).toHaveLength(3);
});

describe("correção", () => {
  it("ignora caixa, pontuação e contração", () => {
    expect(normalize("She’s  from Canada!")).toBe(normalize("she is from canada"));
    expect(normalize("He's worked here")).toBe("he has worked here");
  });
  it("na dúvida, não reprova", () => {
    const free = { mode: "rubric", accept: ["x"], rule: "duration" } as const;
    const text = (value: string) =>
      grade({ ...free, accept: [...free.accept] }, { kind: "text", text: value }).verdict;
    expect(text("I've had it for two days.")).toBe("correct");
    expect(text("I have it since two days.")).toBe("incorrect");
    expect(text("I started in May and I'm still here.")).toBe("uncertain");
  });
});
