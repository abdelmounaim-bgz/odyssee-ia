"use client";

import type { Course } from "@/content/schema";
import { NovaSays } from "@/components/mascot/Nova";
import { computeNodeStates, flattenCourse } from "@/lib/path";
import { useHydrated, useProgress } from "@/lib/progress";

/** Personalized greeting from Nova at the top of the map. */
export function MapHero({ course }: { course: Course }) {
  const hydrated = useHydrated();
  const name = useProgress((s) => s.learnerName);
  const completed = useProgress((s) => s.completedLessons);

  let line = course.tagline;
  if (hydrated) {
    const entries = flattenCourse(course);
    const states = computeNodeStates(entries, completed);
    const doneCount = Object.keys(completed).length;
    const hasCurrent = entries.some((e) => states[e.lesson.id] === "current");
    if (doneCount === 0) line = `${name ? `Salut ${name} ! ` : "Salut ! "}Prêt·e à remonter le temps ? Ta première leçon t'attend.`;
    else if (!hasCurrent)
      line = `${name ? `Bravo ${name} ! ` : "Bravo ! "}Tu as terminé toutes les leçons disponibles. La suite arrive bientôt !`;
    else line = `Ravie de te revoir${name ? `, ${name}` : ""} ! On continue l'odyssée ?`;
  }

  return (
    <div className="min-h-[88px] px-1">
      <NovaSays mood={hydrated && Object.keys(completed).length > 0 ? "happy" : "explaining"} size={68} line={line} />
    </div>
  );
}
