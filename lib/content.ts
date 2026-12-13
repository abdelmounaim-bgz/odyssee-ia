/**
 * Build-time content loading (server only: uses the file system).
 * Every lesson is validated against the schema; invalid content fails the build
 * with an error naming the file and field.
 */
import fs from "node:fs";
import path from "node:path";
import type { Course, Lesson, LessonRef, Unit } from "@/content/schema";
import { ContentError, validateCourse, validateLesson } from "./validate";

const CONTENT_DIR = path.join(process.cwd(), "content");

let courseCache: Course | null = null;
const lessonCache = new Map<string, Lesson>();

function readJson(relative: string): unknown {
  const full = path.join(CONTENT_DIR, relative);
  let text: string;
  try {
    text = fs.readFileSync(full, "utf8");
  } catch {
    throw new ContentError(`content/${relative}`, "", "file not found");
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new ContentError(`content/${relative}`, "", `invalid JSON (${(e as Error).message})`);
  }
}

export function getCourse(): Course {
  if (courseCache) return courseCache;
  const course = validateCourse(readJson("course.json"));
  courseCache = course;
  // Validate every ready lesson eagerly so a broken file fails the build.
  for (const ref of allLessonRefs(course)) {
    if (ref.status === "ready") {
      const lesson = getLesson(ref.id);
      const unit = getUnitOfLesson(ref.id)!;
      if (lesson.unitId !== unit.id) {
        throw new ContentError(`content/lessons/${ref.id}.json`, "unitId", `expected "${unit.id}", got "${lesson.unitId}"`);
      }
    }
  }
  return course;
}

function allLessonRefs(course: Course): LessonRef[] {
  return [...course.units].sort((a, b) => a.order - b.order).flatMap((u) => u.lessons);
}

export function getLesson(id: string): Lesson {
  const cached = lessonCache.get(id);
  if (cached) return cached;
  const file = `lessons/${id}.json`;
  const lesson = validateLesson(readJson(file), `content/${file}`, id);
  lessonCache.set(id, lesson);
  return lesson;
}

export function getReadyLessonIds(): string[] {
  return allLessonRefs(getCourse())
    .filter((l) => l.status === "ready")
    .map((l) => l.id);
}

export function getUnitOfLesson(id: string): Unit | undefined {
  const course = courseCache ?? getCourse();
  return course.units.find((u) => u.lessons.some((l) => l.id === id));
}

/** Next lesson in course order (may be a "soon" lesson), or null at the very end. */
export function getNextLesson(id: string): LessonRef | null {
  const refs = allLessonRefs(getCourse());
  const i = refs.findIndex((l) => l.id === id);
  return i >= 0 && i < refs.length - 1 ? refs[i + 1] : null;
}
