import { CourseMap } from "@/components/map/CourseMap";
import { DevPanel } from "@/components/map/DevPanel";
import { MapHero } from "@/components/map/MapHero";
import { TopBar } from "@/components/map/TopBar";
import { Nova } from "@/components/mascot/Nova";
import { NamePrompt } from "@/components/onboarding/NamePrompt";
import { getCourse } from "@/lib/content";

export default function Home() {
  const course = getCourse();
  return (
    <>
      <TopBar />
      <main className="mx-auto w-full max-w-xl flex-1 px-3 pb-24 pt-5 sm:px-4">
        <h1 className="sr-only">{course.title} : le parcours</h1>
        <MapHero course={course} />
        <div className="mt-5">
          <CourseMap course={course} />
        </div>
        <footer className="mt-10 flex flex-col items-center gap-3 text-center">
          <Nova mood="thinking" size={80} label="" />
          <p className="max-w-xs text-sm text-muted-ink">
            De nouvelles étapes de l&apos;odyssée arrivent régulièrement. Reviens bientôt !
          </p>
        </footer>
      </main>
      <NamePrompt />
      {process.env.NODE_ENV !== "production" && <DevPanel course={course} />}
    </>
  );
}
