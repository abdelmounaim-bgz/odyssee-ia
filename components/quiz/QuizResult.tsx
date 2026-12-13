"use client";

import { motion } from "motion/react";
import { useEffect } from "react";
import { NovaSays } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { fill, novaLines } from "@/lib/nova-lines";
import { useProgress } from "@/lib/progress";
import { playSound } from "@/lib/sound";

interface QuizResultProps {
  score: number;
  correctCount: number;
  total: number;
  passed: boolean;
  passingScore: number;
  accent: string;
  onContinue: () => void;
  onRetry: () => void;
  onReviewTheory: () => void;
}

export function QuizResult({
  score,
  correctCount,
  total,
  passed,
  passingScore,
  accent,
  onContinue,
  onRetry,
  onReviewTheory,
}: QuizResultProps) {
  const pct = Math.round(score * 100);
  const name = useProgress((s) => s.learnerName);

  useEffect(() => {
    playSound(passed ? "solved" : "wrong");
  }, [passed]);
  const R = 54;
  const C = 2 * Math.PI * R;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-5 pt-2 text-center"
    >
      <NovaSays
        mood={passed ? "celebrating" : "thinking"}
        size={96}
        line={fill(passed ? novaLines.quizPassed : novaLines.quizFailed, { name })}
        voiceId={`quiz-result-${passed}-${correctCount}`}
      />
      <div>
        <h2 className="text-3xl font-extrabold">{passed ? "Quiz réussi !" : "Presque !"}</h2>
        <p className="mt-1 text-ink-soft">
          {passed
            ? "Tu as bien compris l'essentiel de cette leçon."
            : `Il faut ${Math.round(passingScore * 100)} % de bonnes réponses pour valider. Tu peux réessayer autant que tu veux.`}
        </p>
      </div>

      <div className="relative h-44 w-44">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx={64} cy={64} r={R} fill="none" stroke="var(--color-line)" strokeWidth={12} />
          <motion.circle
            cx={64}
            cy={64}
            r={R}
            fill="none"
            stroke={passed ? "var(--color-success)" : accent}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - score) }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-extrabold tabular-nums">{pct} %</span>
          <span className="text-sm leading-tight text-muted-ink">
            {correctCount}/{total}
            <br />
            bonnes réponses
          </span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3">
        {passed ? (
          <Button block size="lg" variant="success" onClick={onContinue}>
            Terminer la leçon
          </Button>
        ) : (
          <>
            <Button block size="lg" onClick={onRetry} colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}>
              Réessayer le quiz
            </Button>
            <Button block variant="secondary" onClick={onReviewTheory}>
              Revoir la théorie
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
}
