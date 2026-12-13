"use client";

import { useState } from "react";
import { NovaSays } from "@/components/mascot/Nova";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useHydrated, useProgress } from "@/lib/progress";

/** Optional first-name prompt shown once, on the first visit. */
export function NamePrompt() {
  const hydrated = useHydrated();
  const onboarded = useProgress((s) => s.onboarded);
  const setLearnerName = useProgress((s) => s.setLearnerName);
  const markOnboarded = useProgress((s) => s.markOnboarded);
  const [name, setName] = useState("");

  const open = hydrated && !onboarded;

  return (
    <Modal open={open} onClose={markOnboarded} title="Bienvenue à bord !">
      <div className="mb-4 mt-1">
        <NovaSays mood="happy" size={64} line="Moi c'est Nova. Et toi, comment tu t'appelles ?" />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLearnerName(name);
        }}
        className="space-y-4"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-soft">Ton prénom (facultatif)</span>
          <input
            data-autofocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoComplete="given-name"
            placeholder="Ex. Camille"
            className="h-12 w-full rounded-2xl border-2 border-line bg-paper px-4 text-base outline-none transition focus:border-primary"
          />
        </label>
        <div className="flex flex-col gap-2">
          <Button type="submit" block size="lg" disabled={!name.trim()}>
            C&apos;est parti
          </Button>
          <Button variant="ghost" block onClick={markOnboarded}>
            Passer
          </Button>
        </div>
        <p className="text-center text-xs text-muted-ink">
          Ton prénom reste sur cet appareil. Aucun compte, aucune donnée envoyée.
        </p>
      </form>
    </Modal>
  );
}
