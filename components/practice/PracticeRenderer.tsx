"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Practice } from "@/content/schema";
import { NovaSays } from "@/components/mascot/Nova";
import { playSound } from "@/lib/sound";
import { Button } from "@/components/ui/Button";
import { Markdown } from "@/components/ui/Markdown";
import { ChatJudge } from "./ChatJudge";
import { DragToBucket } from "./DragToBucket";
import { NeuronPlayground } from "./NeuronPlayground";
import { Scenario } from "./Scenario";
import { SliderExplorer } from "./SliderExplorer";
import { SwipeSort } from "./SwipeSort";
import { TimelineOrder } from "./TimelineOrder";

interface PracticeRendererProps {
  practice: Practice;
  seed: string;
  accent: string;
  onComplete: () => void;
  onProgress?: (fraction: number) => void;
}

/** Practice step: intro + instructions, the interaction (by type), then success + PM takeaway. */
export function PracticeRenderer({ practice, seed, accent, onComplete, onProgress }: PracticeRendererProps) {
  const [solved, setSolved] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  const handleSolved = () => {
    window.setTimeout(() => playSound("solved"), 250);
    setSolved(true);
    onProgress?.(1);
  };

  useEffect(() => {
    if (!solved) return;
    const t = window.setTimeout(() => {
      successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      successRef.current?.focus({ preventScroll: true });
    }, 250);
    return () => window.clearTimeout(t);
  }, [solved]);

  const common = { seed, accent, onSolved: handleSolved, onProgress: (f: number) => onProgress?.(Math.min(f, 0.95)) };

  return (
    <div className="space-y-5">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
          À toi de jouer
        </p>
        <h2 className="text-2xl font-extrabold leading-tight sm:text-[26px]"><InlineMarkdown text={practice.title} /></h2>
        <Markdown text={practice.intro} className="text-[16px] leading-relaxed text-ink-soft" />
        <div className="flex items-start gap-2 rounded-2xl border-2 border-dashed px-4 py-3 text-[15px] font-medium" style={{ borderColor: `color-mix(in srgb, ${accent} 40%, white)` }}>
          <span aria-hidden>👉</span>
          <Markdown text={practice.instructions} />
        </div>
      </header>

      {practice.type === "swipe-sort" && <SwipeSort practice={practice} {...common} />}
      {practice.type === "drag-to-bucket" && <DragToBucket practice={practice} {...common} />}
      {practice.type === "timeline-order" && <TimelineOrder practice={practice} {...common} />}
      {practice.type === "neuron-playground" && <NeuronPlayground practice={practice} {...common} />}
      {practice.type === "chat-judge" && <ChatJudge practice={practice} {...common} />}
      {practice.type === "scenario" && <Scenario practice={practice} {...common} />}
      {practice.type === "slider-explorer" && <SliderExplorer practice={practice} {...common} />}

      <AnimatePresence>
        {solved && (
          <motion.div
            ref={successRef}
            tabIndex={-1}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 260, damping: 26 }}
            className="scroll-mt-28 space-y-4 outline-none"
          >
            <NovaSays mood="celebrating" line={practice.successMessage} size={64} voiceId={`practice-${seed}`} />
            <div className="rounded-[var(--radius-xl2)] border-2 border-coral/30 bg-coral-soft p-5">
              <p className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider text-coral-dark">
                <span aria-hidden>📌</span> À retenir pour ton projet
              </p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink"><InlineMarkdown text={practice.pmTakeaway} /></p>
            </div>
            <Button block size="lg" onClick={onComplete} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
              Continuer vers les exemples
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
