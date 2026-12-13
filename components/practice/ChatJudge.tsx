"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ChatJudge as ChatJudgeData } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { feedback as sfx, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Answer = "humain" | "machine";

export function ChatJudge({ practice, accent, onSolved, onProgress }: PracticeProps<ChatJudgeData>) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [choice, setChoice] = useState<Answer | null>(null);
  const [score, setScore] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  const conv = practice.conversations[index];
  const total = practice.conversations.length;
  const allShown = shown >= conv.lines.length;
  const typing = !allShown;

  // Reveal the lines one by one, with a typing delay proportional to the text length.
  useEffect(() => {
    if (shown >= conv.lines.length) return;
    const line = conv.lines[shown];
    const base = line.speaker === "juge" ? 500 : 900;
    const delay = reduce ? 250 : Math.min(base + line.text.length * 14, 2200);
    const t = window.setTimeout(() => {
      playSound(line.speaker === "juge" ? "blip" : "message");
      setShown((s) => s + 1);
    }, shown === 0 ? 400 : delay);
    return () => window.clearTimeout(t);
  }, [shown, conv, reduce]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [shown, reduce]);

  const answer = (a: Answer) => {
    if (choice) return;
    setChoice(a);
    if (a === conv.answer) {
      sfx.correct();
      setScore((s) => s + 1);
    } else sfx.wrong();
    onProgress?.((index + 1) / total);
  };

  const next = () => {
    if (index === total - 1) {
      onSolved();
      return;
    }
    setIndex(index + 1);
    setShown(0);
    setChoice(null);
  };

  const nextSpeaker = conv.lines[shown]?.speaker;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-ink">
        <span>
          Conversation {index + 1} / {total}
        </span>
        <span>
          Bonnes réponses : {score}
        </span>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-card shadow-soft">
        <div className="flex items-center gap-3 border-b border-line bg-paper-deep/70 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-lg font-extrabold text-white" aria-hidden>
            ?
          </span>
          <div>
            <p className="font-display font-extrabold leading-tight">L&apos;inconnu</p>
            <p className="text-xs text-muted-ink">{typing ? "est en train d'écrire…" : "Humain ou machine ?"}</p>
          </div>
        </div>
        <div ref={logRef} className="max-h-[340px] min-h-[220px] space-y-2.5 overflow-y-auto px-3 py-4" aria-live="polite" role="log">
          <AnimatePresence initial={false}>
            {conv.lines.slice(0, shown).map((line, i) => (
              <motion.div
                key={`${conv.id}-${i}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${line.speaker === "juge" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug ${
                    line.speaker === "juge" ? "rounded-br-md text-white" : "rounded-bl-md bg-paper-deep text-ink"
                  }`}
                  style={line.speaker === "juge" ? { background: accent } : undefined}
                >
                  <span className="sr-only">{line.speaker === "juge" ? "Le juge : " : "L'inconnu : "}</span>
                  <InlineMarkdown text={line.text} />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {typing && shown > 0 && (
            <div className={`flex ${nextSpeaker === "juge" ? "justify-end" : "justify-start"}`} aria-hidden>
              <div className="flex gap-1 rounded-2xl bg-paper-deep px-4 py-3">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-2 w-2 rounded-full bg-muted"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {typing && (
        <button
          type="button"
          onClick={() => setShown(conv.lines.length)}
          className="mx-auto block text-sm font-semibold text-muted-ink underline underline-offset-4"
        >
          Tout afficher
        </button>
      )}

      <AnimatePresence mode="wait">
        {allShown && !choice && (
          <motion.div key="choice" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
            <p className="text-center font-display font-bold">Ton verdict ?</p>
            <div className="grid grid-cols-2 gap-3">
              <Button silent size="lg" variant="secondary" onClick={() => answer("humain")}>
                <span aria-hidden>🧑</span> Humain
              </Button>
              <Button silent size="lg" variant="secondary" onClick={() => answer("machine")}>
                <span aria-hidden>🤖</span> Machine
              </Button>
            </div>
          </motion.div>
        )}
        {choice && (
          <Feedback
            key={`reveal-${conv.id}`}
            correct={choice === conv.answer}
            title={choice === conv.answer ? "Bien jugé !" : "Raté, c'était trompeur !"}
            action={
              <Button block onClick={next}>
                {index === total - 1 ? "Voir mon bilan" : "Conversation suivante"}
              </Button>
            }
          >
            <InlineMarkdown text={conv.reveal} />
          </Feedback>
        )}
      </AnimatePresence>
    </div>
  );
}
