"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** User preferences, stored apart from progress (key `odyssee-ia-settings-v1`). */
interface Settings {
  sound: boolean;
  voice: boolean;
  setSound: (on: boolean) => void;
  setVoice: (on: boolean) => void;
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      sound: true,
      voice: true,
      setSound: (sound) => set({ sound }),
      setVoice: (voice) => set({ voice }),
    }),
    {
      name: "odyssee-ia-settings-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ sound: s.sound, voice: s.voice }),
    },
  ),
);

/**
 * In-memory UI state shared across client-side navigations (not persisted):
 * lets the map celebrate what just happened in a lesson.
 */
interface UiState {
  /** Lesson completed in the last lesson session, consumed by the map's unlock animation. */
  justCompleted: string | null;
  /** XP value last displayed in the top bar, to animate the counter up. */
  lastXpShown: number | null;
  setJustCompleted: (id: string | null) => void;
  setLastXpShown: (xp: number) => void;
}

export const useUi = create<UiState>()((set) => ({
  justCompleted: null,
  lastXpShown: null,
  setJustCompleted: (justCompleted) => set({ justCompleted }),
  setLastXpShown: (lastXpShown) => set({ lastXpShown }),
}));
