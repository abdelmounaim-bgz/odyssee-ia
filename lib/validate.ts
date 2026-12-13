/**
 * Hand-rolled validation of the JSON content against /content/schema.ts.
 * Errors name the file and the exact field, e.g.
 *   content/lessons/u01-l01.json → practice.challenges[2].truthTable[1]: expected 3 values
 */
import type { Course, Lesson } from "@/content/schema";

type Obj = Record<string, unknown>;

export class ContentError extends Error {
  constructor(file: string, field: string, message: string) {
    super(`[content] ${file} → ${field || "(root)"}: ${message}`);
    this.name = "ContentError";
  }
}

class V {
  constructor(private file: string) {}

  fail(path: string, msg: string): never {
    throw new ContentError(this.file, path, msg);
  }

  obj(v: unknown, path: string): Obj {
    if (typeof v !== "object" || v === null || Array.isArray(v)) this.fail(path, "expected an object");
    return v as Obj;
  }

  str(v: unknown, path: string, opts: { optional?: boolean } = {}): string | undefined {
    if (v === undefined && opts.optional) return undefined;
    if (typeof v !== "string") this.fail(path, `expected a string, got ${describe(v)}`);
    if (v.trim() === "") this.fail(path, "must not be empty");
    return v;
  }

  num(v: unknown, path: string, opts: { min?: number; max?: number; int?: boolean } = {}): number {
    if (typeof v !== "number" || Number.isNaN(v)) this.fail(path, `expected a number, got ${describe(v)}`);
    if (opts.int && !Number.isInteger(v)) this.fail(path, `expected an integer, got ${v}`);
    if (opts.min !== undefined && v < opts.min) this.fail(path, `must be ≥ ${opts.min}, got ${v}`);
    if (opts.max !== undefined && v > opts.max) this.fail(path, `must be ≤ ${opts.max}, got ${v}`);
    return v;
  }

  bool(v: unknown, path: string, opts: { optional?: boolean } = {}): boolean | undefined {
    if (v === undefined && opts.optional) return undefined;
    if (typeof v !== "boolean") this.fail(path, `expected true/false, got ${describe(v)}`);
    return v;
  }

  oneOf<T extends string>(v: unknown, path: string, values: readonly T[]): T {
    if (typeof v !== "string" || !values.includes(v as T))
      this.fail(path, `expected one of ${values.map((x) => `"${x}"`).join(", ")}, got ${describe(v)}`);
    return v as T;
  }

  arr(v: unknown, path: string, opts: { min?: number; optional?: boolean } = {}): unknown[] {
    if (v === undefined && opts.optional) return [];
    if (!Array.isArray(v)) this.fail(path, `expected an array, got ${describe(v)}`);
    if (opts.min !== undefined && v.length < opts.min) this.fail(path, `expected at least ${opts.min} item(s), got ${v.length}`);
    return v;
  }

  uniqueIds(items: unknown[], path: string) {
    const seen = new Set<string>();
    items.forEach((it, i) => {
      const id = (it as Obj).id as string;
      if (seen.has(id)) this.fail(`${path}[${i}].id`, `duplicate id "${id}"`);
      seen.add(id);
    });
  }
}

function describe(v: unknown) {
  if (v === undefined) return "nothing (missing)";
  if (v === null) return "null";
  if (Array.isArray(v)) return "an array";
  return `${typeof v} ${JSON.stringify(v)?.slice(0, 40)}`;
}

const KINDS = ["lesson", "checkpoint", "capstone"] as const;
const MOODS = ["happy", "thinking", "explaining", "surprised", "celebrating"] as const;
const DIAGRAMS = ["nested-circles", "neuron-bio", "neuron-formal", "turing-test", "neural-network"] as const;
const PRACTICES = [
  "swipe-sort",
  "drag-to-bucket",
  "timeline-order",
  "neuron-playground",
  "chat-judge",
  "scenario",
  "slider-explorer",
] as const;
const RESOURCE_TYPES = ["livre", "film", "article", "outil", "cours", "vidéo"] as const;

export function validateCourse(raw: unknown, file = "content/course.json"): Course {
  const v = new V(file);
  const c = v.obj(raw, "");
  v.str(c.title, "title");
  v.str(c.tagline, "tagline");
  const mascot = v.obj(c.mascot, "mascot");
  v.str(mascot.name, "mascot.name");
  v.str(mascot.description, "mascot.description");
  const units = v.arr(c.units, "units", { min: 1 });
  v.uniqueIds(units, "units");
  const lessonIds = new Set<string>();
  units.forEach((u, ui) => {
    const p = `units[${ui}]`;
    const unit = v.obj(u, p);
    v.str(unit.id, `${p}.id`);
    v.num(unit.order, `${p}.order`, { int: true });
    v.str(unit.title, `${p}.title`);
    v.str(unit.era, `${p}.era`);
    v.str(unit.emoji, `${p}.emoji`);
    v.str(unit.description, `${p}.description`);
    const theme = v.obj(unit.theme, `${p}.theme`);
    for (const k of ["primary", "soft"] as const) {
      const color = v.str(theme[k], `${p}.theme.${k}`)!;
      if (!/^#[0-9a-fA-F]{6}$/.test(color)) v.fail(`${p}.theme.${k}`, `expected a hex color like #3B4BDB, got "${color}"`);
    }
    v.oneOf(theme.style, `${p}.theme.style`, ["sepia", "retro", "modern", "vivid"] as const);
    const badge = v.obj(unit.badge, `${p}.badge`);
    v.str(badge.name, `${p}.badge.name`);
    v.str(badge.emoji, `${p}.badge.emoji`);
    const lessons = v.arr(unit.lessons, `${p}.lessons`, { min: 1 });
    lessons.forEach((l, li) => {
      const lp = `${p}.lessons[${li}]`;
      const ref = v.obj(l, lp);
      const id = v.str(ref.id, `${lp}.id`)!;
      if (lessonIds.has(id)) v.fail(`${lp}.id`, `duplicate lesson id "${id}"`);
      lessonIds.add(id);
      v.str(ref.title, `${lp}.title`);
      v.oneOf(ref.kind, `${lp}.kind`, KINDS);
      v.oneOf(ref.status, `${lp}.status`, ["ready", "soon"] as const);
    });
  });
  return raw as Course;
}

export function validateLesson(raw: unknown, file: string, expectedId: string): Lesson {
  const v = new V(file);
  const l = v.obj(raw, "");
  const id = v.str(l.id, "id")!;
  if (id !== expectedId) v.fail("id", `expected "${expectedId}" (must match the file name), got "${id}"`);
  v.str(l.unitId, "unitId");
  v.oneOf(l.kind, "kind", KINDS);
  v.str(l.title, "title");
  v.str(l.subtitle, "subtitle");
  v.num(l.durationMin, "durationMin", { min: 1 });
  v.num(l.xp, "xp", { min: 0, int: true });

  // Theory
  const theory = v.arr(l.theory, "theory", { min: 1 });
  v.uniqueIds(theory, "theory");
  theory.forEach((t, i) => {
    const p = `theory[${i}]`;
    const card = v.obj(t, p);
    v.str(card.id, `${p}.id`);
    v.str(card.title, `${p}.title`);
    v.str(card.body, `${p}.body`);
    if (card.mascot !== undefined) {
      const m = v.obj(card.mascot, `${p}.mascot`);
      v.oneOf(m.mood, `${p}.mascot.mood`, MOODS);
      v.str(m.line, `${p}.mascot.line`, { optional: true });
    }
    if (card.visual !== undefined) validateVisual(v, card.visual, `${p}.visual`);
  });

  validatePractice(v, l.practice, "practice");

  // Examples
  const examples = v.arr(l.examples, "examples", { min: 1 });
  v.uniqueIds(examples, "examples");
  examples.forEach((e, i) => {
    const p = `examples[${i}]`;
    const ex = v.obj(e, p);
    for (const k of ["id", "title", "sector", "emoji", "story", "pmAngle"]) v.str(ex[k], `${p}.${k}`);
  });

  // Quiz
  const quiz = v.obj(l.quiz, "quiz");
  v.num(quiz.passingScore, "quiz.passingScore", { min: 0, max: 1 });
  const questions = v.arr(quiz.questions, "quiz.questions", { min: 1 });
  v.uniqueIds(questions, "quiz.questions");
  questions.forEach((q, i) => {
    const p = `quiz.questions[${i}]`;
    const qq = v.obj(q, p);
    const type = v.oneOf(qq.type, `${p}.type`, ["mcq", "truefalse", "match", "order"] as const);
    v.str(qq.id, `${p}.id`);
    v.str(qq.prompt, `${p}.prompt`);
    v.str(qq.explanation, `${p}.explanation`);
    if (type === "mcq") {
      const options = v.arr(qq.options, `${p}.options`, { min: 2 });
      options.forEach((o, oi) => v.str(o, `${p}.options[${oi}]`));
      v.num(qq.answer, `${p}.answer`, { int: true, min: 0, max: options.length - 1 });
    } else if (type === "truefalse") {
      v.bool(qq.answer, `${p}.answer`);
    } else if (type === "match") {
      const pairs = v.arr(qq.pairs, `${p}.pairs`, { min: 2 });
      pairs.forEach((pair, pi) => {
        const pp = v.obj(pair, `${p}.pairs[${pi}]`);
        v.str(pp.left, `${p}.pairs[${pi}].left`);
        v.str(pp.right, `${p}.pairs[${pi}].right`);
      });
    } else {
      const items = v.arr(qq.items, `${p}.items`, { min: 2 });
      items.forEach((it, ii) => v.str(it, `${p}.items[${ii}]`));
    }
  });

  // Go further
  const res = v.arr(l.goFurther, "goFurther");
  res.forEach((r, i) => {
    const p = `goFurther[${i}]`;
    const rr = v.obj(r, p);
    v.oneOf(rr.type, `${p}.type`, RESOURCE_TYPES);
    v.str(rr.title, `${p}.title`);
    v.str(rr.description, `${p}.description`);
    const url = v.str(rr.url, `${p}.url`, { optional: true });
    if (url && !/^https?:\/\//.test(url)) v.fail(`${p}.url`, "must start with http:// or https://");
    v.oneOf(rr.lang, `${p}.lang`, ["fr", "en"] as const);
  });

  return raw as Lesson;
}

function validateVisual(v: V, raw: unknown, p: string) {
  const vis = v.obj(raw, p);
  const kind = v.oneOf(vis.kind, `${p}.kind`, [
    "emoji-scene",
    "keyfact",
    "quote",
    "comparison",
    "timeline",
    "diagram",
    "flow",
    "bars",
    "table",
  ] as const);
  switch (kind) {
    case "emoji-scene":
      v.arr(vis.emojis, `${p}.emojis`, { min: 1 }).forEach((e, i) => v.str(e, `${p}.emojis[${i}]`));
      v.str(vis.caption, `${p}.caption`, { optional: true });
      break;
    case "keyfact":
      v.str(vis.value, `${p}.value`);
      v.str(vis.label, `${p}.label`);
      break;
    case "quote":
      v.str(vis.text, `${p}.text`);
      v.str(vis.author, `${p}.author`);
      break;
    case "comparison":
      for (const side of ["left", "right"] as const) {
        const s = v.obj(vis[side], `${p}.${side}`);
        v.str(s.title, `${p}.${side}.title`);
        v.arr(s.points, `${p}.${side}.points`, { min: 1 }).forEach((pt, i) => v.str(pt, `${p}.${side}.points[${i}]`));
      }
      break;
    case "timeline":
      v.arr(vis.events, `${p}.events`, { min: 1 }).forEach((e, i) => {
        const ev = v.obj(e, `${p}.events[${i}]`);
        v.str(ev.year, `${p}.events[${i}].year`);
        v.str(ev.label, `${p}.events[${i}].label`);
        v.bool(ev.highlight, `${p}.events[${i}].highlight`, { optional: true });
      });
      break;
    case "diagram":
      v.oneOf(vis.diagram, `${p}.diagram`, DIAGRAMS);
      v.str(vis.highlight, `${p}.highlight`, { optional: true });
      break;
    case "flow":
      v.arr(vis.steps, `${p}.steps`, { min: 2 }).forEach((st, i) => {
        const sp = v.obj(st, `${p}.steps[${i}]`);
        v.str(sp.emoji, `${p}.steps[${i}].emoji`);
        v.str(sp.label, `${p}.steps[${i}].label`);
      });
      v.bool(vis.cycle, `${p}.cycle`, { optional: true });
      break;
    case "bars":
      v.arr(vis.bars, `${p}.bars`, { min: 1 }).forEach((b, i) => {
        const bp = v.obj(b, `${p}.bars[${i}]`);
        v.str(bp.label, `${p}.bars[${i}].label`);
        v.num(bp.value, `${p}.bars[${i}].value`, { min: 0 });
        v.bool(bp.highlight, `${p}.bars[${i}].highlight`, { optional: true });
      });
      if (vis.unit !== undefined && typeof vis.unit !== "string") v.fail(`${p}.unit`, "expected a string");
      v.str(vis.caption, `${p}.caption`, { optional: true });
      break;
    case "table": {
      const cols = v.arr(vis.columns, `${p}.columns`, { min: 1 });
      cols.forEach((c, i) => {
        if (typeof c !== "string") v.fail(`${p}.columns[${i}]`, "expected a string");
      });
      v.arr(vis.rows, `${p}.rows`, { min: 1 }).forEach((r, i) => {
        const row = v.arr(r, `${p}.rows[${i}]`);
        if (row.length !== cols.length) v.fail(`${p}.rows[${i}]`, `expected ${cols.length} cells (one per column), got ${row.length}`);
        row.forEach((cell, ci) => {
          if (typeof cell !== "string") v.fail(`${p}.rows[${i}][${ci}]`, "expected a string");
        });
      });
      v.str(vis.caption, `${p}.caption`, { optional: true });
      break;
    }
  }
}

function validatePractice(v: V, raw: unknown, p: string) {
  const pr = v.obj(raw, p);
  const type = v.oneOf(pr.type, `${p}.type`, PRACTICES);
  for (const k of ["title", "intro", "instructions", "successMessage", "pmTakeaway"]) v.str(pr[k], `${p}.${k}`);

  switch (type) {
    case "swipe-sort": {
      v.str(pr.leftLabel, `${p}.leftLabel`);
      v.str(pr.rightLabel, `${p}.rightLabel`);
      const cards = v.arr(pr.cards, `${p}.cards`, { min: 1 });
      v.uniqueIds(cards, `${p}.cards`);
      cards.forEach((c, i) => {
        const cp = `${p}.cards[${i}]`;
        const card = v.obj(c, cp);
        v.str(card.id, `${cp}.id`);
        v.str(card.text, `${cp}.text`);
        v.str(card.emoji, `${cp}.emoji`, { optional: true });
        v.oneOf(card.answer, `${cp}.answer`, ["left", "right"] as const);
        v.str(card.feedback, `${cp}.feedback`);
      });
      break;
    }
    case "drag-to-bucket": {
      v.oneOf(pr.layout, `${p}.layout`, ["columns", "nested"] as const);
      const buckets = v.arr(pr.buckets, `${p}.buckets`, { min: 2 });
      v.uniqueIds(buckets, `${p}.buckets`);
      const bucketIds = new Set<string>();
      buckets.forEach((b, i) => {
        const bp = `${p}.buckets[${i}]`;
        const bucket = v.obj(b, bp);
        bucketIds.add(v.str(bucket.id, `${bp}.id`)!);
        v.str(bucket.label, `${bp}.label`);
        v.str(bucket.emoji, `${bp}.emoji`, { optional: true });
        v.bool(bucket.outside, `${bp}.outside`, { optional: true });
      });
      const items = v.arr(pr.items, `${p}.items`, { min: 1 });
      v.uniqueIds(items, `${p}.items`);
      items.forEach((it, i) => {
        const ip = `${p}.items[${i}]`;
        const item = v.obj(it, ip);
        v.str(item.id, `${ip}.id`);
        v.str(item.text, `${ip}.text`);
        const bucket = v.str(item.bucket, `${ip}.bucket`)!;
        if (!bucketIds.has(bucket)) v.fail(`${ip}.bucket`, `unknown bucket "${bucket}" (known: ${[...bucketIds].join(", ")})`);
        v.str(item.feedback, `${ip}.feedback`);
      });
      break;
    }
    case "timeline-order": {
      const events = v.arr(pr.events, `${p}.events`, { min: 2 });
      v.uniqueIds(events, `${p}.events`);
      let prevYear = -Infinity;
      events.forEach((e, i) => {
        const ep = `${p}.events[${i}]`;
        const ev = v.obj(e, ep);
        v.str(ev.id, `${ep}.id`);
        const year = v.num(ev.year, `${ep}.year`, { int: true });
        if (year < prevYear) v.fail(`${ep}.year`, "events must be stored in chronological order");
        prevYear = year;
        v.str(ev.title, `${ep}.title`);
        v.str(ev.description, `${ep}.description`);
      });
      break;
    }
    case "neuron-playground": {
      const range = (key: string) => {
        const r = v.arr(pr[key], `${p}.${key}`, { min: 2 });
        const a = v.num(r[0], `${p}.${key}[0]`);
        const b = v.num(r[1], `${p}.${key}[1]`);
        if (r.length !== 2 || a >= b) v.fail(`${p}.${key}`, "expected [min, max] with min < max");
      };
      range("weightRange");
      range("thresholdRange");
      v.num(pr.step, `${p}.step`, { min: 0.01 });
      if (pr.inputLabels !== undefined) labels(v, pr.inputLabels, `${p}.inputLabels`);
      const challenges = v.arr(pr.challenges, `${p}.challenges`, { min: 1 });
      v.uniqueIds(challenges, `${p}.challenges`);
      challenges.forEach((c, i) => {
        const cp = `${p}.challenges[${i}]`;
        const ch = v.obj(c, cp);
        v.str(ch.id, `${cp}.id`);
        v.str(ch.name, `${cp}.name`);
        v.str(ch.story, `${cp}.story`);
        if (ch.inputLabels !== undefined) labels(v, ch.inputLabels, `${cp}.inputLabels`);
        v.arr(ch.truthTable, `${cp}.truthTable`, { min: 1 }).forEach((row, ri) => {
          const rp = `${cp}.truthTable[${ri}]`;
          const r = v.arr(row, rp);
          if (r.length !== 3) v.fail(rp, `expected 3 values [input1, input2, output], got ${r.length}`);
          r.forEach((x, xi) => {
            if (x !== 0 && x !== 1) v.fail(`${rp}[${xi}]`, `expected 0 or 1, got ${describe(x)}`);
          });
        });
        v.str(ch.hint, `${cp}.hint`);
        const impossible = v.bool(ch.impossible, `${cp}.impossible`, { optional: true });
        if (impossible) v.str(ch.impossibleReveal, `${cp}.impossibleReveal`);
      });
      break;
    }
    case "scenario": {
      v.str(pr.context, `${p}.context`);
      const steps = v.arr(pr.steps, `${p}.steps`, { min: 1 });
      v.uniqueIds(steps, `${p}.steps`);
      steps.forEach((st, i) => {
        const sp = `${p}.steps[${i}]`;
        const step = v.obj(st, sp);
        v.str(step.id, `${sp}.id`);
        v.str(step.situation, `${sp}.situation`);
        const choices = v.arr(step.choices, `${sp}.choices`, { min: 2 });
        v.uniqueIds(choices, `${sp}.choices`);
        let hasBest = false;
        choices.forEach((c, ci) => {
          const cp = `${sp}.choices[${ci}]`;
          const choice = v.obj(c, cp);
          v.str(choice.id, `${cp}.id`);
          v.str(choice.text, `${cp}.text`);
          if (v.oneOf(choice.quality, `${cp}.quality`, ["best", "ok", "bad"] as const) === "best") hasBest = true;
          v.str(choice.consequence, `${cp}.consequence`);
        });
        if (!hasBest) v.fail(`${sp}.choices`, "at least one choice must have quality \"best\"");
      });
      break;
    }
    case "slider-explorer": {
      v.str(pr.sliderLabel, `${p}.sliderLabel`);
      const states = v.arr(pr.states, `${p}.states`, { min: 2 });
      states.forEach((st, i) => {
        const sp = `${p}.states[${i}]`;
        const state = v.obj(st, sp);
        v.str(state.value, `${sp}.value`);
        v.str(state.title, `${sp}.title`);
        v.str(state.description, `${sp}.description`);
        if (state.mood !== undefined) v.oneOf(state.mood, `${sp}.mood`, ["good", "warning", "bad"] as const);
        v.arr(state.metrics, `${sp}.metrics`, { optional: true }).forEach((m, mi) => {
          const mp = `${sp}.metrics[${mi}]`;
          const metric = v.obj(m, mp);
          v.str(metric.label, `${mp}.label`);
          v.num(metric.value, `${mp}.value`, { min: 0 });
          v.num(metric.max, `${mp}.max`, { min: 0.0001 });
          if (metric.unit !== undefined && typeof metric.unit !== "string") v.fail(`${mp}.unit`, "expected a string");
        });
      });
      const q = v.obj(pr.question, `${p}.question`);
      v.str(q.prompt, `${p}.question.prompt`);
      v.num(q.correctState, `${p}.question.correctState`, { int: true, min: 0, max: states.length - 1 });
      v.str(q.feedback, `${p}.question.feedback`);
      break;
    }
    case "chat-judge": {
      const convs = v.arr(pr.conversations, `${p}.conversations`, { min: 1 });
      v.uniqueIds(convs, `${p}.conversations`);
      convs.forEach((c, i) => {
        const cp = `${p}.conversations[${i}]`;
        const conv = v.obj(c, cp);
        v.str(conv.id, `${cp}.id`);
        v.arr(conv.lines, `${cp}.lines`, { min: 1 }).forEach((ln, li) => {
          const lp = `${cp}.lines[${li}]`;
          const line = v.obj(ln, lp);
          v.oneOf(line.speaker, `${lp}.speaker`, ["juge", "inconnu"] as const);
          v.str(line.text, `${lp}.text`);
        });
        v.oneOf(conv.answer, `${cp}.answer`, ["humain", "machine"] as const);
        v.str(conv.reveal, `${cp}.reveal`);
      });
      break;
    }
  }
}

function labels(v: V, raw: unknown, p: string) {
  const a = v.arr(raw, p);
  if (a.length !== 2) v.fail(p, `expected 2 labels, got ${a.length}`);
  a.forEach((x, i) => v.str(x, `${p}[${i}]`));
}
