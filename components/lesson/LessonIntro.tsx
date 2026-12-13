"use client";

import { motion } from "motion/react";
import type { Unit } from "@/content/schema";
import { novaLines } from "@/lib/nova-lines";

/** Short full-screen title card shown when a lesson opens. */
export function LessonIntro({ unit, title, onClose }: { unit: Unit; title: string; onClose: () => void }) {
  const accent = unit.theme.primary;
  return (
    <motion.div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 px-6 text-center text-white"
      style={{ background: `radial-gradient(circle at 50% 45%, ${accent}, color-mix(in srgb, ${accent} 55%, #1D1B33))` }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.35 } }}
      onClick={onClose}
    >
      <motion.span
        className="text-7xl"
        aria-hidden
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 12 }}
      >
        {unit.emoji}
      </motion.span>
      <motion.p
        className="text-sm font-extrabold uppercase tracking-[0.2em] text-white"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        {unit.era}
      </motion.p>
      <motion.p
        className="font-display text-3xl font-extrabold leading-tight"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        {title}
      </motion.p>
      <motion.p
        className="rounded-full bg-white/20 px-4 py-1.5 font-display font-bold"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 16 }}
      >
        {novaLines.lessonStart}
      </motion.p>
    </motion.div>
  );
}
