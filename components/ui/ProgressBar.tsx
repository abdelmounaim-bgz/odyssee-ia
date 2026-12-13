"use client";

import { motion } from "motion/react";

interface ProgressBarProps {
  /** 0..1 */
  value: number;
  color?: string;
  label?: string;
  className?: string;
  height?: number;
}

export function ProgressBar({ value, color = "var(--color-primary)", label, className, height = 14 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={`relative w-full overflow-hidden rounded-full bg-line ${className ?? ""}`}
      style={{ height }}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ width: `${clamped * 100}%` }}
        transition={{ type: "spring", stiffness: 140, damping: 22 }}
      >
        {/* glossy highlight */}
        <span className="absolute left-2 right-2 top-[3px] h-[3px] rounded-full bg-white/35" />
      </motion.div>
    </div>
  );
}
