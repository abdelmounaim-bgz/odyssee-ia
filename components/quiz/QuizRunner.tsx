"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Question, Quiz } from "@/content/schema";
import { Button } from "@/components/ui/Button";
import { Feedback } from "@/components/ui/Feedback";
import { Match } from "./Match";
import { Mcq } from "./Mcq";
import { Order } from "./Order";
import { QuizResult } from "./QuizResult";
import { TrueFalse } from "./TrueFalse";

interface QuizRunnerProps {
  quiz: Quiz;
  seed: string;
  accent: string;
  onPass: (score: number) => void;
  onReviewTheory: () => void;
  onProgress?: (fraction: number) => void;
}

/** An "order" question starts shuffled, so it can be checked right away (and is wrong as is). */
const initialAnswer = (q: Question): boolean | null => (q.type === "order" ? false : null);

const TYPE_LABEL: Record<Question["type"], string> = {
  mcq: "Choisis la bonne réponse",
  truefalse: "Vrai ou faux ?",
  match: "Relie les paires",
  order: "Remets dans l'ordre",
};

export function QuizRunner({ quiz, seed, accent, onPass, onReviewTheory, onProgress }: QuizRunnerProps) {
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(() => initialAnswer(quiz.questions[0]));
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);
  const footerRef = useRef<HTMLDivElement>(null);

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const correct = revealed && answer === true;

  useEffect(() => {
    if (!revealed) return;
    const t = window.setTimeout(() => {
      footerRef.current?.querySelector<HTMLElement>("[data-focus-next]")?.focus({ preventScroll: true });
    }, 200);
    return () => window.clearTimeout(t);
  }, [revealed]);

  const check = () => {
    if (answer === null) return;
    setRevealed(true);
    setResults((r) => [...r, answer]);
    onProgress?.((index + 1) / total);
  };

  const next = () => {
    if (index === total - 1) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setAnswer(initialAnswer(quiz.questions[index + 1]));
    setRevealed(false);
  };

  const retry = () => {
    setAttempt((a) => a + 1);
    setIndex(0);
    setAnswer(initialAnswer(quiz.questions[0]));
    setRevealed(false);
    setResults([]);
    setFinished(false);
    onProgress?.(0);
  };

  if (finished) {
    const score = results.filter(Boolean).length / total;
    return (
      <QuizResult
        score={score}
        correctCount={results.filter(Boolean).length}
        total={total}
        passed={score >= quiz.passingScore}
        passingScore={quiz.passingScore}
        accent={accent}
        onContinue={() => onPass(score)}
        onRetry={retry}
        onReviewTheory={onReviewTheory}
      />
    );
  }

  const qSeed = `${seed}-a${attempt}`;
  const common = { seed: qSeed, accent, revealed, onAnswerChange: setAnswer };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-ink">
        <span>
          Question {index + 1} / {total}
        </span>
        <span>{TYPE_LABEL[question.type]}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${attempt}-${question.id}`}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="space-y-4 rounded-[var(--radius-xl2)] border-2 bg-card p-4 shadow-soft sm:p-5"
            animate={
              revealed
                ? correct
                  ? { boxShadow: "0 0 0 4px rgb(34 160 107 / 0.25), 0 0 28px rgb(34 160 107 / 0.35)", borderColor: "#22A06B" }
                  : { x: [0, -9, 9, -7, 7, -3, 0], borderColor: "#E5484D" }
                : { boxShadow: "0 1px 2px rgb(29 27 51 / 0.05), 0 8px 24px rgb(29 27 51 / 0.07)", borderColor: "#E7E1D6" }
            }
            transition={{ duration: 0.45 }}
          >
            <h2 className="text-xl font-extrabold leading-snug">{question.prompt}</h2>
            {question.type === "mcq" && <Mcq question={question} {...common} />}
            {question.type === "truefalse" && <TrueFalse question={question} {...common} />}
            {question.type === "match" && <Match question={question} {...common} />}
            {question.type === "order" && <Order question={question} {...common} />}
          </motion.div>
        </motion.div>
      </AnimatePresence>

      <div ref={footerRef}>
        <AnimatePresence mode="wait">
          {revealed ? (
            <Feedback
              key={`fb-${attempt}-${question.id}`}
              correct={correct}
              title={correct ? "Bonne réponse !" : "Pas tout à fait…"}
              action={
                <Button block size="lg" variant={correct ? "success" : "danger"} onClick={next} data-focus-next>
                  {index === total - 1 ? "Voir mon score" : "Continuer"}
                </Button>
              }
            >
              {question.explanation}
            </Feedback>
          ) : (
            <motion.div key="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Button
                block
                size="lg"
                onClick={check}
                disabled={answer === null}
                colors={{ face: accent, edge: `color-mix(in srgb, ${accent} 65%, #1D1B33)` }}
              >
                Vérifier
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
