"use client";

import { useState } from "react";
import type { MascotMood } from "@/content/schema";
import { Nova, NovaSays } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useToast } from "@/components/ui/Toast";
import { playSound, type SoundName } from "@/lib/sound";
import { speak } from "@/lib/voice";
import { ComponentsGallery } from "./ComponentsGallery";
import type { DesignSamples } from "./page";

const NAV = [
  ["fondations", "Fondations"],
  ["carte", "Carte"],
  ["lecon", "Leçon"],
  ["visuels", "Visuels"],
  ["pratique", "Pratique"],
  ["quiz", "Quiz"],
  ["fin", "Fin de leçon"],
  ["ui", "Petits composants"],
];

const MOODS: (MascotMood | "sad")[] = ["happy", "thinking", "explaining", "surprised", "celebrating", "sad"];
const SOUNDS: { name: SoundName; label: string }[] = [
  { name: "tap", label: "Clic" },
  { name: "correct", label: "Bonne réponse" },
  { name: "wrong", label: "Mauvaise réponse" },
  { name: "combo", label: "Combo" },
  { name: "whoosh", label: "Glissement" },
  { name: "pop", label: "Dépôt" },
  { name: "zap", label: "Neurone" },
  { name: "blip", label: "Bip" },
  { name: "message", label: "Message" },
  { name: "solved", label: "Défi réussi" },
  { name: "fanfare", label: "Leçon terminée" },
  { name: "tick", label: "Tic XP" },
  { name: "badge", label: "Badge" },
  { name: "unlock", label: "Déblocage" },
  { name: "start", label: "Début de leçon" },
  { name: "streak", label: "Série" },
];
const SWATCHES = [
  ["paper", "#FAF7F2"],
  ["ink", "#1D1B33"],
  ["primary", "#3B4BDB"],
  ["coral", "#FF7A59"],
  ["success", "#22A06B"],
  ["error", "#E5484D"],
  ["muted", "#8A8799"],
];

export function DesignShowcase({ samples }: { samples: DesignSamples }) {
  const [progress, setProgress] = useState(0.35);
  const [open, setOpen] = useState(false);
  const { toast, show } = useToast();

  return (
    <main className="mx-auto w-full max-w-3xl space-y-10 px-4 pb-24 pt-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-coral">Design system</p>
        <h1 className="text-4xl font-extrabold">L&apos;Odyssée de l&apos;IA</h1>
        <p className="mt-2 text-ink-soft">
          Tous les composants de l&apos;app, avec de vrais contenus de leçons (visible uniquement en développement). « ↻ Rejouer »
          relance un composant depuis le début.
        </p>
      </header>

      <nav
        aria-label="Sections"
        className="sticky top-0 z-30 -mx-4 flex gap-2 overflow-x-auto border-b border-line/70 bg-paper/90 px-4 py-3 backdrop-blur-md"
      >
        {NAV.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="shrink-0 rounded-full border-2 border-line bg-card px-3 py-1 text-sm font-bold text-ink-soft hover:border-primary hover:text-primary"
          >
            {label}
          </a>
        ))}
      </nav>

      <div id="fondations" className="scroll-mt-20 space-y-10">

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Nova</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {MOODS.map((m) => (
            <Card key={m} className="flex flex-col items-center gap-2">
              <Nova mood={m} size={96} />
              <span className="text-sm font-medium text-muted-ink">{m}</span>
            </Card>
          ))}
        </div>
        <NovaSays mood="explaining" line="Salut, moi c'est Nova ! Je t'accompagne tout au long du voyage." voiceId="design-demo" autoSpeak={false} />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Sons</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SOUNDS.map((snd) => (
            <Button key={snd.name} silent variant="secondary" size="sm" onClick={() => playSound(snd.name)}>
              {snd.label}
            </Button>
          ))}
        </div>
        <Button variant="secondary" onClick={() => speak("design-voice", "Bonjour ! Je suis Nova, ta guide dans l'histoire de l'intelligence artificielle.")}>
          Tester la voix de Nova
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Couleurs</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-7">
          {SWATCHES.map(([name, hex]) => (
            <div key={name} className="space-y-1">
              <div className="h-14 rounded-2xl border border-line" style={{ background: hex }} />
              <p className="text-xs font-semibold">{name}</p>
              <p className="text-xs text-muted-ink">{hex}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Boutons</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Continuer</Button>
          <Button variant="coral">Commencer</Button>
          <Button variant="success">Vérifier</Button>
          <Button variant="danger">Quitter</Button>
          <Button variant="secondary">Retour</Button>
          <Button variant="ghost">Passer</Button>
          <Button disabled>Désactivé</Button>
        </div>
        <Button size="lg" block onClick={() => show("Bien joué !")}>
          Bouton large (toast)
        </Button>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Progression & cartes</h2>
        <ProgressBar value={progress} label="Exemple" />
        <div className="flex gap-3">
          <Button size="sm" variant="secondary" onClick={() => setProgress((p) => Math.max(0, p - 0.15))}>
            −
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setProgress((p) => Math.min(1, p + 0.15))}>
            +
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
            Ouvrir la modale
          </Button>
        </div>
        <Card>
          <h3 className="text-xl font-bold">Une carte</h3>
          <p className="mt-2 text-ink-soft">
            Coins arrondis, ombre douce, typographie <strong>DM Sans</strong> pour le texte et{" "}
            <strong>Bricolage Grotesque</strong> pour les titres.
          </p>
        </Card>
      </section>

      </div>

      <ComponentsGallery samples={samples} />

      <Modal open={open} onClose={() => setOpen(false)} title="Quitter la leçon ?">
        <p className="mb-5 text-ink-soft">Ta progression dans cette leçon sera perdue.</p>
        <div className="flex flex-col gap-3">
          <Button block onClick={() => setOpen(false)} data-autofocus>
            Continuer la leçon
          </Button>
          <Button block variant="secondary" onClick={() => setOpen(false)}>
            Quitter
          </Button>
        </div>
      </Modal>
      {toast}
    </main>
  );
}
