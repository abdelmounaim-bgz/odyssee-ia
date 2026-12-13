"use client";

import { Nova } from "@/components/mascot/Nova";
import { Button, LinkButton } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
      <Nova mood="thinking" size={120} />
      <h1 className="text-3xl font-extrabold">Oups, un bug dans la machine</h1>
      <p className="text-ink-soft">
        Quelque chose s&apos;est mal passé. Ta progression est sauvegardée sur cet appareil, rien n&apos;est perdu.
      </p>
      <div className="flex w-full flex-col gap-3">
        <Button size="lg" block onClick={reset}>
          Réessayer
        </Button>
        <LinkButton href="/" variant="secondary" block>
          Retour au parcours
        </LinkButton>
      </div>
    </main>
  );
}
