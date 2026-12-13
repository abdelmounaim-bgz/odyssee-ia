"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Lesson, LessonRef, Resource, Unit } from "@/content/schema";
import { NovaSays } from "@/components/mascot/Nova";
import { Button, LinkButton } from "@/components/ui/Button";
import { Burst } from "@/components/ui/Burst";
import { CountUp } from "@/components/ui/CountUp";
import { BoltIcon, ExternalIcon, FlameIcon } from "@/components/ui/Icons";
import { fill, novaLines } from "@/lib/nova-lines";
import type { CompletionResult } from "@/lib/progress";
import { playSound } from "@/lib/sound";

const RESOURCE_EMOJI: Record<Resource["type"], string> = {
  livre: "📚",
  film: "🎬",
  article: "📰",
  outil: "🛠️",
  cours: "🎓",
  vidéo: "▶️",
};

interface LessonCompleteProps {
  lesson: Lesson;
  unit: Unit;
  result: CompletionResult;
  score: number;
  nextLesson: LessonRef | null;
  learnerName?: string;
}

async function celebrate(colors: string[], big = false) {
  const { default: confetti } = await import("canvas-confetti");
  const opts = { disableForReducedMotion: true, colors, zIndex: 70 };
  confetti({ ...opts, particleCount: big ? 140 : 90, spread: big ? 110 : 75, origin: { y: 0.4 }, scalar: big ? 1.2 : 1 });
  window.setTimeout(() => {
    confetti({ ...opts, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.65 } });
    confetti({ ...opts, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.65 } });
  }, 350);
}

export function LessonComplete({ lesson, unit, result, score, nextLesson, learnerName }: LessonCompleteProps) {
  const [showBadge, setShowBadge] = useState(result.badgeEarned);
  const [flame, setFlame] = useState(false);
  const colors = [unit.theme.primary, "#FF7A59", "#F5B83D", "#22A06B", "#3B4BDB"];

  // Main celebration (after the badge reveal when there is one).
  useEffect(() => {
    if (showBadge) return;
    playSound("fanfare");
    void celebrate(colors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showBadge]);

  const nextReady = nextLesson?.status === "ready";

  return (
    <div className="flex flex-col items-center gap-6 pb-6 text-center">
      <AnimatePresence>{showBadge && <BadgeReveal unit={unit} colors={colors} onClose={() => setShowBadge(false)} />}</AnimatePresence>

      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}>
        <NovaSays
          mood="celebrating"
          size={112}
          line={fill(novaLines.lessonComplete, { name: learnerName })}
          voiceId={`complete-${lesson.id}`}
          autoSpeak={!showBadge}
        />
      </motion.div>
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Leçon terminée{learnerName ? `, ${learnerName}` : ""}{"\u00A0"}!</h1>
        <p className="mt-1 text-ink-soft">« {lesson.title} » n&apos;a plus de secret pour toi.</p>
        {!result.firstTime && <p className="mt-1 text-sm text-muted-ink">Leçon déjà terminée : tu gagnes un bonus de révision.</p>}
      </div>

      <div className="grid w-full grid-cols-3 gap-2.5">
        <StatTile delay={0.3} icon={<BoltIcon size={22} className="text-gold" />} label="XP gagnés">
          {showBadge ? `+0` : <CountUp from={0} to={result.xpEarned} prefix="+" delay={0.5} duration={0.9} ticks />}
        </StatTile>
        <StatTile delay={0.42} icon={<span className="text-lg" aria-hidden>🎯</span>} label="Score au quiz">
          {Math.round(score * 100)} %
        </StatTile>
        <StatTile
          delay={0.54}
          icon={
            <motion.span
              className="relative inline-flex"
              animate={flame ? { scale: [1, 1.7, 1], rotate: [0, -10, 10, 0] } : undefined}
              transition={{ duration: 0.6 }}
            >
              <FlameIcon size={22} className="text-coral" />
              {flame && <Burst count={8} radius={26} size={5} colors={["#FF7A59", "#F5B83D", "#E5484D"]} />}
            </motion.span>
          }
          label={result.streak > 1 ? "jours de série" : "jour de série"}
        >
          {showBadge || !result.streakIncreased ? (
            result.streak
          ) : (
            <CountUp
              from={Math.max(0, result.streak - 1)}
              to={result.streak}
              delay={1.5}
              duration={0.2}
              onDone={() => {
                playSound("streak");
                setFlame(true);
              }}
            />
          )}
        </StatTile>
      </div>

      {result.badgeEarned && !showBadge && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 12 }}
          className="w-full rounded-[var(--radius-xl2)] p-5 text-white shadow-lift"
          style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${unit.theme.primary} 70%, #1D1B33), color-mix(in srgb, ${unit.theme.primary} 55%, #B8343A))` }}
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-white">Nouveau badge débloqué</p>
          <p className="mt-2 text-5xl" aria-hidden>
            {unit.badge.emoji}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">{unit.badge.name}</p>
          <p className="mt-1 text-sm text-white">Tu as terminé l&apos;unité « {unit.title} ».</p>
        </motion.div>
      )}

      {lesson.goFurther.length > 0 && (
        <section className="w-full text-left" aria-labelledby="go-further">
          <h2 id="go-further" className="mb-3 text-xl font-extrabold">
            Pour aller plus loin
          </h2>
          <ul className="space-y-2.5">
            {lesson.goFurther.map((r) => (
              <li key={r.title}>
                <ResourceCard resource={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="sticky bottom-0 -mx-4 mt-2 flex w-[calc(100%+2rem)] flex-col gap-2.5 bg-gradient-to-t from-paper via-paper to-paper/0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6">
        {nextReady ? (
          <>
            <LinkButton href={`/lecon/${nextLesson!.id}`} size="lg" block variant="success">
              Leçon suivante
            </LinkButton>
            <LinkButton href="/" variant="secondary" block>
              Retour au parcours
            </LinkButton>
          </>
        ) : (
          <>
            {nextLesson && (
              <p className="text-sm text-muted-ink">La prochaine leçon, « {nextLesson.title} », arrive bientôt.</p>
            )}
            <LinkButton href="/" size="lg" block>
              Retour au parcours
            </LinkButton>
          </>
        )}
      </div>
    </div>
  );
}

function StatTile({ icon, label, delay, children }: { icon: React.ReactNode; label: string; delay: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 18 }}
      className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-card px-2 py-3 shadow-soft"
    >
      {icon}
      <span className="font-display text-2xl font-extrabold tabular-nums">{children}</span>
      <span className="text-[12px] font-semibold leading-tight text-muted-ink">{label}</span>
    </motion.div>
  );
}

/** Full-screen badge reveal: rays, spinning badge, sparkles. */
export function BadgeReveal({ unit, colors, onClose }: { unit: Unit; colors: string[]; onClose: () => void }) {
  useEffect(() => {
    playSound("badge");
    const t = window.setTimeout(() => void celebrate(colors, true), 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Nouveau badge : ${unit.badge.name}`}
      className="fixed inset-0 z-[65] flex flex-col items-center justify-center gap-6 overflow-hidden px-6 text-center text-white"
      style={{ background: `radial-gradient(circle at 50% 40%, color-mix(in srgb, ${unit.theme.primary} 75%, #1D1B33), #1D1B33 75%)` }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
    >
      {/* rotating rays */}
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-[40%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 opacity-25"
        style={{ background: "repeating-conic-gradient(from 0deg, #ffffff 0deg 8deg, transparent 8deg 24deg)", maskImage: "radial-gradient(circle, black 15%, transparent 60%)" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      />
      <motion.p
        className="relative text-sm font-extrabold uppercase tracking-[0.25em]"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        Nouveau badge !
      </motion.p>
      <motion.div
        className="relative flex h-44 w-44 items-center justify-center rounded-full text-8xl"
        style={{ background: unit.theme.primary, boxShadow: `0 10px 0 color-mix(in srgb, ${unit.theme.primary} 55%, #000), 0 0 80px color-mix(in srgb, ${unit.theme.primary} 80%, transparent)` }}
        initial={{ scale: 0, rotate: -200 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 120, damping: 11 }}
      >
        <span aria-hidden>{unit.badge.emoji}</span>
        <Burst count={16} radius={130} size={10} />
      </motion.div>
      <motion.div className="relative" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
        <p className="font-display text-4xl font-extrabold">{unit.badge.name}</p>
        <p className="mt-2 text-white">Tu as terminé l&apos;unité « {unit.title} ».</p>
      </motion.div>
      <motion.div className="relative w-full max-w-xs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        <Button block size="lg" variant="success" onClick={onClose} data-autofocus>
          Génial !
        </Button>
      </motion.div>
    </motion.div>
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
  const inner = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-deep text-xl" aria-hidden>
        {RESOURCE_EMOJI[resource.type]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-bold uppercase tracking-wider text-muted-ink">{resource.type}</span>
          {resource.lang === "en" && (
            <span className="rounded bg-primary-soft px-1.5 text-[11px] font-bold text-primary">EN</span>
          )}
        </span>
        <span className="mt-0.5 block font-display font-bold leading-snug"><InlineMarkdown text={resource.title} /></span>
        <span className="mt-0.5 block text-sm leading-snug text-ink-soft"><InlineMarkdown text={resource.description} /></span>
      </span>
      {resource.url && <ExternalIcon size={18} className="mt-1 shrink-0 text-muted" />}
    </>
  );
  const cls = "flex items-start gap-3 rounded-2xl border border-line bg-card p-3.5 shadow-soft";
  return resource.url ? (
    <a href={resource.url} target="_blank" rel="noopener noreferrer" className={`${cls} transition hover:border-primary`}>
      {inner}
      <span className="sr-only">(ouvre un nouvel onglet)</span>
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
