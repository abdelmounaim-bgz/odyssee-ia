"use client";

/**
 * Sound effects synthesized with the Web Audio API: no audio files to download.
 * Every sound is a small recipe of oscillators / filtered noise through a light reverb.
 * Sounds are always triggered by a user gesture, so browser autoplay rules are satisfied.
 */
import { useSettings } from "./settings";

export type SoundName =
  | "tap"
  | "correct"
  | "wrong"
  | "combo"
  | "whoosh"
  | "pop"
  | "zap"
  | "blip"
  | "message"
  | "solved"
  | "fanfare"
  | "tick"
  | "badge"
  | "unlock"
  | "start"
  | "streak";

let ctx: AudioContext | null = null;
let master: GainNode;
let dry: GainNode;
let wet: GainNode;
let noiseBuffer: AudioBuffer;
const lastPlayed = new Map<SoundName, number>();

function setup(): AudioContext | null {
  if (typeof window === "undefined") return null;
  // Browsers refuse audio before the first user gesture: stay silent until then.
  if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);

    dry = ctx.createGain();
    dry.connect(master);
    // Small synthetic room reverb.
    const reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.1);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    reverb.buffer = ir;
    wet = ctx.createGain();
    wet.gain.value = 0.22;
    wet.connect(reverb).connect(master);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuffer.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

interface NoteOpts {
  f: number;
  t?: number;
  d?: number;
  type?: OscillatorType;
  g?: number;
  attack?: number;
  slideTo?: number;
  reverb?: number;
}

function note(c: AudioContext, { f, t = 0, d = 0.15, type = "sine", g = 0.25, attack = 0.006, slideTo, reverb = 1 }: NoteOpts) {
  const start = c.currentTime + t;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + d);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(g, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + d);
  osc.connect(env);
  env.connect(dry);
  if (reverb > 0) {
    const send = c.createGain();
    send.gain.value = reverb;
    env.connect(send).connect(wet);
  }
  osc.start(start);
  osc.stop(start + d + 0.05);
}

/** A bell-ish tone: sine + soft triangle an octave up. */
function bell(c: AudioContext, f: number, t: number, d: number, g = 0.22) {
  note(c, { f, t, d, g, type: "sine" });
  note(c, { f: f * 2, t, d: d * 0.6, g: g * 0.25, type: "triangle" });
}

interface NoiseOpts {
  t?: number;
  d?: number;
  g?: number;
  type?: BiquadFilterType;
  from?: number;
  to?: number;
  q?: number;
}

function noise(c: AudioContext, { t = 0, d = 0.2, g = 0.2, type = "bandpass", from = 800, to, q = 1 }: NoiseOpts) {
  const start = c.currentTime + t;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, start + d);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(g, start + d * 0.3);
  env.gain.exponentialRampToValueAtTime(0.0001, start + d);
  src.connect(filter).connect(env).connect(dry);
  src.start(start, Math.random() * 0.5);
  src.stop(start + d + 0.05);
}

// Note frequencies
const N = {
  C5: 523.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093,
};

const RECIPES: Record<SoundName, (c: AudioContext) => void> = {
  tap: (c) => note(c, { f: 720, d: 0.05, g: 0.08, type: "triangle", reverb: 0 }),
  correct: (c) => {
    bell(c, N.C6, 0, 0.22, 0.2);
    bell(c, N.E6, 0.085, 0.38, 0.22);
  },
  wrong: (c) => {
    note(c, { f: 220, d: 0.16, g: 0.16, type: "triangle", slideTo: 196, reverb: 0.4 });
    note(c, { f: 174.6, t: 0.13, d: 0.26, g: 0.16, type: "triangle", slideTo: 155, reverb: 0.4 });
  },
  combo: (c) => [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => bell(c, f, i * 0.06, 0.3, 0.14)),
  whoosh: (c) => noise(c, { d: 0.28, g: 0.22, type: "bandpass", from: 350, to: 2600, q: 0.8 }),
  pop: (c) => {
    note(c, { f: 950, d: 0.09, g: 0.2, slideTo: 320, reverb: 0.3 });
    noise(c, { d: 0.03, g: 0.05, type: "highpass", from: 3000 });
  },
  zap: (c) => {
    note(c, { f: 140, d: 0.18, g: 0.07, type: "sawtooth", slideTo: 1400, reverb: 0.5 });
    noise(c, { d: 0.12, g: 0.07, type: "highpass", from: 2500 });
    bell(c, N.A6, 0.12, 0.2, 0.08);
  },
  blip: (c) => note(c, { f: 1150 + Math.random() * 200, d: 0.03, g: 0.035, reverb: 0 }),
  message: (c) => note(c, { f: 620, d: 0.1, g: 0.12, slideTo: 980, reverb: 0.4 }),
  solved: (c) => [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => bell(c, f, i * 0.08, 0.45, 0.15)),
  fanfare: (c) => {
    const chords = [
      [N.C5, N.E5, N.G5],
      [N.F5, N.A5, N.C6],
      [N.G5, N.B5, N.D6],
    ];
    chords.forEach((ch, i) => ch.forEach((f) => note(c, { f, t: i * 0.16, d: 0.22, g: 0.08, type: "triangle" })));
    [N.C6, N.E6, N.G6, N.C7].forEach((f) => bell(c, f, 0.5, 1.2, 0.09));
    noise(c, { t: 0.5, d: 0.6, g: 0.03, type: "highpass", from: 6000 });
  },
  tick: (c) => note(c, { f: 1600, d: 0.025, g: 0.04, reverb: 0 }),
  badge: (c) => {
    note(c, { f: 130.8, d: 1.2, g: 0.12, type: "triangle", attack: 0.25 });
    note(c, { f: 196, d: 1.2, g: 0.08, type: "sine", attack: 0.25 });
    [N.C6, N.E6, N.G6, N.C7, N.E6, N.G6, N.C7].forEach((f, i) => bell(c, f * (i > 3 ? 2 : 1), 0.25 + i * 0.07, 0.4, 0.08));
  },
  unlock: (c) => {
    noise(c, { d: 0.05, g: 0.12, type: "highpass", from: 2000 });
    [N.E6, N.G6, N.C7].forEach((f, i) => bell(c, f, 0.06 + i * 0.07, 0.35, 0.12));
  },
  start: (c) => {
    noise(c, { d: 0.45, g: 0.1, type: "bandpass", from: 300, to: 1800, q: 0.7 });
    bell(c, N.G5, 0.25, 0.4, 0.12);
    bell(c, N.C6, 0.33, 0.6, 0.12);
  },
  streak: (c) => {
    noise(c, { d: 0.4, g: 0.16, type: "lowpass", from: 400, to: 3000 });
    note(c, { f: 220, d: 0.4, g: 0.12, slideTo: 660, type: "triangle" });
  },
};

const MIN_GAP_MS: Partial<Record<SoundName, number>> = { tick: 45, blip: 40, tap: 30 };

export function playSound(name: SoundName) {
  if (!useSettings.getState().sound) return;
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? 0) < (MIN_GAP_MS[name] ?? 25)) return;
  lastPlayed.set(name, now);
  const c = setup();
  if (!c) return;
  try {
    RECIPES[name](c);
  } catch {
    // Audio is a nice-to-have: never break the app because of it.
  }
}

/** Short vibration on supported phones (Android). */
export function haptic(kind: "light" | "success" | "error") {
  if (!useSettings.getState().sound) return;
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(kind === "light" ? 8 : kind === "success" ? 18 : [30, 40, 30]);
  } catch {
    /* ignore */
  }
}

/** Sound + haptic for answer feedback. */
export const feedback = {
  correct: () => {
    playSound("correct");
    haptic("success");
  },
  wrong: () => {
    playSound("wrong");
    haptic("error");
  },
};
