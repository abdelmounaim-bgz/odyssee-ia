# L'Odyssée de l'IA — project rules for Claude Code

A Duolingo-style web app that teaches AI and data to **non-technical project managers**, by walking through the **history of AI**. Each era is a unit on an animated path; each lesson has 4 steps: **Théorie → Pratique → Exemples → Quiz**.

## Non-negotiables

- **All UI text is in French** (tutoiement, friendly but professional). Code, comments, file names in English.
- **The app is a content player.** All course content lives in `/content` (JSON). Never hard-code lesson text in components. The types in `/content/schema.ts` are the contract: import and use them; do not change them without being asked.
- **No login, no backend.** Progress is stored in `localStorage` (see Progress below).
- **No code for learners.** Every "Pratique" is an interactive simulation inside the app.
- **Mobile-first**, then desktop. Must feel great on a phone.
- **Respect `prefers-reduced-motion`**: keep transitions, drop big movement.
- Accessible: keyboard navigable, visible focus, color is never the only signal, drag-and-drop always has a tap alternative.

## Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- `motion` (Framer Motion) for all animation
- `canvas-confetti` for celebrations
- `zustand` with `persist` middleware for progress state
- Static content imported at build time (no runtime fetching). Deployed on Vercel.

## Folder structure

```
/app
  page.tsx                  -> the course map (home)
  lecon/[id]/page.tsx       -> lesson player
  profil/page.tsx           -> XP, streak, badges, export/import progress
/components
  map/                      -> CourseMap, UnitBanner, LessonNode, PathSvg, MascotOnMap
  lesson/                   -> LessonPlayer, StepProgress, TheoryCard, VisualRenderer, ExampleCard, LessonComplete
  practice/                 -> SwipeSort, DragToBucket, TimelineOrder, NeuronPlayground, ChatJudge, PracticeRenderer
  quiz/                     -> QuizRunner, Mcq, TrueFalse, Match, Order, QuizResult
  diagrams/                 -> NestedCircles, NeuronBio, NeuronFormal, TuringTest (animated SVG)
  mascot/                   -> Nova (SVG robot with moods)
  ui/                       -> Button, Card, ProgressBar, Toast...
/content
  schema.ts, course.json, lessons/*.json
/lib
  content.ts                -> getCourse(), getLesson(id), getNextLesson(id)
  progress.ts               -> zustand store
```

## Design direction — "friendly pro"

- Feel: a premium learning app, playful details, never childish. Think clean editorial layout + warm micro-interactions.
- **Signature idea: the map ages forward in time.** Early units (1940s–50s) use sepia/paper tones, middle units retro, recent units vivid and luminous. Use each unit's `theme` from `course.json`.
- Base palette: background `#FAF7F2` (warm paper), ink `#1D1B33`, primary `#3B4BDB`, accent coral `#FF7A59`, success `#22A06B`, error `#E5484D`, muted `#8A8799`.
- Typography: headings **Bricolage Grotesque**, body **DM Sans** (via `next/font/google`).
- Rounded corners (16–24px), soft shadows, chunky 3D-ish buttons with a pressed state (Duolingo-like but more refined).
- Mascot **Nova**: a small, round, friendly robot (original design, simple SVG), with 5 moods: happy, thinking, explaining, surprised, celebrating. Gentle idle animation (blink, float).

## The course map (home)

- Vertical scroll. Each unit starts with a **banner** (era years, title, emoji, progress e.g. "2/4").
- Lesson nodes are round buttons placed in a **zig-zag along a smooth S-curve SVG path**.
- The path is **drawn progressively** (stroke-dashoffset) up to the current lesson; the rest is dashed and faded.
- Node states: `completed` (filled, check), `current` (pulsing ring + "Commencer" bubble + Nova next to it), `locked` (grey, lock), `soon` (status "soon" in course.json: dashed outline, "Bientôt").
- Checkpoints show a trophy icon; capstone a flag.
- Auto-scroll to the current node on load.
- Top bar: XP total, streak flame, link to profile.

## The lesson player

- Top: close button (with confirm), progress bar across the **4 steps** with labels Théorie · Pratique · Exemples · Quiz.
- **Théorie**: one card at a time, swipe or "Continuer". Cards animate in (slide + fade); visuals animate after text. Nova appears with her `line` in a speech bubble.
- **Pratique**: render by `practice.type`. Show `intro` + `instructions`, then the interaction, then `successMessage` and the `pmTakeaway` box ("À retenir pour ton projet").
- **Exemples**: cards with emoji, sector tag, story, and an "L'œil du chef de projet" box (`pmAngle`).
- **Quiz**: one question at a time, check button, immediate feedback with `explanation`, shake + soft sound on error, green glow + chime on success. Nova reacts next to the question (lines in `content/nova.json`), combo from 3 correct answers in a row. Score at the end. Pass if `score >= passingScore`; otherwise "Réessayer le quiz" (theory remains accessible).
- **Lesson complete**: confetti, XP earned, streak update, badge if unit finished, `goFurther` list ("Pour aller plus loin"), button "Leçon suivante".

## Practice components (behaviour)

- `swipe-sort`: Tinder-like card stack; drag left/right or tap the two labelled buttons. Show feedback after each card. Wrong answers are re-queued at the end.
- `drag-to-bucket`: items in a tray; drag onto buckets, or tap item then tap bucket. `layout: "nested"` renders concentric circles (first bucket = outermost); `outside: true` buckets render beside. Wrong drop: item bounces back with feedback.
- `timeline-order`: shuffled event cards to reorder (drag or up/down buttons); "Vérifier" reveals years and marks correct positions; retry until correct.
- `neuron-playground`: animated neuron diagram, two input toggles, sliders for weight 1, weight 2, threshold. Live calculation shown in plain French ("1 × 1 + 1 × 1 = 2 ≥ 2 → le neurone s'allume"). Truth table with live ✓/✗ per row. Challenge solved when all rows match. For `impossible: true`, after 3 "Vérifier" attempts or tapping "Je donne ma langue au chat", show `impossibleReveal` and count it as completed.
- `chat-judge`: chat bubbles appear one by one (typing animation), then two buttons "Humain" / "Machine", then `reveal`.

- `scenario`: shows `context` first, then one step at a time: situation card + choice buttons. After a pick, reveal `consequence` with a color (best = green, ok = amber, bad = red). `bad` forces a retry of the step; `ok` offers "Continuer" or "Essayer une autre option"; `best` continues. End: stars (best on first try) and summary.
- `slider-explorer`: a big discrete slider (stops labelled with `value`). Each state animates its title, description, mood color and metric bars (value / max). Show "États explorés : 3/5". When all states are visited, show `question.prompt`; the learner places the slider and taps "Valider"; correct = `correctState` index, then show `feedback`.

- **Inline markdown everywhere**: any text field (theory body, card text, item text, choices, feedback) may contain `**bold**` or `*italic*`. Render it with a tiny shared inline-markdown helper, never show raw asterisks.

## Visual kinds (VisualRenderer)

`emoji-scene`, `keyfact`, `quote`, `comparison`, `timeline`, `diagram` (nested-circles, neuron-bio, neuron-formal, turing-test, neural-network), `flow` (steps with animated arrows, looping arrow if `cycle`), `bars` (animated horizontal bars), `table` (small styled table, rows fade in one by one).

## Sound & voice

- Sound effects are synthesized with the Web Audio API in `lib/sound.ts` (no audio files). Use `playSound(name)` / `feedback.correct()` / `feedback.wrong()`; buttons play a tap unless `silent`.
- Nova's voice uses the browser's speech synthesis (`lib/voice.ts`): `NovaSays` with a `voiceId` reads its line aloud; theory cards have an "Écouter" button (never automatic).
- On by default; toggles in the top bar, the lesson header and the profile. Settings live in `lib/settings.ts` (key `odyssee-ia-settings-v1`), separate from progress.
- Preview every sound on the dev-only `/design` page.

## Progress (localStorage, zustand persist, key `odyssee-ia-progress-v1`)

```ts
{
  completedLessons: Record<string, { score: number; completedAt: string }>,
  xp: number,
  streak: { count: number; lastActiveDate: string }, // date in local YYYY-MM-DD
  badges: string[],                                    // unit ids completed
  learnerName?: string
}
```
- Unlock rule: a lesson is available if it is the first lesson, or the previous lesson (in course order) is completed. Lessons with `status: "soon"` are never playable.
- Streak: +1 if active on consecutive days, reset if a day is missed.
- **Profile page** has "Exporter ma progression" (base64 code to copy) and "Importer" (paste code), so friends can move devices without login. Also a "Réinitialiser" with confirm.
- Ask for a first name on first visit (optional) to personalize Nova's lines.

## Quality bar

- `npm run build` and `npm run lint` must pass before you say a phase is done.
- Validate every lesson JSON against the schema at build time (`lib/content.ts` should throw a clear error naming the file and field).
- No layout shift, 60fps animations, Lighthouse performance > 90 on mobile.
