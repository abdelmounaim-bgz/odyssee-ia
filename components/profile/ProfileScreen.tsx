"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import type { Course } from "@/content/schema";
import { Nova } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowLeftIcon, BoltIcon, CheckIcon, FlameIcon, LockIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/Toast";
import { useSettings } from "@/lib/settings";
import { playSound } from "@/lib/sound";
import { speak, stopSpeaking, useVoiceAvailable } from "@/lib/voice";
import {
  displayedStreak,
  exportProgress,
  parseProgressCode,
  useHydrated,
  useProgress,
  type ProgressData,
} from "@/lib/progress";

export function ProfileScreen({ course }: { course: Course }) {
  const hydrated = useHydrated();
  const progress = useProgress();
  const { toast, show } = useToast();

  const readyCount = course.units.flatMap((u) => u.lessons).filter((l) => l.status === "ready").length;
  const doneCount = Object.keys(progress.completedLessons).length;
  const streak = hydrated ? displayedStreak(progress.streak) : 0;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center gap-3 px-4">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition hover:bg-paper-deep hover:text-ink"
            aria-label="Retour au parcours"
          >
            <ArrowLeftIcon size={22} />
          </Link>
          <h1 className="text-xl font-extrabold">Mon profil</h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 space-y-6 px-4 pb-24 pt-6">
        {!hydrated ? (
          <div className="h-[640px]" aria-busy="true" />
        ) : (
          <>
            <NameCard key={progress.learnerName ?? ""} name={progress.learnerName} onSave={(n) => {
              progress.setLearnerName(n);
              show(n.trim() ? `Enchantée, ${n.trim()} !` : "Prénom effacé.");
            }} />

            <section aria-label="Statistiques" className="grid grid-cols-3 gap-2.5">
              <Stat icon={<BoltIcon size={22} className="text-gold" />} value={progress.xp} label="XP" />
              <Stat icon={<FlameIcon size={22} className={streak ? "text-coral" : "text-muted"} />} value={streak} label={streak > 1 ? "jours de série" : "jour de série"} />
              <Stat icon={<CheckIcon size={22} className="text-success" />} value={`${doneCount}/${readyCount}`} label="leçons terminées" />
            </section>

            <Badges course={course} badges={progress.badges} />

            <SoundSettings name={progress.learnerName} />

            <Portability progress={progress} onDone={show} />
          </>
        )}
      </main>
      {toast}
    </>
  );
}

function NameCard({ name, onSave }: { name?: string; onSave: (name: string) => void }) {
  const [value, setValue] = useState(name ?? "");
  const dirty = value.trim() !== (name ?? "");
  return (
    <Card className="flex items-center gap-4">
      <Nova mood="happy" size={76} />
      <form
        className="min-w-0 flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(value);
        }}
      >
        <label htmlFor="learner-name" className="text-sm font-semibold text-ink-soft">
          Ton prénom
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="learner-name"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={40}
            placeholder="Facultatif"
            autoComplete="given-name"
            className="h-11 min-w-0 flex-1 rounded-xl border-2 border-line bg-paper px-3 outline-none transition focus:border-primary"
          />
          <Button type="submit" size="sm" disabled={!dirty} className="h-11">
            OK
          </Button>
        </div>
      </form>
    </Card>
  );
}

function SoundSettings({ name }: { name?: string }) {
  const sound = useSettings((s) => s.sound);
  const voice = useSettings((s) => s.voice);
  const canSpeak = useVoiceAvailable();
  return (
    <section aria-labelledby="sound-title">
      <h2 id="sound-title" className="mb-3 text-xl font-extrabold">
        Son et voix
      </h2>
      <Card className="divide-y divide-line">
        <Switch
          checked={sound}
          onChange={(v) => {
            useSettings.getState().setSound(v);
            if (v) playSound("correct");
          }}
          label="Effets sonores"
          description="Sons des bonnes réponses, des exercices et des célébrations."
        />
        <div className="pt-2">
          <Switch
            checked={voice && canSpeak}
            disabled={!canSpeak}
            onChange={(v) => {
              useSettings.getState().setVoice(v);
              if (!v) stopSpeaking();
            }}
            label="Voix de Nova"
            description={
              canSpeak
                ? "Nova lit ses répliques à voix haute. La voix dépend de ton appareil."
                : "Aucune voix française n'est disponible sur cet appareil."
            }
          />
          {canSpeak && (
            <button
              type="button"
              onClick={() => speak("voice-test", `Salut${name ? ` ${name}` : ""} ! Moi c'est Nova. Voilà ma voix sur cet appareil.`)}
              className="mb-1 mt-1 text-sm font-bold text-primary underline underline-offset-4"
            >
              Tester la voix
            </button>
          )}
        </div>
      </Card>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number | string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-card px-2 py-3 text-center shadow-soft">
      {icon}
      <span className="font-display text-2xl font-extrabold tabular-nums">{value}</span>
      <span className="text-[12px] font-semibold leading-tight text-muted-ink">{label}</span>
    </div>
  );
}

function Badges({ course, badges }: { course: Course; badges: string[] }) {
  const units = [...course.units].sort((a, b) => a.order - b.order);
  return (
    <section aria-labelledby="badges-title">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="badges-title" className="text-xl font-extrabold">
          Mes badges
        </h2>
        <span className="text-sm font-semibold text-muted-ink">
          {badges.length}/{units.length}
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {units.map((u, i) => {
          const earned = badges.includes(u.id);
          return (
            <motion.li
              key={u.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className="flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center"
              style={
                earned
                  ? { borderColor: u.theme.primary, background: `color-mix(in srgb, ${u.theme.primary} 8%, white)` }
                  : { borderColor: "var(--color-line)", background: "var(--color-paper-deep)" }
              }
            >
              <span
                className="relative flex h-14 w-14 items-center justify-center rounded-full text-3xl"
                style={earned ? { background: u.theme.primary, boxShadow: `0 4px 0 color-mix(in srgb, ${u.theme.primary} 65%, #1D1B33)` } : { background: "#E6E2DA" }}
                aria-hidden
              >
                <span style={earned ? undefined : { filter: "grayscale(1)", opacity: 0.35 }}>{u.badge.emoji}</span>
                {!earned && (
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-card text-muted shadow">
                    <LockIcon size={13} />
                  </span>
                )}
              </span>
              <span className={`text-[12.5px] font-bold leading-tight ${earned ? "text-ink" : "text-muted-ink"}`}>{u.badge.name}</span>
              <span className="text-[12px] leading-tight text-muted-ink">
                {earned ? "Obtenu" : `Unité « ${u.title} »`}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

type ProgressState = ProgressData & {
  importData: (d: ProgressData) => void;
  reset: () => void;
};

function Portability({ progress, onDone }: { progress: ProgressState; onDone: (msg: string) => void }) {
  const [exportCode, setExportCode] = useState<string | null>(null);
  const [importCode, setImportCode] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<ProgressData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const copy = async () => {
    if (!exportCode) return;
    try {
      await navigator.clipboard.writeText(exportCode);
      onDone("Code copié ! Colle-le sur ton autre appareil.");
    } catch {
      onDone("Copie impossible : sélectionne le code et copie-le à la main.");
    }
  };

  const tryImport = () => {
    const data = parseProgressCode(importCode);
    if (!data) {
      setImportError("Ce code n'est pas valide. Vérifie que tu l'as copié en entier.");
      return;
    }
    setImportError(null);
    setPendingImport(data);
  };

  return (
    <section aria-labelledby="sync-title" className="space-y-4">
      <div>
        <h2 id="sync-title" className="text-xl font-extrabold">
          Changer d&apos;appareil
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Pas de compte ici : ta progression reste sur cet appareil. Pour la retrouver ailleurs, exporte un code puis importe-le
          sur l&apos;autre appareil.
        </p>
      </div>

      <Card className="space-y-3">
        <h3 className="font-display text-lg font-extrabold">Exporter ma progression</h3>
        {exportCode ? (
          <>
            <textarea
              readOnly
              value={exportCode}
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Ton code de progression"
              className="h-24 w-full resize-none break-all rounded-xl border-2 border-line bg-paper p-3 font-mono text-xs text-ink-soft outline-none focus:border-primary"
            />
            <Button block onClick={copy}>
              Copier le code
            </Button>
          </>
        ) : (
          <Button block variant="secondary" onClick={() => setExportCode(exportProgress(progress))}>
            Générer mon code
          </Button>
        )}
      </Card>

      <Card className="space-y-3">
        <h3 className="font-display text-lg font-extrabold">Importer une progression</h3>
        <textarea
          value={importCode}
          onChange={(e) => {
            setImportCode(e.target.value);
            setImportError(null);
          }}
          placeholder="Colle ici le code exporté depuis ton autre appareil"
          aria-label="Code de progression à importer"
          aria-invalid={Boolean(importError)}
          aria-describedby={importError ? "import-error" : undefined}
          className="h-24 w-full resize-none rounded-xl border-2 border-line bg-paper p-3 font-mono text-xs outline-none focus:border-primary"
        />
        {importError && (
          <p id="import-error" className="text-sm font-semibold text-error-dark" role="alert">
            {importError}
          </p>
        )}
        <Button block variant="secondary" disabled={!importCode.trim()} onClick={tryImport}>
          Importer
        </Button>
      </Card>

      <Card className="space-y-3 border-error/30">
        <h3 className="font-display text-lg font-extrabold">Recommencer à zéro</h3>
        <p className="text-sm text-ink-soft">Efface toute ta progression sur cet appareil : XP, série, leçons et badges.</p>
        <Button block variant="danger" onClick={() => setConfirmReset(true)}>
          Réinitialiser
        </Button>
      </Card>

      <Modal open={pendingImport !== null} onClose={() => setPendingImport(null)} title="Remplacer ta progression ?">
        {pendingImport && (
          <p className="mb-5 text-ink-soft">
            Ce code contient {Object.keys(pendingImport.completedLessons).length} leçon(s) terminée(s) et {pendingImport.xp} XP. Ta
            progression actuelle sur cet appareil sera remplacée.
          </p>
        )}
        <div className="flex flex-col gap-3">
          <Button
            block
            size="lg"
            data-autofocus
            onClick={() => {
              progress.importData(pendingImport!);
              setPendingImport(null);
              setImportCode("");
              onDone("Progression importée !");
            }}
          >
            Oui, importer
          </Button>
          <Button block variant="secondary" onClick={() => setPendingImport(null)}>
            Annuler
          </Button>
        </div>
      </Modal>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Tout effacer ?">
        <div className="mb-5 flex items-center gap-3">
          <Nova mood="surprised" size={60} />
          <p className="text-ink-soft">Ta progression sera définitivement effacée de cet appareil. Pense à l&apos;exporter avant si tu veux la garder.</p>
        </div>
        <div className="flex flex-col gap-3">
          <Button block size="lg" variant="secondary" data-autofocus onClick={() => setConfirmReset(false)}>
            Annuler
          </Button>
          <Button
            block
            variant="danger"
            onClick={() => {
              progress.reset();
              setConfirmReset(false);
              setExportCode(null);
              onDone("Progression réinitialisée.");
            }}
          >
            Oui, tout effacer
          </Button>
        </div>
      </Modal>
    </section>
  );
}
