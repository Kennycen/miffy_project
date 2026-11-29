# Roadmap

Condensed from the owner's original build plan. Build phases in order; stop and summarize after each.

## Goals

- Cozy, low-anxiety studying: no guilt-tripping, gentle streaks.
- Timer accurate in background tabs; local data only (no accounts in v1).
- Charming pixel identity: crisp pixels, pastel palette, tiny stepped animations.

## Stack (only these without asking)

Next.js (App Router) + TypeScript strict · Tailwind CSS · Zustand (+persist) · Howler.js (Phase 2) ·
zod · date-fns (Phase 3) · @dnd-kit/core + sortable (+ utilities) · Vitest + React Testing Library
(+ user-event) · Playwright · ESLint + Prettier (+ tailwind plugin) · @serwist/next (Phase 4) · @google/genai (Ask Mochi, server only) · Vercel.
Fonts: Zen Maru Gothic (reading text) + Pixelify Sans (window titles, logo). Icons are hand-made pixel art.

## Phases and acceptance

| Phase         | Scope                                                                                                                                     | Done when                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 0 Scaffold    | Fonts, tokens, pixel components, style guide page                                                                                         | App runs; style guide shows every component                                  |
| 1 Core MVP    | Timer engine + UI, tasks, Mochi v1, settings                                                                                              | Timer survives backgrounding + refresh; tests pass; Mochi animates per state |
| 2 Sound       | Howler mixer: rain, cafe, fireplace, lo-fi, white noise, keys; presets; 3 chimes; autoplay prompt                                         | Mixer works with persisted volumes                                           |
| 3 Progress    | `/stats` (today, weekly bars, per task/tag, 16-week heatmap, gentle streak), Cozy Room shop with stars, daily goal celebrate, exam mode   | Heatmap, goals, purchasable decor work                                       |
| 4 Music + PWA | Spotify PKCE via route handlers, Web Playback SDK (Premium) + embed fallback, focus/break playlists; manifest, offline shell, installable | Premium playback works; free fallback shown; installable                     |
| 5 Polish      | Onboarding (3 Mochi bubbles), JSON export/import, reset data, shortcut help, more states/decor                                            | Lighthouse ≥ 90, a11y pass, export/import works                              |

## Data model (zod, versioned)

- Settings: theme, durations, longBreakEvery, autoStartNext, sound{enabled, master, channels}, notifications, dailyGoalMinutes
- TimerState: mode, status, endsAt?, remainingMs?, startedAt?, cycleCount, activeTaskId?
- Task: id, title, tag?{name,color}, estSessions, doneSessions, completed, createdAt, order
- SessionLog: id, taskId?, mode, startedAt, durationMs, completed, outcome
- Room (Phase 3): stars, owned[], placed[{itemId,x,y}]

Only fully completed focus sessions count toward rewards.

## Assets

All art authored in code. Audio: CC0/licensed only, credited in `public/audio/LICENSES.md`,
~128kbps mp3 + ogg, < 2MB each. No copyrighted music, no look-alike characters.
