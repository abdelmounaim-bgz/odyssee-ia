/**
 * Content schema for "L'Odyssée de l'IA".
 * The app is a PLAYER: every lesson is a JSON file in /content/lessons/<id>.json.
 * Never hard-code course content in components.
 */

// ---------- Course index (/content/course.json) ----------

export interface Course {
  title: string;
  tagline: string;
  mascot: { name: string; description: string };
  units: Unit[];
}

export interface Unit {
  id: string;            // "u00"
  order: number;
  title: string;         // "Les pionniers"
  era: string;           // "1943 – 1956"
  emoji: string;
  description: string;
  /** Visual theme of the era. Colors go from sepia (old eras) to vivid (today). */
  theme: { primary: string; soft: string; style: "sepia" | "retro" | "modern" | "vivid" };
  badge: { name: string; emoji: string };
  lessons: LessonRef[];
}

export interface LessonRef {
  id: string;            // "u01-l02"
  title: string;
  kind: "lesson" | "checkpoint" | "capstone";
  /** "ready" = JSON file exists. "soon" = shown on the map as "Bientôt". */
  status: "ready" | "soon";
}

// ---------- Lesson (/content/lessons/<id>.json) ----------

export interface Lesson {
  id: string;
  unitId: string;
  kind: "lesson" | "checkpoint" | "capstone";
  title: string;
  subtitle: string;
  durationMin: number;
  xp: number;
  theory: TheoryCard[];      // step 1
  practice: Practice;        // step 2
  examples: Example[];       // step 3
  quiz: Quiz;                // step 4
  goFurther: Resource[];     // shown on the lesson-complete screen
}

export type MascotMood = "happy" | "thinking" | "explaining" | "surprised" | "celebrating";

export interface TheoryCard {
  id: string;
  title: string;
  /** Short markdown: **bold**, *italic*, line breaks. Max ~60 words. */
  body: string;
  mascot?: { mood: MascotMood; line?: string };
  visual?: Visual;
}

export type Visual =
  | { kind: "emoji-scene"; emojis: string[]; caption?: string }
  | { kind: "keyfact"; value: string; label: string }
  | { kind: "quote"; text: string; author: string }
  | { kind: "comparison"; left: { title: string; points: string[] }; right: { title: string; points: string[] } }
  | { kind: "timeline"; events: { year: string; label: string; highlight?: boolean }[] }
  | { kind: "diagram"; diagram: DiagramId; highlight?: string }
  /** Animated sequence of steps with arrows. cycle = last step loops back to the first. */
  | { kind: "flow"; steps: { emoji: string; label: string }[]; cycle?: boolean }
  /** Simple animated horizontal bars (values in the same unit). */
  | { kind: "bars"; bars: { label: string; value: number; highlight?: boolean }[]; unit?: string; caption?: string }
  /** Small data table (max ~5 columns, ~5 rows). */
  | { kind: "table"; columns: string[]; rows: string[][]; caption?: string };

/** Each DiagramId is an animated SVG component in /components/diagrams. */
export type DiagramId =
  | "nested-circles"   // IA ⊃ ML ⊃ DL ⊃ GenAI (+ Data on the side). highlight = "ia"|"ml"|"dl"|"genai"|"data"
  | "neuron-bio"       // biological neuron, signal flowing
  | "neuron-formal"    // inputs -> sum -> threshold -> output
  | "turing-test"      // judge, wall, human + machine
  | "neural-network";  // input layer, 2-3 hidden layers, output; signal flowing left to right

// ---------- Practice (interactive, no code) ----------

export type Practice =
  | SwipeSort
  | DragToBucket
  | TimelineOrder
  | NeuronPlayground
  | ChatJudge
  | Scenario
  | SliderExplorer;

interface PracticeBase {
  title: string;
  intro: string;
  instructions: string;
  successMessage: string;
  /** "À retenir pour ton projet" — shown after completion. */
  pmTakeaway: string;
}

export interface SwipeSort extends PracticeBase {
  type: "swipe-sort";
  leftLabel: string;
  rightLabel: string;
  cards: { id: string; text: string; emoji?: string; answer: "left" | "right"; feedback: string }[];
}

export interface DragToBucket extends PracticeBase {
  type: "drag-to-bucket";
  /** "columns" = side by side. "nested" = concentric circles, buckets ordered outer -> inner; `outside: true` buckets sit beside. */
  layout: "columns" | "nested";
  buckets: { id: string; label: string; emoji?: string; outside?: boolean }[];
  items: { id: string; text: string; bucket: string; feedback: string }[];
}

export interface TimelineOrder extends PracticeBase {
  type: "timeline-order";
  /** Stored in the correct order. UI shuffles them and hides the year until placed. */
  events: { id: string; year: number; title: string; description: string }[];
}

export interface NeuronPlayground extends PracticeBase {
  type: "neuron-playground";
  weightRange: [number, number];
  thresholdRange: [number, number];
  step: number;
  inputLabels?: [string, string];
  challenges: {
    id: string;
    name: string;
    story: string;
    inputLabels?: [string, string];
    /** rows of [input1, input2, expectedOutput] */
    truthTable: [0 | 1, 0 | 1, 0 | 1][];
    hint: string;
    /** If true, no solution exists: after 3 attempts or a "give up" tap, show `impossibleReveal`. */
    impossible?: boolean;
    impossibleReveal?: string;
  }[];
}

export interface ChatJudge extends PracticeBase {
  type: "chat-judge";
  conversations: {
    id: string;
    lines: { speaker: "juge" | "inconnu"; text: string }[];
    answer: "humain" | "machine";
    reveal: string;
  }[];
}

/**
 * Branching decision game. One step at a time: read the situation, pick a choice, see the consequence.
 * "bad" -> must retry the step. "ok" -> can continue or retry. "best" -> continue.
 * End screen: stars = number of steps solved with "best" on first try.
 */
export interface Scenario extends PracticeBase {
  type: "scenario";
  context: string;
  steps: {
    id: string;
    situation: string;
    choices: { id: string; text: string; quality: "best" | "ok" | "bad"; consequence: string }[];
  }[];
}

/**
 * A slider with discrete stops; each stop is a state with a title, description and animated metric bars.
 * The learner must visit every state, then answer `question` by placing the slider on the right state.
 */
export interface SliderExplorer extends PracticeBase {
  type: "slider-explorer";
  sliderLabel: string;
  states: {
    value: string; // label under the stop, e.g. "k = 3"
    title: string;
    description: string;
    mood?: "good" | "warning" | "bad";
    metrics?: { label: string; value: number; max: number; unit?: string }[];
  }[];
  question: { prompt: string; correctState: number; feedback: string };
}

// ---------- Examples ----------

export interface Example {
  id: string;
  title: string;
  sector: string;
  emoji: string;
  story: string;
  /** "L'œil du chef de projet" */
  pmAngle: string;
}

// ---------- Quiz ----------

export interface Quiz {
  passingScore: number; // 0..1, default 0.7
  questions: Question[];
}

export type Question =
  | { type: "mcq"; id: string; prompt: string; options: string[]; answer: number; explanation: string }
  | { type: "truefalse"; id: string; prompt: string; answer: boolean; explanation: string }
  | { type: "match"; id: string; prompt: string; pairs: { left: string; right: string }[]; explanation: string }
  | { type: "order"; id: string; prompt: string; items: string[]; explanation: string }; // items in correct order

// ---------- Go further ----------

export interface Resource {
  type: "livre" | "film" | "article" | "outil" | "cours" | "vidéo";
  title: string;
  description: string;
  url?: string;
  lang: "fr" | "en";
}
