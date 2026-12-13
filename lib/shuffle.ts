/**
 * Deterministic shuffling: the same seed always gives the same order, so
 * server and client render identically (no hydration mismatch, no impure render).
 */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const rand = mulberry32(hash(seed));
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Like seededShuffle, but never returns the original order (for "put in order" tasks). */
export function seededDerange<T>(items: readonly T[], seed: string): T[] {
  if (items.length < 2) return [...items];
  const out = seededShuffle(items, seed);
  if (out.every((x, i) => x === items[i])) out.push(out.shift()!);
  return out;
}
