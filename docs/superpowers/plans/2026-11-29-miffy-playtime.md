# Miffy Playtime Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Miffy wanders her room, can be petted and fed, and pops up in the middle of the screen with surprises.

**Architecture:** Pure, rand/now-injected logic (`wander.ts`, `surprise.ts`, `deriveMascotState`) with unit tests;
short-lived reactions in the existing non-persisted `useMascotStore`; one new persisted store (`miffy-play`) for the
daily catch cap; settings v3 adds `surprises`. `MiffySurprise` mounts once in `AppProviders`.

**Tech Stack:** Next 16 / React 19, zustand persist, zod, Tailwind v4 utilities, Vitest + RTL.

**Spec:** `docs/superpowers/specs/2026-11-29-miffy-playtime-design.md`

## Global Constraints

- No new dependencies. Work on `main`, one commit at the end (project: one commit per milestone).
- No `Date.now()`/`Math.random()` in render; inject `now`/`rand` into pure functions.
- Sprites 32x32 (`strawberry` 16x16), mascot `LEGEND` chars only, 2–6 frames, fps ≤ 6, ≤ 6 colors.
- Miffy always has the sage scarf; upright pink-lined ears; no bows/dresses/"x" mouth.
- No border-radius; integer scales; `steps()` animations; theme tokens only; respect reduced motion.
- Copy kind, sentence case. Real buttons, visible focus. Pop-up never moves focus.
- Features don't import other features' components (stores ok).

## Review Focus

1. Pop-up appears while the user is typing in the task input → focus and caret stay in the input (Task 6 test).
2. Existing v2 settings without `surprises` → load as `'sometimes'`, nothing else lost (Task 4 test).
3. Catch cap rolls over at local midnight; the 6th catch in a day gives no star (Task 4 test).
4. Treat with 0★ or rapid double clicks → stars never negative (Task 4 `spend` test, Task 5 disabled test).
5. A dialog is open (shop/settings/shortcuts) or onboarding unfinished when a surprise is due → nothing shows;
   it shows once the dialog closes (Task 2 `canShowSurprise` test, Task 6 test).

---

### Task 1: New sprites

**Files:**

- Create: `src/features/mascot/sprites/{walk,happy,munch,peek,strawberry}.ts`
- Modify: `src/features/mascot/sprites/index.ts`, `src/features/mascot/components/mascot.tsx` (LABEL), `src/features/mascot/sprites.test.ts`

**Interfaces:**

- Produces: `MascotState = 'idle'|'focus'|'break'|'celebrate'|'wave'|'sleepy'|'walk'|'happy'|'munch'|'peek'`;
  `ANIMATIONS.walk {4 frames, 4fps}`, `happy {3, 4}`, `munch {4, 4}`, `peek {2, 2}`; `STRAWBERRY: string[]` (16x16).

- [ ] Step 1: add test `strawberry is 16x16 and uses the legend` (`validateFrame(STRAWBERRY, LEGEND, 16)`); run `pnpm vitest run src/features/mascot` → FAIL (missing export).
- [ ] Step 2: draw frames (start from idle frame 0; walk = legs alternate + 1px body bob, facing right; happy = `^ ^` eyes,
      1px hop; munch = paws holding strawberry at mouth, strawberry shrinks across frames; peek = ears+eyes+top of head in the
      bottom 14 rows, blink on frame 2). Register in `ANIMATIONS`, add LABEL entries.
- [ ] Step 3: `pnpm vitest run src/features/mascot` → PASS; check art at `/dev/components` (screenshot, self-critique).

### Task 2: Pure wander + surprise logic

**Files:** Create `src/features/mascot/wander.ts`, `src/features/mascot/surprise.ts`, `src/features/mascot/wander.test.ts`, `src/features/mascot/surprise.test.ts`

**Interfaces (Produces):**

- `WANDER_MIN = 20`, `WANDER_MAX = 80` (percent). `nextWalk(currentX: number, rand: () => number): { targetX: number; durationMs: number; facing: 'left'|'right'; restMs: number }`
  — targetX in [20, 80] and ≥ 10 away from currentX; durationMs = |Δ| × 100 (10%/s); restMs in [4000, 10000].
- `type SurpriseFrequency = 'off'|'sometimes'|'often'`; `type SurpriseKind = 'peekaboo'|'boop'|'stretch'|'water'`.
- `nextSurpriseAt(now: number, f: SurpriseFrequency, rand: () => number): number | null` — sometimes: now + 15–30 min; often: now + 5–12 min; off: null.
- `canShowSurprise(c: { onboardingDone: boolean; dialogOpen: boolean; hidden: boolean; surpriseOpen: boolean }): boolean`.
- `pickSurprise(rand: () => number, opts: { canEarnStar: boolean }): SurpriseKind` — weights peekaboo 40 / boop 30 / stretch 15 / water 15; without star, peekaboo removed and others re-weighted.
- `SURPRISE_IDLE_MS = 8000`, `PEEKABOO_ROUND_MS = 6000`, `PEEKABOO_HOP_MS = 1100`, `PEEKABOO_HOP_MS_REDUCED = 2000`, `MAX_CATCHES_PER_DAY = 5`.

- [ ] Step 1: tests: `nextWalk` with rand 0 and 0.999 stays in [20,80], facing matches direction, |Δ| ≥ 10 from 20 and from 80;
      `nextSurpriseAt(0,'sometimes',()=>0) === 15*60_000`, `(…,()=>0.999)` < `30*60_000+1`; often bounds 5/12 min; off → null;
      `canShowSurprise` false for each blocker; `pickSurprise(()=>0,{canEarnStar:true})==='peekaboo'`,
      `pickSurprise(()=>0,{canEarnStar:false})==='boop'`, `(()=>0.999, …) === 'water'`. Run → FAIL.
- [ ] Step 2: implement. Run `pnpm vitest run src/features/mascot` → PASS.

### Task 3: Mascot state + reactions

**Files:** Modify `src/features/mascot/state.ts`, `state.test.ts`, `store.ts`; Create `store.test.ts`

**Interfaces (Produces):**

- `MascotInputs` gains `happyUntil?: number; munchUntil?: number`. Priority: celebrate > munch > happy > wave > running > sleepy/idle.
- `MESSAGES` gains `pet`, `tickle`, `treat`, `surprise` pools (kind, sentence case; tickle includes "Hehe, that tickles!! ♡").
- `useMascotStore` gains `happyUntil`, `munchUntil`, `pets: number[]` and actions
  `pet(now): 'happy'|'tickle'` (keeps pets within last 4000 ms; 5th → `celebrate(now, 2000, tickle line)`, clears pets; else `happyUntil = now+1500`),
  `feed(now): void` (`munchUntil = now+3000`, override text from `treat` pool).

- [ ] Step 1: tests: priorities (`munchUntil` beats `happyUntil` and `waveUntil`, `celebrateUntil` beats `munchUntil`, happy beats running focus);
      `pet` ×4 within 4 s → `'happy'`, 5th → `'tickle'` and `celebrateUntil` set; pets 4 s apart never tickle; `feed` sets `munchUntil`. Run → FAIL.
- [ ] Step 2: implement; update `study-app.tsx` to pass `happyUntil`/`munchUntil` and include them in the expiry timeout. Run → PASS.

### Task 4: Persistence (settings v3, room spend, play store)

**Files:** Modify `src/features/settings/schema.ts`, `store.ts`, `src/features/room/store.ts`, `room.test.ts`, `src/lib/storage/backup.ts`, `src/app/_components/hydrate-stores.ts`;
Create `src/features/settings/settings.test.ts`, `src/features/mascot/play-store.ts`, `play-store.test.ts`

**Interfaces (Produces):**

- `settingsSchema.surprises: z.enum(['off','sometimes','often'])`, default `'sometimes'`, store `version: 3`, migration `2: (s) => ({ surprises: 'sometimes', ...s })`; partialize includes it. Export `SURPRISE_FREQUENCIES` from schema.
- `useRoomStore.spend(n: number): boolean` — false and no change if `stars < n` or n ≤ 0.
- `usePlayStore` key `miffy-play`, v1, `{ catchDay?: string; catchesToday: number }`; `recordCatch(now): boolean` (day via `dayKey`; resets count on new day; false at `MAX_CATCHES_PER_DAY`); `canCatch(now): boolean`.

- [ ] Step 1: tests: `runMigrations({…v2 settings without surprises}, 2, 3, map)` passes `settingsSchema` with `surprises==='sometimes'` and keeps theme (export the migrations map as `SETTINGS_MIGRATIONS`);
      `spend(1)` at 0★ → false, stars 0; at 2★ two spends → true,true, third → false; `recordCatch` ×5 true, 6th false; next day (now + 24h) true again with count 1. Run → FAIL.
- [ ] Step 2: implement; add `'miffy-play'` to `STORAGE_KEYS` and `usePlayStore.persist.rehydrate()` to `hydrateStores`. Run `pnpm test` → PASS (backup tests may enumerate keys: update expectations).

### Task 5: Room — wandering, petting, treats

**Files:** Modify `src/app/_components/miffy-room.tsx`, `study-app.tsx`; Create `src/app/_components/miffy-room.test.tsx`

**Interfaces:** Consumes Task 1–4. `MiffyRoom` keeps its props; it decides `walk` locally: when `state === 'idle'` and not reduced motion, an effect loops `nextWalk(x, Math.random)` → sets `{x, facing, walking}`; while walking, shown state is `walk`, else `state`. Wrapper style `left: ${x}%`, `transition: left ${durationMs}ms steps(${max(2, round(|Δ|/2))})`, canvas `scaleX(-1)` when facing left. Leaving idle stops at current x.

- [ ] Step 1: tests (RTL): button "Pet Miffy" exists and click sets `useMascotStore.happyUntil > 0`; "Give a treat (1★)" disabled at 0★ with text "Earn a star first ♡"; with 2★ click → stars 1 and `munchUntil > 0`. Run → FAIL.
- [ ] Step 2: implement: Miffy wrapped in `<button aria-label="Pet Miffy" className="… focus-visible:outline-…">`; on pet, show 2 pixel hearts (`animate-float-up`, new stepped keyframe in `globals.css`, hidden for reduced motion); treat button beside "Decorate". Run → PASS.
- [ ] Step 3: screenshot home in 2 themes (strawberry, night), self-critique against frontend-design rules.

### Task 6: Surprise pop-up + settings + dev trigger

**Files:** Create `src/features/mascot/components/miffy-surprise.tsx`, `miffy-surprise.test.tsx`; Modify `src/app/_components/app-providers.tsx`, `src/features/settings/components/settings-drawer.tsx`, `src/app/dev/components/_components/style-guide.tsx`

**Interfaces (Produces):** `MiffySurprise({ rand?: () => number })` (rand default `Math.random`, used only in effects/handlers); `triggerSurprise(kind?: SurpriseKind)` exported from `miffy-surprise.tsx` via a tiny zustand store `useSurpriseStore { open: SurpriseKind | null; show(kind); close() }` (non-persisted, same file or `surprise-store.ts`).

- [ ] Step 1: tests (fake timers): `show('peekaboo')` renders dialog "miffy.exe", clicking the box Miffy is in (`aria-label="Catch Miffy"`) → +1★, text "Gotcha! +1★"; Esc closes; auto-close after `SURPRISE_IDLE_MS` for boop; with a focused `<input>` before show, `document.activeElement` is still the input after show; scheduler does not open while `dialog[open]` exists and opens after it is removed (advance 5 s checks). Run → FAIL.
- [ ] Step 2: implement per spec "Surprise pop-ups" (5 s interval check, 30 s retry when blocked, `nextSurpriseAt` reset on frequency change and after each show; reads `useOnboardingStore.done`, `document.querySelector('dialog[open]')`, `document.hidden`). Fixed, centered, `pixel-box bg-paper`, `animate-pop` (none for reduced motion), `role="dialog" aria-modal="false" aria-labelledby`, polite live region "Miffy popped in!". Mount in `AppProviders` after `<SessionEffects/>`.
- [ ] Step 3: settings drawer: section "Miffy" with radiogroup "Surprise pop-ups" Off / Sometimes / Often (same pattern as chime radios). Style guide: buttons to trigger each surprise kind.
- [ ] Step 4: `pnpm vitest run` → PASS; screenshot each kind, self-critique.

### Task 7: Docs, verification, commit

- [ ] Update `docs/mascot.md` (states table, strawberry), `docs/architecture.md` (play store row, settings v3, surprise scheduler), `docs/decisions.md` (append: pop-ups during focus by Kenny's choice; strawberry; no stars for pets), `docs/progress.md` (M7 Playtime ✅, notes, branch now `main`).
- [ ] `pnpm check` → all pass; `pnpm build` → success; `pnpm test:e2e` → pass (onboarding/existing specs still green with surprises; if a pop-up could intercept clicks in e2e, specs set `surprises: 'off'`).
- [ ] Commit on `main`: `git add -A src docs e2e && git commit -m "Phase 6: Miffy playtime — wandering, petting, treats, surprise pop-ups"` (with Co-Authored-By line). Do not push without asking.
