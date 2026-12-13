"use client";

import { motion } from "motion/react";

/** Accessible on/off switch. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-2xl py-2 text-left disabled:opacity-50"
    >
      <span className="min-w-0">
        <span className="block font-semibold text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted-ink">{description}</span>}
      </span>
      <span
        className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors"
        style={{ background: checked ? "var(--color-success-dark)" : "#CFCAC0" }}
      >
        <motion.span
          className="h-6 w-6 rounded-full bg-white shadow"
          animate={{ x: checked ? 24 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
        <span className="sr-only">{checked ? "activé" : "désactivé"}</span>
      </span>
    </button>
  );
}
