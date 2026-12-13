import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { getCourse, getLesson, getNextLesson, getReadyLessonIds, getUnitOfLesson } from "@/lib/content";

export function generateStaticParams() {
  return getReadyLessonIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/lecon/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!getReadyLessonIds().includes(id)) return {};
  const lesson = getLesson(id);
  return { title: lesson.title, description: lesson.subtitle };
}

export default function LessonPage({ params }: PageProps<"/lecon/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: PageProps<"/lecon/[id]">["params"] }) {
  const { id } = await params;
  if (!getReadyLessonIds().includes(id)) notFound();
  const course = getCourse();
  const lesson = getLesson(id);
  const unit = getUnitOfLesson(id)!;
  return <LessonPlayer lesson={lesson} unit={unit} course={course} nextLesson={getNextLesson(id)} />;
}
