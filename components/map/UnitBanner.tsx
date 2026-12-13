import type { Unit } from "@/content/schema";
import { darken } from "./geometry";

interface UnitBannerProps {
  unit: Unit;
  done: number | null;
  total: number;
  badgeEarned: boolean;
}

/** Era banner. Its look follows the unit theme style: sepia → retro → modern → vivid. */
export function UnitBanner({ unit, done, total, badgeEarned }: UnitBannerProps) {
  const { primary, style } = unit.theme;
  const bg =
    style === "vivid"
      ? `linear-gradient(135deg, ${darken(primary, 0.12)} 0%, ${primary} 55%, color-mix(in srgb, ${primary} 70%, #ffffff) 100%)`
      : style === "modern"
        ? `linear-gradient(160deg, ${darken(primary, 0.1)}, ${primary})`
        : darken(primary, 0.12);

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] p-5 text-white ${style === "retro" ? "retro-stripes" : ""}`}
      style={{
        background: bg,
        boxShadow:
          style === "vivid"
            ? `0 10px 30px -8px color-mix(in srgb, ${primary} 70%, transparent), 0 5px 0 ${darken(primary, 0.35)}`
            : `0 5px 0 ${darken(primary, 0.35)}`,
      }}
    >
      {style === "sepia" && (
        <div aria-hidden className="pointer-events-none absolute inset-[6px] rounded-[17px] border border-dashed border-white/35" />
      )}
      {style === "retro" && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex h-2">
          {["#F2C14E", "#F78154", "#4D9078", "#5FAD56"].map((c) => (
            <span key={c} className="flex-1" style={{ background: c, opacity: 0.85 }} />
          ))}
        </div>
      )}
      {style === "vivid" && (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/20 blur-2xl"
        />
      )}
      <div className="relative flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p
            className={`text-[13px] font-bold uppercase tracking-[0.14em] text-white/90 ${style === "sepia" ? "italic" : ""}`}
          >
            {unit.era}
          </p>
          <h2 className="mt-1 text-[22px] font-extrabold leading-tight">{unit.title}</h2>
          <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/90">{unit.description}</p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-2">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl"
            aria-hidden
            style={style === "sepia" ? { filter: "sepia(0.45)" } : undefined}
          >
            {unit.emoji}
          </span>
          <span className="rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-bold tabular-nums">
            {done ?? "–"}/{total}
            <span className="sr-only"> leçons terminées</span>
          </span>
        </div>
      </div>
      {badgeEarned && (
        <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink">
          <span aria-hidden>{unit.badge.emoji}</span> Badge « {unit.badge.name} » obtenu
        </p>
      )}
    </div>
  );
}
