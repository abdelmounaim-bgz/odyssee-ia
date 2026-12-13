import type { Course, LessonRef, Unit } from "@/content/schema";
import type { ProgressData } from "./progress";

export type NodeState = "completed" | "current" | "available" | "locked" | "soon";

export interface PathEntry {
  lesson: LessonRef;
  unit: Unit;
  /** Index in the whole course (course order). */
  index: number;
}

export function flattenCourse(course: Course): PathEntry[] {
  let index = 0;
  return [...course.units]
    .sort((a, b) => a.order - b.order)
    .flatMap((unit) => unit.lessons.map((lesson) => ({ lesson, unit, index: index++ })));
}

/**
 * Unlock rule: a lesson is available if it is the first lesson, or the previous
 * lesson in course order is completed. "soon" lessons are never playable.
 * The first available, not-yet-completed lesson is the "current" one.
 */
export function computeNodeStates(
  entries: PathEntry[],
  completed: ProgressData["completedLessons"],
): Record<string, NodeState> {
  const states: Record<string, NodeState> = {};
  let currentAssigned = false;
  entries.forEach((e, i) => {
    const id = e.lesson.id;
    if (e.lesson.status === "soon") {
      states[id] = "soon";
      return;
    }
    if (completed[id]) {
      states[id] = "completed";
      return;
    }
    const unlocked = i === 0 || Boolean(completed[entries[i - 1].lesson.id]);
    if (unlocked && !currentAssigned) {
      states[id] = "current";
      currentAssigned = true;
    } else {
      states[id] = unlocked ? "available" : "locked";
    }
  });
  return states;
}

export function isPlayable(state: NodeState | undefined): boolean {
  return state === "completed" || state === "current" || state === "available";
}
