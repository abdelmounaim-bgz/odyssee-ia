"use client";

import { useSyncExternalStore } from "react";
import { playSound } from "@/lib/sound";
import { useSettings } from "@/lib/settings";
import { stopSpeaking } from "@/lib/voice";

const subscribe = (cb: () => void) => useSettings.persist.onFinishHydration(cb);

/** Round mute / unmute button (sound effects + Nova's voice together). */
export function SoundToggle({ className }: { className?: string }) {
  const hydrated = useSyncExternalStore(subscribe, () => useSettings.persist.hasHydrated(), () => false);
  const sound = useSettings((s) => s.sound);
  const voice = useSettings((s) => s.voice);
  const on = hydrated ? sound || voice : true;

  const toggle = () => {
    const next = !on;
    useSettings.setState({ sound: next, voice: next });
    if (next) playSound("tap");
    else stopSpeaking();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Couper le son" : "Activer le son"}
      title={on ? "Couper le son" : "Activer le son"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-line bg-card text-ink-soft transition hover:border-primary hover:text-primary ${className ?? ""}`}
    >
      <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" fillOpacity={0.15} />
        {on ? (
          <>
            <path d="M15.5 9a4 4 0 010 6" />
            <path d="M18 6.5a7.5 7.5 0 010 11" />
          </>
        ) : (
          <path d="M16 9.5l5 5M21 9.5l-5 5" />
        )}
      </svg>
    </button>
  );
}
