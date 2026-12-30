import { beforeEach, expect, test, vi } from "vitest";

/** Aceita qualquer ligação e só conta o que começou a tocar. */
let started = 0;
let state = "running";
class FakeContext {
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  get state() {
    return state;
  }
  resume = async () => {};
  suspend = async () => {};
  private param = () => ({
    value: 0,
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
  });
  private node = () => {
    const node = {
      frequency: this.param(),
      gain: this.param(),
      Q: this.param(),
      connect: (to: unknown) => to,
      start: () => started++,
      stop() {},
    };
    return node;
  };
  createOscillator = this.node;
  createGain = this.node;
  createBufferSource = this.node;
  createBiquadFilter = this.node;
  createBuffer = () => ({ getChannelData: () => new Float32Array(300) });
}

beforeEach(() => {
  started = 0;
  state = "running";
  vi.resetModules();
  vi.stubGlobal("AudioContext", FakeContext);
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("document", { hidden: false, addEventListener() {} });
});

test("todo som toca quando a conta permite", async () => {
  const { playSound, setSound, SOUNDS } = await import("../src/sound.ts");
  setSound(true);
  for (const name of Object.keys(SOUNDS) as (keyof typeof SOUNDS)[]) {
    started = 0;
    playSound(name);
    expect(started, name).toBeGreaterThan(0);
  }
});

test("com o áudio desligado, nada toca", async () => {
  const { playSound, setSound } = await import("../src/sound.ts");
  playSound("correct");
  setSound(true);
  setSound(false);
  playSound("correct");
  expect(started).toBe(0);
});

test("som pedido antes do primeiro toque não fica para depois", async () => {
  const { playSound, setSound } = await import("../src/sound.ts");
  state = "suspended";
  setSound(true);
  playSound("correct");
  expect(started).toBe(0);
});

test("navegador sem áudio segue sem erro", async () => {
  vi.stubGlobal("AudioContext", undefined);
  const { playSound, setSound } = await import("../src/sound.ts");
  setSound(true);
  expect(() => playSound("correct")).not.toThrow();
});
