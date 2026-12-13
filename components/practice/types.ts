import type { Practice } from "@/content/schema";

export interface PracticeProps<T extends Practice> {
  practice: T;
  /** Seed for deterministic shuffling. */
  seed: string;
  /** Unit accent color. */
  accent: string;
  onSolved: () => void;
  onProgress?: (fraction: number) => void;
}
