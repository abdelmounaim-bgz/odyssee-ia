"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Scenario as ScenarioData } from "@/content/schema";
import { Nova } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { Burst } from "@/components/ui/Burst";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import { InlineMarkdown } from "@/components/ui/Markdown";
import { feedback as sfx, haptic, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Quality = "best" | "ok" | "bad";

const QUALITY: Record<Quality, { title: string; border: string; bg: string; text: string; icon: string }> = {
  best: { title: "Excellent choix !", border: "var(--color-success)", bg: "var(--color-success-soft)", text: "var(--color-success-dark)", icon: "✓" },
  ok: { title: "Pas mal… mais il y a mieux", border: "#E0A23B", bg: "#FFF4DA", text: "#8A5B00", icon: "~" },
  bad: { title: "Mauvaise pioche", border: "var(--color-error)", bg: "var(--color-error-soft)", text: "var(--color-error-dark)", icon: "✗" },
};

/** Branching decision game: context, then one situation at a time with consequences. */
export function Scenario({ practice, accent, onSolved, onProgress }: PracticeProps<ScenarioData>) {
  const [phase, setPhase] = useState<"context" | "step" | "end">("context");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [tried, setTried] = useState<string[]>([]);
  // First pick quality per step (for stars and summary).
  const [firsts, setFirsts] = useState<Quality[]>([]);

  const steps = practice.steps;
  const step = steps[index];
  const choice = step?.choices.find((c) => c.id === picked);
  const isLast = index === steps.length - 1;
  const stars = firsts.filter((q) => q === "best").length;
  const edge = `color-mix(in srgb, ${accent} 65%, #1D1B33)`;

  const pick = (id: string) => {
    if (picked) return;
    const c = step.choices.find((x) => x.id === id)!;
    setPicked(id);
    setTried((t) => [...t, id]);
    if (firsts.length === index) setFirsts((f) => [...f, c.quality]);
    if (c.quality === "best") sfx.correct();
    else if (c.quality === "ok") {
      playSound("pop");
      haptic("light");
    } else sfx.wrong();
  };

  const retry = () => setPicked(null);

  const next = () => {
    onProgress?.((index + 1) / steps.length);
    if (isLast) {
      playSound("solved");
      setPhase("end");
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setTried([]);
  };

  if (phase === "context") {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="relative overflow-hidden rounded-[var(--radius-xl2)] p-5 text-white shadow-lift" style={{ background: `linear-gradient(135deg, ${edge}, color-mix(in srgb, ${accent} 80%, #1D1B33))` }}>
          <p className="text-xs font-extrabold uppercase tracking-widest text-white">Ta mission</p>
          <p className="mt-2 text-[16.5px] leading-relaxed text-white">
            <InlineMarkdown text={practice.context} />
          </p>
          <p className="mt-3 text-sm font-semibold text-white">
            {steps.length} décision{steps.length > 1 ? "s" : ""} à prendre
          </p>
        </div>
        <Button block size="lg" onClick={() => setPhase("step")} colors={{ face: accent, edge }}>
          Relever le défi
        </Button>
      </motion.div>
    );
  }

  if (phase === "end") {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="rounded-[var(--radius-xl2)] border border-line bg-card p-5 text-center shadow-soft">
          <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: accent }}>
            Bilan de mission
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-1" aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur ${steps.length}`}>
            {steps.map((_, i) => (
              <motion.span
                key={i}
                aria-hidden
                className={`relative ${steps.length > 5 ? "text-[26px]" : "text-4xl"}`}
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2 + i * 0.15, type: "spring", stiffness: 300, damping: 12 }}
                style={{ filter: i < stars ? undefined : "grayscale(1)", opacity: i < stars ? 1 : 0.3 }}
              >
                ⭐{i < stars && <Burst count={6} radius={26} size={5} delay={0.2 + i * 0.15} />}
              </motion.span>
            ))}
          </div>
          <p className="mt-3 font-display text-xl font-extrabold">
            {stars === steps.length ? "Sans faute !" : stars >= steps.length / 2 ? "Belle mission !" : "Mission accomplie"}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {stars} décision{stars > 1 ? "s" : ""} parfaite{stars > 1 ? "s" : ""} du premier coup sur {steps.length}.
          </p>
        </div>
        <ol className="space-y-2">
          {steps.map((s, i) => {
            const q = firsts[i] ?? "best";
            return (
              <li key={s.id} className="flex items-start gap-3 rounded-2xl border border-line bg-card p-3 text-left text-[14px]">
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  style={{ background: QUALITY[q].border }}
                  aria-hidden
                >
                  {QUALITY[q].icon}
                </span>
                <span className="text-ink-soft">
                  <span className="sr-only">{q === "best" ? "Réussie du premier coup : " : "À revoir : "}</span>
                  <InlineMarkdown text={s.situation} />
                </span>
              </li>
            );
          })}
        </ol>
        <Button block size="lg" onClick={onSolved} colors={{ face: accent, edge }}>
          Terminer la mission
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <ol className="flex gap-1.5" aria-label="Décisions">
        {steps.map((s, i) => (
          <li
            key={s.id}
            className="h-2 flex-1 rounded-full transition-colors"
            style={{ background: i < index ? accent : i === index ? `color-mix(in srgb, ${accent} 40%, white)` : "var(--color-line)" }}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="sr-only">Décision {i + 1}</span>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-3"
        >
          <div className="flex items-start gap-3 rounded-[var(--radius-xl2)] border border-line bg-card p-4 shadow-soft">
            <div className="shrink-0">
              <Nova
                mood={!choice ? "thinking" : choice.quality === "best" ? "celebrating" : choice.quality === "ok" ? "surprised" : "sad"}
                size={52}
                label=""
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
                Situation {index + 1} / {steps.length}
              </p>
              <p className="mt-1 text-[16px] font-semibold leading-snug text-ink">
                <InlineMarkdown text={step.situation} />
              </p>
            </div>
          </div>

          <div className="space-y-2.5" role="group" aria-label="Choix possibles">
            {step.choices.map((c) => {
              const isPicked = picked === c.id;
              const wasTried = tried.includes(c.id) && !isPicked;
              const q = QUALITY[c.quality];
              return (
                <motion.button
                  key={c.id}
                  type="button"
                  onClick={() => pick(c.id)}
                  disabled={Boolean(picked) || wasTried}
                  animate={isPicked && c.quality === "bad" ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                  transition={{ duration: 0.4 }}
                  className="relative flex w-full items-start gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-medium leading-snug transition-[background,border-color,opacity] disabled:cursor-default"
                  style={{
                    borderColor: isPicked ? q.border : "var(--color-line)",
                    background: isPicked ? q.bg : "var(--color-card)",
                    boxShadow: isPicked ? "none" : "0 3px 0 var(--color-line)",
                    opacity: wasTried ? 0.45 : picked && !isPicked ? 0.6 : 1,
                  }}
                >
                  <span className="flex-1">
                    <InlineMarkdown text={c.text} />
                  </span>
                  {wasTried && <span className="text-xs font-bold text-muted-ink">Déjà essayé</span>}
                  {isPicked && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white" style={{ background: q.border }} aria-hidden>
                      {c.quality === "best" ? <CheckIcon size={14} strokeWidth={3} /> : c.quality === "bad" ? <CloseIcon size={12} strokeWidth={3} /> : "~"}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {choice && (
              <motion.div
                key={choice.id}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="relative rounded-2xl border-2 p-4"
                style={{ borderColor: QUALITY[choice.quality].border, background: QUALITY[choice.quality].bg }}
              >
                {choice.quality === "best" && <Burst count={10} radius={60} />}
                <p className="font-display text-lg font-extrabold" style={{ color: QUALITY[choice.quality].text }}>
                  {QUALITY[choice.quality].title}
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink">
                  <InlineMarkdown text={choice.consequence} />
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {choice.quality === "bad" ? (
                    <Button block onClick={retry} variant="danger">
                      Réessayer
                    </Button>
                  ) : (
                    <>
                      <Button block onClick={next} variant="success">
                        {isLast ? "Voir le bilan" : "Continuer"}
                      </Button>
                      {choice.quality === "ok" && (
                        <Button block variant="secondary" onClick={retry}>
                          Essayer une autre option
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
