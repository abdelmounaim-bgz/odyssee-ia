"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { localDateKey, yesterdayKey } from "./date";

export const PROGRESS_KEY = "odyssee-ia-progress-v1";

export interface ProgressData {
  completedLessons: Record<string, { score: number; completedAt: string }>;
  xp: number;
  streak: { count: number; lastActiveDate: string };
  badges: string[];
  learnerName?: string;
  /** True once the first-visit name prompt was answered or skipped. */
  onboarded?: boolean;
}

export interface CompletionResult {
  xpEarned: number;
  firstTime: boolean;
  streak: number;
  streakIncreased: boolean;
  badgeEarned: boolean;
}

interface ProgressActions {
  completeLesson(input: {
    lessonId: string;
    score: number;
    xp: number;
    unitId: string;
    unitLessonIds: string[];
  }): CompletionResult;
  setLearnerName(name: string | undefined): void;
  markOnboarded(): void;
  importData(data: ProgressData): void;
  reset(): void;
}

const initial: ProgressData = {
  completedLessons: {},
  xp: 0,
  streak: { count: 0, lastActiveDate: "" },
  badges: [],
};

/** XP for replaying an already completed lesson. */
const REPLAY_XP_RATIO = 0.25;

export const useProgress = create<ProgressData & ProgressActions>()(
  persist(
    (set, get) => ({
      ...initial,

      completeLesson({ lessonId, score, xp, unitId, unitLessonIds }) {
        const state = get();
        const now = new Date();
        const today = localDateKey(now);
        const prev = state.completedLessons[lessonId];
        const firstTime = !prev;
        const xpEarned = firstTime ? xp : Math.round(xp * REPLAY_XP_RATIO);

        let { count, lastActiveDate } = state.streak;
        let streakIncreased = false;
        if (lastActiveDate !== today) {
          count = lastActiveDate === yesterdayKey(now) ? count + 1 : 1;
          lastActiveDate = today;
          streakIncreased = true;
        }

        const completedLessons = {
          ...state.completedLessons,
          [lessonId]: { score: Math.max(score, prev?.score ?? 0), completedAt: now.toISOString() },
        };
        const unitDone = unitLessonIds.every((id) => completedLessons[id]);
        const badgeEarned = unitDone && !state.badges.includes(unitId);

        set({
          completedLessons,
          xp: state.xp + xpEarned,
          streak: { count, lastActiveDate },
          badges: badgeEarned ? [...state.badges, unitId] : state.badges,
        });
        return { xpEarned, firstTime, streak: count, streakIncreased, badgeEarned };
      },

      setLearnerName(name) {
        const clean = name?.trim().slice(0, 40);
        set({ learnerName: clean ? clean : undefined, onboarded: true });
      },

      markOnboarded() {
        set({ onboarded: true });
      },

      importData(data) {
        set({ ...initial, ...data });
      },

      reset() {
        set({ ...initial, learnerName: undefined, onboarded: true });
      },
    }),
    {
      name: PROGRESS_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): ProgressData => ({
        completedLessons: s.completedLessons,
        xp: s.xp,
        streak: s.streak,
        badges: s.badges,
        learnerName: s.learnerName,
        onboarded: s.onboarded,
      }),
    },
  ),
);

/** True once persisted progress has been loaded from localStorage (always false during SSR). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => useProgress.persist.onFinishHydration(cb),
    () => useProgress.persist.hasHydrated(),
    () => false,
  );
}

/** Streak shown to the user: broken if the last active day is before yesterday. */
export function displayedStreak(streak: ProgressData["streak"], now: Date = new Date()): number {
  if (streak.lastActiveDate === localDateKey(now) || streak.lastActiveDate === yesterdayKey(now)) return streak.count;
  return 0;
}

// ---------- Export / import ----------

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function fromBase64(code: string): string {
  const bin = atob(code.replace(/\s+/g, ""));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function exportProgress(data: ProgressData): string {
  const payload: ProgressData = {
    completedLessons: data.completedLessons,
    xp: data.xp,
    streak: data.streak,
    badges: data.badges,
    learnerName: data.learnerName,
    onboarded: true,
  };
  return toBase64(JSON.stringify({ v: 1, ...payload }));
}

/** Parses an export code. Returns null if the code is invalid. */
export function parseProgressCode(code: string): ProgressData | null {
  try {
    const raw = JSON.parse(fromBase64(code.trim())) as Record<string, unknown>;
    if (typeof raw !== "object" || raw === null) return null;
    const completed = raw.completedLessons;
    if (typeof completed !== "object" || completed === null || Array.isArray(completed)) return null;
    const completedLessons: ProgressData["completedLessons"] = {};
    for (const [id, v] of Object.entries(completed as Record<string, unknown>)) {
      const entry = v as { score?: unknown; completedAt?: unknown };
      if (typeof entry?.score !== "number" || typeof entry?.completedAt !== "string") return null;
      completedLessons[id] = { score: entry.score, completedAt: entry.completedAt };
    }
    const streak = raw.streak as { count?: unknown; lastActiveDate?: unknown };
    if (typeof raw.xp !== "number" || raw.xp < 0) return null;
    if (typeof streak?.count !== "number" || typeof streak?.lastActiveDate !== "string") return null;
    if (!Array.isArray(raw.badges) || !raw.badges.every((b) => typeof b === "string")) return null;
    return {
      completedLessons,
      xp: Math.round(raw.xp),
      streak: { count: streak.count, lastActiveDate: streak.lastActiveDate },
      badges: raw.badges as string[],
      learnerName: typeof raw.learnerName === "string" ? raw.learnerName.slice(0, 40) : undefined,
      onboarded: true,
    };
  } catch {
    return null;
  }
}
