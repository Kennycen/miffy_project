# Architecture

## Layers

```
app/ (routes, shell)  →  features/* (UI + state per feature)  →  components/ui + lib (shared)
```

- `app/` holds routes and the shell only. `app/_components/` has the shell (`app-providers`, `app-header`,
  `session-effects`) and compositions that combine features (`study-app`, `miffy-room`).
- `features/<name>/` owns components, zustand store, zod schema, and tests for one domain.
- `components/ui/` is the pixel UI kit; it knows nothing about features.
- `lib/` is framework-agnostic: storage helpers, sprite parser/renderer, audio, hooks.

## Rendering & hydration

Pages are statically prerendered (`cacheComponents`). Everything stateful is client-side:

1. `layout.tsx` inline `<head>` script reads `miffy-settings` from localStorage and sets
   `<html data-theme>` before first paint (no theme flash).
2. `AppProviders` calls `hydrateStores()` after mount: settings, tasks, stats, then timer, then
   one `tick()` so a session that ended while the tab was closed completes and is logged.
3. `StudyApp` shows a loading line until `useAppReady().ready`, so server and client markup match.

## Timer

- `features/timer/engine.ts`: pure functions (`start`, `pause`, `resume`, `reset`, `skip`,
  `setMode`, `tick`, `getRemaining`, `nextMode`). Remaining = `endsAt - now`.
  They return `{ state, event }`; events are `completed | skipped | abandoned`.
- `features/timer/store.ts`: wraps the engine with `Date.now()`, logs events to the stats store,
  increments the active task's `doneSessions` on completed focus, and exposes `signal` (latest
  event + sequence number) for UI side effects.
- `features/timer/use-timer.ts`: `useTimerTicker()` is mounted once (via `SessionEffects`) and ticks
  every 250ms while running and on `visibilitychange`, updating the document title. `useTimer()` only
  returns display values (clock, progress) and is safe to use anywhere.
- `SessionEffects` reacts to `signal` on every page: chime, notification, live-region text, daily-goal
  bonus, and mascot reactions via `features/mascot/store.ts` (short-lived, not persisted).

## Stores (localStorage keys)

| Store                           | Key                   | Persisted                                                                                                      |
| ------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------- |
| `features/settings/store.ts`    | `miffy-settings` (v4) | theme, durations, longBreakEvery, autoStartNext, sound, notifications, dailyGoalMinutes, surprises, smartLines |
| `features/timer/store.ts`       | `miffy-timer`         | TimerState                                                                                                     |
| `features/tasks/store.ts`       | `miffy-tasks`         | tasks                                                                                                          |
| `features/stats/store.ts`       | `miffy-stats`         | sessions, lastWaveDay, lastGoalDay                                                                             |
| `features/room/store.ts`        | `miffy-room`          | stars, owned, placed                                                                                           |
| `features/exam/store.ts`        | `miffy-exam`          | exam (name, date, targetHours, createdAt)                                                                      |
| `features/music/store.ts`       | `miffy-music`         | source, focus/break playlists, youtubeUrl, autoSwitch, pauseWithTimer                                          |
| `features/onboarding/store.ts`  | `miffy-onboarding`    | done                                                                                                           |
| `features/mascot/play-store.ts` | `miffy-play`          | catchDay, catchesToday (peekaboo star cap)                                                                     |
| `features/ask/store.ts`         | `miffy-ask`           | last 30 chat messages, cached AI bubble-line batch                                                             |

`lib/storage/persist.ts` → `persistOptions()` gives every store: `skipHydration`, versioned
`migrate`, and a `merge` that zod-validates and backs up corrupt blobs to `<key>:backup:<ts>`.

## Mascot

`features/mascot/state.ts` → `deriveMascotState()` maps timer status + temporary windows
(celebrate 4.5s after a focus completes, wave on first visit of the day) to an animation.
Priority: celebrate > munch > happy > wave > running states > sleepy/idle; the room swaps `idle` for `walk`
while she wanders. Pet/treat windows live in the non-persisted `useMascotStore` (`pet`, `feed`).
Surprise pop-ups: `MiffySurprise` (in `AppProviders`) checks every 5 s against `nextSurpriseAt()`; when blocked
(onboarding, `dialog[open]`, hidden tab) it retries every 30 s. `useSurpriseStore` holds the open kind;
`/dev/components` can trigger each kind.
`use-frame-ticker.ts` runs requestAnimationFrame capped at the state's fps (≤ 6), frozen on
frame 0 for reduced motion. `sprite-canvas.tsx` draws parsed frames at an integer scale × rounded
devicePixelRatio.

Companions: `features/mascot/companions.ts` holds every companion (identity, palette, animations, treat, emoji);
`settings.companion` (settings v5) is the pick and `useCompanion()` reads it. The app's own name is `lib/brand.ts`
(`APP_NAME`, "Study Burrow"), used for the tab title, manifest and Spotify device. The bunny's identity
(name, species, labels, built-in lines) lives in `features/mascot/character.ts`; see docs/mascot.md
for the full map and the "different animal" guide. `pickMessage(kind, seed, aiPool?)` mixes in Gemini lines.

## Ask Miffy (Gemini)

Server-only helpers in `lib/gemini/` behind `/api/miffy/{status,chat,lines}`; the key is `GEMINI_API_KEY` on the
server. Chat streams plain text; bubble lines come in cached batches. Details: docs/ai.md.

## Styling

- `app/themes.css`: CSS variables per `[data-theme]`.
- `app/globals.css`: maps variables to Tailwind colors (`bg-paper`, `text-text-soft`), disables
  radius tokens, defines stepped `animate-*` and pixel `@utility` classes:
  `pixel-box(-sm)`, `pixel-border(-sm)`, `pixel-inset`, `pixel-press`, `pixel-stripes`, `pixel-range`, `pixelated`.

## Testing

Unit/component tests sit next to the code (`*.test.ts(x)`, Vitest + jsdom, setup in
`vitest.setup.ts`). E2E in `e2e/` runs against a production build on port 3100.

## Music & PWA

- Spotify tokens never touch localStorage: httpOnly cookies set by route handlers in `app/api/spotify/*`
  (helpers in `lib/spotify/server.ts`, PKCE in `lib/spotify/pkce.ts`).
- `features/music/spotify-sdk.ts` loads the Web Playback SDK on demand; embeds need no auth.
- `public/sw.js` + `app/manifest.ts`; the worker is registered from `app-providers.tsx` in production.
