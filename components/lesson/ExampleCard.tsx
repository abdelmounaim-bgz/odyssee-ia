"use client";

import { InlineMarkdown } from "@/components/ui/Markdown";
import { motion } from "motion/react";
import type { Example } from "@/content/schema";

export function ExampleCard({ example, index, accent }: { example: Example; index: number; accent: string }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.15, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-card shadow-soft"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
            style={{ background: `color-mix(in srgb, ${accent} 12%, white)` }}
            aria-hidden
          >
            {example.emoji}
          </span>
          <div className="min-w-0">
            <span
              className="inline-block rounded-full px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wider"
              style={{ background: `color-mix(in srgb, ${accent} 12%, white)`, color: `color-mix(in srgb, ${accent} 80%, #1D1B33)` }}
            >
              {example.sector}
            </span>
            <h3 className="mt-1 text-lg font-extrabold leading-snug"><InlineMarkdown text={example.title} /></h3>
          </div>
        </div>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft"><InlineMarkdown text={example.story} /></p>
      </div>
      <div className="border-t border-line bg-[#FFF6EC] px-5 py-4 sm:px-6">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-coral-dark">
          <span aria-hidden>👁️</span> L&apos;œil du chef de projet
        </p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink"><InlineMarkdown text={example.pmAngle} /></p>
      </div>
    </motion.article>
  );
}
