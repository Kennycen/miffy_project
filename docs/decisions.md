# Decisions

Append new entries at the bottom. Format: date, decision, why.

1. **2026-11-29: pnpm over npm.** The plan asked for it. Faster installs, shared store, strict
   dependency resolution. `pnpm-workspace.yaml` lists packages allowed to run install scripts.
2. **2026-11-29: Mochi is an original character.** The owner asked for a pet identical to a
   reference image of an existing copyrighted character; we keep an original design (lop ears,
   sage scarf, cream fur, blush) instead. Never draw look-alikes of existing characters.
3. **2026-11-29: Timestamp-based timer.** `endsAt - now` stays correct when `setInterval` is
   throttled in background tabs and across reloads.
4. **2026-11-29: Synthesized chime in Phase 1.** Web Audio bell avoids audio licensing until
   Phase 2 brings Howler and CC0 files.
5. **2026-11-29: Feature-folder structure.** Next.js is unopinionated; grouping by feature keeps
   related UI, store, schema, and tests together. Routes stay thin in `app/`.
6. **2026-11-29: CSS lives in `src/app/`.** Global CSS is only imported by the root layout, so it
   sits beside it. Pixel styles are Tailwind v4 `@utility` classes (prefixed `pixel-` to avoid
   clashing with Tailwind's `px-*` padding utilities).
7. **2026-11-29: kebab-case filenames**, matching Next.js docs examples; components stay PascalCase.
8. **2026-11-29: CLAUDE.md is the single agent guide.** AGENTS.md was renamed;
   `agentRules: false` stops `next dev` re-creating it.
9. **2026-11-29: Extra libs approved implicitly:** `@dnd-kit/utilities` (part of dnd-kit) and
   `@testing-library/user-event` (RTL companion). Owner informed.
10. **2026-11-29: Mochi redesign: white fur, round head, upright ears.** Owner's request. These
    are generic bunny traits; Mochi stays original via the sage scarf, pink inner ears, blush,
    pink nose, "w" smile, and chubby body. No dress, bow, or "x" mouth.
11. **2026-11-29: Generated WAV audio.** No encoder in the dev environment; WAV loops stay < 1.2MB.
    Transcoding to mp3/ogg is a follow-up.
12. **2026-11-29: Hand-written service worker instead of @serwist/next.** Serwist's main plugin targets
    webpack; a 60-line `public/sw.js` covers offline shell + audio caching with Turbopack and no new dependency.
13. **2026-11-29: `server-only` package** guards Spotify token helpers from client bundles (tiny, Next-recommended).
14. **2026-11-29: Surprise pop-ups can appear during focus.** Kenny chose "anytime, with an off switch" knowing it can
    break concentration. Settings → Mochi → Off / Sometimes (15–30 min) / Often (5–12 min); default Sometimes.
    The pop-up never takes focus and never shows over onboarding or an open dialog.
15. **2026-11-29: Strawberry treat, not a carrot.** Mochi's 6-color palette has no orange; a strawberry fits it.
16. **2026-11-29: Only peekaboo catches give stars (max 5/day).** Pets and boops are just for fun, so stars can't be
    farmed by clicking.
17. **2026-11-29: Work happens on `main`.** Kenny asked for no milestone branches from Phase 6 on.
18. **2026-11-29: Zen Maru Gothic for reading text.** Pixelify Sans stepped its curves (s, g hard to read) and
    Press Start 2P titles were 9–11px. Reading text is now Zen Maru Gothic (rounded, very legible, weight 500 on
    pastel); Pixelify Sans stays only for window titles and the logo at ≥ 16px. Press Start 2P removed.
