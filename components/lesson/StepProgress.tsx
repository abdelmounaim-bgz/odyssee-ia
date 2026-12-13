"use client";

import { motion } from "motion/react";

export const STEP_LABELS = ["Théorie", "Pratique", "Exemples", "Quiz"] as const;

/** Four-segment progress bar across the lesson steps. `fractions[i]` is 0..1 for each step. */
export function StepProgress({ current, fractions, color }: { current: number; fractions: number[]; color: string }) {
  return (
    <div className="w-full">
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-label="Progression dans la leçon"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={Math.min(4, current + (fractions[current] ?? 0))}
        aria-valuetext={`Étape ${Math.min(current + 1, 4)} sur 4 : ${STEP_LABELS[Math.min(current, 3)]}`}
      >
        {STEP_LABELS.map((label, i) => (
          <div key={label} className="relative h-3 flex-1 overflow-hidden rounded-full bg-line">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: color }}
              initial={false}
              animate={{ width: `${Math.max(0, Math.min(1, fractions[i] ?? 0)) * 100}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5" aria-hidden>
        {STEP_LABELS.map((label, i) => (
          <span
            key={label}
            className={`flex-1 text-center text-[11px] font-bold uppercase tracking-wide ${
              i === current ? "text-ink" : i < current ? "text-ink-soft" : "text-muted"
            }`}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
