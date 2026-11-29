# Mochi (mascot)

Mochi is an **original** small white bunny: round head, upright ears with pink inner stripes,
sage knitted scarf (her signature), blush cheeks, pink nose, "w" smile, chubby mochi-shaped body.
Keep her distinct from existing characters: no dresses, no bows, no "x" mouth, and always the scarf.

## Palette (6 colors + transparent) — `src/lib/sprites/palette.ts`
| Char | Color | Use |
|---|---|---|
| `.` | transparent | |
| `o` | `#4A3F55` | outline |
| `f` | `#FFFFFF` | fur (white) |
| `s` | `#E9E1EC` | shadow fur, knit stitches |
| `g` | `#A8D5BA` | scarf, plant leaves |
| `c` | `#F7B6C2` | cheeks, inner ears, book cover, pot rim |
| `n` | `#E86A8A` | nose, hearts, pot, flower |

## Sprites — `src/features/mascot/sprites/`
Each file exports `string[][]` (frames → 32 rows of 32 chars). Flower stages are 16x16.
| State | Trigger | Frames |
|---|---|---|
| idle | timer idle/paused | 6 @ 2fps: blink, ear dips |
| focus | focus running | 6 @ 2fps: reading a pink book, page flip |
| break | break running | 4 @ 2fps: napping, floating z's |
| celebrate | focus completed (4.5s) | 4 @ 6fps: hop + heart, sparkles in scene |
| wave | first visit of the day (4s) | 2 @ 4fps: waving paw |
| sleepy | idle between 23:00 and 05:00 | 1 fps |
| walk | wandering the room while idle | 4 @ 4fps: waddle, body bob, feet alternate (flipped for left) |
| happy | petting, boops, catches (1.5 s) | 3 @ 4fps: `^ ^` eyes, little hop |
| munch | treat (3 s) | 4 @ 4fps: holding a strawberry, bites, all gone |
| peek | peekaboo pop-up | 2 @ 2fps: ears + face only (bottom 14 rows), blink |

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
