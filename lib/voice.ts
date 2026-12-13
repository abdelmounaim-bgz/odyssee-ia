"use client";

/**
 * Nova's voice, using the browser's built-in speech synthesis (Web Speech API).
 * Free and offline, but the voice depends on the device: we pick the best French
 * voice available and give it a slightly higher pitch for a friendly robot feel.
 */
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { useSettings } from "./settings";

interface VoiceState {
  /** Id of what is currently being spoken (a Nova bubble or a theory card), or null. */
  speakingId: string | null;
}

export const useVoiceState = create<VoiceState>()(() => ({ speakingId: null }));

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

function score(v: SpeechSynthesisVoice): number {
  if (!v.lang.toLowerCase().startsWith("fr")) return -1;
  let s = 0;
  if (/fr[-_]FR/i.test(v.lang)) s += 10;
  if (/natural|neural|online/i.test(v.name)) s += 40; // Edge "Online (Natural)" voices
  if (/google/i.test(v.name)) s += 30; // Chrome
  if (/premium|enhanced|amélie|amelie|audrey|aurélie|marie|thomas/i.test(v.name)) s += 25; // Apple
  if (/denise|vivienne|eloise|henri|remy/i.test(v.name)) s += 20; // Microsoft
  if (/espeak|mbrola/i.test(v.name)) s -= 20;
  return s;
}

function bestFrenchVoice(): SpeechSynthesisVoice | null {
  if (!supported()) return null;
  const voices = window.speechSynthesis.getVoices();
  let best: SpeechSynthesisVoice | null = null;
  for (const v of voices) if (score(v) >= 0 && (!best || score(v) > score(best))) best = v;
  return best;
}

function subscribeVoices(cb: () => void) {
  if (!supported()) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", cb);
}

/** True when the device can speak French. */
export function useVoiceAvailable(): boolean {
  return useSyncExternalStore(subscribeVoices, () => bestFrenchVoice() !== null, () => false);
}

/** Plain text for speech: strips markdown markers and emojis. */
function clean(text: string): string {
  return text
    .replace(/\*+/g, "")
    .replace(/[«»]/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Split into sentences: long utterances get cut off in some browsers. */
function chunks(text: string): string[] {
  return text.match(/[^.!?…]+[.!?…]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
}

let session = 0;

/**
 * Speaks `text`. `auto` speech (Nova lines) respects the "Voix de Nova" setting;
 * explicit requests (the "Écouter" button) always speak.
 */
export function speak(id: string, text: string, opts: { auto?: boolean } = {}) {
  if (!supported()) return;
  if (opts.auto && !useSettings.getState().voice) return;
  const voice = bestFrenchVoice();
  if (!voice) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const mine = ++session;
  const parts = chunks(clean(text));
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.voice = voice;
    u.lang = voice.lang;
    u.pitch = 1.25;
    u.rate = 1.04;
    if (i === 0) u.onstart = () => mine === session && useVoiceState.setState({ speakingId: id });
    if (i === parts.length - 1) {
      u.onend = () => mine === session && useVoiceState.setState({ speakingId: null });
    }
    u.onerror = () => mine === session && useVoiceState.setState({ speakingId: null });
    synth.speak(u);
  });
}

export function stopSpeaking() {
  if (!supported()) return;
  session++;
  window.speechSynthesis.cancel();
  useVoiceState.setState({ speakingId: null });
}

export function useIsSpeaking(id: string | undefined): boolean {
  return useVoiceState((s) => id !== undefined && s.speakingId === id);
}
