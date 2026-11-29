# Study Burrow ♡

A cozy pixel-art study app: Pomodoro timer, task list, and a study companion you can swap (a bunny or Pip the hamster).

```bash
pnpm install
pnpm dev          # http://localhost:3000  (style guide: /dev/components)
pnpm check        # lint + typecheck + unit tests
pnpm test:e2e     # Playwright (first run: pnpm exec playwright install chromium)
```

Everything is stored locally in your browser. No account or API keys needed.

Optional: copy `.env.example` to `.env.local` to turn on Spotify and the Gemini-powered chat.

## New here?

1. Read [docs/progress.md](docs/progress.md): what's built and the **Next up** list.
2. Skim [docs/architecture.md](docs/architecture.md) for how the pieces connect.
3. Read [CLAUDE.md](CLAUDE.md) for the house rules (folder layout, pixel style, timer rules, allowed libraries).
   It's written for AI agents but applies to everyone.

| Folder            | What's in it                                                     |
| ----------------- | ---------------------------------------------------------------- |
| `src/app/`        | Routes and the app shell (Next.js App Router)                    |
| `src/features/`   | One folder per feature: its UI, store, schema and tests together |
| `src/components/` | Shared pixel UI kit (buttons, cards, modals…)                    |
| `src/lib/`        | Helpers: storage, sprites, audio, Spotify, Gemini                |
| `prompts/`        | Hand-written AI personas, one per companion                      |
| `e2e/`            | Playwright browser tests                                         |
| `docs/`           | Project memory: progress, roadmap, decisions, design specs       |
| `public/`         | Audio loops, app icons, service worker                           |
