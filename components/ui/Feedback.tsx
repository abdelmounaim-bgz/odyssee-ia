"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Burst } from "./Burst";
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
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={correct ? { opacity: 1, y: 0, scale: [0.97, 1.02, 1] } : { opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -4, 4, 0] }}
      exit={{ opacity: 0, y: 12 }}
      transition={{
        default: { type: "spring", stiffness: 380, damping: 30 },
        scale: { duration: 0.35, ease: "easeOut" },
        x: { duration: 0.4, ease: "easeInOut" },
      }}
      className={`rounded-2xl border-2 p-4 ${
        correct ? "border-success/30 bg-success-soft" : "border-error/30 bg-error-soft"
      }`}
    >
      <div className="flex items-start gap-3">
        <motion.span
          initial={{ scale: 0.3, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.05 }}
          className={`relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white ${
            correct ? "bg-success" : "bg-error"
          }`}
          aria-hidden
        >
          {correct ? <CheckIcon size={18} strokeWidth={3} /> : <CloseIcon size={16} strokeWidth={3} />}
          {correct && <Burst count={9} radius={30} size={6} />}
        </motion.span>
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
