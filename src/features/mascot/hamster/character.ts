import type { MascotState } from '../sprites';
import type { MessageKind } from '../character';

/**
 * ✿ PIP THE HAMSTER — who he is. ✿
 *
 * An original companion: a bookish, peppy hamster who treats studying like gathering seeds.
 * Same shape as the bunny's `CHARACTER` (features/mascot/character.ts). His look lives in
 * ./sprites/*.ts + ./palette.ts, his AI personality in prompts/hamster-persona.md.
 */

const name = 'Pip';
const treat = 'sunflower seed';

export const HAMSTER = {
  name,
  species: 'hamster',
  emoji: '🐹',
  /** used in copy like "pet him" */
  pronouns: { subject: 'he', object: 'him', possessive: 'his' },
  look:
    'A round, chubby caramel-brown hamster with a cream muzzle and cream belly, small round ears with rosy ' +
    'insides, puffy cheeks with a rosy blush, a tiny pink nose, dot eyes behind thin round glasses, little ' +
    'paws held at his chest, and two stubby pink feet.',
  /** the one thing that makes him recognizable at a glance */
  signature: 'round study glasses',
  treat,

  labels: {
    idle: `${name} the hamster, blinking behind his glasses`,
    focus: `${name} reading a little orange book`,
    break: `${name} curled up asleep`,
    celebrate: `${name} hopping with his paws up and a heart`,
    wave: `${name} waving hello with one paw`,
    sleepy: `${name} yawning, glasses slipping`,
    walk: `${name} scurrying around`,
    happy: `${name} smiling with squinty eyes`,
    munch: `${name} stuffing a ${treat} into his cheek`,
    peek: `${name} peeking out`,
  } satisfies Record<MascotState, string>,

  lines: {
    idle: [
      'Squeak! Ready when you are.',
      'Pick one task. Just one.',
      'Cheeks empty, brain ready!',
      'Sip some water first?',
      'We can do this, little by little.',
    ],
    focus: ['Stashing facts… nom.', 'Quiet paws, busy brain.', 'You’re doing great.', 'One seed at a time!'],
    break: ['Wheel time! Wheee~', 'Stretch those paws.', 'Zzz… resting counts too.', 'Snack break? ♡'],
    celebrate: [
      'Squeak squeak!! You did it!',
      'Another seed for the stash!',
      'So proud of you!',
      'One more petal for the flower!',
    ],
    wave: ['Hi hi! Pip’s here ♡', 'Oh! You’re back!'],
    sleepy: ['*tiny yawn* It’s late…', 'Sleep sorts the stash ♡', 'One more, then burrow?'],
    abandoned: ['That’s okay. We’ll try again when you’re ready.'],
    paused: ['Taking a breather? No rush.', 'I’ll keep your seat warm ♡'],
    walk: ['Patrolling the desk~', 'Scurry scurry ♪', 'Checking the corners!'],
    happy: ['Hehe ♡', 'Cheeks full of joy~'],
    munch: ['Nom nom… *stuffs cheek*'],
    peek: ['Peekaboo! Squeak!'],
    pet: ['Hehe ♡', 'Right behind the ears~', 'Fluffy and happy.', 'More pats please!'],
    tickle: ['Eep! That tickles!! ♡'],
    treat: [`A ${treat}! Thank you~`, 'Into the cheek it goes ♡', 'Best snack ever!'],
    surprise: [`${name} popped in!`, 'Surprise! ♡', 'Just checking on you~'],
  } satisfies Record<MessageKind, readonly string[]>,
} as const;
