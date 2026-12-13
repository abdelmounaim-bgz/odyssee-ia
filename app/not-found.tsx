import { Nova } from "@/components/mascot/Nova";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
      <Nova mood="surprised" size={120} />
      <h1 className="text-3xl font-extrabold">Page introuvable</h1>
      <p className="text-ink-soft">
        Même en remontant le temps, Nova n&apos;a pas trouvé cette page. Elle n&apos;existe pas (ou plus).
      </p>
      <LinkButton href="/" size="lg">
        Retour au parcours
      </LinkButton>
    </main>
  );
}
