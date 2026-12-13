"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { playSound } from "@/lib/sound";

/**
 * Animated number from `from` to `to`, with optional tick sounds.
 * Writes to the DOM directly (no re-render per frame).
 */
export function CountUp({
  from,
  to,
  duration = 0.9,
  delay = 0,
  prefix = "",
  ticks = false,
  onDone,
}: {
  from: number;
  to: number;
  duration?: number;
  delay?: number;
  prefix?: string;
  ticks?: boolean;
  onDone?: () => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (from === to || reduce) {
      el.textContent = `${prefix}${to}`;
      onDone?.();
      return;
    }
    let last = from;
    const controls = animate(from, to, {
      duration,
      delay,
      ease: "easeOut",
      onUpdate: (v) => {
        const n = Math.round(v);
        el.textContent = `${prefix}${n}`;
        if (ticks && n !== last) playSound("tick");
        last = n;
      },
      onComplete: () => onDone?.(),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {from}
    </span>
  );
}
