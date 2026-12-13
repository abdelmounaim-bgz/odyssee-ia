"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { CheckIcon, CloseIcon } from "./Icons";

/** Correct / incorrect feedback panel. Uses icon + title + color (never color alone). */
export function Feedback({
  correct,
  title,
  children,
  action,
}: {
  correct: boolean;
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className={`rounded-2xl border-2 p-4 ${
        correct ? "border-success/30 bg-success-soft" : "border-error/30 bg-error-soft"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${
            correct ? "bg-success" : "bg-error"
          }`}
          aria-hidden
        >
          {correct ? <CheckIcon size={18} strokeWidth={3} /> : <CloseIcon size={16} strokeWidth={3} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`font-display text-lg font-extrabold ${correct ? "text-success-dark" : "text-error-dark"}`}>
            {title ?? (correct ? "Bien vu !" : "Pas tout à fait…")}
          </p>
          {children && <div className="mt-1 text-[15px] leading-relaxed text-ink">{children}</div>}
        </div>
      </div>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}
