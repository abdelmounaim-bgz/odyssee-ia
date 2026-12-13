"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { Reorder, useDragControls } from "motion/react";
import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon, GripIcon } from "@/components/ui/Icons";
import { seededDerange } from "@/lib/shuffle";
import type { QuestionOf, QuestionProps } from "./types";

/** Put items in the right order (drag or up/down buttons). Correct order = order in the JSON. */
export function Order({ question, seed, accent, revealed, onAnswerChange }: QuestionProps<QuestionOf<"order">>) {
  const [order, setOrder] = useState<number[]>(() =>
    seededDerange(
      question.items.map((_, i) => i),
      `${seed}-${question.id}`,
    ),
  );

  const update = (next: number[]) => {
    if (revealed) return;
    setOrder(next);
    onAnswerChange(next.every((v, i) => v === i));
  };

  const move = (pos: number, delta: -1 | 1) => {
    const target = pos + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[pos], next[target]] = [next[target], next[pos]];
    update(next);
  };

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={order} onReorder={update} className="space-y-2">
        {order.map((itemIndex, pos) => (
          <OrderItem
            key={itemIndex}
            value={itemIndex}
            text={question.items[itemIndex]}
            pos={pos}
            count={order.length}
            accent={accent}
            status={revealed ? (itemIndex === pos ? "correct" : "wrong") : "idle"}
            disabled={revealed}
            onMove={move}
          />
        ))}
      </Reorder.Group>
      {revealed && order.some((v, i) => v !== i) && (
        <div className="rounded-2xl bg-paper-deep p-3 text-sm">
          <p className="mb-1 font-bold">Le bon ordre :</p>
          <ol className="list-decimal space-y-0.5 pl-5">
            {question.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function OrderItem({
  value,
  text,
  pos,
  count,
  accent,
  status,
  disabled,
  onMove,
}: {
  value: number;
  text: string;
  pos: number;
  count: number;
  accent: string;
  status: "idle" | "correct" | "wrong";
  disabled: boolean;
  onMove: (pos: number, delta: -1 | 1) => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={value}
      dragListener={false}
      dragControls={controls}
      className="flex items-center gap-2 rounded-2xl border-2 bg-card py-1.5 pl-1 pr-2 shadow-[0_3px_0_var(--color-line)]"
      style={{
        borderColor: status === "correct" ? "var(--color-success)" : status === "wrong" ? "var(--color-error)" : "var(--color-line)",
        background: status === "correct" ? "var(--color-success-soft)" : status === "wrong" ? "var(--color-error-soft)" : undefined,
      }}
      whileDrag={{ scale: 1.03, boxShadow: "0 16px 40px rgb(29 27 51 / 0.18)", zIndex: 20 }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        disabled={disabled}
        onPointerDown={(e) => !disabled && controls.start(e)}
        className="flex h-10 w-8 shrink-0 cursor-grab touch-none items-center justify-center text-muted active:cursor-grabbing"
      >
        <GripIcon size={18} />
      </button>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-paper-deep font-display text-sm font-extrabold text-muted-ink">
        {pos + 1}
      </span>
      <span className="flex-1 py-1.5 text-[15px] font-medium leading-snug">
        <InlineMarkdown text={text} />
        {status === "correct" && <span className="sr-only"> (bien placé)</span>}
        {status === "wrong" && <span className="sr-only"> (mal placé)</span>}
      </span>
      {!disabled && (
        <span className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => onMove(pos, -1)}
            disabled={pos === 0}
            aria-label={`Monter « ${text} »`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-line disabled:opacity-30"
            style={{ color: accent }}
          >
            <ChevronUpIcon size={18} />
          </button>
          <button
            type="button"
            onClick={() => onMove(pos, 1)}
            disabled={pos === count - 1}
            aria-label={`Descendre « ${text} »`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-line disabled:opacity-30"
            style={{ color: accent }}
          >
            <ChevronDownIcon size={18} />
          </button>
        </span>
      )}
    </Reorder.Item>
  );
}
