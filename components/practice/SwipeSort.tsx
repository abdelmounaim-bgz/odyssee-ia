"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SwipeSort as SwipeSortData } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { seededShuffle } from "@/lib/shuffle";
import { feedback as sfx, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Card = SwipeSortData["cards"][number];
interface QueueEntry {
  id: string;
  attempt: number;
}

const THRESHOLD = 100;

export function SwipeSort({ practice, seed, accent, onSolved, onProgress }: PracticeProps<SwipeSortData>) {
  const cards = useMemo(() => new Map(practice.cards.map((c) => [c.id, c])), [practice.cards]);
  const [queue, setQueue] = useState<QueueEntry[]>(() =>
    seededShuffle(practice.cards, seed).map((c) => ({ id: c.id, attempt: 0 })),
  );
  const [feedback, setFeedback] = useState<{ card: Card; correct: boolean } | null>(null);
  const [exitDir, setExitDir] = useState<-1 | 1>(1);
  const [sorted, setSorted] = useState(0);
  const total = practice.cards.length;
  const rootRef = useRef<HTMLDivElement>(null);

  // Move keyboard focus to the "next" button when feedback appears.
  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => rootRef.current?.querySelector<HTMLElement>("[data-focus-next]")?.focus(), 350);
    return () => window.clearTimeout(t);
  }, [feedback]);

  const choose = (side: "left" | "right") => {
    if (feedback || queue.length === 0) return;
    const [top, ...rest] = queue;
    const card = cards.get(top.id)!;
    const correct = card.answer === side;
    setExitDir(side === "left" ? -1 : 1);
    playSound("whoosh");
    window.setTimeout(() => (correct ? sfx.correct() : sfx.wrong()), 140);
    setQueue(correct ? rest : [...rest, { id: top.id, attempt: top.attempt + 1 }]);
    if (correct) {
      setSorted((s) => s + 1);
      onProgress?.((sorted + 1) / total);
    }
    setFeedback({ card, correct });
  };

  const next = () => {
    setFeedback(null);
    if (queue.length === 0) onSolved();
  };

  // Keyboard: ← / → to sort the top card.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (feedback) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea")) return;
      if (e.key === "ArrowLeft") choose("left");
      if (e.key === "ArrowRight") choose("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const visible = queue.slice(0, 2);

  return (
    <div ref={rootRef} className="space-y-5">
      <ProgressBar value={sorted / total} color={accent} height={10} label="Cartes classées" />

      <div className="relative mx-auto h-[250px] w-full max-w-[340px]">
        <AnimatePresence custom={exitDir}>
          {visible
            .map((entry, i) => (
              <SwipeCard
                key={`${entry.id}-${entry.attempt}`}
                card={cards.get(entry.id)!}
                isTop={i === 0}
                disabled={Boolean(feedback)}
                leftLabel={practice.leftLabel}
                rightLabel={practice.rightLabel}
                accent={accent}
                onChoose={choose}
              />
            ))
            .reverse()}
        </AnimatePresence>
        {queue.length === 0 && !feedback && (
          <p className="absolute inset-0 flex items-center justify-center text-muted-ink">Toutes les cartes sont classées !</p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {feedback ? (
          <Feedback key={`fb-${feedback.card.id}-${sorted}-${queue.length}`} correct={feedback.correct} action={
            <Button block onClick={next} data-focus-next>
              {queue.length === 0 ? "Terminer" : "Carte suivante"}
            </Button>
          }>
            {feedback.correct ? null : (
              <p className="mb-1 font-semibold">
                Réponse : {feedback.card.answer === "left" ? practice.leftLabel : practice.rightLabel}. La carte reviendra à la fin.
              </p>
            )}
            <InlineMarkdown text={feedback.card.feedback} />
          </Feedback>
        ) : (
          <motion.div key="buttons" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-3">
            <Button silent variant="secondary" size="lg" onClick={() => choose("left")} disabled={queue.length === 0}>
              <ArrowLeftIcon size={20} /> {practice.leftLabel}
            </Button>
            <Button silent size="lg" onClick={() => choose("right")} disabled={queue.length === 0} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
              {practice.rightLabel} <ArrowRightIcon size={20} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="text-center text-xs text-muted-ink">Astuce : tu peux aussi faire glisser la carte, ou utiliser les flèches du clavier.</p>
    </div>
  );
}

function SwipeCard({
  card,
  isTop,
  disabled,
  leftLabel,
  rightLabel,
  accent,
  onChoose,
}: {
  card: Card;
  isTop: boolean;
  disabled: boolean;
  leftLabel: string;
  rightLabel: string;
  accent: string;
  onChoose: (side: "left" | "right") => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const rightOpacity = useTransform(x, [20, 110], [0, 1]);
  const leftOpacity = useTransform(x, [-110, -20], [1, 0]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > THRESHOLD || info.velocity.x > 600) onChoose("right");
    else if (info.offset.x < -THRESHOLD || info.velocity.x < -600) onChoose("left");
  };

  return (
    <motion.div
      className="absolute inset-0 flex touch-pan-y select-none flex-col items-center justify-center gap-4 rounded-[var(--radius-xl2)] border-2 border-line bg-card p-6 text-center shadow-lift"
      style={{ x, rotate, zIndex: isTop ? 2 : 1, cursor: isTop && !disabled ? "grab" : "default" }}
      initial={{ scale: 0.92, y: 14, opacity: 0 }}
      animate={{ scale: isTop ? 1 : 0.94, y: isTop ? 0 : 14, opacity: 1 }}
      variants={{
        exit: (dir: number) => ({ x: dir * 420, rotate: dir * 18, opacity: 0, transition: { duration: 0.32 } }),
      }}
      exit="exit"
      drag={isTop && !disabled ? "x" : false}
      dragSnapToOrigin
      dragElastic={0.7}
      onDragEnd={onDragEnd}
      whileDrag={{ cursor: "grabbing" }}
      aria-hidden={!isTop}
    >
      {card.emoji && <span className="text-5xl" aria-hidden>{card.emoji}</span>}
      <p className="font-display text-xl font-bold leading-snug"><InlineMarkdown text={card.text} /></p>
      {isTop && (
        <>
          <motion.span
            style={{ opacity: rightOpacity, color: accent, borderColor: accent }}
            className="absolute right-4 top-4 rotate-6 rounded-xl border-[3px] px-2 py-0.5 font-display text-sm font-extrabold uppercase"
            aria-hidden
          >
            {rightLabel}
          </motion.span>
          <motion.span
            style={{ opacity: leftOpacity }}
            className="absolute left-4 top-4 -rotate-6 rounded-xl border-[3px] border-ink-soft px-2 py-0.5 font-display text-sm font-extrabold uppercase text-ink-soft"
            aria-hidden
          >
            {leftLabel}
          </motion.span>
        </>
      )}
    </motion.div>
  );
}
