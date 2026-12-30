import type { SceneMusic } from "@praticy/contracts";
import { useEffect } from "react";

/**
 * Música própria, tocada nota a nota pelo navegador: nenhum arquivo, nenhum direito de terceiros.
 * Quatro compassos que se repetem, com a melodia mudando na segunda metade.
 */
const BEAT = 60 / 112;
const CHORDS = [
  [53, 57, 60, 64],
  [50, 57, 60, 65],
  [55, 58, 62, 65],
  [48, 58, 62, 64],
];
const BASS = [29, 26, 31, 24];
/** Meio tempo por posição; zero é pausa. */
const MELODY = [
  [72, 0, 76, 77, 0, 76, 72, 0],
  [69, 0, 72, 0, 74, 72, 69, 0],
  [70, 0, 74, 77, 0, 74, 70, 74],
  [76, 0, 74, 72, 0, 70, 67, 0],
  [77, 76, 77, 0, 81, 0, 77, 0],
  [74, 0, 77, 0, 74, 72, 69, 72],
  [74, 0, 77, 79, 0, 77, 74, 0],
  [79, 0, 76, 0, 72, 0, 0, 0],
];
/** De longe, o teto só deixa passar o grave. */
const SPACE = {
  faint: { gain: 0.34, cutoff: 330 },
  above: { gain: 0.42, cutoff: 800 },
  here: { gain: 0.3, cutoff: 9000 },
} satisfies Record<SceneMusic, { gain: number; cutoff: number }>;

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

function play(context: AudioContext, music: SceneMusic): () => void {
  const { gain, cutoff } = SPACE[music];
  const room = context.createBiquadFilter();
  room.type = "lowpass";
  room.frequency.value = cutoff;
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(gain, context.currentTime + 1.6);
  const limit = context.createDynamicsCompressor();
  room.connect(volume).connect(limit).connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const voice = (peak: number, at: number, length: number) => {
    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(room);
    return g;
  };
  const tone = (type: OscillatorType, f: number, peak: number, at: number, length: number) => {
    const o = context.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    o.connect(voice(peak, at, length));
    o.start(at);
    o.stop(at + length + 0.02);
    return o;
  };
  const hiss = (above: number, peak: number, at: number, length: number) => {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = above;
    source.connect(filter).connect(voice(peak, at, length));
    source.start(at);
    source.stop(at + length);
  };
  const half = (step: number, at: number) => {
    const bar = Math.floor(step / 8) % 8;
    const place = step % 8;
    const chord = CHORDS[bar % 4] as number[];
    const root = BASS[bar % 4] as number;
    if (place % 4 === 0)
      tone("sine", 120, 0.9, at, 0.22).frequency.exponentialRampToValueAtTime(42, at + 0.14);
    if (place % 4 === 2) hiss(1400, 0.28, at, 0.15);
    hiss(7000, place % 2 ? 0.1 : 0.05, at, 0.05);
    const walk = [root, 0, root + 12, root, 0, root + 7, root + 12, root + 10][place];
    if (walk) tone("triangle", hz(walk + 12), 0.5, at, BEAT * 0.48);
    if (place === 1 || place === 4 || place === 7)
      for (const note of chord) {
        tone("triangle", hz(note), 0.11, at, 0.42);
        tone("sine", hz(note + 12), 0.04, at, 0.2);
      }
    const note = MELODY[bar]?.[place];
    if (note) {
      tone("square", hz(note), 0.05, at, 0.3);
      tone("sine", hz(note), 0.16, at, 0.4);
    }
  };

  let step = 0;
  let next = context.currentTime + 0.1;
  const schedule = () => {
    // Depois de uma pausa (aba escondida), retoma daqui em vez de despejar o atraso.
    if (next < context.currentTime) next = context.currentTime + 0.05;
    while (next < context.currentTime + 0.5) {
      // A colcheia de fora do tempo atrasa um pouco: é o balanço da música.
      half(step, next + (step % 2 ? BEAT * 0.07 : 0));
      step++;
      next += BEAT / 2;
    }
  };
  schedule();
  const timer = setInterval(schedule, 160);
  return () => {
    clearInterval(timer);
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.3);
    setTimeout(() => limit.disconnect(), 1500);
  };
}

let shared: AudioContext | undefined;
export function useMusic(music: SceneMusic | undefined, on: boolean) {
  useEffect(() => {
    if (!music || !on || typeof AudioContext === "undefined") return;
    shared ??= new AudioContext();
    const context = shared;
    // O navegador só libera som depois de um toque ou tecla.
    const wake = () => void context.resume().catch(() => {});
    wake();
    const events = ["pointerdown", "keydown"] as const;
    for (const name of events) addEventListener(name, wake);
    const hide = () => void (document.hidden ? context.suspend() : context.resume());
    document.addEventListener("visibilitychange", hide);
    const stop = play(context, music);
    return () => {
      stop();
      for (const name of events) removeEventListener(name, wake);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [music, on]);
}
