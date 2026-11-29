import type { IconName } from '@/components/ui/pixel-icon';

export const CHANNELS = ['rain', 'cafe', 'fireplace', 'lofi', 'white-noise', 'keyboard'] as const;
export type ChannelId = (typeof CHANNELS)[number];

export const CHANNEL_INFO: Record<ChannelId, { label: string; icon: IconName }> = {
  rain: { label: 'Rain', icon: 'rain' },
  cafe: { label: 'Café', icon: 'cup' },
  fireplace: { label: 'Fireplace', icon: 'flame' },
  lofi: { label: 'Lo-fi', icon: 'note' },
  'white-noise': { label: 'Soft noise', icon: 'noise' },
  keyboard: { label: 'Typing', icon: 'keyboard' },
};

export const CHIMES = ['bell', 'harp', 'wood'] as const;
export type ChimeId = (typeof CHIMES)[number];
export const CHIME_LABEL: Record<ChimeId, string> = { bell: 'Bell', harp: 'Harp pluck', wood: 'Wood block' };

export type Mix = Partial<Record<ChannelId, number>>;

export const PRESETS: { id: string; label: string; mix: Mix }[] = [
  { id: 'library', label: 'Rainy library', mix: { rain: 0.6, keyboard: 0.2, 'white-noise': 0.1 } },
  { id: 'cafe', label: 'Cozy café', mix: { cafe: 0.55, lofi: 0.35 } },
  { id: 'fireside', label: 'Fireside', mix: { fireplace: 0.6, rain: 0.25, lofi: 0.2 } },
];

export function isSilent(mix: Record<string, number>): boolean {
  return CHANNELS.every((c) => !mix[c]);
}

/** Which preset (if any) exactly matches the current mix. */
export function matchPreset(mix: Record<string, number>): string | undefined {
  return PRESETS.find((p) => CHANNELS.every((c) => Math.abs((p.mix[c] ?? 0) - (mix[c] ?? 0)) < 0.005))?.id;
}
