"use client";

import { motion, useReducedMotion } from "motion/react";

const COLORS = ["#22A06B", "#F5B83D", "#FF7A59", "#3B4BDB", "#7FE3FF"];

/** Little particle burst radiating from the center of its (relative) parent. */
export function Burst({ count = 10, radius = 46, colors = COLORS, size = 7, delay = 0 }: { count?: number; radius?: number; colors?: string[]; size?: number; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-0 w-0">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 2) * 0.3;
        const r = radius * (0.75 + ((i * 37) % 10) / 30);
        return (
          <motion.span
            key={i}
            className="absolute rounded-full"
            style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, background: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
            animate={{ x: Math.cos(angle) * r, y: Math.sin(angle) * r, scale: [0.4, 1.2, 0.2], opacity: [1, 1, 0] }}
            transition={{ duration: 0.65, ease: "easeOut", delay }}
          />
        );
      })}
    </span>
  );
}
