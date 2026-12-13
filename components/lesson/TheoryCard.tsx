"use client";

import { motion, type PanInfo } from "motion/react";
import { useEffect } from "react";
import type { TheoryCard as TheoryCardData } from "@/content/schema";
import { NovaSays, SpeakerIcon } from "@/components/mascot/Nova";
import { Markdown } from "@/components/ui/Markdown";
import { playSound } from "@/lib/sound";
import { speak, stopSpeaking, useIsSpeaking, useVoiceAvailable, useVoiceState } from "@/lib/voice";
import { VisualRenderer } from "./VisualRenderer";

interface TheoryCardProps {
  card: TheoryCardData;
  lessonId: string;
  index: number;
  total: number;
  accent: string;
  direction: 1 | -1;
  onNext: () => void;
  onPrev: () => void;
  /** Hold Nova's voice (e.g. while the lesson intro is on screen). */
  quiet?: boolean;
}

const SWIPE = 80;

export function TheoryCard({ card, lessonId, index, total, accent, direction, onNext, onPrev, quiet }: TheoryCardProps) {
  const readId = `read-${lessonId}-${card.id}`;
  const reading = useIsSpeaking(readId);
  const canSpeak = useVoiceAvailable();

  // Stop reading the card aloud when leaving it.
  useEffect(
    () => () => {
      if (useVoiceState.getState().speakingId === readId) stopSpeaking();
    },
    [readId],
  );

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE || info.velocity.x < -500) {
      playSound("whoosh");
      onNext();
    } else if ((info.offset.x > SWIPE || info.velocity.x > 500) && index > 0) {
      playSound("whoosh");
      onPrev();
    }
  };

  const listen = () => {
    if (reading) {
      stopSpeaking();
      return;
    }
    playSound("tap");
    speak(readId, `${card.title}. ${card.body}`);
  };

  const paragraphs = card.body.split(/\n{2,}/);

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
      {card.mascot && (
        <NovaSays
          mood={card.mascot.mood}
          line={card.mascot.line}
          size={card.mascot.line ? 64 : 56}
          voiceId={card.mascot.line ? `nova-${lessonId}-${card.id}` : undefined}
          autoSpeak={!quiet}
        />
      )}

      <div
        className="rounded-[var(--radius-xl2)] border bg-card p-5 shadow-soft transition-colors sm:p-6"
        style={{ borderColor: reading ? accent : "var(--color-line)" }}
      >
        <div className="mb-1 flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
            {index + 1} / {total}
          </p>
          {canSpeak && (
            <button
              type="button"
              onClick={listen}
              aria-pressed={reading}
              className="flex h-8 items-center gap-1.5 rounded-full border-2 px-3 text-xs font-bold uppercase tracking-wide transition"
              style={{
                borderColor: reading ? accent : "var(--color-line)",
                background: reading ? `color-mix(in srgb, ${accent} 10%, white)` : "var(--color-card)",
                color: reading ? accent : "var(--color-ink-soft)",
              }}
            >
              <SpeakerIcon active={reading} size={15} />
              {reading ? "Stop" : "Écouter"}
            </button>
          )}
        </div>
        <motion.h2
          className="text-2xl font-extrabold leading-tight sm:text-[26px]"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          {card.title}
        </motion.h2>
        <div className="mt-3 space-y-3 text-[16.5px] leading-relaxed text-ink-soft">
          {paragraphs.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 + i * 0.12, duration: 0.35 }}
            >
              <Markdown text={p} />
            </motion.div>
          ))}
        </div>
        {card.visual && (
          <div className="mt-5">
            <VisualRenderer visual={card.visual} accent={accent} delay={0.3 + paragraphs.length * 0.12} />
          </div>
        )}
      </div>
    </motion.article>
  );
}
