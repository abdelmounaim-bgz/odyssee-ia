"use client";

import { useState } from "react";
import type { MascotMood } from "@/content/schema";
import { Nova, NovaSays } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useToast } from "@/components/ui/Toast";

const MOODS: MascotMood[] = ["happy", "thinking", "explaining", "surprised", "celebrating"];
const SWATCHES = [
  ["paper", "#FAF7F2"],
  ["ink", "#1D1B33"],
  ["primary", "#3B4BDB"],
  ["coral", "#FF7A59"],
  ["success", "#22A06B"],
  ["error", "#E5484D"],
  ["muted", "#8A8799"],
];

export function DesignShowcase() {
  const [progress, setProgress] = useState(0.35);
  const [open, setOpen] = useState(false);
  const { toast, show } = useToast();

  return (
    <main className="mx-auto w-full max-w-3xl space-y-10 px-4 py-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-coral">Design system</p>
        <h1 className="text-4xl font-extrabold">L&apos;Odyssée de l&apos;IA</h1>
        <p className="mt-2 text-ink-soft">Page temporaire (visible uniquement en développement).</p>
      </header>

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
        <NovaSays mood="explaining" line="Salut, moi c'est Nova ! Je t'accompagne tout au long du voyage." />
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
