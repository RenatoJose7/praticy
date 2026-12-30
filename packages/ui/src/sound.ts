/**
 * Sons próprios, tocados pelo navegador: nenhum arquivo, nenhum direito de terceiros.
 * Todo som acompanha algo que já está escrito ou desenhado na tela; sozinho, ele não informa nada.
 */
let shared: AudioContext | undefined;
let on = false;

/** O único `AudioContext` da página. O navegador só libera som depois de um toque ou tecla. */
export function audio(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  if (shared) return shared;
  const context = new AudioContext();
  shared = context;
  const wake = () => {
    if (!document.hidden) void context.resume().catch(() => {});
  };
  for (const name of ["pointerdown", "keydown"]) addEventListener(name, wake, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void context.suspend().catch(() => {});
    else wake();
  });
  wake();
  return context;
}

/** Segue a opção "Tocar áudio" da conta e o botão de som da história. */
export function setSound(value: boolean) {
  on = value;
}

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
export function noise(context: BaseAudioContext): AudioBuffer {
  const made = noises.get(context);
  if (made) return made;
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  noises.set(context, buffer);
  return buffer;
}

type Tone = { f: number; to?: number; type?: OscillatorType; peak: number; at?: number; s: number };
type Hiss = { f: number; q?: number; to?: number; peak: number; at?: number; s: number };

function instruments(context: BaseAudioContext, out: AudioNode, start: number) {
  const envelope = (peak: number, at: number, s: number, attack: number) => {
    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + s);
    g.connect(out);
    return g;
  };
  return {
    tone({ f, to, type = "sine", peak, at = 0, s }: Tone) {
      const from = start + at;
      const o = context.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(f, from);
      if (to) o.frequency.exponentialRampToValueAtTime(to, from + s);
      o.connect(envelope(peak, from, s, 0.006));
      o.start(from);
      o.stop(from + s + 0.02);
    },
    hiss({ f, q = 1, to, peak, at = 0, s }: Hiss) {
      const from = start + at;
      const source = context.createBufferSource();
      source.buffer = noise(context);
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = q;
      filter.frequency.setValueAtTime(f, from);
      if (to) filter.frequency.exponentialRampToValueAtTime(to, from + s);
      source.connect(filter).connect(envelope(peak, from, s, Math.min(0.02, s / 3)));
      source.start(from, Math.random() * 2);
      source.stop(from + s + 0.02);
    },
  };
}
type Instruments = ReturnType<typeof instruments>;

/** Tecla de madeira: a nota e um brilho curto por cima. */
const wood = ({ tone }: Instruments, f: number, at: number, peak = 0.2, s = 0.5) => {
  tone({ f, peak, at, s });
  tone({ f: f * 3.93, peak: peak * 0.22, at, s: s * 0.22 });
};

export const SOUNDS = {
  /** Duas notas que sobem, e uma terceira que fica no ar. */
  correct: (i) => {
    wood(i, 783.99, 0);
    wood(i, 1046.5, 0.09);
    wood(i, 1318.51, 0.18, 0.17, 0.75);
  },
  /** Desce um pouco, grave e macio: "ainda não", nunca uma buzina. */
  incorrect: (i) => {
    i.tone({ f: 311.13, to: 293.66, type: "triangle", peak: 0.22, s: 0.2 });
    i.tone({ f: 233.08, to: 207.65, type: "triangle", peak: 0.24, at: 0.15, s: 0.38 });
  },
  uncertain: (i) => {
    wood(i, 587.33, 0, 0.14, 0.32);
    wood(i, 587.33, 0.14, 0.09, 0.32);
  },
  /** O lápis risca três vezes e assina com um sininho. */
  corrected: (i) => {
    for (const [at, f, s] of [
      [0, 2600, 0.09],
      [0.12, 3300, 0.08],
      [0.23, 2300, 0.15],
    ] as const)
      i.hiss({ f, to: f * 1.5, q: 1.6, peak: 0.3, at, s });
    wood(i, 880, 0.42, 0.15, 0.6);
    wood(i, 1174.66, 0.5, 0.12, 0.8);
  },
  choose: (i) => {
    i.tone({ f: 440, to: 620, peak: 0.13, s: 0.09 });
    i.hiss({ f: 2400, peak: 0.07, s: 0.03 });
  },
  /** Uma fala nova na caixa. */
  line: (i) => {
    i.tone({ f: 523.25, to: 494, type: "triangle", peak: 0.06, s: 0.08 });
    i.tone({ f: 659.26, to: 622, type: "triangle", peak: 0.05, at: 0.07, s: 0.09 });
  },
  /** Algo ao alcance da tecla E. */
  near: (i) => wood(i, 698.46, 0, 0.09, 0.22),
  stepLeft: (i) => {
    i.tone({ f: 150, to: 82, peak: 0.13, s: 0.07 });
    i.hiss({ f: 1150, q: 0.8, peak: 0.07, s: 0.045 });
  },
  stepRight: (i) => {
    i.tone({ f: 132, to: 74, peak: 0.13, s: 0.07 });
    i.hiss({ f: 920, q: 0.8, peak: 0.07, s: 0.045 });
  },
  lift: (i) => {
    wood(i, 830.61, 0, 0.13, 1.1);
    i.hiss({ f: 260, to: 520, q: 0.7, peak: 0.16, at: 0.25, s: 0.8 });
  },
} satisfies Record<string, (i: Instruments) => void>;
export type Sound = keyof typeof SOUNDS;

/** Desenha um som em qualquer contexto; separado para poder ser medido sem alto-falante. */
export function drawSound(context: BaseAudioContext, sound: Sound, at: number) {
  SOUNDS[sound](instruments(context, context.destination, at));
}

export function playSound(sound: Sound) {
  if (!on) return;
  const context = audio();
  // Sem permissão ainda, o som se perderia e tocaria atrasado: melhor calar.
  if (context?.state === "running") drawSound(context, sound, context.currentTime + 0.005);
}
