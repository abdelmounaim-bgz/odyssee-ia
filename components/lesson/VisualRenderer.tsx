"use client";

import { motion } from "motion/react";
import type { Visual } from "@/content/schema";
import { NestedCircles } from "@/components/diagrams/NestedCircles";
import { NeuralNetwork } from "@/components/diagrams/NeuralNetwork";
import { InlineMarkdown } from "@/components/ui/Markdown";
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
            <figcaption className="text-center text-sm font-semibold text-muted-ink"><InlineMarkdown text={visual.caption} /></figcaption>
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
          <p className="mt-2 text-[15px] font-semibold text-ink-soft"><InlineMarkdown text={visual.label} /></p>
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
          <blockquote className="text-[17px] font-medium italic leading-snug text-ink"><InlineMarkdown text={visual.text} /></blockquote>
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
                <InlineMarkdown text={side.title} />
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
                    <InlineMarkdown text={pt} />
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
                <InlineMarkdown text={ev.label} />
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
          {visual.diagram === "neural-network" && <NeuralNetwork />}
        </motion.div>
      );

    case "flow":
      return <Flow steps={visual.steps} cycle={visual.cycle} accent={accent} delay={delay} />;

    case "bars": {
      const max = Math.max(...visual.bars.map((b) => b.value), 0.0001);
      const unit = visual.unit ? (visual.unit === "%" ? " %" : ` ${visual.unit}`) : "";
      return (
        <motion.figure {...appear(delay)} className="space-y-2.5">
          {visual.bars.map((b, i) => (
            <div key={`${b.label}-${i}`}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-[14px]">
                <span className={b.highlight ? "font-bold text-ink" : "text-ink-soft"}>
                  <InlineMarkdown text={b.label} />
                </span>
                <span className="font-display font-extrabold tabular-nums" style={{ color: b.highlight ? "var(--color-coral-dark)" : accent }}>
                  {b.value.toLocaleString("fr-FR")}
                  {unit}
                </span>
              </div>
              <div className="h-3.5 overflow-hidden rounded-full bg-line">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: b.highlight ? "var(--color-coral)" : accent }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(1.5, (b.value / max) * 100)}%` }}
                  transition={{ delay: delay + 0.15 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          ))}
          {visual.caption && <figcaption className="pt-1 text-center text-sm font-semibold text-muted-ink"><InlineMarkdown text={visual.caption} /></figcaption>}
        </motion.figure>
      );
    }

    case "table":
      return (
        <motion.figure {...appear(delay)}>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-[14px]">
              <thead>
                <tr style={{ background: `color-mix(in srgb, ${accent} 12%, white)` }}>
                  {visual.columns.map((c, i) => (
                    <th key={i} scope="col" className="px-3 py-2.5 font-display text-[13px] font-extrabold" style={{ color: `color-mix(in srgb, ${accent} 75%, #1D1B33)` }}>
                      {c || <span className="sr-only">(vide)</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visual.rows.map((row, ri) => (
                  <motion.tr
                    key={ri}
                    className="border-t border-line bg-card"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: delay + 0.15 + ri * 0.12 }}
                  >
                    {row.map((cell, ci) =>
                      ci === 0 ? (
                        <th key={ci} scope="row" className="px-3 py-2.5 font-semibold text-ink">
                          <InlineMarkdown text={cell} />
                        </th>
                      ) : (
                        <td key={ci} className="px-3 py-2.5 text-ink-soft">
                          <InlineMarkdown text={cell} />
                        </td>
                      ),
                    )}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {visual.caption && <figcaption className="mt-2 text-center text-sm font-semibold text-muted-ink"><InlineMarkdown text={visual.caption} /></figcaption>}
        </motion.figure>
      );
  }
}

/** Steps with animated arrows: vertical on phones, horizontal on wider screens. */
function Flow({
  steps,
  cycle,
  accent,
  delay,
}: {
  steps: { emoji: string; label: string }[];
  cycle?: boolean;
  accent: string;
  delay: number;
}) {
  return (
    <motion.figure {...appear(delay)} aria-label={`Étapes : ${steps.map((s) => s.label).join(", puis ")}${cycle ? ", et on recommence" : ""}`}>
      <ol className="flex flex-col items-stretch gap-1 sm:flex-row sm:items-start sm:gap-0">
        {steps.map((st, i) => (
          <li key={`${st.label}-${i}`} className="flex flex-col items-center sm:flex-1 sm:flex-row sm:items-start">
            <motion.div
              className="flex w-full items-center gap-3 rounded-2xl border-2 bg-card px-3 py-2 sm:flex-col sm:gap-1.5 sm:border-0 sm:bg-transparent sm:px-1 sm:py-0 sm:text-center"
              style={{ borderColor: `color-mix(in srgb, ${accent} 25%, white)` }}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.1 + i * 0.18, type: "spring", stiffness: 300, damping: 18 }}
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[22px]"
                style={{ background: `color-mix(in srgb, ${accent} 12%, white)` }}
                aria-hidden
              >
                {st.emoji}
              </span>
              <span className="text-[14px] font-semibold leading-snug text-ink">
                <InlineMarkdown text={st.label} />
              </span>
            </motion.div>
            {i < steps.length - 1 && (
              <motion.span
                aria-hidden
                className="flex h-6 items-center justify-center font-bold sm:mt-3 sm:h-auto sm:w-5 sm:shrink-0"
                style={{ color: accent }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0.5, 1] }}
                transition={{ delay: delay + 0.2 + i * 0.18, duration: 0.8 }}
              >
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </motion.span>
            )}
          </li>
        ))}
      </ol>
      {cycle && (
        <motion.p
          className="mt-2 flex items-center justify-center gap-1.5 text-sm font-bold"
          style={{ color: accent }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2 + steps.length * 0.18 }}
        >
          <motion.span aria-hidden className="inline-block" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
            ↻
          </motion.span>
          Et on recommence
        </motion.p>
      )}
    </motion.figure>
  );
}
