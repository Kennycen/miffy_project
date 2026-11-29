# Miffy (mascot)

Miffy is a small white bunny (Dick Bruna style, redrawn here as pixel art): a less-rounded
head with a flat chin that sits straight on her shoulders (**no visible neck**, like the
reference), tall upright **plain ears (no bow)**, two dot eyes, a small **dash mouth**, a simple **blue dress** (her
signature), and **small white hands just below her head** at the sides of the dress, like the
reference picture. The dress is wide at the top so she has shoulders and upper-body volume.
White feet below the dress. No scarf, no blush, no pink inner ears.

Sprite style (applies to every frame): **1px outline** in a soft deep plum-brown (`o`), only on the
outside silhouette — interior joins (arm/dress, head/dress) get a mid-tone or no line; the **face
has its own softer tone** (`e`); **one shading tone per main color** (`h` fur, `d` dress)
along the right and bottom, light from the top-left; head/ear curves use gradual 1-1-2-3 steps.
Check sprites at the real display size (2x-5x) on every theme, not only zoomed in.

## How the mascot is built (map for devs and AIs)

```
features/mascot/character.ts      WHO she is: name, species, look, treat, aria labels, built-in speech lines
prompts/miffy-persona.md          HOW she talks to Gemini (hand-written; read by /api/miffy/*)
lib/sprites/palette.ts            the 9 colors (legend chars → hex)
features/mascot/sprites/*.ts      WHAT she looks like: frames as 32x32 string arrays, one char per pixel
features/mascot/sprites/index.ts  ANIMATIONS registry: state → frames + fps
features/mascot/state.ts          WHEN: pure timer/reaction state → animation; pickMessage() for bubbles
features/mascot/store.ts          short-lived reactions (celebrate, wave, pet, munch, one-off lines)
features/mascot/components/       <Mascot> (plays an animation), <SpriteCanvas> (draws one frame), surprises
app/_components/miffy-room.tsx    her room: wander, pet, treats, speech bubble
features/ask/                     Ask Miffy chat + Gemini-written bubble lines (see docs/ai.md)
```

Data flow: timer + reactions → `deriveMascotState()` → `companion.animations[state]` → `<Mascot>` ticks frames
at `fps` → `<SpriteCanvas>` draws each string row with `companion.palette` at an integer scale. Speech:
`pickMessage(kind, seed, aiLines?, companionId)` mixes the companion's `lines` with Gemini lines from `features/ask`.

## Companions (swap who lives in the room)

Users pick a study companion in **Settings → Companion** (`settings.companion`, settings v5). Today there are two:

| id        | name  | species | signature           | treat          | files                                                            |
| --------- | ----- | ------- | ------------------- | -------------- | ---------------------------------------------------------------- |
| `miffy`   | Miffy | bunny   | blue dress          | strawberry     | `character.ts`, `sprites/`, `lib/sprites/palette.ts`             |
| `hamster` | Pip   | hamster | round study glasses | sunflower seed | `hamster/character.ts`, `hamster/sprites/`, `hamster/palette.ts` |

```
lib/companion-ids.ts                   COMPANION_IDS + DEFAULT_COMPANION (shared by browser and server)
features/mascot/companions.ts          COMPANIONS registry: character + palette + animations + treat sprite + tab emoji
features/mascot/use-companion.ts       useCompanion() for components, currentCompanion() for handlers
features/mascot/components/companion-picker.tsx   the Settings picker (passed into the drawer by app-header)
prompts/<id>-persona.md                each companion's AI voice (PERSONA_FILES in lib/gemini/persona.ts)
lib/brand.ts                           the app's own name, "Study Burrow" (never follows the companion)
```

Everything a user reads inside the app follows the pick: room, header of each window (`pip.room`, `ask.pip`),
speech bubbles, chat, onboarding, settings copy, surprise pop-ups, the tab emoji while a session runs. The tab
title, install name and manifest use `APP_NAME`, because the server renders them before the saved pick is known.

**Pip the hamster** (original): a round, chubby caramel-brown hamster with a cream muzzle and belly, small round
ears with rosy insides, puffy blushing cheeks, a pink nose, dot eyes behind thin round glasses, paws at his chest,
stubby pink feet. Bookish and peppy; treats facts like seeds he stashes in his cheeks; break time is wheel time.
His sprites were generated from simple shapes (body/head/cheek ellipses, auto outline + right/bottom shading) and
can be hand-tuned like any other sprite file. Same states, frame counts and fps as the bunny.

### Add a companion

1. Pick an id and add it to `COMPANION_IDS` (`lib/companion-ids.ts`). Settings and the API accept only these ids.
2. Make `features/mascot/<id>/`: `character.ts` (same shape as `hamster/character.ts`, plus `emoji`),
   `palette.ts` (same legend chars, your hex values), `sprites/*.ts` (all 10 states, 32x32, 2-6 frames, ≤ 8 colors,
   plus a 16x16 treat) and `animations.ts` (state → frames + fps). Not a barrel `index.ts`.
3. Add the entry to `COMPANIONS` in `features/mascot/companions.ts`.
4. Write `prompts/<id>-persona.md` and add it to `PERSONA_FILES` + a short fallback in `DEFAULT_PERSONAS`
   (`lib/gemini/persona.ts`).
5. `pnpm check` (the registry tests loop over every companion), then review frames at `/dev/components`.

The new companion must be an original design: no look-alikes of existing characters.

## Palette (9 colors + transparent) — `src/lib/sprites/palette.ts`

| Char | Color       | Use                                             |
| ---- | ----------- | ----------------------------------------------- |
| `.`  | transparent |                                                 |
| `o`  | `#4A3040`   | outline (soft deep plum-brown, silhouette only) |
| `e`  | `#7A5266`   | face (eyes + mouth, softer than the outline)    |
| `f`  | `#FFFFFF`   | fur / arms / hands / feet (white)               |
| `h`  | `#E9E2EE`   | fur shade (right/bottom)                        |
| `s`  | `#3D5CAD`   | dress (Miffy blue)                              |
| `d`  | `#2E4585`   | dress shade (right/bottom)                      |
| `g`  | `#7FB069`   | plant leaves, strawberry top                    |
| `c`  | `#FF9E2C`   | book cover, flower / pot accent                 |
| `n`  | `#C2334B`   | hearts, strawberry                              |

## Sprites — `src/features/mascot/sprites/`

Each file exports `string[][]` (frames → 32 rows of 32 chars). Flower stages are 16x16.

| State     | Trigger                         | Frames                                                        |
| --------- | ------------------------------- | ------------------------------------------------------------- |
| idle      | timer idle/paused               | 6 @ 2fps: blink, ear dips                                     |
| focus     | focus running                   | 6 @ 2fps: reading an orange book, hands on the cover          |
| break     | break running                   | 4 @ 2fps: napping, floating z's                               |
| celebrate | focus completed (4.5s)          | 4 @ 6fps: hop + heart, sparkles in scene                      |
| wave      | first visit of the day (4s)     | 2 @ 4fps: waving white hand raised beside her head            |
| sleepy    | idle between 23:00 and 05:00    | 1 fps                                                         |
| walk      | wandering the room while idle   | 4 @ 4fps: waddle, body bob, feet alternate (flipped for left) |
| happy     | petting, boops, catches (1.5 s) | 3 @ 4fps: `^ ^` eyes, little hop                              |
| munch     | treat (3 s)                     | 4 @ 4fps: holding a strawberry, bites, all gone               |
| peek      | peekaboo pop-up                 | 2 @ 2fps: ears + face only (bottom 14 rows), blink            |

`STRAWBERRY` (16x16) is the treat sprite. All playtime frames are derived from the idle pose so proportions match.

Registry and fps: `sprites/index.ts`. Speech lines: `features/mascot/state.ts` (always kind).

## Playtime

- Room (`app/_components/miffy-room.tsx`): Miffy is a real "Pet Miffy" button; 5 pets within 4 s tickle her into a
  celebration. "Give a treat (1★)" spends a star and she munches. While idle she wanders (`wander.ts` +
  `use-wander.ts`), never with reduced motion.
- Surprises (`components/miffy-surprise.tsx`, mounted in `AppProviders`): peekaboo (+1★, max 5/day via
  `play-store.ts`), boop, stretch, water. Scheduler in `surprise.ts`. Try them at `/dev/components`.

## Editing workflow

1. Edit the string arrays directly (one char per pixel, legend above).
2. `pnpm test` validates every frame is 32x32 and uses only legend chars, max 8 colors per sprite.
3. Review at `/dev/components` (every frame at 3x, live animations at 4x).
4. Render only at integer scales (4x in style guide, 5x in the room); never fractional.

## Make it a different animal

A checklist a developer (or another AI) can follow to turn Miffy into, say, a fox. Do the steps in order and
run `pnpm test` after each sprite file; the tests catch wrong sizes and unknown pixel chars.

1. **Decide the design first.** Write one paragraph: animal, body shape, 1 signature item (Miffy's is her
   blue dress), and a treat.
2. **`features/mascot/character.ts`**: change `name`, `species`, `pronouns`, `look`, `signature`, `treat`, and
   rewrite `labels` (they describe each animation for screen readers) and `lines`. (The app name lives in `lib/brand.ts`.)
   Every on-screen mention of the name reads from here.
3. **Colors: `lib/sprites/palette.ts`.** Keep the same legend chars (`o e f h s d g c n`) and only change the hex
   values (e.g. `f` fur → orange, `s` → cream belly). Max 8 colors per sprite (tested). Keep `o` a soft dark plum/brown/navy (not near-black) so
   outlines read on every theme.
4. **Redraw the sprites** in `features/mascot/sprites/`. Start with `idle.ts` frame 0, then derive the rest
   from it so proportions match (that's how walk/happy/munch/peek were made). Row map of the standing pose:
   rows 1-9 plain ears (no bow), 9-19 head (dot eyes 14-15, dash mouth 17), 20-28 wide blue dress
   with shoulders, small white hands just below the head at the dress sides (rows 21-24), 29-31 feet.
   Each file keeps its export name and frame count range (2-6). Per-file notes are at the top of each file.
   - `idle` blink + ear dip · `focus` reading a book · `break` napping with z's · `celebrate` hop + heart
   - `wave` paw up · `sleepy` yawn · `walk` waddle (flipped with CSS for left) · `happy` `^ ^` eyes
   - `munch` eating the treat · `peek` only the bottom 14 rows show (ears + face)
   - `strawberry.ts` is the 16x16 treat; rename the concept in `character.ts` if you draw a new one.
5. **Persona: `prompts/miffy-persona.md`.** Rewrite who she is and her world. Also update the short
   `DEFAULT_PERSONA` fallback in `lib/gemini/persona.ts`.
6. **Optional copy:** window titles like `miffy.room` already follow the companion's name. The app icon
   (`app/icon.svg`, `public/icons/`) is drawn separately; the tab emoji is the companion's `emoji`.
7. **Renamed in the Miffy redesign:** the `miffy-*` localStorage keys, the `miffy` chat role,
   `MiffyRoom`/`MiffySurprise` components, and the `/api/miffy/*` routes were all renamed from the former mascot name.
   Note: saved data under the old keys in a browser will not carry over to the new keys.
8. **Check it:** `pnpm check`, then open `/dev/components` (every frame at 3x, live animations at 4x) and `/`.
   Update this file's palette table and sprite table.

### Prompt you can paste into another AI

> You're editing the Study Burrow repo (Next.js + TypeScript). Turn the mascot into **[animal + one-paragraph
> original design]**. Follow `docs/mascot.md` → "Make it a different animal" step by step. Sprites are 32x32
> string arrays, one char per pixel, legend chars `. o e f h s d g c n` defined in `src/lib/sprites/palette.ts`
> (change only hex values, max 8 colors per sprite). Start from `src/features/mascot/sprites/idle.ts` frame 0 and derive
> every other animation from it, keeping each file's export name and frame count. Update
> `src/features/mascot/character.ts` (name, species, look, labels, lines) and `prompts/miffy-persona.md`.
> Run `pnpm check` until it passes.
