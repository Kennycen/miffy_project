# Mochi (mascot)

Mochi is an **original** small lop-eared bunny. Keep her distinct from existing characters:
long floppy ears hanging past the chin, cream fur, sage knitted scarf, blush cheeks, pink nose,
round mochi-shaped body, simple dot eyes. No dresses, bows, or upright-ear white-bunny designs.

## Palette (6 colors + transparent) — `src/lib/sprites/palette.ts`
| Char | Color | Use |
|---|---|---|
| `.` | transparent | |
| `o` | `#4A3F55` | outline |
| `f` | `#FFF1DC` | fur |
| `s` | `#F2D9BE` | shadow fur, ear inner, knit stitches |
| `g` | `#A8D5BA` | scarf, plant leaves |
| `c` | `#F7B6C2` | cheeks, book cover, pot rim |
| `n` | `#E86A8A` | nose, hearts, pot, flower |

## Sprites — `src/features/mascot/sprites/`
Each file exports `string[][]` (frames → 32 rows of 32 chars). Flower stages are 16x16.
| State | Trigger | Frames |
|---|---|---|
| idle | timer idle/paused | 6 @ 2fps: blink, ear flicks |
| focus | focus running | 6 @ 2fps: reading a pink book, page flip |
| break | break running | 4 @ 2fps: napping, floating z's |
| celebrate | focus completed (4.5s) | 4 @ 6fps: hop + heart, sparkles in scene |
| wave | first visit of the day (4s) | 2 @ 4fps: waving paw |
| sleepy | TODO: after 23:00 | — |

Registry and fps: `sprites/index.ts`. Speech lines: `features/mascot/state.ts` (always kind).

## Editing workflow
1. Edit the string arrays directly (one char per pixel, legend above).
2. `pnpm test` validates every frame is 32x32 and uses only legend chars, max 6 colors.
3. Review at `/dev/components` (every frame at 3x, live animations at 4x).
4. Render only at integer scales (4x in style guide, 5x in the room); never fractional.
