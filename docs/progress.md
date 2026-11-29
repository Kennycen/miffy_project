# Progress

_Last updated: 2026-11-29_

## Status

| Milestone         | Status       | Notes                                                                                                             |
| ----------------- | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| M0 Scaffold       | ✅ Done      | pnpm, src/, fonts, pixel UI kit, `/dev/components` style guide                                                    |
| M1 Timer          | ✅ Done      | Timestamp engine, presets + custom, survives background tabs and refresh                                          |
| M2 Tasks + Mascot | ✅ Done (v1) | Tasks tied to sessions; Mochi idle/focus/break/celebrate/wave                                                     |
| M3 Sound          | ✅ Done      | Howler mixer, 6 generated CC0 loops, presets, 3 chimes, ducking, autoplay prompt                                  |
| M4 Stats + Room   | ✅ Done      | /stats (today, streak, week bars, heatmap, per task/course), Cozy Room shop, goal bonus, exam mode                |
| M5 Spotify + PWA  | ✅ Done      | PKCE route handlers, Premium SDK player + free embed, YouTube embed, manifest, offline SW                         |
| M6 Polish         | ✅ Done      | Onboarding, backup/restore/reset, shortcuts help, sleepy Mochi, contrast tests                                    |
| Readable font     | ✅ Done      | Zen Maru Gothic for reading text, Pixelify Sans for titles; Press Start 2P removed                                |
| M7 Playtime       | ✅ Done      | Wandering, petting, strawberry treats, surprise pop-ups (peekaboo/boop/stretch/water)                             |
| M8 Ask Mochi      | ✅ Done      | Gemini chat (streaming), smart bubble lines (batched), hand-written persona, `CHARACTER` file, phone layout fixes |

Branch: `main` (PR #1 merged phases 0–5; Kenny asked for work directly on `main` from Phase 6).

## Done so far

- Pixel UI kit: button, window card, progress, modal (native `<dialog>`), toggle, slider, 8x8 icons.
- 6 themes with no-flash inline script: strawberry, matcha, blueberry, lavender, lemon, night.
- Timer: Focus/Short/Long, presets 25/5/15, 50/10/20, 90/20/30 + custom (min 0.1), long break
  every N, auto-start, chime (synthesized Web Audio), opt-in notifications, title countdown,
  Space/S/R shortcuts, completed/skipped/abandoned session logging.
- Tasks: add/edit/delete/complete, drag reorder (dnd-kit), course tag + color, current task,
  est vs done hearts, done list.
- Mochi (redesigned: white, round head, upright ears, sage scarf): 5 states, kind speech bubbles, celebrate sparkles, flower pot grows with today's sessions.
- Settings drawer: theme, durations, long-break interval, auto-start, sound, notifications, daily goal.
- Pulled forward from Phase 3: daily goal progress bar (minutes today / goal).
- Tests: 34 unit/component (Vitest), 3 e2e (Playwright). CI workflow in `.github/workflows/ci.yml`.
- Reorganized to feature folders; CSS moved into `src/app` as Tailwind v4 `@utility` classes.

## Phase 2 notes

- Audio is generated in code (numpy) as 22kHz mono WAV, all < 1.2MB; credited in `public/audio/LICENSES.md`.
  No encoder was available, so mp3/ogg transcoding is a follow-up.
- Settings schema is now v2 (adds `sound.chime`, `sound.ducking`) with a tested v1 → v2 migration.
- Timer digits are a custom 6x9 pixel numeral set (`components/ui/pixel-digits.tsx`) for legible curves.

## Phase 3 notes

- Stars: +1 per completed focus session (timer store), +3 when the daily goal is reached (once per day,
  `session-effects.tsx`). Decor has fixed slots (`features/room/items.ts`); the window follows the clock.
- Timer ticking, chime, notifications and goal checks now run app-wide (`app/_components/session-effects.tsx`)
  so sessions finish correctly while you're on /stats.
- Streak forgives one rest day between study days; two missed days in a row end it.

## Phase 4 notes

- Spotify: `/api/spotify/{login,callback,refresh,token,status,logout}`. PKCE (no secret), tokens in httpOnly
  cookies; `/token` hands the access token to the Web Playback SDK. Free users and unconfigured servers get
  the playlist embed. Mode-based playlist switching and pause-with-timer work in SDK mode.
- PWA: `app/manifest.ts`, pixel icons in `public/icons/`, hand-written `public/sw.js` (network-first pages,
  cache-first audio + static assets), registered in production only.

## Phase 5 notes

- Onboarding: 3 steps from Mochi on first visit (`features/onboarding`), skippable.
- Settings → Your data: download backup (JSON), restore (validated, known keys only), reset all.
- `?` opens keyboard shortcuts anywhere; footer link too.
- Mochi `sleepy` state when idle between 23:00 and 05:00.
- Every theme passes WCAG AA for text, soft text, and accent buttons (`src/lib/theme-contrast.test.ts`).
- `/dev/components` returns 404 in production (`src/proxy.ts`).

## Phase 6 notes (Mochi playtime)

- Spec: `docs/superpowers/specs/2026-11-29-mochi-playtime-design.md`; plan: `docs/superpowers/plans/2026-11-29-mochi-playtime.md`.
- New sprites walk/happy/munch/peek + 16x16 strawberry. Settings v3 adds `surprises` (migration tested).
- New persisted store `mochi-play` (in backups). Room `spend()` for treats.

## Phase 8 notes (Ask Mochi)

- Spec: `docs/superpowers/specs/2026-11-29-ask-mochi-design.md`; plan: `docs/superpowers/plans/2026-11-29-ask-mochi.md`.
- Setup, quotas, prompt assembly: `docs/ai.md`. Persona: `prompts/mochi-persona.md` (Kenny writes it).
- Routes `/api/mochi/{status,chat,lines}`; new store `mochi-ask` (in backups); settings v4 adds `smartLines`.
- Mascot identity centralized in `features/mascot/character.ts`; "Make it a different animal" guide in docs/mascot.md.
- `/` focuses the Ask box. Home layout: room → timer → to-do on the left, ask → sounds → music on the right.
- Fixed: header and grids no longer overflow at 320–375px.

## Known gaps / follow-ups

- Not yet tried against a real Gemini key: check `gemini-flash-lite-latest` resolves and the free limits in AI Studio.
- Per-visitor rate limits are in memory (best effort on Vercel). A shared store (e.g. Vercel KV) would make them exact.
- Small pixel buttons (`size="sm"`) are ~30px tall, under the 44px tap-size guideline on phones.
- Lighthouse not run in this environment (no Lighthouse CLI); run it on a deploy and aim for ≥ 90.
- Transcode WAV audio to mp3/ogg once an encoder is available (smaller downloads).
- Spotify Premium playback is untested against a real account (needs `SPOTIFY_CLIENT_ID`; see `.env.example`).
