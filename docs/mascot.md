# Mochi (mascot)

Mochi is an **original** small white bunny: round head, upright ears with pink inner stripes,
sage knitted scarf (her signature), blush cheeks, pink nose, "w" smile, chubby mochi-shaped body.
Keep her distinct from existing characters: no dresses, no bows, no "x" mouth, and always the scarf.

## How the mascot is built (map for devs and AIs)

```
features/mascot/character.ts      WHO she is: name, species, look, treat, aria labels, built-in speech lines
prompts/mochi-persona.md          HOW she talks to Gemini (hand-written; read by /api/mochi/*)
lib/sprites/palette.ts            the 6 colors (legend chars → hex)
features/mascot/sprites/*.ts      WHAT she looks like: frames as 32x32 string arrays, one char per pixel
features/mascot/sprites/index.ts  ANIMATIONS registry: state → frames + fps
features/mascot/state.ts          WHEN: pure timer/reaction state → animation; pickMessage() for bubbles
features/mascot/store.ts          short-lived reactions (celebrate, wave, pet, munch, one-off lines)
features/mascot/components/       <Mascot> (plays an animation), <SpriteCanvas> (draws one frame), surprises
app/_components/mochi-room.tsx    her room: wander, pet, treats, speech bubble
features/ask/                     Ask Mochi chat + Gemini-written bubble lines (see docs/ai.md)
```

Data flow: timer + reactions → `deriveMascotState()` → `ANIMATIONS[state]` → `<Mascot>` ticks frames at
`fps` → `<SpriteCanvas>` draws each string row with `LEGEND` colors at an integer scale. Speech:
`pickMessage(kind, seed, aiLines?)` mixes `CHARACTER.lines` with Gemini lines from `features/ask`.

## Palette (6 colors + transparent) — `src/lib/sprites/palette.ts`

| Char | Color       | Use                                     |
| ---- | ----------- | --------------------------------------- |
| `.`  | transparent |                                         |
| `o`  | `#4A3F55`   | outline                                 |
| `f`  | `#FFFFFF`   | fur (white)                             |
| `s`  | `#E9E1EC`   | shadow fur, knit stitches               |
| `g`  | `#A8D5BA`   | scarf, plant leaves                     |
| `c`  | `#F7B6C2`   | cheeks, inner ears, book cover, pot rim |
| `n`  | `#E86A8A`   | nose, hearts, pot, flower               |

## Sprites — `src/features/mascot/sprites/`

Each file exports `string[][]` (frames → 32 rows of 32 chars). Flower stages are 16x16.

| State     | Trigger                         | Frames                                                        |
| --------- | ------------------------------- | ------------------------------------------------------------- |
| idle      | timer idle/paused               | 6 @ 2fps: blink, ear dips                                     |
| focus     | focus running                   | 6 @ 2fps: reading a pink book, page flip                      |
| break     | break running                   | 4 @ 2fps: napping, floating z's                               |
| celebrate | focus completed (4.5s)          | 4 @ 6fps: hop + heart, sparkles in scene                      |
| wave      | first visit of the day (4s)     | 2 @ 4fps: waving paw                                          |
| sleepy    | idle between 23:00 and 05:00    | 1 fps                                                         |
| walk      | wandering the room while idle   | 4 @ 4fps: waddle, body bob, feet alternate (flipped for left) |
| happy     | petting, boops, catches (1.5 s) | 3 @ 4fps: `^ ^` eyes, little hop                              |
| munch     | treat (3 s)                     | 4 @ 4fps: holding a strawberry, bites, all gone               |
| peek      | peekaboo pop-up                 | 2 @ 2fps: ears + face only (bottom 14 rows), blink            |

`STRAWBERRY` (16x16) is the treat sprite. All playtime frames are derived from the idle pose so proportions match.

Registry and fps: `sprites/index.ts`. Speech lines: `features/mascot/state.ts` (always kind).

## Playtime

- Room (`app/_components/mochi-room.tsx`): Mochi is a real "Pet Mochi" button; 5 pets within 4 s tickle her into a
  celebration. "Give a treat (1★)" spends a star and she munches. While idle she wanders (`wander.ts` +
  `use-wander.ts`), never with reduced motion.
- Surprises (`components/mochi-surprise.tsx`, mounted in `AppProviders`): peekaboo (+1★, max 5/day via
  `play-store.ts`), boop, stretch, water. Scheduler in `surprise.ts`. Try them at `/dev/components`.

## Editing workflow

1. Edit the string arrays directly (one char per pixel, legend above).
2. `pnpm test` validates every frame is 32x32 and uses only legend chars, max 6 colors.
3. Review at `/dev/components` (every frame at 3x, live animations at 4x).
4. Render only at integer scales (4x in style guide, 5x in the room); never fractional.

## Make it a different animal

A checklist a developer (or another AI) can follow to turn Mochi into, say, a fox. Do the steps in order and
run `pnpm test` after each sprite file; the tests catch wrong sizes and unknown pixel chars.

1. **Decide the design first.** Write one paragraph: animal, body shape, 1 signature item (like Mochi's scarf),
   and a treat. Keep it **original**: never copy or imitate an existing character (no Miffy, Sanrio, Pokémon…).
2. **`features/mascot/character.ts`**: change `name`, `species`, `pronouns`, `look`, `signature`, `treat`, and
   rewrite `labels` (they describe each animation for screen readers) and `lines`. `appName` follows `name`.
   Every on-screen mention of the name reads from here.
3. **Colors: `lib/sprites/palette.ts`.** Keep the same 6 legend chars (`o f s g c n`) and only change the hex
   values (e.g. `f` fur → orange, `s` → cream belly). Max 6 colors per sprite (tested). Keep `o` dark so
   outlines read on every theme.
4. **Redraw the sprites** in `features/mascot/sprites/`. Start with `idle.ts` frame 0, then derive the rest
   from it so proportions match (that's how walk/happy/munch/peek were made). Row map of the standing pose:
   rows 2-8 ears, 9-18 head (eyes 12-13, cheeks + nose 14, mouth 15-16), 19-21 scarf, 22-29 body, 30-31 feet.
   Each file keeps its export name and frame count range (2-6). Per-file notes are at the top of each file.
   - `idle` blink + ear dip · `focus` reading a book · `break` napping with z's · `celebrate` hop + heart
   - `wave` paw up · `sleepy` yawn · `walk` waddle (flipped with CSS for left) · `happy` `^ ^` eyes
   - `munch` eating the treat · `peek` only the bottom 14 rows show (ears + face)
   - `strawberry.ts` is the 16x16 treat; rename the concept in `character.ts` if you draw a new one.
5. **Persona: `prompts/mochi-persona.md`.** Rewrite who she is and her world. Also update the short
   `DEFAULT_PERSONA` fallback in `lib/gemini/persona.ts`.
6. **Optional copy:** window titles like `mochi.room` already follow `CHARACTER.name`. The app icon
   (`app/icon.svg`, `public/icons/`) and the title emoji in `features/timer/use-timer.ts` (🐰) are drawn separately.
7. **Don't rename** the `mochi-*` localStorage keys, the `mochi` chat role, `MochiRoom`/`MochiSurprise`
   component names, or the `/api/mochi/*` routes. They're internal; renaming them loses saved data or breaks links.
8. **Check it:** `pnpm check`, then open `/dev/components` (every frame at 3x, live animations at 4x) and `/`.
   Update this file's palette table and sprite table.

### Prompt you can paste into another AI

> You're editing the Mochi Study repo (Next.js + TypeScript). Turn the mascot into **[animal + one-paragraph
> original design]**. Follow `docs/mascot.md` → "Make it a different animal" step by step. Sprites are 32x32
> string arrays, one char per pixel, legend chars `. o f s g c n` defined in `src/lib/sprites/palette.ts`
> (change only hex values, max 6 colors). Start from `src/features/mascot/sprites/idle.ts` frame 0 and derive
> every other animation from it, keeping each file's export name and frame count. Update
> `src/features/mascot/character.ts` (name, species, look, labels, lines) and `prompts/mochi-persona.md`.
> The design must be original, not a look-alike of any existing character. Run `pnpm check` until it passes.
