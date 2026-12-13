# Plan de construction avec Claude Code

Build the app phase by phase. At each phase, paste the prompt into Claude Code, let it work, then **test in the browser** (`npm run dev` → http://localhost:3000) before moving on. Commit after each phase.

---

## Phase 0 — Setup (you, ~15 min)

1. Install Node.js (LTS) and Git. Create free accounts on GitHub and Vercel.
2. In a terminal:
   ```bash
   npx create-next-app@latest odyssee-ia --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"
   cd odyssee-ia
   ```
3. Copy the content of this kit into the project root: `CLAUDE.md`, `/content`, `/docs`.
4. `git init && git add . && git commit -m "init"`, then create a GitHub repo and push.
5. Start Claude Code in the folder (`claude`). It reads `CLAUDE.md` automatically.

---

## Phase 1 — Foundations & design system

> Read CLAUDE.md and content/schema.ts. Install motion, zustand, canvas-confetti. Set up the fonts, the color palette as Tailwind theme tokens, and base UI components (Button with 3D pressed state, Card, ProgressBar). Create the Nova mascot as an original SVG component with the 5 moods and an idle animation. Build a temporary /design page showing all components and Nova's moods so I can review the look.

✅ Check: you like the look and Nova. Ask for changes now, it's cheaper than later.

---

## Phase 2 — Content loading & course map

> Implement lib/content.ts (load course.json and lessons, validate against the schema with clear errors) and the progress store in lib/progress.ts. Then build the home page course map as described in CLAUDE.md: unit banners using each unit's theme (sepia to vivid), zig-zag nodes on an S-curve SVG path drawn progressively, node states (completed/current/locked/soon), Nova next to the current node, auto-scroll, top bar with XP and streak. Add a dev-only button to mark lessons complete so I can test states.

✅ Check: scroll the full map on mobile size (browser dev tools), the 16 units appear, Units 0–1 playable, others "Bientôt".

---

## Phase 3 — Lesson player: Théorie & Exemples

> Build /lecon/[id] with the 4-step progress bar, the close-with-confirm button, the Théorie step (animated cards, VisualRenderer for every Visual kind, Nova speech bubbles) and the Exemples step. Build the 4 animated SVG diagrams (nested-circles, neuron-bio, neuron-formal, turing-test). Use a placeholder for Pratique and Quiz for now.

✅ Check: play the theory of u00-l01 and u01-l01. Text readable, animations smooth.

---

## Phase 4 — Practice simulations

> Build the 5 practice components exactly as specified in CLAUDE.md: swipe-sort, drag-to-bucket (columns and nested layouts), timeline-order, neuron-playground, chat-judge, plus PracticeRenderer and the pmTakeaway box. Each must work with touch, mouse and keyboard.

Tip: if it's too much at once, ask for one component per prompt, starting with swipe-sort.

✅ Check: all 7 lessons' practice steps work on phone and desktop. Try to solve the neuron "ET", "OU" and "Le videur" challenges, and fail the impossible one.

---

## Phase 5 — Quiz engine & lesson completion

> Build the quiz step (mcq, truefalse, match, order) with immediate feedback and explanations, the score screen with pass/retry logic, and the lesson-complete screen (confetti, XP, streak, badge if unit finished, goFurther list, next lesson button). Wire everything to the progress store and unlock rules.

✅ Check: complete Unit 0 end-to-end; the badge appears; Unit 1 unlocks.

---

## Phase 6 — Profile & progress portability

> Build /profil: first name, XP, streak, badges grid (locked/unlocked), export/import progress code, reset with confirm. Ask for the first name on first visit (optional, skippable).

---

## Phase 7 — Polish

> Polish pass: page transitions, reduced-motion support, empty/error states, accessibility (keyboard, focus, aria labels), meta tags and a French Open Graph image, favicon from Nova. Run build, lint and a Lighthouse mobile audit and fix issues.

---

## Phase 8 — Deploy

1. On vercel.com: "Add New Project" → import your GitHub repo → Deploy (defaults are fine).
2. Every `git push` now redeploys automatically.
3. Share the URL with your friends.

---

## Phase 9 — New exercise types and visuals (for Units 2–15)

> content/schema.ts and CLAUDE.md now define two new practice types (scenario, slider-explorer), three new visual kinds (flow, bars, table) and a new diagram (neural-network). Build them following the conventions of the existing components and the behaviour described in CLAUDE.md. Then make sure every lesson in content/lessons loads and plays, and run the build.

Then run `python3 scripts/validate-content.py .` to check all lesson files.

## Adding the next units

When I send you new lesson files:
1. Drop the JSON files into `/content/lessons/`.
2. In `course.json`, set those lessons to `"status": "ready"`.
3. If a lesson uses a new practice type or diagram, ask Claude Code:
   > A new practice type `<name>` is defined in content/schema.ts and used in content/lessons/<id>.json. Build the component following the conventions of the existing practice components.
4. `npm run build`, test, commit, push.

## Tips for working with Claude Code

- One phase per conversation keeps it focused. Use `/clear` between phases.
- Be concrete when something's off: "on mobile the node bubbles overlap the path at unit 3" beats "the map looks weird".
- Screenshots help: you can paste an image into Claude Code to show a problem.
- If it goes in a bad direction, `git checkout .` and try again with a clearer prompt.
