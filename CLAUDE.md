# Study Burrow — agent guide

Cozy pixel-art study web app for college students: Pomodoro timer, task list, and **Miffy**, an
white bunny mascot Miffy (tall upright ears, blue dress, white hands) that reacts to study sessions. Local-first (localStorage), no account.

**Start every session by reading [docs/progress.md](docs/progress.md)** (current phase, what's next),
then the doc for the area you touch. Update `docs/progress.md` before you finish a milestone.

## Next.js 16 is not the Next.js you know

This repo runs Next 16 (App Router, Turbopack, `cacheComponents`, React 19, Tailwind v4). APIs and
conventions differ from training data: read the matching guide in `node_modules/next/dist/docs/`
before writing Next-specific code, and heed deprecation notices. This file is the only agent guide:
`next.config.ts` keeps `agentRules` and `experimental.agentFeedback` off so `next dev` never writes
an AGENTS.md. If one shows up, a flag was turned back on.

## Commands (pnpm, Node 20+)

| Task                        | Command                                                                   |
| --------------------------- | ------------------------------------------------------------------------- |
| Dev server                  | `pnpm dev` (app at `/`, style guide + sprite review at `/dev/components`) |
| Lint / types / unit tests   | `pnpm check` (= `pnpm lint && pnpm typecheck && pnpm test`)               |
| E2E (builds, runs on :3100) | `pnpm test:e2e`                                                           |
| Format                      | `pnpm format`                                                             |

Run `pnpm check` and `pnpm build` before calling anything done.

## Folder structure (big picture)

```
src/
  app/                    routes only + app shell (Next file conventions)
    layout.tsx            fonts, no-flash theme script, <AppProviders>
    page.tsx              home → <StudyApp/>
    globals.css           Tailwind import, @theme tokens, pixel @utility classes
    themes.css            per-theme CSS variables ([data-theme="…"])
    icon.svg              favicon (file convention)
    _components/          shell (app-providers, app-header, session-effects, hydrate-stores)
                          + compositions across features (study-app, miffy-room)
    stats/  api/spotify/  routes (stats page; PKCE route handlers)
    api/miffy/            Gemini route handlers: status, chat (stream), lines
    dev/components/       style guide route (+ private _components/)
  features/<name>/        one folder per feature, owns its UI + state + schema + tests
    timer/                engine.ts (pure), store.ts, use-timer.ts, schema.ts, components/
    mascot/               sprites/ (string-array frames), state.ts, store.ts (reactions)
    mascot/character.ts   the bunny's name, labels, lines
    mascot/companions.ts  companion registry (bunny + mascot/hamster/ = Pip); pick = settings.companion
    ask/                  Ask Miffy chat + Gemini bubble lines (client side)
    tasks/ settings/ stats/ sound/ room/ exam/ music/ onboarding/
  proxy.ts                404s /dev/* in production
  components/ui/          shared pixel UI kit (pixel-button, pixel-card, pixel-modal, …)
  lib/                    helpers: storage/ (persist, backup), sprites/, audio/, spotify/, gemini/, hooks/
prompts/<id>-persona.md   hand-written AI personas, one per companion (Kenny edits; see docs/ai.md)
e2e/                      Playwright specs        docs/   project memory (see below)
```

Rules: features may import `components/ui` and `lib`, never another feature's components
(stores/schemas are fine). Files are kebab-case, exports PascalCase. No barrel `index.ts` except
`features/mascot/sprites/index.ts`. Unit tests live next to the code as `*.test.ts(x)`.

## Conventions that matter

- **Timer logic stays pure** in `features/timer/engine.ts`: timestamp-based (`endsAt - now`), never
  tick counting. Every function takes `now`. Components never compute time themselves.
- **No `Date.now()`/`Math.random()` during render** (cacheComponents prerender + React purity lint).
  Read time in effects/handlers or from `useTimer()`.
- **Persistence:** zustand `persist` with `skipHydration`; `hydrate-stores.ts` rehydrates after
  mount. Each store validates with its zod schema and backs up corrupt data (`lib/storage/persist.ts`).
  Changing a persisted shape → bump `version` and add a migration.
- **Pixel aesthetic:** no `border-radius` (radius tokens are disabled), integer sprite scaling only,
  borders via `pixel-box`/`pixel-border`/`pixel-inset` utilities, animations use `steps()`, respect
  `prefers-reduced-motion`. All colors come from theme tokens (`bg-paper`, `text-text-soft`, …).
- **Themes:** strawberry, matcha, blueberry, lavender, lemon, night. Add one in `themes.css` +
  `THEMES` (`features/settings/schema.ts`) + `THEME_INFO` (`theme-picker.tsx`).
- **Mascot:** Miffy — white bunny, tall plain ears (no bow), dot eyes, "x" mouth, blue dress, small white hands at her sides.
- **Companions:** users swap the room's companion (bunny or Pip the hamster) in Settings. Add one via
  docs/mascot.md "Add a companion"; every companion must be an original design. App name lives in `lib/brand.ts`.
  Sprites are 32x32 string arrays, 6-color legend in `lib/sprites/palette.ts`; see docs/mascot.md.
- **Copy:** kind, never shaming; sentence case; plain verbs. A11y: real buttons, visible focus,
  live region for completion, keyboard Space/S/R.
- **Dependencies:** only those in docs/roadmap.md "Stack". Ask before adding any other library.
- App must work with no API keys: Spotify and Gemini are optional (`.env.example`), embeds need no auth.
  The Gemini key stays server-side (`lib/gemini/server.ts`); never send it to the browser.
- New persisted store → add its key to `STORAGE_KEYS` (`lib/storage/backup.ts`) and `hydrate-stores.ts`.
- Audio files are generated in code and CC0; credit any new file in `public/audio/LICENSES.md`.

## Skills to use

| When                                                            | Skill                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------- |
| New feature or behavior change                                  | `superpowers:brainstorming` → `superpowers:writing-plans`      |
| Implementing logic (engine, stores, parsers)                    | `superpowers:test-driven-development`                          |
| Any UI / visual work                                            | `frontend-design:frontend-design` (screenshot + self-critique) |
| Bug or failing test                                             | `superpowers:systematic-debugging`                             |
| Before claiming done / committing                               | `superpowers:verification-before-completion`                   |
| Review a milestone                                              | `superpowers:requesting-code-review` or `/code-review`         |
| Library API questions (zustand, dnd-kit, zod, Howler, Tailwind) | context7 MCP docs                                              |
| Run the app and look at it                                      | `run` skill, or Playwright screenshots                         |

## Docs (project memory)

- [docs/progress.md](docs/progress.md): milestone status, next steps, known gaps. Keep current.
- [docs/roadmap.md](docs/roadmap.md): phases, scope, acceptance criteria, allowed stack.
- [docs/architecture.md](docs/architecture.md): data flow, stores, timer, persistence, theming.
- [docs/decisions.md](docs/decisions.md): why things are the way they are. Append, don't rewrite.
- [docs/mascot.md](docs/mascot.md): Miffy's design spec, sprite workflow, and "make it a different animal".
- [docs/ai.md](docs/ai.md): Ask Miffy / Gemini setup, quotas, prompt assembly, persona file.

## Git

Work on a branch per milestone (never commit to `main` directly); one PR-sized commit per milestone.
