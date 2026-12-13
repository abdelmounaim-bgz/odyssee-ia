"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { useState } from "react";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import type { QuestionOf, QuestionProps } from "./types";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function Mcq({ question, accent, revealed, onAnswerChange }: QuestionProps<QuestionOf<"mcq">>) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div role="radiogroup" aria-label={question.prompt} className="space-y-2.5">
      {question.options.map((opt, i) => {
        const isSelected = selected === i;
        const isAnswer = question.answer === i;
        const state = revealed ? (isAnswer ? "correct" : isSelected ? "wrong" : "idle") : isSelected ? "selected" : "idle";
        return (
          <OptionButton
            key={i}
            label={LETTERS[i]}
            text={opt}
            state={state}
            checked={isSelected}
            accent={accent}
            disabled={revealed}
            onClick={() => {
              setSelected(i);
              onAnswerChange(i === question.answer);
            }}
          />
        );
      })}
    </div>
  );
}

export function OptionButton({
  label,
  text,
  state,
  checked,
  accent,
  disabled,
  onClick,
}: {
  label: string;
  text: string;
  state: "idle" | "selected" | "correct" | "wrong";
  checked: boolean;
  accent: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const styles: Record<typeof state, { border: string; bg: string; edge: string }> = {
    idle: { border: "var(--color-line)", bg: "var(--color-card)", edge: "var(--color-line)" },
    selected: { border: accent, bg: `color-mix(in srgb, ${accent} 10%, white)`, edge: `color-mix(in srgb, ${accent} 55%, white)` },
    correct: { border: "var(--color-success)", bg: "var(--color-success-soft)", edge: "color-mix(in srgb, #22A06B 55%, white)" },
    wrong: { border: "var(--color-error)", bg: "var(--color-error-soft)", edge: "color-mix(in srgb, #E5484D 55%, white)" },
  };
  const s = styles[state];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[15.5px] font-medium leading-snug transition-[transform,box-shadow,background] duration-100 active:translate-y-[3px] disabled:cursor-default disabled:active:translate-y-0"
      style={{ borderColor: s.border, background: s.bg, boxShadow: `0 3px 0 ${s.edge}` }}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 font-display text-sm font-extrabold"
        style={{
          borderColor: s.border,
          color: state === "idle" ? "var(--color-muted-ink)" : state === "selected" ? accent : "#fff",
          background: state === "correct" ? "var(--color-success)" : state === "wrong" ? "var(--color-error)" : "transparent",
        }}
        aria-hidden
      >
        {state === "correct" ? <CheckIcon size={16} strokeWidth={3} /> : state === "wrong" ? <CloseIcon size={14} strokeWidth={3} /> : label}
      </span>
      <span className="flex-1">
        <InlineMarkdown text={text} />
      </span>
      {state === "correct" && <span className="sr-only">(bonne réponse)</span>}
      {state === "wrong" && <span className="sr-only">(ta réponse, incorrecte)</span>}
    </button>
  );
}
