"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { SliderExplorer as SliderExplorerData } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { InlineMarkdown } from "@/components/ui/Markdown";
import { feedback as sfx, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

const MOOD = {
  good: { label: "Bon équilibre", emoji: "👍", color: "var(--color-success)", text: "var(--color-success-dark)", bg: "var(--color-success-soft)" },
  warning: { label: "Attention", emoji: "⚠️", color: "#E0A23B", text: "#8A5B00", bg: "#FFF4DA" },
  bad: { label: "Problème", emoji: "⛔", color: "var(--color-error)", text: "var(--color-error-dark)", bg: "var(--color-error-soft)" },
} as const;

const fmt = (n: number) => n.toLocaleString("fr-FR");

/** Discrete slider: explore every state, then place the slider on the right answer. */
export function SliderExplorer({ practice, accent, onSolved, onProgress }: PracticeProps<SliderExplorerData>) {
  const states = practice.states;
  const [index, setIndex] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const [result, setResult] = useState<{ correct: boolean; n: number } | null>(null);
  const [solved, setSolved] = useState(false);

  const allVisited = visited.length === states.length;
  const state = states[index];
  const mood = state.mood ? MOOD[state.mood] : null;
  const pct = (index / (states.length - 1)) * 100;

  const go = (i: number) => {
    if (solved || i === index) return;
    setIndex(i);
    setResult(null);
    if (!visited.includes(i)) {
      const next = [...visited, i];
      setVisited(next);
      onProgress?.((next.length / states.length) * 0.6);
      playSound(next.length === states.length ? "unlock" : "pop");
    } else playSound("tick");
  };

  const validate = () => {
    const correct = index === practice.question.correctState;
    setResult((r) => ({ correct, n: (r?.n ?? 0) + 1 }));
    if (correct) {
      sfx.correct();
      setSolved(true);
      onSolved();
    } else sfx.wrong();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-ink">
        <span>{practice.sliderLabel}</span>
        <span style={{ color: allVisited ? "var(--color-success-dark)" : undefined }}>
          États explorés : {visited.length}/{states.length}
        </span>
      </div>

      {/* Slider */}
      <div className="rounded-[var(--radius-xl2)] border border-line bg-card px-4 pb-3 pt-5 shadow-soft">
        <input
          type="range"
          className="range"
          min={0}
          max={states.length - 1}
          step={1}
          value={index}
          disabled={solved}
          onChange={(e) => go(Number(e.target.value))}
          aria-label={practice.sliderLabel}
          aria-valuetext={`${state.value} : ${state.title}`}
          style={{
            ["--thumb" as string]: accent,
            ["--track" as string]: `linear-gradient(to right, ${accent} ${pct}%, var(--color-line) ${pct}%)`,
          }}
        />
        <div className="mt-2 flex justify-between gap-1">
          {states.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              disabled={solved}
              aria-label={`${s.value}${visited.includes(i) ? " (exploré)" : ""}`}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1 text-center"
            >
              <span
                className="h-2 w-2 rounded-full transition-colors"
                style={{ background: i === index ? accent : visited.includes(i) ? `color-mix(in srgb, ${accent} 45%, white)` : "var(--color-line)" }}
                aria-hidden
              />
              <span className={`text-[12px] leading-tight ${i === index ? "font-extrabold text-ink" : "font-semibold text-muted-ink"}`}>{s.value}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Current state */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="rounded-[var(--radius-xl2)] border-2 bg-card p-4 shadow-soft"
          style={{ borderColor: mood ? mood.color : "var(--color-line)" }}
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-extrabold leading-snug">
              <InlineMarkdown text={state.title} />
            </h3>
            {mood && (
              <motion.span
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold"
                style={{ background: mood.bg, color: mood.text }}
              >
                <span aria-hidden>{mood.emoji}</span> {mood.label}
              </motion.span>
            )}
          </div>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
            <InlineMarkdown text={state.description} />
          </p>
          {state.metrics && state.metrics.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {state.metrics.map((m, mi) => {
                const ratio = Math.min(1, m.value / m.max);
                const unit = m.unit ? (m.unit === "%" ? " %" : ` ${m.unit}`) : "";
                return (
                  <div key={m.label}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span className="font-semibold text-ink-soft">{m.label}</span>
                      <span className="font-display font-extrabold tabular-nums">
                        {fmt(m.value)}
                        {unit}
                        {!unit && <span className="font-sans text-xs font-semibold text-muted-ink"> / {fmt(m.max)}</span>}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: mi === 0 ? accent : "var(--color-coral)" }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(2, ratio * 100)}%` }}
                        transition={{ delay: 0.1 + mi * 0.08, type: "spring", stiffness: 120, damping: 18 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {!allVisited && (
        <p className="text-center text-sm font-semibold text-muted-ink">
          Fais glisser le curseur pour explorer tous les états ({states.length - visited.length} restant{states.length - visited.length > 1 ? "s" : ""}).
        </p>
      )}

      {/* Question, once every state was explored */}
      <AnimatePresence>
        {allVisited && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="space-y-3 rounded-[var(--radius-xl2)] border-2 border-dashed p-4"
            style={{ borderColor: `color-mix(in srgb, ${accent} 45%, white)` }}
          >
            <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: accent }}>
              À toi de trancher
            </p>
            <p className="font-display text-[17px] font-bold leading-snug">
              <InlineMarkdown text={practice.question.prompt} />
            </p>
            {!solved && <p className="text-sm text-ink-soft">Place le curseur sur le bon état, puis valide.</p>}
            <AnimatePresence mode="wait">
              {result && (
                <Feedback key={`r-${result.n}`} correct={result.correct} title={result.correct ? "Exactement !" : "Pas cet état-là…"}>
                  {result.correct ? <InlineMarkdown text={practice.question.feedback} /> : "Relis les descriptions et essaie un autre réglage."}
                </Feedback>
              )}
            </AnimatePresence>
            {!solved && (
              <Button silent block size="lg" onClick={validate} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
                Valider « {state.value} »
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
