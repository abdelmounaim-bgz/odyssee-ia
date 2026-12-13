"use client";

import Link from "next/link";
import { Nova } from "@/components/mascot/Nova";
import { BoltIcon, FlameIcon, UserIcon } from "@/components/ui/Icons";
import { displayedStreak, useHydrated, useProgress } from "@/lib/progress";

export function TopBar() {
  const hydrated = useHydrated();
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => s.streak);
  const count = hydrated ? displayedStreak(streak) : null;

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2" aria-label="L'Odyssée de l'IA, accueil">
          <Nova size={34} idle={false} label="" />
          <span className="truncate font-display text-lg font-extrabold tracking-tight">
            L&apos;Odyssée <span className="hidden text-primary min-[420px]:inline">de l&apos;IA</span>
          </span>
        </Link>
        <nav className="flex shrink-0 items-center gap-2" aria-label="Ta progression">
          <span
            className="flex h-9 min-w-[3.5rem] items-center justify-center gap-1 rounded-full bg-coral-soft px-3 text-sm font-bold text-coral-dark"
            title="Série de jours actifs"
          >
            <FlameIcon size={18} className={count ? "text-coral" : "text-muted"} />
            <span aria-hidden>{count ?? "–"}</span>
            <span className="sr-only">{count ?? 0} jour(s) de série</span>
          </span>
          <span
            className="flex h-9 min-w-[4rem] items-center justify-center gap-1 rounded-full bg-[#FFF4DA] px-3 text-sm font-bold text-[#8A5B00]"
            title="Points d'expérience"
          >
            <BoltIcon size={18} className="text-gold" />
            <span aria-hidden>{hydrated ? xp : "–"}</span>
            <span className="sr-only">{hydrated ? xp : 0} XP</span>
          </span>
          <Link
            href="/profil"
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-line bg-card text-ink-soft transition hover:border-primary hover:text-primary"
            aria-label="Mon profil"
          >
            <UserIcon size={18} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
