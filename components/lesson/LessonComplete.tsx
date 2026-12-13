"use client";

import { motion } from "motion/react";
import { useEffect } from "react";
import type { Lesson, LessonRef, Resource, Unit } from "@/content/schema";
import { Nova } from "@/components/mascot/Nova";
import { LinkButton } from "@/components/ui/Button";
import { BoltIcon, ExternalIcon, FlameIcon } from "@/components/ui/Icons";
import type { CompletionResult } from "@/lib/progress";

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

export function LessonComplete({ lesson, unit, result, score, nextLesson, learnerName }: LessonCompleteProps) {
  useEffect(() => {
    let cancelled = false;
    import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      const colors = [unit.theme.primary, "#FF7A59", "#F5B83D", "#22A06B", "#3B4BDB"];
      const opts = { disableForReducedMotion: true, colors, zIndex: 60 };
      confetti({ ...opts, particleCount: 90, spread: 75, origin: { y: 0.35 } });
      window.setTimeout(() => {
        if (cancelled) return;
        confetti({ ...opts, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.6 } });
        confetti({ ...opts, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.6 } });
      }, 350);
      if (result.badgeEarned) {
        window.setTimeout(() => !cancelled && confetti({ ...opts, particleCount: 120, spread: 110, origin: { y: 0.45 }, scalar: 1.2 }), 1100);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [unit.theme.primary, result.badgeEarned]);

  const nextReady = nextLesson?.status === "ready";
  const stats = [
    { icon: <BoltIcon size={22} className="text-gold" />, value: `+${result.xpEarned}`, label: "XP gagnés" },
    { icon: <span className="text-lg" aria-hidden>🎯</span>, value: `${Math.round(score * 100)} %`, label: "Score au quiz" },
    { icon: <FlameIcon size={22} className="text-coral" />, value: `${result.streak}`, label: result.streak > 1 ? "jours de série" : "jour de série" },
  ];

  return (
    <div className="flex flex-col items-center gap-6 pb-6 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}>
        <Nova mood="celebrating" size={128} />
      </motion.div>
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Leçon terminée{learnerName ? `, ${learnerName}` : ""}{"\u00A0"}!</h1>
        <p className="mt-1 text-ink-soft">« {lesson.title} » n&apos;a plus de secret pour toi.</p>
        {!result.firstTime && <p className="mt-1 text-sm text-muted-ink">Leçon déjà terminée : tu gagnes un bonus de révision.</p>}
      </div>

      <div className="grid w-full grid-cols-3 gap-2.5">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-card px-2 py-3 shadow-soft"
          >
            {s.icon}
            <span className="font-display text-2xl font-extrabold tabular-nums">{s.value}</span>
            <span className="text-[12px] font-semibold leading-tight text-muted-ink">{s.label}</span>
          </motion.div>
        ))}
      </div>

      {result.badgeEarned && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.9, type: "spring", stiffness: 200, damping: 12 }}
          className="w-full rounded-[var(--radius-xl2)] p-5 text-white shadow-lift"
          style={{ background: `linear-gradient(135deg, ${unit.theme.primary}, color-mix(in srgb, ${unit.theme.primary} 60%, #FF7A59))` }}
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-white/85">Nouveau badge débloqué</p>
          <p className="mt-2 text-5xl" aria-hidden>
            {unit.badge.emoji}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold">{unit.badge.name}</p>
          <p className="mt-1 text-sm text-white/90">Tu as terminé l&apos;unité « {unit.title} ».</p>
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

function ResourceCard({ resource }: { resource: Resource }) {
  const inner = (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-paper-deep text-xl" aria-hidden>
        {RESOURCE_EMOJI[resource.type]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-ink">{resource.type}</span>
          {resource.lang === "en" && (
            <span className="rounded bg-primary-soft px-1.5 text-[10px] font-bold text-primary">EN</span>
          )}
        </span>
        <span className="mt-0.5 block font-display font-bold leading-snug">{resource.title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{resource.description}</span>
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
