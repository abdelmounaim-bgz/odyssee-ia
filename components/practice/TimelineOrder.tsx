"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import { useMemo, useState } from "react";
import type { TimelineOrder as TimelineOrderData } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CloseIcon, GripIcon } from "@/components/ui/Icons";
import { seededDerange } from "@/lib/shuffle";
import { feedback as sfx, haptic, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Event = TimelineOrderData["events"][number];

export function TimelineOrder({ practice, seed, accent, onSolved, onProgress }: PracticeProps<TimelineOrderData>) {
  const events = useMemo(() => new Map(practice.events.map((e) => [e.id, e])), [practice.events]);
  const [order, setOrder] = useState<string[]>(() => seededDerange(practice.events, seed).map((e) => e.id));
  const [checked, setChecked] = useState<Record<string, boolean> | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);

  const reorder = (next: string[]) => {
    if (solved) return;
    setOrder(next);
    setChecked(null);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    playSound("tap");
    reorder(next);
  };

  const verify = () => {
    const result: Record<string, boolean> = {};
    order.forEach((id, i) => (result[id] = practice.events[i].id === id));
    const correctCount = Object.values(result).filter(Boolean).length;
    setChecked(result);
    setAttempts((a) => a + 1);
    if (correctCount < order.length) sfx.wrong();
    onProgress?.(correctCount / order.length);
    if (correctCount === order.length) {
      haptic("success");
      setSolved(true);
      onSolved();
    }
  };

  const correctCount = checked ? Object.values(checked).filter(Boolean).length : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wider text-muted-ink">
        <span>Plus ancien</span>
        <span aria-hidden>↓</span>
      </div>
      <Reorder.Group axis="y" values={order} onReorder={reorder} className="space-y-2.5">
        {order.map((id, i) => (
          <TimelineItem
            key={id}
            event={events.get(id)!}
            index={i}
            count={order.length}
            accent={accent}
            status={checked ? (checked[id] ? "correct" : "wrong") : "idle"}
            locked={solved}
            onMove={move}
          />
        ))}
      </Reorder.Group>
      <div className="flex items-center justify-between px-1 text-xs font-bold uppercase tracking-wider text-muted-ink">
        <span>Plus récent</span>
      </div>

      <AnimatePresence mode="wait">
        {checked && !solved && (
          <Feedback key={`try-${attempts}`} correct={false} title={`${correctCount} sur ${order.length} bien placés`}>
            Les cartes vertes sont à la bonne place, leur année est révélée. Déplace les autres et vérifie à nouveau.
          </Feedback>
        )}
      </AnimatePresence>

      {!solved && (
        <Button silent block size="lg" onClick={verify} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
          Vérifier
        </Button>
      )}
    </div>
  );
}

function TimelineItem({
  event,
  index,
  count,
  accent,
  status,
  locked,
  onMove,
}: {
  event: Event;
  index: number;
  count: number;
  accent: string;
  status: "idle" | "correct" | "wrong";
  locked: boolean;
  onMove: (index: number, delta: -1 | 1) => void;
}) {
  const controls = useDragControls();
  const showYear = status === "correct" || locked;

  return (
    <Reorder.Item
      value={event.id}
      dragListener={false}
      dragControls={controls}
      className="relative flex items-stretch gap-2 rounded-2xl border-2 bg-card shadow-soft"
      style={{
        borderColor: status === "correct" || locked ? "var(--color-success)" : status === "wrong" ? "var(--color-error)" : "var(--color-line)",
      }}
      whileDrag={{ scale: 1.03, boxShadow: "0 16px 40px rgb(29 27 51 / 0.18)", zIndex: 20 }}
      animate={locked ? { scale: [1, 1.04, 1] } : status === "correct" ? { scale: [1, 1.02, 1] } : undefined}
      transition={{ scale: { duration: 0.4, delay: locked ? index * 0.08 : 0 } }}
    >
      <button
        type="button"
        aria-label={`Déplacer « ${event.title} » en glissant`}
        onPointerDown={(e) => {
          if (locked) return;
          playSound("tap");
          controls.start(e);
        }}
        disabled={locked}
        className="flex w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-l-2xl text-muted active:cursor-grabbing disabled:cursor-default"
        tabIndex={-1}
      >
        <GripIcon size={20} />
      </button>
      <div className="min-w-0 flex-1 py-3">
        <div className="flex items-center gap-2">
          <span
            className="rounded-lg px-2 py-0.5 font-display text-sm font-extrabold tabular-nums"
            style={showYear ? { background: "var(--color-success-soft)", color: "var(--color-success-dark)" } : { background: "var(--color-paper-deep)", color: "var(--color-muted-ink)" }}
          >
            {showYear ? event.year : "????"}
          </span>
          {status === "correct" && (
            <>
              <CheckIcon size={18} className="text-success" />
              <span className="sr-only">Bien placé</span>
            </>
          )}
          {status === "wrong" && (
            <>
              <CloseIcon size={16} className="text-error" />
              <span className="sr-only">Mal placé</span>
            </>
          )}
        </div>
        <p className="mt-1 font-display text-[16px] font-bold leading-snug"><InlineMarkdown text={event.title} /></p>
        <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft"><InlineMarkdown text={event.description} /></p>
      </div>
      {!locked && (
        <div className="flex shrink-0 flex-col justify-center gap-1 pr-2">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label={`Monter « ${event.title} »`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-line text-ink-soft transition hover:border-current disabled:opacity-30"
            style={{ color: accent }}
          >
            <ChevronUpIcon size={18} />
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === count - 1}
            aria-label={`Descendre « ${event.title} »`}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-line text-ink-soft transition hover:border-current disabled:opacity-30"
            style={{ color: accent }}
          >
            <ChevronDownIcon size={18} />
          </button>
        </div>
      )}
    </Reorder.Item>
  );
}
