"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import type { Course, Unit } from "@/content/schema";
import { computeNodeStates, flattenCourse, type NodeState, type PathEntry } from "@/lib/path";
import { useHydrated, useProgress } from "@/lib/progress";
import { useUi } from "@/lib/settings";
import { playSound } from "@/lib/sound";
import { LessonNode } from "./LessonNode";
import { MascotOnMap } from "./MascotOnMap";
import { PathSvg } from "./PathSvg";
import { UnitBanner } from "./UnitBanner";
import { MAP_WIDTH, nodeCenter, nodeOffset, sectionHeight } from "./geometry";

const SECTION_BG: Record<Unit["theme"]["style"], string> = {
  sepia: "paper-grain",
  retro: "",
  modern: "",
  vivid: "",
};

export function CourseMap({ course }: { course: Course }) {
  const hydrated = useHydrated();
  const completed = useProgress((s) => s.completedLessons);
  const badges = useProgress((s) => s.badges);
  const [openId, setOpenId] = useState<string | null>(null);
  const justCompleted = useUi((s) => s.justCompleted);

  const entries = useMemo(() => flattenCourse(course), [course]);
  const states = useMemo(
    () => (hydrated ? computeNodeStates(entries, completed) : null),
    [hydrated, entries, completed],
  );

  const units = useMemo(() => {
    const byUnit = new Map<string, PathEntry[]>();
    for (const e of entries) {
      const list = byUnit.get(e.unit.id) ?? [];
      list.push(e);
      byUnit.set(e.unit.id, list);
    }
    return [...byUnit.values()];
  }, [entries]);

  // Close the popover when the map gets hidden (Next keeps the page alive between navigations).
  useLayoutEffect(() => () => setOpenId(null), []);

  // Auto-scroll to the current lesson each time the map is shown.
  useEffect(() => {
    if (!hydrated) return;
    const el = document.querySelector('[data-current="true"]');
    if (el) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [hydrated]);

  // The lesson unlocked by the lesson just completed (celebrated once on return to the map).
  const unlockedId = useMemo(() => {
    if (!states || !justCompleted) return null;
    const i = entries.findIndex((e) => e.lesson.id === justCompleted);
    const next = entries[i + 1];
    return next && states[next.lesson.id] === "current" ? next.lesson.id : null;
  }, [states, justCompleted, entries]);

  useEffect(() => {
    if (!hydrated || !justCompleted) return;
    const sound = unlockedId ? window.setTimeout(() => playSound("unlock"), 1000) : undefined;
    const clear = window.setTimeout(() => useUi.getState().setJustCompleted(null), 3500);
    return () => {
      window.clearTimeout(sound);
      window.clearTimeout(clear);
    };
  }, [hydrated, justCompleted, unlockedId]);

  const close = useCallback(() => setOpenId(null), []);

  return (
    <div className="space-y-8">
      {units.map((list, ui) => {
        const unit = list[0].unit;
        const points = list.map((e, i) => nodeCenter(i, e.index));
        const height = sectionHeight(list.length);
        const done = states ? list.filter((e) => states[e.lesson.id] === "completed").length : null;
        const currentLocal = states ? list.findIndex((e) => states[e.lesson.id] === "current") : -1;
        const allDone = done === list.length;
        // Solid path goes up to the current node, or through the whole unit once it's done.
        const travelled = !states ? 0 : allDone ? points.length : currentLocal >= 0 ? currentLocal + 1 : 0;
        const pathPoints = [{ x: points[0].x, y: 0 }, ...points, { x: points[points.length - 1].x, y: height }];
        const pathTravelled = travelled === 0 ? 0 : allDone ? pathPoints.length : travelled + 1;

        return (
          <section
            key={unit.id}
            aria-labelledby={`unit-${unit.id}`}
            className={`rounded-[28px] p-3 sm:p-4 ${SECTION_BG[unit.theme.style]}`}
            style={{ background: `color-mix(in srgb, ${unit.theme.soft} 85%, transparent)` }}
          >
            <div id={`unit-${unit.id}`}>
              <UnitBanner
                unit={unit}
                done={done}
                total={list.length}
                badgeEarned={hydrated && badges.includes(unit.id)}
              />
            </div>
            <div className="relative mx-auto" style={{ width: MAP_WIDTH, height }}>
              <PathSvg
                points={pathPoints}
                height={height}
                travelled={pathTravelled}
                color={unit.theme.primary}
                delay={0.15}
              />
              {list.map((e, i) => {
                const { x, y } = points[i];
                const state: NodeState | "loading" = states ? states[e.lesson.id] : "loading";
                return (
                  <LessonNode
                    key={e.lesson.id}
                    lesson={e.lesson}
                    unit={unit}
                    state={state}
                    x={x}
                    y={y}
                    score={completed[e.lesson.id]?.score}
                    open={openId === e.lesson.id}
                    onToggle={() => setOpenId((cur) => (cur === e.lesson.id ? null : e.lesson.id))}
                    onClose={close}
                    celebrate={
                      e.lesson.id === unlockedId ? "unlocked" : e.lesson.id === justCompleted && states ? "completed" : undefined
                    }
                  />
                );
              })}
              {currentLocal >= 0 && (
                <MascotOnMap
                  key={unlockedId === list[currentLocal].lesson.id ? "hop" : "stay"}
                  x={points[currentLocal].x}
                  y={points[currentLocal].y}
                  offset={nodeOffset(list[currentLocal].index)}
                  from={unlockedId === list[currentLocal].lesson.id && currentLocal > 0 ? points[currentLocal - 1] : undefined}
                />
              )}
            </div>
            {ui === units.length - 1 && <span className="sr-only">Fin du parcours</span>}
          </section>
        );
      })}
    </div>
  );
}
