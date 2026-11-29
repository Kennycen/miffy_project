# Miffy playtime — design

_2026-11-29 · status: approved by Kenny in conversation (scope + approach A); details below marked "my call" were filled in by Claude._

## Intent

Make Miffy feel like a little pet instead of a picture, so the app is more fun and rewarding to come back to.
Users can **play** with Miffy (pet, feed), Miffy **moves around** her room, and Miffy **pops up in the middle of
the screen** by surprise to entertain.

## Goals

1. Wandering: Miffy walks around the room floor on her own.
2. Petting: click/tap/Enter on Miffy in the room → happy reaction; rapid pets → bigger reaction.
3. Treats: spend 1★ to feed Miffy a strawberry → munching reaction.
4. Surprise pop-ups anywhere in the app, at random times, **including during focus sessions** (Kenny chose
   "option C: anytime, with an off switch", knowingly accepting it can distract from studying).
5. Setting: Surprises **Off / Sometimes / Often**, default **Sometimes**.

## Non-goals

- No new libraries (roadmap "Stack" only). No backend, no accounts.
- No mini-games beyond the pop-up surprises below. No Miffy outfits/wardrobe (separate idea).
- Pets and boops never give stars (no clicker farming). Only peekaboo catches do, capped.

## Anti-goals (failure even if it "works")

- Miffy looks like an existing character (Miffy, Sanrio, etc.). Same rules as `docs/mascot.md`: always the
  sage scarf, upright pink-lined ears, no bows/dresses, no "x" mouth.
- A pop-up that steals keyboard focus while the user is typing, traps them, or can't be dismissed instantly.
- Shaming copy ("you missed!"). Copy stays kind, sentence case.
- Breaking the pixel rules: no border-radius, integer sprite scales only, `steps()` animations, theme tokens only.
- Losing saved data: persisted shape changes need a version bump + migration.

## Constraints (from the codebase)

- Sprites: 32x32 string arrays, legend in `lib/sprites/palette.ts`; `sprites.test.ts` enforces 2–6 frames per
  animation and ≤ 6 colors. Animations registered in `features/mascot/sprites/index.ts` (`ANIMATIONS`, fps ≤ 6).
- No `Date.now()` / `Math.random()` during render; randomness and time are read in effects/handlers and passed
  into pure functions (`rand: () => number` injected so tests are deterministic).
- Features never import another feature's components (stores/schemas are fine). The pop-up renders Miffy
  sprites, so it lives in `features/mascot/`.
- New persisted store → add key to `STORAGE_KEYS` (`lib/storage/backup.ts`) and `hydrate-stores.ts`.
- Work happens directly on `main` (Kenny's instruction, overrides the branch rule in CLAUDE.md).

## Approaches considered

- **A. Screen-wide layer mounted in the app shell (`AppProviders`) — picked.** A pure scheduler decides when
  Miffy appears; works on every page (home and /stats). The only way to get a real "middle of the screen" pop.
- B. Pop-ups only inside Miffy's room on the home page. Simpler, but can't cover the screen and never shows on
  /stats. Rejected: doesn't match "pop up in the middle of the screen".
- Animation tech (my call): existing approach (sprite frames + `useFrameTicker` + CSS `steps()` transitions),
  not a canvas game loop. Consistent with the codebase and reduced-motion handling.

## Design

### New sprites (`features/mascot/sprites/`)

| Animation                                                                                                   | Frames @ fps | Notes                                                                   |
| ----------------------------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------- |
| `walk`                                                                                                      | 4 @ 4        | side-ish hop-walk facing right; left = CSS `scaleX(-1)` on the canvas   |
| `happy`                                                                                                     | 3 @ 4        | eyes closed `^ ^`, cheeks up, little bounce; used for petting and boops |
| `munch`                                                                                                     | 4 @ 4        | holding a strawberry, bites, strawberry shrinks                         |
| `peek`                                                                                                      | 2 @ 2        | ears + eyes only peeking over an edge (bottom ~14 rows), blinking       |
| Plus a 16x16 `strawberry` item sprite (colors `n`, `g`, `c`, `o` — palette has no orange, so the treat is a |
| strawberry, not a carrot; my call). `MascotState` gains `walk                                               | happy        | munch                                                                   | peek`. |

### Wandering (room)

- Pure `features/mascot/wander.ts`: `nextWalk(currentX, rand) → { targetX, durationMs, facing, restMs }`.
  x is a percentage of room width, clamped to 20–80% so Miffy never overlaps the flower (17%) edge.
  Speed ≈ 10% of room width per second; rest 4–10 s between walks.
- Only wanders when the derived state would be `idle` (timer not running, not sleepy, no reaction playing).
  During focus she reads, during breaks she naps (as today). Reactions (celebrate, wave, happy, munch) stop
  her where she is.
- Movement: absolutely positioned wrapper with CSS `left` transition using `steps(n)` (n ≈ distance in sprite
  pixels / 2) so she moves in pixel hops. Speech bubble stays where it is today (my call).
- Reduced motion: no wandering; Miffy stays centered.

### Petting (room)

- Miffy in the room becomes a real `<button aria-label="Pet Miffy">` with visible focus ring.
- Each pet: `happy` for 1.5 s, 1–2 pixel hearts float up (CSS steps), a line from a new `pet` message pool.
- 5 pets within 4 s → `celebrate` 2 s with "Hehe, that tickles!! ♡" (my call), then resets the combo.
- Works in every timer state (focus included).

### Treats (room)

- Button next to "shop" under the room: "Give a treat (1★)". Disabled with tooltip-text "Earn a star first ♡"
  at 0★.
- Spends 1★ (`useRoomStore`, new `spend(n): boolean` action), Miffy stops, `munch` 3 s, line from `treat` pool.

### Surprise pop-ups (app-wide)

- Pure `features/mascot/surprise.ts`:
  - `nextSurpriseAt(now, frequency, rand)`: Sometimes = now + 15–30 min, Often = now + 5–12 min, Off = null.
  - `canShowSurprise({ onboardingDone, dialogOpen, hidden, surpriseOpen })` → boolean.
  - `pickSurprise(rand, { starsLeftToday })` → `'peekaboo' | 'boop' | 'stretch' | 'water'`
    (weights 40/30/15/15; peekaboo only when stars are still catchable today, otherwise re-weighted).
- `MiffySurprise` component (`features/mascot/components/miffy-surprise.tsx`), mounted once in `AppProviders`.
  Holds the next time in a ref, checks every 5 s via `setInterval`. When due but blocked (dialog open,
  onboarding, tab hidden), it retries 30 s after it becomes possible; it does not queue several.
  Schedule is not persisted: a reload picks a fresh random time (my call).
- Look: a pixel window (`pixel-box`, `bg-paper`) centered in the viewport, title bar "miffy.exe", Miffy at 6x,
  enters with `animate-pop`. No backdrop, the rest of the page stays usable. Close button "×" top-right.
- Kinds:
  - **peekaboo**: three pixel boxes; Miffy `peek`s out of one, switching box every 1.1 s for 6 s. Clicking/
    Enter on the box she's in catches her → `happy` + "Gotcha! +1★" and +1★ (max 5 catches/day). Time out →
    "Hehe, next time!" and close.
  - **boop**: Miffy centered with a "Boop" button; boop → `happy` + hearts + line. No star.
  - **stretch** / **water**: Miffy `wave`s with a kind reminder ("Roll your shoulders back~", "Sip of water? ♡")
    and an "Okay ♡" button.
- Leaves on its own after 8 s with no interaction (peekaboo: when its 6 s round ends). Esc closes. Never takes
  focus; it's `role="dialog" aria-modal="false"` with a polite live region announcing "Miffy popped in!".
- Reduced motion: no pop/bounce, peekaboo box switching every 2 s instead of 1.1 s.
- Not shown while onboarding isn't done or any `dialog[open]` exists (shop, settings, shortcuts, modal).

### State & persistence

- Settings: add `surprises: 'off' | 'sometimes' | 'often'` → schema + default `'sometimes'`, bump settings
  `version` 2 → 3 with migration adding the field. UI: new "Miffy" section in the settings drawer with a 3-way
  radio group.
- New persisted store `features/mascot/play-store.ts`, key `miffy-play`, version 1:
  `{ catchDay?: string, catchesToday: number }` (dayKey from stats). `recordCatch(now) → boolean` resets on a
  new day and enforces the 5/day cap. Add to `STORAGE_KEYS` and `hydrate-stores.ts`.
- Short-lived reactions (happy/munch windows, combo counter, walk position) live in the existing non-persisted
  `useMascotStore`, extended with `happyUntil`, `munchUntil`; `deriveMascotState` gains those inputs
  (priority: celebrate > munch > happy > wave > running states > idle/sleepy). Walking is decided in the room
  component (it only replaces `idle`).

### Testing

- Unit (TDD): `wander.ts`, `surprise.ts`, `play-store` cap + day rollover, settings v2→v3 migration,
  `deriveMascotState` new priorities, room `spend`. Sprite tests cover new animations automatically.
- Component: pet button triggers happy; treat disabled at 0★ and spends 1★; `MiffySurprise` peekaboo catch gives
  a star and Esc closes (fake timers + injected rand).
- Style guide `/dev/components`: new sprites appear; add a "trigger surprise" button (dev only) for review.
- E2E: one spec that triggers a surprise via the dev hook is optional; component tests are the main coverage.

### Docs to update

`docs/mascot.md` (new sprites/states), `docs/architecture.md` (play store, surprise scheduler, settings v3),
`docs/decisions.md` (pop-ups during focus by user choice; strawberry not carrot; no stars for pets),
`docs/progress.md` (new milestone "M7 Playtime").

## Left to the builder

Exact pixel art (within the spec), message copy beyond the examples (kind, sentence case), exact heart/sparkle
particle styling, file splits inside `features/mascot/`.
