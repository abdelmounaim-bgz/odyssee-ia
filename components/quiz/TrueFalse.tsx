"use client";

import { useState } from "react";
import { OptionButton } from "./Mcq";
import type { QuestionOf, QuestionProps } from "./types";

export function TrueFalse({ question, accent, revealed, onAnswerChange }: QuestionProps<QuestionOf<"truefalse">>) {
  const [selected, setSelected] = useState<boolean | null>(null);

  return (
    <div role="radiogroup" aria-label={question.prompt} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {[true, false].map((value) => {
        const isSelected = selected === value;
        const isAnswer = question.answer === value;
        const state = revealed ? (isAnswer ? "correct" : isSelected ? "wrong" : "idle") : isSelected ? "selected" : "idle";
        return (
          <OptionButton
            key={String(value)}
            label={value ? "V" : "F"}
            text={value ? "Vrai" : "Faux"}
            state={state}
            checked={isSelected}
            accent={accent}
            disabled={revealed}
            onClick={() => {
              setSelected(value);
              onAnswerChange(value === question.answer);
            }}
          />
        );
      })}
    </div>
  );
}
