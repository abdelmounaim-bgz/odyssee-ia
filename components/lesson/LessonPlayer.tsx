"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Course, Lesson, LessonRef, Unit } from "@/content/schema";
import { Nova } from "@/components/mascot/Nova";
import { PracticeRenderer } from "@/components/practice/PracticeRenderer";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { Button, LinkButton } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { novaLines } from "@/lib/nova-lines";
import { useUi } from "@/lib/settings";
import { playSound } from "@/lib/sound";
import { stopSpeaking } from "@/lib/voice";
import { computeNodeStates, flattenCourse, isPlayable } from "@/lib/path";
import { useHydrated, useProgress, type CompletionResult } from "@/lib/progress";
import { ExampleCard } from "./ExampleCard";
import { LessonComplete } from "./LessonComplete";
import { StepProgress } from "./StepProgress";
import { TheoryCard } from "./TheoryCard";

interface LessonPlayerProps {
  lesson: Lesson;
  unit: Unit;
  course: Course;
  nextLesson: LessonRef | null;
}

type Step = 0 | 1 | 2 | 3;

/** A fresh visit (link / push) restarts the lesson; browser back/forward restores it. */
export function LessonPlayer(props: LessonPlayerProps) {
  const { bfcacheId } = useRouter();
  return <LessonPlayerInner key={bfcacheId} {...props} />;
}

function LessonPlayerInner({ lesson, unit, course, nextLesson }: LessonPlayerProps) {
  const router = useRouter();
  const hydrated = useHydrated();
  const completed = useProgress((s) => s.completedLessons);
  const learnerName = useProgress((s) => s.learnerName);
  const completeLesson = useProgress((s) => s.completeLesson);

  const [step, setStep] = useState<Step>(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [practiceDone, setPracticeDone] = useState(false);
  const [practiceProgress, setPracticeProgress] = useState(0);
  const [quizProgress, setQuizProgress] = useState(0);
  const [completion, setCompletion] = useState<{ result: CompletionResult; score: number } | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [intro, setIntro] = useState(true);

  const accent = unit.theme.primary;
  const edge = `color-mix(in srgb, ${accent} 65%, #1D1B33)`;
  const theory = lesson.theory;

  const state = useMemo(() => {
    if (!hydrated) return undefined;
    return computeNodeStates(flattenCourse(course), completed)[lesson.id];
  }, [hydrated, course, completed, lesson.id]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "auto" });

  // Short title card when the lesson opens.
  useEffect(() => {
    playSound("start");
    const t = window.setTimeout(() => setIntro(false), 1500);
    return () => window.clearTimeout(t);
  }, []);

  // Silence Nova when leaving the lesson.
  useEffect(() => () => stopSpeaking(), []);

  const goTo = useCallback((s: Step) => {
    setStep(s);
    scrollTop();
  }, []);

  const nextCard = useCallback(() => {
    if (cardIndex < theory.length - 1) {
      setDirection(1);
      setCardIndex((i) => i + 1);
      scrollTop();
    } else {
      // After a theory review, skip a practice already done.
      goTo(practiceDone ? 3 : 1);
    }
  }, [cardIndex, theory.length, practiceDone, goTo]);

  const prevCard = useCallback(() => {
    if (cardIndex > 0) {
      setDirection(-1);
      setCardIndex((i) => i - 1);
      scrollTop();
    }
  }, [cardIndex]);

  // Keyboard navigation in the theory step.
  useEffect(() => {
    if (step !== 0 || confirmClose) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, [role=dialog]")) return;
      if (e.key === "ArrowRight") nextCard();
      if (e.key === "ArrowLeft") prevCard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, confirmClose, nextCard, prevCard]);

  const onPass = (score: number) => {
    const result = completeLesson({
      lessonId: lesson.id,
      score,
      xp: lesson.xp,
      unitId: unit.id,
      unitLessonIds: unit.lessons.map((l) => l.id),
    });
    if (result.firstTime) useUi.getState().setJustCompleted(lesson.id);
    stopSpeaking();
    setCompletion({ result, score });
    scrollTop();
  };

  const fractions = [
    step > 0 ? 1 : (cardIndex + 1) / theory.length,
    practiceDone ? 1 : step === 1 ? Math.max(0.04, practiceProgress) : 0,
    step > 2 ? 1 : step === 2 ? 0.5 : 0,
    completion ? 1 : step === 3 ? quizProgress : 0,
  ];

  // ---------- Guards ----------
  if (hydrated && !isPlayable(state)) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
        <Nova mood="thinking" size={110} />
        <h1 className="text-2xl font-extrabold">Pas si vite !</h1>
        <p className="text-ink-soft">
          {state === "soon"
            ? "Cette leçon arrive bientôt. Nova y travaille !"
            : "Cette leçon est encore verrouillée. Termine les leçons précédentes pour la débloquer."}
        </p>
        <LinkButton href="/" size="lg">
          Retour au parcours
        </LinkButton>
      </main>
    );
  }

  if (completion) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 pt-8">
        <LessonComplete
          lesson={lesson}
          unit={unit}
          result={completion.result}
          score={completion.score}
          nextLesson={nextLesson}
          learnerName={learnerName}
        />
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line/60 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 pb-2 pt-3">
          <button
            type="button"
            onClick={() => setConfirmClose(true)}
            className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted-ink transition hover:bg-paper-deep hover:text-ink"
            aria-label="Quitter la leçon"
          >
            <CloseIcon size={22} />
          </button>
          <div className="min-w-0 flex-1">
            <StepProgress current={step} fractions={fractions} color={accent} />
          </div>
          <SoundToggle className="shrink-0" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-36 pt-5">
        {step === 0 && cardIndex === 0 && (
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
              {unit.emoji} {unit.title} · {unit.era}
            </p>
            <h1 className="mt-1 text-[28px] font-extrabold leading-tight">{lesson.title}</h1>
            <p className="mt-1 text-ink-soft">
              {lesson.subtitle} · <span className="whitespace-nowrap">{lesson.durationMin} min</span>
            </p>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {step === 0 && (
            <motion.div key="theory" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {cardIndex > 0 && <h1 className="sr-only">{lesson.title}</h1>}
              <AnimatePresence mode="wait" custom={direction}>
                <TheoryCard
                  key={theory[cardIndex].id}
                  card={theory[cardIndex]}
                  lessonId={lesson.id}
                  quiet={intro}
                  index={cardIndex}
                  total={theory.length}
                  accent={accent}
                  direction={direction}
                  onNext={nextCard}
                  onPrev={prevCard}
                />
              </AnimatePresence>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="practice" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h1 className="sr-only">{lesson.title} : pratique</h1>
              <PracticeRenderer
                practice={lesson.practice}
                seed={lesson.id}
                accent={accent}
                onProgress={setPracticeProgress}
                onComplete={() => {
                  setPracticeDone(true);
                  goTo(2);
                }}
              />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="examples" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <header>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                  Dans la vraie vie
                </p>
                <h1 className="text-2xl font-extrabold">Exemples concrets</h1>
              </header>
              {lesson.examples.map((ex, i) => (
                <ExampleCard key={ex.id} example={ex} index={i} accent={accent} />
              ))}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="quiz" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h1 className="sr-only">{lesson.title} : quiz</h1>
              <QuizRunner
                quiz={lesson.quiz}
                seed={lesson.id}
                accent={accent}
                onPass={onPass}
                onProgress={setQuizProgress}
                onReviewTheory={() => {
                  setCardIndex(0);
                  setDirection(1);
                  setQuizProgress(0);
                  goTo(0);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer actions for Théorie and Exemples */}
      {(step === 0 || step === 2) && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-paper/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-xl gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            {step === 0 && cardIndex > 0 && (
              <Button variant="secondary" size="lg" onClick={prevCard} className="w-28 shrink-0">
                Retour
              </Button>
            )}
            {step === 0 ? (
              <Button size="lg" block onClick={nextCard} colors={{ face: accent, edge }}>
                {cardIndex < theory.length - 1 ? "Continuer" : practiceDone ? "Retour au quiz" : "Passer à la pratique"}
              </Button>
            ) : (
              <Button size="lg" block onClick={() => goTo(3)} colors={{ face: accent, edge }}>
                Passer au quiz
              </Button>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {intro && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 px-6 text-center text-white"
            style={{ background: `radial-gradient(circle at 50% 45%, ${accent}, color-mix(in srgb, ${accent} 55%, #1D1B33))` }}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.35 } }}
            onClick={() => setIntro(false)}
          >
            <motion.span
              className="text-7xl"
              aria-hidden
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 12 }}
            >
              {unit.emoji}
            </motion.span>
            <motion.p
              className="text-sm font-extrabold uppercase tracking-[0.2em] text-white"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {unit.era}
            </motion.p>
            <motion.p
              className="font-display text-3xl font-extrabold leading-tight"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              {lesson.title}
            </motion.p>
            <motion.p
              className="rounded-full bg-white/20 px-4 py-1.5 font-display font-bold"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 16 }}
            >
              {novaLines.lessonStart}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={confirmClose} onClose={() => setConfirmClose(false)} title="Quitter la leçon ?">
        <div className="mb-5 flex items-center gap-3">
          <Nova mood="surprised" size={60} />
          <p className="text-ink-soft">Ta progression dans cette leçon sera perdue. Tu pourras la reprendre depuis le début.</p>
        </div>
        <div className="flex flex-col gap-3">
          <Button block size="lg" onClick={() => setConfirmClose(false)} data-autofocus colors={{ face: accent, edge }}>
            Continuer la leçon
          </Button>
          <Button block variant="secondary" onClick={() => router.push("/")}>
            Quitter
          </Button>
        </div>
      </Modal>
      <Link href="/" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-card focus:px-3 focus:py-2">
        Retour au parcours
      </Link>
    </div>
  );
}
