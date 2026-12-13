"use client";

import { motion } from "motion/react";
import type { Visual } from "@/content/schema";
import { NestedCircles } from "@/components/diagrams/NestedCircles";
import { NeuronBio } from "@/components/diagrams/NeuronBio";
import { NeuronFormal } from "@/components/diagrams/NeuronFormal";
import { TuringTest } from "@/components/diagrams/TuringTest";

const appear = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
});

/** Renders every Visual kind. Visuals animate in after the card text (`delay`). */
export function VisualRenderer({ visual, accent, delay = 0.35 }: { visual: Visual; accent: string; delay?: number }) {
  switch (visual.kind) {
    case "emoji-scene":
      return (
        <motion.figure {...appear(delay)} className="flex flex-col items-center gap-3 py-2">
          <div className="flex items-end justify-center gap-4" aria-hidden>
            {visual.emojis.map((e, i) => (
              <motion.span
                key={`${e}-${i}`}
                className="inline-block text-5xl sm:text-6xl"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
                transition={{
                  scale: { delay: delay + i * 0.12, type: "spring", stiffness: 300, damping: 14 },
                  opacity: { delay: delay + i * 0.12 },
                  y: { delay: delay + 0.6 + i * 0.3, duration: 2.6, repeat: Infinity, ease: "easeInOut" },
                }}
              >
                {e}
              </motion.span>
            ))}
          </div>
          {visual.caption && (
            <figcaption className="text-center text-sm font-semibold text-muted-ink">{visual.caption}</figcaption>
          )}
        </motion.figure>
      );

    case "keyfact":
      return (
        <motion.div
          {...appear(delay)}
          className="rounded-2xl px-5 py-5 text-center"
          style={{ background: `color-mix(in srgb, ${accent} 12%, white)` }}
        >
          <motion.p
            className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-6xl"
            style={{ color: accent }}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.1, type: "spring", stiffness: 260, damping: 14 }}
          >
            {visual.value}
          </motion.p>
          <p className="mt-2 text-[15px] font-semibold text-ink-soft">{visual.label}</p>
        </motion.div>
      );

    case "quote":
      return (
        <motion.figure {...appear(delay)} className="relative rounded-2xl bg-paper-deep px-5 pb-4 pt-6">
          <span
            aria-hidden
            className="absolute -top-3 left-4 font-display text-6xl leading-none"
            style={{ color: accent }}
          >
            “
          </span>
          <blockquote className="text-[17px] font-medium italic leading-snug text-ink">{visual.text}</blockquote>
          <figcaption className="mt-3 text-sm font-semibold text-muted-ink">— {visual.author}</figcaption>
        </motion.figure>
      );

    case "comparison":
      return (
        <div className="grid grid-cols-2 gap-3">
          {[visual.left, visual.right].map((side, si) => (
            <motion.div
              key={si}
              {...appear(delay + si * 0.15)}
              className="rounded-2xl border-2 p-3.5"
              style={
                si === 0
                  ? { borderColor: "var(--color-line)", background: "var(--color-paper)" }
                  : { borderColor: accent, background: `color-mix(in srgb, ${accent} 9%, white)` }
              }
            >
              <p className="mb-2 font-display text-[15px] font-extrabold" style={si === 1 ? { color: accent } : undefined}>
                {side.title}
              </p>
              <ul className="space-y-1.5">
                {side.points.map((pt, pi) => (
                  <motion.li
                    key={pi}
                    className="flex gap-1.5 text-[13.5px] leading-snug text-ink-soft"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: delay + 0.25 + si * 0.15 + pi * 0.08 }}
                  >
                    <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: si === 1 ? accent : "#B5B1C0" }} />
                    {pt}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      );

    case "timeline":
      return (
        <motion.ol {...appear(delay)} className="relative ml-2 space-y-3 border-l-2 border-line pl-5">
          {visual.events.map((ev, i) => (
            <motion.li
              key={`${ev.year}-${i}`}
              className="relative"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + i * 0.1 }}
            >
              <span
                aria-hidden
                className="absolute -left-[29px] top-1 rounded-full border-[3px] border-paper"
                style={{
                  width: ev.highlight ? 18 : 14,
                  height: ev.highlight ? 18 : 14,
                  left: ev.highlight ? -31 : -29,
                  background: ev.highlight ? "var(--color-coral)" : accent,
                }}
              />
              <span className="font-display text-sm font-extrabold" style={{ color: ev.highlight ? "var(--color-coral-dark)" : accent }}>
                {ev.year}
              </span>
              <p className={`text-[15px] leading-snug ${ev.highlight ? "font-semibold text-ink" : "text-ink-soft"}`}>
                {ev.label}
                {ev.highlight && <span className="sr-only"> (moment clé)</span>}
              </p>
            </motion.li>
          ))}
        </motion.ol>
      );

    case "diagram":
      return (
        <motion.div {...appear(delay)} className="mx-auto w-full max-w-sm">
          {visual.diagram === "nested-circles" && <NestedCircles highlight={visual.highlight} />}
          {visual.diagram === "neuron-bio" && <NeuronBio />}
          {visual.diagram === "neuron-formal" && <NeuronFormal />}
          {visual.diagram === "turing-test" && <TuringTest />}
        </motion.div>
      );
  }
}
