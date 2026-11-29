import { describe, expect, it } from 'vitest';
import { CHANNELS, isSilent, matchPreset, PRESETS } from './channels';
import { existsSync } from 'node:fs';

describe('sound channels', () => {
  it('every channel and chime has an audio file', () => {
    for (const c of CHANNELS) expect(existsSync(`public/audio/${c}.wav`)).toBe(true);
    for (const c of ['bell', 'harp', 'wood']) expect(existsSync(`public/audio/chime-${c}.wav`)).toBe(true);
  });

  it('matches presets and detects silence', () => {
    for (const p of PRESETS) expect(matchPreset(p.mix)).toBe(p.id);
    expect(matchPreset({ rain: 0.61 })).toBeUndefined();
    expect(isSilent({})).toBe(true);
    expect(isSilent({ rain: 0 })).toBe(true);
    expect(isSilent({ cafe: 0.2 })).toBe(false);
  });
});
