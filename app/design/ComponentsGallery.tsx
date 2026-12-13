"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { LessonRef, Quiz } from "@/content/schema";
import { BadgeReveal, LessonComplete } from "@/components/lesson/LessonComplete";
import { ExampleCard } from "@/components/lesson/ExampleCard";
import { LessonIntro } from "@/components/lesson/LessonIntro";
import { STEP_LABELS, StepProgress } from "@/components/lesson/StepProgress";
import { TheoryCard } from "@/components/lesson/TheoryCard";
import { VisualRenderer } from "@/components/lesson/VisualRenderer";
import { MAP_WIDTH, nodeCenter, nodeOffset, sectionHeight } from "@/components/map/geometry";
import { LessonNode } from "@/components/map/LessonNode";
import { MascotOnMap } from "@/components/map/MascotOnMap";
import { PathSvg } from "@/components/map/PathSvg";
import { TopBar } from "@/components/map/TopBar";
import { UnitBanner } from "@/components/map/UnitBanner";
import { PracticeRenderer } from "@/components/practice/PracticeRenderer";
import { QuizResult } from "@/components/quiz/QuizResult";
import { QuizRunner } from "@/components/quiz/QuizRunner";
import { Button } from "@/components/ui/Button";
import { Burst } from "@/components/ui/Burst";
import { Card } from "@/components/ui/Card";
import { CountUp } from "@/components/ui/CountUp";
import { Feedback } from "@/components/ui/Feedback";
import { Markdown } from "@/components/ui/Markdown";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { Switch } from "@/components/ui/Switch";
import type { NodeState } from "@/lib/path";
import type { DesignSamples } from "./page";

/** Frame around one component: title, source lesson, and a "Rejouer" button that remounts it. */
function Demo({ title, source, children, wide }: { title: string; source?: string; children: ReactNode; wide?: boolean }) {
  const [k, setK] = useState(0);
  return (
    <div className="rounded-[28px] border border-line bg-paper-deep/40 p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <p className="font-display text-base font-extrabold">{title}</p>
          {source && (
            <Link href={`/lecon/${source}`} className="text-xs font-semibold text-muted-ink underline underline-offset-2">
              Exemple tiré de {source}
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => setK((x) => x + 1)}
          className="rounded-full border-2 border-line bg-card px-3 py-1 text-xs font-bold text-ink-soft hover:border-primary hover:text-primary"
        >
          ↻ Rejouer
        </button>
      </div>
      <div key={k} className={wide ? "" : "mx-auto max-w-xl"}>
        {children}
      </div>
    </div>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-3xl font-extrabold">{title}</h2>
        {intro && <p className="mt-1 text-ink-soft">{intro}</p>}
      </div>
      {children}
    </section>
  );
}

const PRACTICE_LABEL: Record<string, string> = {
  "swipe-sort": "Swipe sort",
  "drag-to-bucket:columns": "Drag to bucket (colonnes)",
  "drag-to-bucket:nested": "Drag to bucket (cercles imbriqués)",
  "timeline-order": "Timeline order",
  "neuron-playground": "Neuron playground",
  "chat-judge": "Chat judge",
  scenario: "Scénario",
  "slider-explorer": "Slider explorer",
};

const NODE_STATES: (NodeState | "loading")[] = ["completed", "current", "available", "locked", "soon", "loading"];

export function ComponentsGallery({ samples }: { samples: DesignSamples }) {
  return (
    <div className="space-y-16">
      <MapSection samples={samples} />
      <LessonSection samples={samples} />
      <VisualsSection samples={samples} />

      <Section id="pratique" title="Pratique" intro="Les 7 types d'exercices, avec leur écran de réussite et l'encadré « À retenir ».">
        {samples.practices.map((s) => {
          const key = s.data.type === "drag-to-bucket" ? `${s.data.type}:${s.data.layout}` : s.data.type;
          return (
            <Demo key={key} title={PRACTICE_LABEL[key] ?? key} source={s.lessonId}>
              <PracticeRenderer practice={s.data} seed={s.lessonId} accent={s.unit.theme.primary} onComplete={() => {}} />
            </Demo>
          );
        })}
      </Section>

      <QuizSection samples={samples} />
      <EndSection samples={samples} />
      <UiSection />
    </div>
  );
}

function MapSection({ samples }: { samples: DesignSamples }) {
  const [open, setOpen] = useState<string | null>(null);
  const unit = samples.units[0];
  const mini: { ref: LessonRef; state: NodeState }[] = [
    { ref: { id: "mini-1", title: "Leçon terminée", kind: "lesson", status: "ready" }, state: "completed" },
    { ref: { id: "mini-2", title: "Leçon en cours", kind: "lesson", status: "ready" }, state: "current" },
    { ref: { id: "mini-3", title: "Point d'étape", kind: "checkpoint", status: "ready" }, state: "locked" },
    { ref: { id: "mini-4", title: "Projet final", kind: "capstone", status: "soon" }, state: "soon" },
  ];
  const points = mini.map((_, i) => nodeCenter(i, i));
  const height = sectionHeight(mini.length);
  const pathPoints = [{ x: points[0].x, y: 0 }, ...points, { x: points[3].x, y: height }];

  return (
    <Section id="carte" title="Carte" intro="Bannières d'époque, états des leçons, chemin et Nova.">
      <Demo title="Barre du haut" wide>
        <div className="relative overflow-hidden rounded-2xl border border-line">
          <TopBar />
        </div>
      </Demo>
      <Demo title="Bannières d'unité (sépia → rétro → moderne → vif)">
        <div className="space-y-4">
          {samples.units.map((u, i) => (
            <UnitBanner key={u.id} unit={u} done={i} total={u.lessons.length} badgeEarned={i === 0} />
          ))}
        </div>
      </Demo>
      <Demo title="États des leçons (touche une leçon pour voir sa bulle)">
        <div className="grid grid-cols-3 gap-y-6 rounded-2xl bg-card p-4">
          {NODE_STATES.map((st) => (
            <div key={st} className="flex flex-col items-center gap-2">
              <div className="relative" style={{ width: 90, height: 96 }}>
                <LessonNode
                  lesson={{ id: `n-${st}`, title: `Exemple (${st})`, kind: st === "available" ? "checkpoint" : "lesson", status: st === "soon" ? "soon" : "ready" }}
                  unit={unit}
                  state={st}
                  x={45}
                  y={58}
                  score={0.8}
                  open={open === st}
                  onToggle={() => setOpen((o) => (o === st ? null : st))}
                  onClose={() => setOpen(null)}
                />
              </div>
              <span className="text-xs font-bold text-muted-ink">{st}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Célébrations sur la carte (leçon terminée, leçon débloquée)">
        <div className="grid grid-cols-2 rounded-2xl bg-card p-4">
          {(["completed", "unlocked"] as const).map((c) => (
            <div key={c} className="flex flex-col items-center gap-2">
              <div className="relative" style={{ width: 90, height: 96 }}>
                <LessonNode
                  lesson={{ id: `c-${c}`, title: "Exemple", kind: "lesson", status: "ready" }}
                  unit={unit}
                  state={c === "completed" ? "completed" : "current"}
                  x={45}
                  y={58}
                  open={false}
                  onToggle={() => {}}
                  onClose={() => {}}
                  celebrate={c}
                />
              </div>
              <span className="text-xs font-bold text-muted-ink">{c}</span>
            </div>
          ))}
        </div>
      </Demo>
      <Demo title="Morceau de parcours (chemin, nœuds, Nova qui saute)">
        <div className="rounded-2xl p-3" style={{ background: unit.theme.soft }}>
          <div className="relative mx-auto" style={{ width: MAP_WIDTH, height }}>
            <PathSvg points={pathPoints} height={height} travelled={3} color={unit.theme.primary} />
            {mini.map((m, i) => (
              <LessonNode
                key={m.ref.id}
                lesson={m.ref}
                unit={unit}
                state={m.state}
                x={points[i].x}
                y={points[i].y}
                open={false}
                onToggle={() => {}}
                onClose={() => {}}
                celebrate={i === 1 ? "unlocked" : undefined}
              />
            ))}
            <MascotOnMap x={points[1].x} y={points[1].y} offset={nodeOffset(1)} from={points[0]} />
          </div>
        </div>
      </Demo>
    </Section>
  );
}

function LessonSection({ samples }: { samples: DesignSamples }) {
  const [intro, setIntro] = useState(false);
  const [step, setStep] = useState(1);
  const { theory, example, lesson } = samples;

  return (
    <Section id="lecon" title="Leçon" intro="Ouverture, progression, cartes de théorie et exemples.">
      <Demo title="Carte d'ouverture de leçon" source={lesson.lessonId}>
        <Button
          onClick={() => {
            setIntro(true);
            window.setTimeout(() => setIntro(false), 1500);
          }}
        >
          Afficher l&apos;ouverture
        </Button>
        <AnimatePresence>{intro && <LessonIntro unit={lesson.unit} title={lesson.data.title} onClose={() => setIntro(false)} />}</AnimatePresence>
      </Demo>
      <Demo title="Barre des 4 étapes">
        <StepProgress current={step} fractions={STEP_LABELS.map((_, i) => (i < step ? 1 : i === step ? 0.5 : 0))} color={lesson.unit.theme.primary} />
        <div className="mt-4 flex flex-wrap gap-2">
          {STEP_LABELS.map((l, i) => (
            <Button key={l} size="sm" variant={i === step ? "primary" : "secondary"} onClick={() => setStep(i)}>
              {l}
            </Button>
          ))}
        </div>
      </Demo>
      <Demo title="Carte de théorie (Nova, bouton Écouter, visuel)" source={theory.lessonId}>
        <TheoryCard
          card={theory.data}
          lessonId={theory.lessonId}
          index={1}
          total={5}
          accent={theory.unit.theme.primary}
          direction={1}
          onNext={() => {}}
          onPrev={() => {}}
          quiet
        />
      </Demo>
      <Demo title="Carte d'exemple" source={example.lessonId}>
        <ExampleCard example={example.data} index={0} accent={example.unit.theme.primary} />
      </Demo>
      <Demo title="Retours (bonne / mauvaise réponse)">
        <div className="space-y-3">
          <Feedback correct>Exactement : c&apos;est de l&apos;IA, le système apprend à partir des données.</Feedback>
          <Feedback correct={false}>Pas cette fois : relis bien l&apos;énoncé.</Feedback>
        </div>
      </Demo>
    </Section>
  );
}

function VisualsSection({ samples }: { samples: DesignSamples }) {
  return (
    <Section id="visuels" title="Visuels" intro="Tous les types de visuels et de schémas animés des cartes de théorie.">
      {samples.visuals.map((s, i) => (
        <Demo
          key={i}
          title={s.data.kind === "diagram" ? `diagram : ${s.data.diagram}` : s.data.kind === "flow" && s.data.cycle ? "flow (cycle)" : s.data.kind}
          source={s.lessonId}
        >
          <Card>
            <VisualRenderer visual={s.data} accent={s.unit.theme.primary} delay={0.1} />
          </Card>
        </Demo>
      ))}
    </Section>
  );
}

function QuizSection({ samples }: { samples: DesignSamples }) {
  const [result, setResult] = useState<"pass" | "fail" | null>(null);
  const accent = samples.questions[0]?.unit.theme.primary ?? "#3B4BDB";
  return (
    <Section id="quiz" title="Quiz" intro="Les 4 types de questions (Nova réagit), puis l'écran de score.">
      {samples.questions.map((s) => {
        const quiz: Quiz = { passingScore: 0.7, questions: [s.data] };
        return (
          <Demo key={s.data.type} title={`Question : ${s.data.type}`} source={s.lessonId}>
            <QuizRunner quiz={quiz} seed={s.lessonId} accent={s.unit.theme.primary} onPass={() => {}} onReviewTheory={() => {}} />
          </Demo>
        );
      })}
      <Demo title="Écran de score">
        <div className="mb-4 flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setResult("pass")}>
            Quiz réussi
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setResult("fail")}>
            Quiz raté
          </Button>
        </div>
        {result && (
          <QuizResult
            key={result}
            score={result === "pass" ? 0.83 : 0.5}
            correctCount={result === "pass" ? 5 : 3}
            total={6}
            passed={result === "pass"}
            passingScore={0.7}
            accent={accent}
            onContinue={() => {}}
            onRetry={() => {}}
            onReviewTheory={() => {}}
          />
        )}
      </Demo>
    </Section>
  );
}

function EndSection({ samples }: { samples: DesignSamples }) {
  const [mode, setMode] = useState<"plain" | "badge" | null>(null);
  const [reveal, setReveal] = useState(false);
  const { lesson } = samples;
  const colors = [lesson.unit.theme.primary, "#FF7A59", "#F5B83D", "#22A06B"];
  const next: LessonRef = lesson.unit.lessons[1] ?? lesson.unit.lessons[0];

  return (
    <Section id="fin" title="Fin de leçon" intro="Confettis, XP, série, badge et « Pour aller plus loin ».">
      <Demo title="Écran de fin de leçon" source={lesson.lessonId}>
        <div className="mb-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setMode("plain")}>
            Sans badge
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setMode("badge")}>
            Avec badge
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setReveal(true)}>
            Révélation du badge seule
          </Button>
        </div>
        {mode && (
          <LessonComplete
            key={mode}
            lesson={lesson.data}
            unit={lesson.unit}
            result={{ xpEarned: lesson.data.xp, firstTime: true, streak: 4, streakIncreased: true, badgeEarned: mode === "badge" }}
            score={0.9}
            nextLesson={next}
            learnerName="Camille"
          />
        )}
        <AnimatePresence>{reveal && <BadgeReveal unit={lesson.unit} colors={colors} onClose={() => setReveal(false)} />}</AnimatePresence>
      </Demo>
    </Section>
  );
}

function UiSection() {
  const [on, setOn] = useState(true);
  const [burst, setBurst] = useState(0);
  return (
    <Section id="ui" title="Petits composants" intro="Interrupteur, son, compteur, particules, texte enrichi.">
      <Demo title="Interrupteur et bouton son">
        <Card className="space-y-3">
          <Switch checked={on} onChange={setOn} label="Un réglage" description="Avec une petite description." />
          <div className="flex items-center gap-3 text-sm text-ink-soft">
            <SoundToggle /> Coupe ou active le son de toute l&apos;app.
          </div>
        </Card>
      </Demo>
      <Demo title="Compteur animé (avec tics)">
        <p className="font-display text-5xl font-extrabold text-primary">
          <CountUp from={0} to={120} prefix="+" ticks duration={1.2} /> XP
        </p>
      </Demo>
      <Demo title="Particules">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setBurst((b) => b + 1)}
            className="relative flex h-16 w-16 items-center justify-center rounded-full bg-success text-2xl text-white"
          >
            ✓{burst > 0 && <Burst key={burst} count={12} radius={56} />}
          </button>
          <span className="text-sm text-ink-soft">Touche le rond.</span>
        </div>
      </Demo>
      <Demo title="Texte enrichi (gras / italique)">
        <Card>
          <Markdown
            text={"Un paragraphe avec du **gras** et de l'*italique*.\n\nUn deuxième paragraphe,\navec un retour à la ligne."}
            className="text-ink-soft"
          />
        </Card>
      </Demo>
    </Section>
  );
}
