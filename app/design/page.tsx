import { notFound } from "next/navigation";
import type { Lesson, Practice, Question, TheoryCard, Unit, Visual } from "@/content/schema";
import { getCourse, getLesson, getReadyLessonIds, getUnitOfLesson } from "@/lib/content";
import { DesignShowcase } from "./DesignShowcase";

export const metadata = { title: "Design system", robots: { index: false } };

export interface Sample<T> {
  lessonId: string;
  unit: Unit;
  data: T;
}

export interface DesignSamples {
  units: Unit[];
  practices: Sample<Practice>[];
  visuals: Sample<Visual>[];
  questions: Sample<Question>[];
  theory: Sample<TheoryCard>;
  example: Sample<Lesson["examples"][number]>;
  lesson: Sample<Lesson>;
}

/** Picks one real sample per component variant from the course content. */
function collectSamples(): DesignSamples {
  const course = getCourse();
  const lessons = getReadyLessonIds().map((id) => ({ lesson: getLesson(id), unit: getUnitOfLesson(id)! }));

  const practices = new Map<string, Sample<Practice>>();
  const visuals = new Map<string, Sample<Visual>>();
  const questions = new Map<string, Sample<Question>>();
  let theory: Sample<TheoryCard> | undefined;

  for (const { lesson, unit } of lessons) {
    const p = lesson.practice;
    const pKey = p.type === "drag-to-bucket" ? `${p.type}:${p.layout}` : p.type;
    if (!practices.has(pKey)) practices.set(pKey, { lessonId: lesson.id, unit, data: p });

    for (const card of lesson.theory) {
      const v = card.visual;
      if (v) {
        const vKey = v.kind === "diagram" ? `diagram:${v.diagram}` : v.kind === "flow" && v.cycle ? "flow:cycle" : v.kind;
        if (!visuals.has(vKey)) visuals.set(vKey, { lessonId: lesson.id, unit, data: v });
      }
      if (!theory && card.mascot?.line && card.visual?.kind === "comparison") theory = { lessonId: lesson.id, unit, data: card };
    }
    for (const q of lesson.quiz.questions) {
      if (!questions.has(q.type)) questions.set(q.type, { lessonId: lesson.id, unit, data: q });
    }
  }

  // One unit per theme style, in course order.
  const units: Unit[] = [];
  for (const style of ["sepia", "retro", "modern", "vivid"] as const) {
    const u = course.units.find((x) => x.theme.style === style && x.order > 0) ?? course.units.find((x) => x.theme.style === style);
    if (u) units.push(u);
  }

  const first = lessons[0];
  const rich = lessons.find((l) => l.lesson.goFurther.length >= 2) ?? first;
  return {
    units,
    practices: [...practices.values()],
    visuals: [...visuals.values()],
    questions: [...questions.values()],
    theory: theory ?? { lessonId: first.lesson.id, unit: first.unit, data: first.lesson.theory[0] },
    example: { lessonId: first.lesson.id, unit: first.unit, data: first.lesson.examples[0] },
    lesson: { lessonId: rich.lesson.id, unit: rich.unit, data: rich.lesson },
  };
}

/** Dev-only page to review the design system and every component. Hidden in production. */
export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignShowcase samples={collectSamples()} />;
}
