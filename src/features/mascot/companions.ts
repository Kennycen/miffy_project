import { COMPANION_IDS, DEFAULT_COMPANION, isCompanionId, type CompanionId } from '@/lib/companion-ids';
import { LEGEND, type Legend } from '@/lib/sprites/palette';
import { CHARACTER, type MessageKind } from './character';
import { HAMSTER } from './hamster/character';
import { HAMSTER_ANIMATIONS, SUNFLOWER_SEED } from './hamster/animations';
import { HAMSTER_LEGEND } from './hamster/palette';
import { ANIMATIONS, STRAWBERRY, type Animation, type MascotState } from './sprites';

/** Everything the app needs to show and voice one study companion. */
export interface Companion {
  id: CompanionId;
  name: string;
  species: string;
  /** shown in the browser tab while a session runs */
  emoji: string;
  pronouns: { subject: string; object: string; possessive: string };
  look: string;
  signature: string;
  /** what "Give a treat" feeds them */
  treat: string;
  labels: Record<MascotState, string>;
  lines: Record<MessageKind, readonly string[]>;
  palette: Legend;
  animations: Record<MascotState, Animation>;
  /** 16x16 treat sprite, drawn with `palette` */
  treatSprite: readonly string[];
}

/** The collection. Users pick one in Settings → Companion; the pick is `settings.companion`. */
export const COMPANIONS: Record<CompanionId, Companion> = {
  miffy: { id: 'miffy', emoji: '🐰', ...CHARACTER, palette: LEGEND, animations: ANIMATIONS, treatSprite: STRAWBERRY },
  hamster: {
    id: 'hamster',
    ...HAMSTER,
    palette: HAMSTER_LEGEND,
    animations: HAMSTER_ANIMATIONS,
    treatSprite: SUNFLOWER_SEED,
  },
};

export { COMPANION_IDS, DEFAULT_COMPANION, type CompanionId };

/** Look up a companion; anything unknown gets the default one. */
export function getCompanion(id: unknown): Companion {
  return COMPANIONS[isCompanionId(id) ? id : DEFAULT_COMPANION];
}
