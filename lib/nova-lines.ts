import lines from "@/content/nova.json";

export const novaLines = lines;

/** Deterministic pick (no randomness in render). */
export function pick(list: string[], index: number): string {
  return list[Math.abs(index) % list.length];
}

/** Fills {name} (", Léa" or "") and other {placeholders}. */
export function fill(template: string, vars: { name?: string; [k: string]: string | number | undefined }): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (key === "name") return vars.name ? `, ${vars.name}` : "";
    return String(vars[key] ?? "");
  });
}
