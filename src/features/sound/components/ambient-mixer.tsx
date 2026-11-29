'use client';

import { useId } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon } from '@/components/ui/pixel-icon';
import { useSettingsStore } from '@/features/settings/store';
import { unlockAudio } from '@/lib/audio/audio-manager';
import { CHANNELS, CHANNEL_INFO, isSilent, matchPreset, PRESETS, type ChannelId } from '../channels';

function ChannelRow({ id, value }: { id: ChannelId; value: number }) {
  const inputId = useId();
  const setChannel = useSettingsStore((s) => s.setChannel);
  const info = CHANNEL_INFO[id];
  const on = value > 0;
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${on ? 'Mute' : 'Play'} ${info.label}`}
        onClick={() => {
          unlockAudio();
          setChannel(id, on ? 0 : 0.5);
        }}
        className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center shadow-[0_0_0_2px_var(--line)] ${on ? 'bg-accent text-accent-text' : 'bg-paper-2 text-text-soft'}`}
      >
        <PixelIcon name={info.icon} size={16} />
      </button>
      <label htmlFor={inputId} className="w-24 shrink-0 text-base">
        {info.label}
      </label>
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        onChange={(e) => {
          unlockAudio();
          setChannel(id, Number(e.target.value) / 100);
        }}
        className="pixel-range min-w-0 flex-1 cursor-pointer"
      />
    </div>
  );
}

export function AmbientMixer() {
  const channels = useSettingsStore((s) => s.sound.channels);
  const setMix = useSettingsStore((s) => s.setMix);
  const active = matchPreset(channels);

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Sound presets" className="flex flex-wrap gap-3">
        {PRESETS.map((p) => (
          <PixelButton
            key={p.id}
            size="sm"
            aria-pressed={active === p.id}
            variant={active === p.id ? 'primary' : 'secondary'}
            onClick={() => {
              unlockAudio();
              setMix(p.mix);
            }}
          >
            {p.label}
          </PixelButton>
        ))}
        <PixelButton size="sm" variant="ghost" disabled={isSilent(channels)} onClick={() => setMix({})}>
          Silence
        </PixelButton>
      </div>
      <div className="flex flex-col gap-3">
        {CHANNELS.map((id) => (
          <ChannelRow key={id} id={id} value={channels[id] ?? 0} />
        ))}
      </div>
    </div>
  );
}
