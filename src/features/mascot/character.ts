import type { MascotState } from './sprites';

/**
 * ✿ THE CHARACTER — one file that says who the mascot is. ✿
 *
 * Want a different animal (a fox, a cat, a frog…)? Start here, then follow
 * "Make it a different animal" in docs/mascot.md. Everything a user reads about the
 * mascot (name, screen-reader labels, speech lines) comes from this object.
 * The look itself lives in the sprite files (features/mascot/sprites/*.ts) and the
 * AI personality lives in prompts/miffy-persona.md.
 */

const name = 'Miffy';
const treat = 'strawberry';

export type MessageKind = MascotState | 'abandoned' | 'paused' | 'pet' | 'tickle' | 'treat' | 'surprise';

export const CHARACTER = {
  name,
  species: 'bunny',
  /** used in copy like "pet her" */
  pronouns: { subject: 'she', object: 'her', possessive: 'her' },
  /** one-paragraph description: for docs, AI prompts, and anyone redrawing the sprites */
  look:
    'A small white bunny with tall upright plain ears (no bow) and a less-rounded head with a ' +
    'flat chin that sits straight on her shoulders (no visible neck), two dot eyes, ' +
    'a small dash mouth, a wide blue dress with shoulders, and small white hands just below ' +
    'her head at the sides of the dress.',
  /** the one thing that makes her recognizable at a glance (keep one when you redesign!) */
  signature: 'blue dress',
  /** what "Give a treat" feeds her; the sprite is sprites/strawberry.ts */
  treat,

  /** Screen-reader labels for each animation. Describe what the sprite shows. */
  labels: {
    idle: `${name} the bunny, idling and blinking`,
    focus: `${name} reading a little orange book`,
    break: `${name} napping`,
    celebrate: `${name} hopping with a heart`,
    wave: `${name} waving hello with her white hand`,
    sleepy: `${name} yawning sleepily`,
    walk: `${name} waddling around`,
    happy: `${name} smiling happily`,
    munch: `${name} munching a ${treat}`,
    peek: `${name} peeking out`,
  } satisfies Record<MascotState, string>,

  /**
   * Built-in speech lines (always kind, never shaming). Used when there's no Gemini key,
   * and mixed in with AI-written lines when there is one.
   */
  lines: {
    idle: [
      'Ready when you are!',
      'One tiny step at a time.',
      'Pick a task and let’s go~',
      'Water break? Stay hydrated ♡',
      'You’ve got this!',
    ],
    focus: ['Reading with you…', 'Shh, cozy focus mode.', 'You’re doing great.', 'Little by little!'],
    break: ['Stretch those paws~', 'Zzz… rest is part of it.', 'Sip some tea ♡', 'Look out a window for a bit.'],
    celebrate: ['You did it!! ♡', 'Session complete! Yay!', 'So proud of you!', 'Another flower petal!'],
    wave: ['Hi hi! Welcome back ♡', 'Good to see you!'],
    sleepy: ['*yawn* It’s getting late…', 'Sleep helps memory too ♡', 'One more, then bed?'],
    abandoned: ['That’s okay. Let’s try again when you’re ready.'],
    paused: ['Taking a breather? No rush.', 'I’ll wait right here ♡'],
    walk: ['Just stretching my paws~', 'La la la ♪', 'Patrol time!'],
    happy: ['Hehe ♡', 'That’s nice~'],
    munch: ['Nom nom nom…'],
    peek: ['Peekaboo!'],
    pet: ['Hehe ♡', 'Ooh, that’s the spot~', 'Soft paws, happy bunny.', 'More pats please!'],
    tickle: ['Hehe, that tickles!! ♡'],
    treat: ['Nom nom… so sweet! ♡', `A ${treat}! Thank you~`, 'Best snack ever ♡'],
    surprise: [`${name} popped in!`, 'Surprise! ♡', 'Hi hi, just checking in~'],
  } satisfies Record<MessageKind, readonly string[]>,
} as const;
