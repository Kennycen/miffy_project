# Decisions

Append new entries at the bottom. Format: date, decision, why.

1. **2026-11-29: pnpm over npm.** The plan asked for it. Faster installs, shared store, strict
   dependency resolution. `pnpm-workspace.yaml` lists packages allowed to run install scripts.
2. **2026-11-29: Miffy is an original character.** The owner asked for a pet identical to a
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
10. **2026-11-29: Miffy redesign: white fur, round head, upright ears.** Owner's request. These
    are generic bunny traits; Miffy stays original via the sage scarf, pink inner ears, blush,
    pink nose, "w" smile, and chubby body. No dress, bow, or "x" mouth.
11. **2026-11-29: Generated WAV audio.** No encoder in the dev environment; WAV loops stay < 1.2MB.
    Transcoding to mp3/ogg is a follow-up.
12. **2026-11-29: Hand-written service worker instead of @serwist/next.** Serwist's main plugin targets
    webpack; a 60-line `public/sw.js` covers offline shell + audio caching with Turbopack and no new dependency.
13. **2026-11-29: `server-only` package** guards Spotify token helpers from client bundles (tiny, Next-recommended).
14. **2026-11-29: Surprise pop-ups can appear during focus.** Kenny chose "anytime, with an off switch" knowing it can
    break concentration. Settings → Miffy → Off / Sometimes (15–30 min) / Often (5–12 min); default Sometimes.
    The pop-up never takes focus and never shows over onboarding or an open dialog.
15. **2026-11-29: Strawberry treat, not a carrot.** Miffy's 6-color palette has no orange; a strawberry fits it.
16. **2026-11-29: Only peekaboo catches give stars (max 5/day).** Pets and boops are just for fun, so stars can't be
    farmed by clicking.
17. **2026-11-29: Work happens on `main`.** Kenny asked for no milestone branches from Phase 6 on.
18. **2026-11-29: Zen Maru Gothic for reading text.** Pixelify Sans stepped its curves (s, g hard to read) and
    Press Start 2P titles were 9–11px. Reading text is now Zen Maru Gothic (rounded, very legible, weight 500 on
    pastel); Pixelify Sans stays only for window titles and the logo at ≥ 16px. Press Start 2P removed.
19. **2026-11-29: Gemini key lives on the server only.** Kenny deploys one site and shares his free quota with
    friends; users aren't technical, so nobody pastes a key. `GEMINI_API_KEY` in Vercel env, route handlers call
    Gemini via the official `@google/genai` SDK (Kenny approved the dependency).
20. **2026-11-29: Bubble lines come in batches, not per bubble.** Free-tier quotas are small (Flash-Lite ≈ a few
    hundred requests a day). One request writes 8 lines per task/course/exam, cached 3 h, ≥ 10 min apart.
21. **2026-11-29: Persona is a hand-written Markdown file** (`prompts/miffy-persona.md`), read per request and shipped
    via `outputFileTracingIncludes`. Fixed house rules are appended after it so edits can't remove kindness/safety.
    The shipped starter is Miffy's original voice and an original world (Clover Hollow); Miffy stays original.
22. **2026-11-29: One `CHARACTER` object** (`features/mascot/character.ts`) holds the mascot's name, labels and lines,
    so a future redesign as another animal is one file + sprites + persona (guide in docs/mascot.md).
23. **2026-11-29: Default model `gemini-flash-lite-latest`.** Most free daily requests; override with `GEMINI_MODEL`.
24. **2026-11-29: Taste skill applied selectively.** It targets marketing sites (photos, rounded corners, no lavender)
    and conflicts with the pixel rules; we used its app-relevant rules (plain copy, one system, balanced columns,
    no overflow at 320px). Home columns rebalanced: to-do moved under the timer; ask.miffy tops the right column.
25. **2026-11-29: Default model is a pinned id, `gemini-3.5-flash-lite`.** The `gemini-flash-lite-latest` alias returned
    404 for Kenny's key (v1 API). Checked against the key's model list. Upstream failures are now logged server-side.
26. **2026-11-29: `export const instant = false` on `/` and `/stats`.** The UI renders only after localStorage hydration,
    so Next 16's dev-only instant-navigation validation can't render these pages; we opt them out (docs' documented path).
27. **2026-11-29: Companions, starting with Pip the hamster.** Kenny asked for a second companion users can swap in.
    One registry (`features/mascot/companions.ts`) + `settings.companion` (v5, existing saves keep the bunny). Pip is
    an original design (caramel hamster, round study glasses) with his own palette, sprites, lines and persona. The
    chat keeps one shared thread; the stored assistant role stays `'miffy'` as an internal word, not a name.
28. **2026-11-29: The app has its own name, "Study Burrow"** (`lib/brand.ts`), at Kenny's request. Tab title, manifest,
    install name and Spotify device use it; they're rendered on the server and can't follow the saved companion.
    Internal ids (`miffy-*` storage keys, `/api/miffy/*`, component names) are unchanged so saved data keeps working.
29. **2026-11-29: `experimental.agentFeedback` removed.** It was a second, separate switch that made `next dev`
    re-create AGENTS.md (with a "report Next.js feedback" block) even though `agentRules` was off. Kenny doesn't want
    the file; with both switches off, CLAUDE.md stays the only agent guide.
