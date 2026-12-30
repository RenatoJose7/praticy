import type { SceneMusic } from "@praticy/contracts";
import { audio, noise } from "@praticy/ui";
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

/** Marca o tempo com folga, para a música não falhar quando a página engasga. */
function repeat(context: AudioContext, every: number, beat: (n: number, at: number) => void) {
  let n = 0;
  let next = context.currentTime + 0.1;
  const schedule = () => {
    // Depois de uma pausa (aba escondida), retoma daqui em vez de despejar o atraso.
    if (next < context.currentTime) next = context.currentTime + 0.05;
    for (; next < context.currentTime + 0.5; next += every) beat(n++, next);
  };
  schedule();
  const timer = setInterval(schedule, 160);
  return () => clearInterval(timer);
}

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
    source.buffer = noise(context);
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

  // A colcheia de fora do tempo atrasa um pouco: é o balanço da música.
  const stop = repeat(context, BEAT / 2, (step, at) =>
    half(step, at + (step % 2 ? BEAT * 0.07 : 0)),
  );
  return () => {
    stop();
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.3);
    setTimeout(() => limit.disconnect(), 1500);
  };
}

/** Trilha das cenas sem música própria: a mesma em todas, para não contar nada antes da hora. */
const CALM = [
  [45, 60, 64, 67, 71],
  [41, 57, 60, 64, 67],
  [48, 55, 59, 64, 67],
  [43, 59, 62, 64, 69],
];
/** Uma nota por tempo, em oito compassos; zero é pausa. */
const AIR = [
  [76, 0, 0, 71],
  [0, 0, 72, 0],
  [67, 0, 0, 0],
  [0, 69, 0, 0],
  [79, 0, 76, 0],
  [0, 0, 72, 71],
  [67, 0, 64, 0],
  [0, 0, 0, 0],
];
const CALM_BEAT = 60 / 58;

function playCalm(context: AudioContext): () => void {
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(1, context.currentTime + 4);
  const soft = context.createBiquadFilter();
  soft.type = "lowpass";
  soft.frequency.value = 1500;
  // Um eco só, comprido e baixo: a sala vazia.
  const echo = context.createDelay(2);
  echo.delayTime.value = CALM_BEAT * 0.75;
  const back = context.createGain();
  back.gain.value = 0.34;
  soft.connect(volume).connect(context.destination);
  soft.connect(echo).connect(back).connect(echo);
  back.connect(volume);
  const note = (f: number, peak: number, at: number, attack: number, length: number) => {
    const o = context.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(soft);
    o.start(at);
    o.stop(at + length + 0.05);
  };
  const stop = repeat(context, CALM_BEAT, (beat, at) => {
    const bar = Math.floor(beat / 4) % 8;
    const place = beat % 4;
    if (place === 0)
      for (const n of CALM[bar % 4] as number[]) note(hz(n), 0.03, at, 1.4, CALM_BEAT * 5);
    const n = AIR[bar]?.[place];
    if (n) note(hz(n), 0.075, at, 0.012, 2.2);
  });
  return () => {
    stop();
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.6);
    setTimeout(() => volume.disconnect(), 3000);
  };
}

/** Chuva no vidro e o zumbido do prédio. Não muda com a cena. */
function playRoom(context: AudioContext): () => void {
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, context.currentTime);
  volume.gain.linearRampToValueAtTime(1, context.currentTime + 2.5);
  volume.connect(context.destination);
  const sources: AudioScheduledSourceNode[] = [];
  for (const [type, f, gain, rate] of [
    ["lowpass", 520, 0.045, 0.8],
    ["bandpass", 3400, 0.014, 1],
  ] as const) {
    const source = context.createBufferSource();
    source.buffer = noise(context);
    source.loop = true;
    source.playbackRate.value = rate;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = f;
    const level = context.createGain();
    level.gain.value = gain;
    source.connect(filter).connect(level).connect(volume);
    sources.push(source);
  }
  for (const [f, gain] of [
    [60, 0.018],
    [120.4, 0.007],
  ] as const) {
    const o = context.createOscillator();
    o.frequency.value = f;
    const level = context.createGain();
    level.gain.value = gain;
    o.connect(level).connect(volume);
    sources.push(o);
  }
  for (const source of sources) source.start();
  // Gotas soltas no parapeito, sem ritmo.
  const stop = repeat(context, 0.21, (_, at) => {
    if (Math.random() > 0.4) return;
    const o = context.createOscillator();
    const f = 900 + Math.random() * 1500;
    o.frequency.setValueAtTime(f, at);
    o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.04);
    const g = context.createGain();
    g.gain.setValueAtTime(0.004 + Math.random() * 0.01, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    o.connect(g).connect(volume);
    o.start(at);
    o.stop(at + 0.06);
  });
  return () => {
    stop();
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.3);
    for (const source of sources) source.stop(context.currentTime + 2);
  };
}

/** `undefined` enquanto a cena não chegou; sem música própria, toca a trilha calma. */
export function useMusic(music: SceneMusic | "calm" | undefined, on: boolean) {
  const ready = music !== undefined;
  useEffect(() => {
    const context = ready && on ? audio() : null;
    if (context) return playRoom(context);
  }, [ready, on]);
  useEffect(() => {
    const context = music && on ? audio() : null;
    if (!context || !music) return;
    return music === "calm" ? playCalm(context) : play(context, music);
  }, [music, on]);
}
