"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { useMemo, useState } from "react";
import { seededShuffle } from "@/lib/shuffle";
import type { QuestionOf, QuestionProps } from "./types";

const PAIR_COLORS = ["#3B4BDB", "#FF7A59", "#22A06B", "#B7791F", "#6B46C1", "#0F9D8A"];

/** Tap a left item, then a right item, to link them. Pairs are numbered (not only colored). */
export function Match({ question, seed, accent, revealed, onAnswerChange }: QuestionProps<QuestionOf<"match">>) {
  const rights = useMemo(
    () => seededShuffle(question.pairs.map((p, i) => ({ text: p.right, index: i })), `${seed}-${question.id}`),
    [question, seed],
  );
  // pairs[leftIndex] = rightIndex (original index)
  const [pairs, setPairs] = useState<Record<number, number>>({});
  const [activeLeft, setActiveLeft] = useState<number | null>(null);

  const report = (next: Record<number, number>) => {
    const complete = Object.keys(next).length === question.pairs.length;
    onAnswerChange(complete ? question.pairs.every((_, i) => next[i] === i) : null);
  };

  const clickLeft = (i: number) => {
    if (revealed) return;
    if (pairs[i] !== undefined) {
      const next = { ...pairs };
      delete next[i];
      setPairs(next);
      setActiveLeft(i);
      report(next);
      return;
    }
    setActiveLeft(i);
  };

  const clickRight = (r: number) => {
    if (revealed || activeLeft === null) return;
    const next = { ...pairs };
    for (const [l, rr] of Object.entries(next)) if (rr === r) delete next[Number(l)];
    next[activeLeft] = r;
    setPairs(next);
    // Auto-select the next unpaired left item.
    const nextLeft = question.pairs.findIndex((_, i) => next[i] === undefined);
    setActiveLeft(nextLeft >= 0 ? nextLeft : null);
    report(next);
  };

  // Pair number = order of the left item (1-based).
  const leftOfRight = (r: number) => {
    const entry = Object.entries(pairs).find(([, rr]) => rr === r);
    return entry ? Number(entry[0]) : null;
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-ink">Touche un élément à gauche, puis sa correspondance à droite.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2.5">
          {question.pairs.map((p, i) => {
            const paired = pairs[i] !== undefined;
            const ok = revealed ? pairs[i] === i : null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => clickLeft(i)}
                disabled={revealed}
                aria-pressed={activeLeft === i}
                className="relative flex min-h-[64px] w-full items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-[14px] font-semibold leading-snug transition"
                style={tileStyle({ active: activeLeft === i, paired, ok, color: PAIR_COLORS[i % PAIR_COLORS.length], accent })}
              >
                {paired && <PairBadge n={i + 1} color={PAIR_COLORS[i % PAIR_COLORS.length]} />}
                <span><InlineMarkdown text={p.left} /></span>
              </button>
            );
          })}
        </div>
        <div className="space-y-2.5">
          {rights.map((r) => {
            const l = leftOfRight(r.index);
            const ok = revealed && l !== null ? l === r.index : null;
            return (
              <button
                key={r.index}
                type="button"
                onClick={() => clickRight(r.index)}
                disabled={revealed}
                className="relative flex min-h-[64px] w-full items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-[13.5px] leading-snug transition"
                style={tileStyle({ active: false, paired: l !== null, ok, color: l !== null ? PAIR_COLORS[l % PAIR_COLORS.length] : accent, accent, armed: activeLeft !== null })}
              >
                {l !== null && <PairBadge n={l + 1} color={PAIR_COLORS[l % PAIR_COLORS.length]} />}
                <span><InlineMarkdown text={r.text} /></span>
              </button>
            );
          })}
        </div>
      </div>
      {revealed && question.pairs.some((_, i) => pairs[i] !== i) && (
        <div className="rounded-2xl bg-paper-deep p-3 text-sm">
          <p className="mb-1 font-bold">Les bonnes paires :</p>
          <ul className="space-y-1">
            {question.pairs.map((p, i) => (
              <li key={i}>
                <span className="font-semibold"><InlineMarkdown text={p.left} /></span> → <InlineMarkdown text={p.right} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PairBadge({ n, color }: { n: number; color: string }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold text-white" style={{ background: color }}>
      {n}
    </span>
  );
}

function tileStyle({
  active,
  paired,
  ok,
  color,
  accent,
  armed,
}: {
  active: boolean;
  paired: boolean;
  ok: boolean | null;
  color: string;
  accent: string;
  armed?: boolean;
}) {
  if (ok === true) return { borderColor: "var(--color-success)", background: "var(--color-success-soft)" };
  if (ok === false) return { borderColor: "var(--color-error)", background: "var(--color-error-soft)" };
  if (active) return { borderColor: accent, background: `color-mix(in srgb, ${accent} 12%, white)`, boxShadow: `0 0 0 3px color-mix(in srgb, ${accent} 25%, transparent)` };
  if (paired) return { borderColor: color, background: `color-mix(in srgb, ${color} 8%, white)` };
  return { borderColor: "var(--color-line)", background: "var(--color-card)", borderStyle: armed ? "dashed" : "solid" };
}
