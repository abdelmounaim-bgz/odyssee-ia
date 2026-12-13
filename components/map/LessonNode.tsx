"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { LessonRef, Unit } from "@/content/schema";
import { Burst } from "@/components/ui/Burst";
import { CheckIcon, FlagIcon, LockIcon, StarIcon, TrophyIcon } from "@/components/ui/Icons";
import { playSound } from "@/lib/sound";
import type { NodeState } from "@/lib/path";
import { darken, MAP_WIDTH, NODE } from "./geometry";

interface LessonNodeProps {
  lesson: LessonRef;
  unit: Unit;
  state: NodeState | "loading";
  x: number;
  y: number;
  score?: number;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  /** Play a one-off celebration: the lesson just completed, or the one just unlocked. */
  celebrate?: "completed" | "unlocked";
}

const KIND_LABEL: Record<LessonRef["kind"], string> = {
  lesson: "Leçon",
  checkpoint: "Point d'étape",
  capstone: "Projet final",
};

const STATE_LABEL: Record<NodeState | "loading", string> = {
  completed: "terminée",
  current: "à faire maintenant",
  available: "disponible",
  locked: "verrouillée",
  soon: "bientôt disponible",
  loading: "chargement",
};

function KindIcon({ kind, size }: { kind: LessonRef["kind"]; size: number }) {
  if (kind === "checkpoint") return <TrophyIcon size={size} />;
  if (kind === "capstone") return <FlagIcon size={size} />;
  return <StarIcon size={size} />;
}

export function LessonNode({ lesson, unit, state, x, y, score, open, onToggle, onClose, celebrate }: LessonNodeProps) {
  const primary = unit.theme.primary;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const active = state === "completed" || state === "current" || state === "available";
  const face =
    state === "locked" || state === "loading" ? "#E6E2DA" : state === "soon" ? "transparent" : primary;
  const edge = state === "locked" || state === "loading" ? "#CFCAC0" : state === "soon" ? "transparent" : darken(primary, 0.35);
  const iconColor = active ? "#fff" : "#A29EAD";
  // Keep the 260px popover inside the map column.
  const popLeft = Math.min(Math.max(x - 130, -10), MAP_WIDTH - 250);
  const popShift = popLeft - (x - 130);

  return (
    <div
      ref={ref}
      className="absolute"
      style={{ left: x - NODE / 2, top: y - NODE / 2, width: NODE, height: NODE, zIndex: open ? 20 : 2 }}
      data-current={state === "current" ? "true" : undefined}
    >
      {state === "current" && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 animate-pulse-ring rounded-full"
            style={{ background: primary }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 bg-card px-3 py-1.5 font-display text-sm font-extrabold uppercase tracking-wide shadow-soft"
            style={{ color: primary, borderColor: "var(--color-line)" }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            Commencer
            <span
              className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 bg-card"
              style={{ borderColor: "var(--color-line)" }}
            />
          </motion.div>
        </>
      )}

      <motion.button
        type="button"
        onClick={() => {
          playSound("tap");
          onToggle();
        }}
        initial={{ scale: 0.7 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ type: "spring", stiffness: 380, damping: 14 }}
        aria-expanded={open}
        aria-label={`${KIND_LABEL[lesson.kind]} : ${lesson.title}, ${STATE_LABEL[state]}`}
        className="relative flex h-full w-full items-center justify-center rounded-full transition-[transform,box-shadow] duration-100 active:translate-y-[5px]"
        style={{
          background: face,
          boxShadow: state === "soon" ? "none" : `0 6px 0 ${edge}`,
          border: state === "soon" ? `3px dashed color-mix(in srgb, ${primary} 45%, #B9B5C4)` : "none",
          color: iconColor,
        }}
      >
        {state === "completed" ? (
          <CheckIcon size={32} strokeWidth={3.2} />
        ) : state === "locked" ? (
          <LockIcon size={26} />
        ) : state === "loading" ? null : (
          <span style={{ color: state === "soon" ? `color-mix(in srgb, ${primary} 50%, #9A96A8)` : undefined }}>
            <KindIcon kind={lesson.kind} size={30} />
          </span>
        )}
        {state === "completed" && lesson.kind !== "lesson" && (
          <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-white shadow">
            <KindIcon kind={lesson.kind} size={14} />
          </span>
        )}
        {celebrate === "completed" && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-4 border-white"
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
        )}
        {celebrate === "unlocked" && (
          <>
            {/* grey locked shell breaking open */}
            <motion.span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center rounded-full text-[#A29EAD]"
              style={{ background: "#E6E2DA", boxShadow: "0 6px 0 #CFCAC0" }}
              initial={{ scale: 1, opacity: 1, rotate: 0 }}
              animate={{ scale: [1, 1.15, 0.2], opacity: [1, 1, 0], rotate: [0, -12, 20] }}
              transition={{ duration: 0.55, delay: 0.95, times: [0, 0.4, 1] }}
            >
              <LockIcon size={26} />
            </motion.span>
            <Burst count={14} radius={62} size={9} delay={1.25} />
          </>
        )}
      </motion.button>

      {state === "soon" && (
        <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-paper-deep px-2 py-0.5 text-[12px] font-bold uppercase tracking-wide text-muted-ink">
          Bientôt
        </span>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={lesson.title}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute left-1/2 top-full z-30 mt-4 w-[260px] rounded-2xl p-4 text-white shadow-lift"
            style={{
              background: state === "locked" || state === "soon" ? "#ffffff" : primary,
              color: state === "locked" || state === "soon" ? "var(--color-ink)" : "#fff",
              border: state === "locked" || state === "soon" ? "2px solid var(--color-line)" : "none",
              x: `calc(-50% + ${popShift}px)`,
            }}
          >
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">
              {KIND_LABEL[lesson.kind]} · {unit.era}
            </p>
            <p className="mt-1 font-display text-lg font-extrabold leading-tight">{lesson.title}</p>
            {state === "locked" && (
              <p className="mt-2 text-sm text-ink-soft">Termine les leçons précédentes pour débloquer celle-ci.</p>
            )}
            {state === "soon" && (
              <p className="mt-2 text-sm text-ink-soft">Cette leçon arrive bientôt. Nova y travaille !</p>
            )}
            {state === "completed" && score !== undefined && (
              <p className="mt-1 text-sm opacity-90">Terminée · meilleur score {Math.round(score * 100)} %</p>
            )}
            {active && (
              <Link
                href={`/lecon/${lesson.id}`}
                className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl bg-white font-display font-extrabold uppercase tracking-wide shadow-[0_4px_0_rgba(0,0,0,0.18)] transition active:translate-y-[4px] active:shadow-none"
                style={{ color: primary }}
              >
                {state === "completed" ? "Revoir" : "Commencer"}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
