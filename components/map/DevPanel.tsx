"use client";

import { useState } from "react";
import type { Course } from "@/content/schema";
import { computeNodeStates, flattenCourse } from "@/lib/path";
import { useProgress } from "@/lib/progress";

/** Development-only helpers to test map states. Never rendered in production. */
export function DevPanel({ course }: { course: Course }) {
  const [open, setOpen] = useState(false);
  if (process.env.NODE_ENV === "production") return null;

  const completeNext = () => {
    const { completedLessons, completeLesson } = useProgress.getState();
    const entries = flattenCourse(course);
    const states = computeNodeStates(entries, completedLessons);
    const next = entries.find((e) => states[e.lesson.id] === "current");
    if (!next) return;
    completeLesson({
      lessonId: next.lesson.id,
      score: 1,
      xp: 20,
      unitId: next.unit.id,
      unitLessonIds: next.unit.lessons.map((l) => l.id),
    });
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 text-sm">
      {open && (
        <div className="mb-2 w-56 space-y-2 rounded-2xl border border-line bg-card p-3 shadow-lift">
          <p className="font-bold">Outils de dev</p>
          <button className="w-full rounded-xl bg-primary px-3 py-2 font-semibold text-white" onClick={completeNext}>
            Valider la leçon en cours
          </button>
          <button
            className="w-full rounded-xl bg-paper-deep px-3 py-2 font-semibold"
            onClick={() => useProgress.getState().reset()}
          >
            Réinitialiser
          </button>
          <button
            className="w-full rounded-xl bg-paper-deep px-3 py-2 font-semibold"
            onClick={() => useProgress.setState({ onboarded: false })}
          >
            Revoir l&apos;accueil
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="rounded-full bg-ink px-4 py-2 font-bold text-white shadow-lift"
        aria-expanded={open}
      >
        🛠 Dev
      </button>
    </div>
  );
}
