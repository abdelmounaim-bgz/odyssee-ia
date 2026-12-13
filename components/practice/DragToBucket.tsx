"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useMemo, useRef, useState } from "react";
import type { DragToBucket as DragToBucketData } from "@/content/schema";
import { Burst } from "@/components/ui/Burst";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { seededShuffle } from "@/lib/shuffle";
import { feedback as sfx, playSound } from "@/lib/sound";
import type { PracticeProps } from "./types";

type Item = DragToBucketData["items"][number];
type Bucket = DragToBucketData["buckets"][number];

/** Finds the bucket under a viewport point (drag end). */
function bucketAt(clientX: number, clientY: number): string | null {
  for (const el of document.elementsFromPoint(clientX, clientY)) {
    const id = (el as HTMLElement).dataset?.bucket;
    if (id) return id;
  }
  return null;
}

export function DragToBucket({ practice, seed, accent, onSolved, onProgress }: PracticeProps<DragToBucketData>) {
  const order = useMemo(() => seededShuffle(practice.items, seed), [practice.items, seed]);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [skip, setSkip] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ item: Item; correct: boolean; bucket: string } | null>(null);
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null);

  const remaining = order.filter((it) => !placed[it.id]);
  const total = practice.items.length;
  const placedCount = total - remaining.length;
  const done = remaining.length === 0;
  // One item at a time: the current item is always "armed", so tapping a bucket places it.
  const current = done ? null : remaining[skip % remaining.length];
  const selected = current?.id ?? null;

  const drop = (itemId: string, bucketId: string) => {
    const item = practice.items.find((i) => i.id === itemId);
    if (!item || placed[itemId]) return;
    const correct = item.bucket === bucketId;
    setFeedback({ item, correct, bucket: bucketId });
    if (correct) {
      playSound("pop");
      sfx.correct();
      const next = { ...placed, [itemId]: bucketId };
      setPlaced(next);
      onProgress?.(Object.keys(next).length / total);
      if (Object.keys(next).length === total) onSolved();
    } else {
      sfx.wrong();
      setShake((s) => ({ id: itemId, n: (s?.n ?? 0) + 1 }));
    }
  };

  const onBucketClick = (bucketId: string) => {
    if (selected) drop(selected, bucketId);
  };

  const outer = practice.buckets.filter((b) => !b.outside);
  const outside = practice.buckets.filter((b) => b.outside);
  const bucketLabel = (id: string) => practice.buckets.find((b) => b.id === id)?.label ?? id;

  const bucketProps = (b: Bucket) => ({
    bucket: b,
    accent,
    active: hover === b.id,
    armed: Boolean(selected),
    count: Object.values(placed).filter((x) => x === b.id).length,
    onClick: () => onBucketClick(b.id),
  });

  return (
    <div className="space-y-5">
      <ProgressBar value={placedCount / total} color={accent} height={10} label="Éléments rangés" />

      {/* Tray: the item to place */}
      <div className="sticky top-[76px] z-20 rounded-[var(--radius-xl2)] border-2 border-dashed border-line bg-[#F4F0E8]/95 p-3 shadow-soft backdrop-blur-sm">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-ink">
            {done ? "Tout est rangé !" : `À ranger : ${remaining.length} restant${remaining.length > 1 ? "s" : ""}`}
          </p>
          {remaining.length > 1 && (
            <button
              type="button"
              onClick={() => {
                playSound("whoosh");
                setSkip((k) => k + 1);
              }}
              className="rounded-lg px-2 py-1 text-xs font-bold text-muted-ink underline underline-offset-2 hover:text-ink"
            >
              Passer à un autre
            </button>
          )}
        </div>
        <div className="flex min-h-[64px] items-center justify-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {current && (
              <TrayItem
                key={current.id}
                item={current}
                accent={accent}
                selected
                shakeKey={shake?.id === current.id ? shake.n : 0}
                onHover={setHover}
                onDrop={drop}
              />
            )}
          </AnimatePresence>
        </div>
        <div className="mt-2 min-h-[44px] px-1 text-[14px] leading-snug" aria-live="polite">
          {feedback ? (
            <p className={feedback.correct ? "text-success-dark" : "text-error-dark"}>
              <span className="font-bold">
                {feedback.correct ? `✓ Bien vu : ${bucketLabel(feedback.bucket)}. ` : "✗ Pas dans cette case. "}
              </span>
              {feedback.correct ? <InlineMarkdown text={feedback.item.feedback} /> : "Relis bien l'élément et réessaie."}
            </p>
          ) : (
            !done && (
              <p className="font-semibold" style={{ color: accent }}>
                Glisse-le dans la bonne case, ou touche simplement la case.
              </p>
            )
          )}
        </div>
      </div>

      {/* Buckets */}
      {practice.layout === "nested" ? (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="relative aspect-square w-full max-w-[310px]">
            {outer.map((b, i) => {
              const size = 100 - i * (72 / Math.max(outer.length - 1, 1));
              return (
                <NestedRing key={b.id} {...bucketProps(b)} size={size} depth={i} innermost={i === outer.length - 1} />
              );
            })}
          </div>
          {outside.map((b) => (
            <div key={b.id} className="w-[150px]">
              <BucketBox {...bucketProps(b)} round />
            </div>
          ))}
        </div>
      ) : (
        <div className={`grid gap-3 ${practice.buckets.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {practice.buckets.map((b) => (
            <BucketBox key={b.id} {...bucketProps(b)} items={practice.items.filter((it) => placed[it.id] === b.id)} />
          ))}
        </div>
      )}

      {practice.layout === "nested" && placedCount > 0 && (
        <div className="rounded-2xl bg-card p-3 shadow-soft">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-ink">Déjà rangés</p>
          <ul className="space-y-1.5 text-sm">
            {practice.items
              .filter((it) => placed[it.id])
              .map((it) => (
                <li key={it.id} className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[12px] font-bold text-white" style={{ background: accent }}>
                    {bucketLabel(placed[it.id])}
                  </span>
                  <span className="text-ink-soft"><InlineMarkdown text={it.text} /></span>
                </li>
              ))}
          </ul>
        </div>
      )}


    </div>
  );
}

function TrayItem({
  item,
  accent,
  selected,
  shakeKey,
  onHover,
  onDrop,
}: {
  item: Item;
  accent: string;
  selected: boolean;
  shakeKey: number;
  onHover: (id: string | null) => void;
  onDrop: (itemId: string, bucketId: string) => void;
}) {
  const lastHover = useRef<string | null>(null);

  const onDrag = (_: unknown, info: PanInfo) => {
    const id = bucketAt(info.point.x - window.scrollX, info.point.y - window.scrollY);
    if (id !== lastHover.current) {
      lastHover.current = id;
      onHover(id);
    }
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const id = bucketAt(info.point.x - window.scrollX, info.point.y - window.scrollY);
    lastHover.current = null;
    onHover(null);
    if (id) onDrop(item.id, id);
  };

  return (
    <motion.div
      drag
      dragSnapToOrigin
      dragElastic={1}
      dragMomentum={false}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.06, zIndex: 50, boxShadow: "0 16px 40px rgb(29 27 51 / 0.2)" }}
      initial={shakeKey ? false : { opacity: 0, scale: 0.8 }}
      animate={shakeKey ? { opacity: 1, scale: 1, x: [0, -8, 8, -6, 6, 0] } : { opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ x: { duration: 0.4 } }}
      key={shakeKey}
      className="relative z-10 max-w-full cursor-grab touch-none rounded-2xl border-2 bg-card px-3.5 py-2.5 text-left text-[14.5px] font-medium leading-snug shadow-[0_3px_0_var(--color-line)] active:cursor-grabbing"
      style={{ borderColor: selected ? accent : "var(--color-line)", outline: selected ? `3px solid color-mix(in srgb, ${accent} 30%, transparent)` : undefined }}
    >
      <span className="sr-only">Élément à ranger : </span>
      <InlineMarkdown text={item.text} />
    </motion.div>
  );
}

interface BucketCommon {
  bucket: Bucket;
  accent: string;
  active: boolean;
  armed: boolean;
  count: number;
  onClick: () => void;
}

function BucketBox({ bucket, accent, active, armed, count, onClick, items, round }: BucketCommon & { items?: Item[]; round?: boolean }) {
  return (
    <button
      type="button"
      data-bucket={bucket.id}
      onClick={onClick}
      aria-label={`${bucket.label} (${count} rangé${count > 1 ? "s" : ""})${armed ? " : déposer ici" : ""}`}
      className={`relative flex w-full flex-col items-center gap-1 border-2 p-3 text-center transition ${round ? "aspect-square justify-center rounded-full" : "min-h-[120px] rounded-2xl"}`}
      style={{
        borderStyle: armed || active ? "dashed" : "solid",
        borderColor: active || armed ? accent : "var(--color-line)",
        background: active ? `color-mix(in srgb, ${accent} 16%, white)` : round ? "#DDF3E8" : "var(--color-card)",
        transform: active ? "scale(1.03)" : undefined,
      }}
    >
      {bucket.emoji && <span className="text-2xl" aria-hidden>{bucket.emoji}</span>}
      <span className="font-display text-[15px] font-extrabold leading-tight">{bucket.label}</span>
      {items && items.length > 0 && (
        <span className="mt-1 flex w-full flex-col gap-1">
          {items.map((it) => (
            <span key={it.id} className="rounded-lg px-2 py-1 text-left text-[12px] leading-snug text-white" style={{ background: accent }}>
              <InlineMarkdown text={it.text} />
            </span>
          ))}
        </span>
      )}
      {!items && count > 0 && (
        <motion.span key={count} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="text-xs font-bold text-muted-ink">
          ✓ {count}
        </motion.span>
      )}
      {count > 0 && <Burst key={`b-${count}`} count={8} radius={40} />}
    </button>
  );
}

const RING_TINTS = ["#E8EBFF", "#D3D9FF", "#B9C2FF", "#FFD7CB"];

function NestedRing({
  bucket,
  accent,
  active,
  armed,
  count,
  onClick,
  size,
  depth,
  innermost,
}: BucketCommon & { size: number; depth: number; innermost: boolean }) {
  return (
    <button
      type="button"
      data-bucket={bucket.id}
      onClick={onClick}
      aria-label={`${bucket.label} (${count} rangé${count > 1 ? "s" : ""})${armed ? " : déposer ici" : ""}`}
      className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full border-2 transition-[background,border-color]"
      style={{
        width: `${size}%`,
        height: `${size}%`,
        justifyContent: innermost ? "center" : "flex-start",
        paddingTop: innermost ? 0 : "3.2%",
        background: active ? `color-mix(in srgb, ${accent} 30%, white)` : RING_TINTS[depth % RING_TINTS.length],
        borderColor: active || armed ? accent : "color-mix(in srgb, #3B4BDB 45%, white)",
        borderStyle: armed ? "dashed" : "solid",
      }}
    >
      <span className="flex items-center gap-1 whitespace-nowrap font-display text-[12.5px] font-extrabold leading-none sm:text-[13.5px]">
        {bucket.emoji && <span aria-hidden>{bucket.emoji}</span>}
        <span className={innermost ? "max-w-[70px] whitespace-normal text-center text-[12px] leading-tight" : ""}>{bucket.label}</span>
        {count > 0 && (
          <motion.span key={count} initial={{ scale: 2 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="rounded-full bg-white/80 px-1.5 text-[11px]">
            ✓{count}
          </motion.span>
        )}
      </span>
    </button>
  );
}
