"use client";

import { motion, type PanInfo } from "motion/react";
import type { TheoryCard as TheoryCardData } from "@/content/schema";
import { NovaSays } from "@/components/mascot/Nova";
import { Markdown } from "@/components/ui/Markdown";
import { VisualRenderer } from "./VisualRenderer";

interface TheoryCardProps {
  card: TheoryCardData;
  index: number;
  total: number;
  accent: string;
  direction: 1 | -1;
  onNext: () => void;
  onPrev: () => void;
}

const SWIPE = 80;

export function TheoryCard({ card, index, total, accent, direction, onNext, onPrev }: TheoryCardProps) {
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE || info.velocity.x < -500) onNext();
    else if ((info.offset.x > SWIPE || info.velocity.x > 500) && index > 0) onPrev();
  };

  return (
    <motion.article
      key={card.id}
      custom={direction}
      initial={{ opacity: 0, x: direction * 48 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: direction * -48 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.18}
      dragDirectionLock
      onDragEnd={onDragEnd}
      className="touch-pan-y space-y-5"
      aria-roledescription="carte"
      aria-label={`Carte ${index + 1} sur ${total}`}
    >
      {card.mascot && <NovaSays mood={card.mascot.mood} line={card.mascot.line} size={card.mascot.line ? 64 : 56} />}

      <div className="rounded-[var(--radius-xl2)] border border-line bg-card p-5 shadow-soft sm:p-6">
        <p className="mb-1 text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
          {index + 1} / {total}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight sm:text-[26px]">{card.title}</h2>
        <Markdown text={card.body} className="mt-3 text-[16.5px] leading-relaxed text-ink-soft" />
        {card.visual && (
          <div className="mt-5">
            <VisualRenderer visual={card.visual} accent={accent} />
          </div>
        )}
      </div>
    </motion.article>
  );
}
