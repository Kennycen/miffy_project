# Hamster companion — design

_2026-11-29 · status: draft for Kenny's review_

## Intent

Add a second study companion, **Pip the hamster**, that a user can swap in for the current bunny.
Pip has his own look, speech lines and AI persona (his "knowledge base"), and the app remembers which
companion is picked. Kenny wants the app to feel like it has a little collection of companions.

## Goals

- A **Companion** picker in Settings: bunny (default) or Pip. Saved like any other setting, so it
  survives reloads and is part of backups.
- Everything a user reads **inside the app** follows the pick: room sprite and its animations, room
  title, header word, speech bubbles, treat, onboarding, settings copy, surprise pop-up, Ask chat name,
  and the AI persona used for chat and smart lines.
- Pip is a complete companion: all 10 animations (`idle focus break celebrate wave sleepy walk happy
munch peek`), a 16x16 treat, labels for screen readers, and built-in lines for every message kind.
- Adding a third companion later is a documented, mechanical job.

## Non-goals

- Two companions on screen at once.
- Separate chat histories per companion (one shared thread; see "Calls").
- Changing the app's brand: browser tab title, install name, manifest, Spotify device name and the
  `/stats` page title stay as they are. They're rendered on the server before the browser's saved pick
  is known, so they can't follow it without a flash.

## Anti-goals

- **Pip must be original.** He must not resemble any existing hamster character. In particular: no
  orange-and-white coat with a white stripe down the face. His recognizable feature is his round study
  glasses.
- **Existing bunny files stay untouched.** `features/mascot/character.ts`, `features/mascot/sprites/*`,
  `lib/sprites/palette.ts` and `prompts/miffy-persona.md` are not edited, moved or deleted. Only the
  code that _reads_ them changes.
- No new dependencies, no breaking existing saved data.

## Constraints

- Sprite rules from `docs/mascot.md`: 32x32 string arrays (16x16 treat), legend chars
  `. o e f h s d g c n`, at most 8 colors per sprite, 2–6 frames per animation, 1px outline on the
  silhouette only, light from top-left, integer scaling.
- Pip reuses the **same legend chars** with his own hex values, so the parser, tests and renderer
  stay the same; only the palette passed to `SpriteCanvas` changes.
- Persisted shape change → settings `version` 4 → 5 with a tested migration.
- No `Date.now()` / `Math.random()` in render; features don't import other features' components.
- No barrel `index.ts` besides `features/mascot/sprites/index.ts`.
- App must keep working with no Gemini key (built-in lines only).

## Approaches

1. **Full swap via a companion list + setting (picked).** A small registry of companions; the choice
   lives in Settings; all in-app copy and the AI persona follow it. Clear and consistent for the user;
   more files touched.
2. **Room-only swap.** Only sprite + bubble lines change. Cheaper, but chat, onboarding and settings
   would still use the bunny's name next to a hamster. Rejected as confusing.
3. **Build-time swap (config/env).** Users couldn't swap themselves. Rejected.

Kenny picked option 1.

## Pip — the character

| Field     | Value                                                               |
| --------- | ------------------------------------------------------------------- |
| id        | `hamster` (stable; the display name can change without a migration) |
| name      | Pip                                                                 |
| species   | hamster                                                             |
| pronouns  | he / him / his                                                      |
| signature | round study glasses                                                 |
| treat     | sunflower seed                                                      |

**Look.** A round, chubby caramel-brown hamster with a cream muzzle and cream belly, small round ears
with rosy insides, puffy cheeks with a rosy blush, a tiny pink nose, dot eyes behind thin round
glasses, little paws held at his chest, and two stubby feet. Hamsters are short: his body is about
22px tall and sits on the same floor line as the bunny so the room layout doesn't move.

**Palette** (`features/mascot/hamster/palette.ts`, same keys as `LEGEND`):

| char | role                                   | hex (starting point, tune by eye) |
| ---- | -------------------------------------- | --------------------------------- |
| `o`  | outline, dark cocoa                    | `#4A3226`                         |
| `e`  | face: eyes, mouth, glasses frame       | `#5C4033`                         |
| `f`  | fur, caramel                           | `#D9A066`                         |
| `h`  | fur shade                              | `#B98048`                         |
| `s`  | cream belly / muzzle                   | `#FFF3DC`                         |
| `d`  | cream shade                            | `#EBD5AE`                         |
| `g`  | leaves / seed stripes                  | `#7FB069`                         |
| `c`  | book / accent                          | `#FF9E2C`                         |
| `n`  | rosy: cheeks, nose, ear insides, heart | `#E8768A`                         |

**Animations** (same frame counts and fps as the bunny's, same meaning):
idle = blinking, cheeks puff once · focus = reading the little orange book, glasses on · break = curled
up asleep · celebrate = hop with a heart · wave = one paw waving · sleepy = yawning, glasses slipping ·
walk = scurrying waddle · happy = squinty smile · munch = stuffing a seed into a cheek, cheek grows ·
peek = eyes + ears + glasses over the bottom edge.

**Treat sprite:** 16x16 sunflower seed (striped dark/cream).

**Personality.** Pip is a bookish, earnest little hamster who treats studying like gathering seeds:
every fact is a snack he tucks into his cheeks for winter. He loves checklists, tidy desks, counting
things, and his exercise wheel (break time = wheel time). Quick, peppy, a little nerdy; short sentences,
the occasional "squeak!", never pushy. Same kindness rules as the bunny: never shaming.

Starter lines (built-in, one array per `MessageKind`; the builder may polish wording but keep tone):

- idle: "Squeak! Ready when you are." · "Pick one task. Just one." · "Cheeks empty, brain ready!" ·
  "Sip some water first?" · "We can do this, little by little."
- focus: "Stashing facts… nom." · "Quiet paws, busy brain." · "You're doing great." · "One seed at a time!"
- break: "Wheel time! Wheee~" · "Stretch those paws." · "Zzz… resting counts too." · "Snack break? ♡"
- celebrate: "Squeak squeak!! You did it!" · "Another seed for the stash!" · "So proud of you!" ·
  "One more petal for the flower!"
- wave: "Hi hi! Pip's here ♡" · "Oh! You're back!"
- sleepy: "_tiny yawn_ It's late…" · "Sleep sorts the stash ♡" · "One more, then burrow?"
- abandoned: "That's okay. We'll try again when you're ready."
- paused: "Taking a breather? No rush." · "I'll keep your seat warm ♡"
- walk: "Patrolling the desk~" · "Scurry scurry ♪" · "Checking the corners!"
- happy: "Hehe ♡" · "Cheeks full of joy~"
- munch: "Nom nom… _stuffs cheek_"
- peek: "Peekaboo! Squeak!"
- pet: "Hehe ♡" · "Right behind the ears~" · "Fluffy and happy." · "More pats please!"
- tickle: "Eep! That tickles!! ♡"
- treat: "A sunflower seed! Thank you~" · "Into the cheek it goes ♡" · "Best snack ever!"
- surprise: "Pip popped in!" · "Surprise! ♡" · "Just checking on you~"

**AI persona** (`prompts/hamster-persona.md`, hand-editable like the bunny's): who Pip is, his voice,
his world (a cozy burrow-library under the study desk called **Seed Nook**, with a wheel, a tiny
lamp and shelves of index cards), what he loves (sunflower seeds, checklists, sorting things,
fun facts, the wheel), how he helps (breaks big topics into "seed-sized" bits, quick recall quizzes,
gentle check-ins), and what he avoids (long lectures, pressure, guilt). The house rules in
`lib/gemini/prompt.ts` still apply after it, unchanged.

## How it works

**Registry.** `features/mascot/companions.ts` exports `COMPANION_IDS = ['miffy', 'hamster'] as const`,
`DEFAULT_COMPANION = 'miffy'`, and `COMPANIONS: Record<CompanionId, Companion>`, where a `Companion` is
the existing `CHARACTER` shape plus `palette`, `animations` (`Record<MascotState, Animation>`) and
`treatSprite`. The bunny entry is assembled from the existing `CHARACTER`, `LEGEND`, `ANIMATIONS` and
`STRAWBERRY` imports, unchanged. Pip's entry comes from new files:

```
features/mascot/hamster/
  character.ts       name, look, labels, lines (same shape as features/mascot/character.ts)
  palette.ts         HAMSTER_LEGEND
  animations.ts      HAMSTER_ANIMATIONS + SUNFLOWER_SEED (not a barrel; imports the frame files)
  sprites/idle.ts focus.ts break.ts … peek.ts seed.ts
prompts/hamster-persona.md
```

**Saved choice.** Settings v5 adds `companion: z.enum(COMPANION_IDS)`; migration `4: (s) => ({ companion:
'miffy', ...s })`. Backup/restore already covers settings.

**Reading it.** `useCompanion()` (`features/mascot/use-companion.ts`) returns `COMPANIONS[settings.companion]`.
Stateful UI only renders after hydration (`app-providers.tsx`), so it never flickers between companions.
Every client file listed under `grep CHARACTER` that renders in-app copy switches to the hook.
Non-React code (`mascot/state.ts` messages, `mascot/store.ts` `pickMessage`) takes the companion id, or
reads `useSettingsStore.getState().companion`. Fixed-brand spots (layout metadata, manifest, stats
metadata, tab title in `use-timer.ts`, Spotify device name) keep using `CHARACTER.appName`.

`SpriteCanvas` gets `legend={companion.palette}`; the room's flower pot keeps the default `LEGEND` so it
looks the same for both.

**AI.** `chatRequestSchema` and `linesRequestSchema` gain `companion: z.enum(COMPANION_IDS).default('miffy')`.
`lib/gemini/persona.ts` gets `PERSONA_FILES: Record<CompanionId, string>` and a fallback persona per
companion; routes call `readPersona(PERSONA_FILES[body.companion])`. Only ids from the enum are accepted,
so no path from the request ever reaches the filesystem. `prompts/**` is already shipped by
`outputFileTracingIncludes`. The smart-lines `contextKey` includes the companion id, so a swap stops
using the old companion's AI lines (built-in lines show until the next allowed batch).

**Settings UI.** The section currently titled with the companion's name becomes **Companion**, with a
picker first: two pixel radio cards showing each companion's idle frame 0 at scale 2 plus the name,
real radio inputs, visible focus, keyboard arrows (same pattern as `theme-picker.tsx`). The existing
surprise and smart-lines controls stay below it.

## Tests

- Pip sprites: every animation 32x32, 2–6 frames, only legend chars, ≤ 8 colors; seed 16x16
  (extend `sprites.test.ts` to loop over `COMPANIONS`).
- Registry: every companion has all `MascotState` animations and labels, and lines for every `MessageKind`.
- Settings v4 → v5 migration adds `companion: 'miffy'` and keeps everything else.
- Persona: each id reads its own file; unknown id is rejected by the schema (400).
- Lines cache: different companion → different `contextKey`.
- Component: picking Pip in Settings changes the room label to Pip's.
- E2E: switch to Pip, reload, room and chat title still say Pip.

## Docs to update

`docs/mascot.md` (new "Companions" section and "add a companion" checklist), `docs/ai.md` (one persona
per companion), `docs/architecture.md` (registry + setting), `docs/decisions.md` (append: companions
registry; Pip is original; brand stays fixed), `docs/progress.md` (new milestone M9 Companions),
`CLAUDE.md` folder map (`mascot/hamster/`, `prompts/hamster-persona.md`).

## Calls made by Claude (Kenny can override)

- Name **Pip**, pronouns he/him, signature round glasses, treat sunflower seed, world "Seed Nook".
- Internal id `hamster`, so renaming Pip later needs no migration.
- One shared chat thread; past answers show the current companion's name. The stored role stays
  `'miffy'` (it's just the internal word for "assistant"); no chat schema change.
- Brand (tab title, install name, manifest) stays fixed.
- Flower pot looks the same for every companion.

## Left to the builder

Exact pixel art and frame-by-frame poses, fine-tuning palette hexes by eye (keep text contrast tests
passing where relevant), final wording polish of lines and persona, and picker card layout details.
