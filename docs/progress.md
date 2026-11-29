# Progress

_Last updated: 2026-11-29_

## Status
| Milestone | Status | Notes |
|---|---|---|
| M0 Scaffold | ✅ Done | pnpm, src/, fonts, pixel UI kit, `/dev/components` style guide |
| M1 Timer | ✅ Done | Timestamp engine, presets + custom, survives background tabs and refresh |
| M2 Tasks + Mascot | ✅ Done (v1) | Tasks tied to sessions; Mochi idle/focus/break/celebrate/wave |
| M3 Sound | ⏳ Next | Phase 2: Howler ambient mixer |
| M4 Stats + Room | ⬜ Not started | Phase 3 |
| M5 Spotify + PWA | ⬜ Not started | Phase 4 |
| M6 Polish | ⬜ Not started | Phase 5 |

Branch: `phase-0-1-core-mvp` (not merged to `main` yet).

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

## Next up (Phase 2: sound & atmosphere)
1. Add Howler (already in the approved stack).
2. `lib/audio/audio-manager.ts` (preload, loop, fade, master + per-channel volume).
3. CC0 loops in `public/audio/` + `public/audio/LICENSES.md`.
4. `features/sound/` mixer UI, presets (Rainy library, Cozy cafe, Fireside), 3 alarm chimes.
5. "Tap to enable sound" prompt for autoplay policy; optional ducking.

## Known gaps / follow-ups
- `sleepy` mascot state (after 23:00) not drawn yet (Phase 1 didn't require it).
- `/stats` page not built (Phase 3); session logs are already recorded.
- `/dev/components` is public in production; hide it before launch.
- Notification icon uses `/icon.svg`; PWA icons come in Phase 4.
