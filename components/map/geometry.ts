/** Layout constants for the zig-zag course map. */
export const MAP_WIDTH = 300;
export const ROW = 108;
export const TOP_PAD = 36;
export const BOTTOM_PAD = 28;
export const NODE = 68;

/** Horizontal offsets following a smooth S-curve, indexed by global lesson index. */
const OFFSETS = [0, 52, 84, 52, 0, -52, -84, -52];

export function nodeOffset(globalIndex: number): number {
  return OFFSETS[globalIndex % OFFSETS.length];
}

export function nodeCenter(localIndex: number, globalIndex: number) {
  return { x: MAP_WIDTH / 2 + nodeOffset(globalIndex), y: TOP_PAD + localIndex * ROW + NODE / 2 };
}

export function sectionHeight(count: number) {
  return TOP_PAD + (count - 1) * ROW + NODE + BOTTOM_PAD;
}

/** Smooth vertical S-curve through the points. */
export function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dy = (b.y - a.y) / 2;
    d += ` C ${a.x} ${a.y + dy}, ${b.x} ${b.y - dy}, ${b.x} ${b.y}`;
  }
  return d;
}

export function darken(hex: string, amount = 0.28) {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - amount) * 100)}%, #1D1B33)`;
}
