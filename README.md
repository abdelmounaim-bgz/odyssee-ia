# L'Odyssée de l'IA

A Duolingo-style web app that teaches AI and data to non-technical project managers, by walking through the history of AI. UI in French.

- Project rules: [CLAUDE.md](CLAUDE.md)
- Content (lessons as JSON): [content/](content/) — schema in [content/schema.ts](content/schema.ts)
- How to add the next units: [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md#adding-the-next-units)

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # validates every lesson JSON, fails with file + field on error
npm run lint
python3 scripts/validate-content.py .
```

Dev-only helpers (not shipped to production): the `/design` page and the "🛠 Dev" panel on the map to complete lessons quickly.

Progress is stored in `localStorage` (`odyssee-ia-progress-v1`); no backend, no login. Every push to `main` deploys on Vercel.
