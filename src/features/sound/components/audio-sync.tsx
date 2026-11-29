'use client';

import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/features/settings/store';
import { applyMix, unlockAudio } from '@/lib/audio/audio-manager';
import { PixelButton } from '@/components/ui/pixel-button';
import { isSilent } from '../channels';

/**
 * Keeps Howler in sync with the saved mix. Browsers block audio until a user gesture,
 * so a saved mix waits for the first click/key and we show a friendly prompt meanwhile.
 */
export function AudioSync() {
  const sound = useSettingsStore((s) => s.sound);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (unlocked) applyMix(sound.channels, sound.master);
  }, [unlocked, sound.channels, sound.master]);

  useEffect(() => {
    if (unlocked) return;
    const onGesture = () => {
      unlockAudio();
      setUnlocked(true);
    };
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [unlocked]);

  if (unlocked || isSilent(sound.channels)) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      <PixelButton variant="primary" icon="sound" onClick={unlockAudio} className="animate-float">
        Tap to turn on your sounds
      </PixelButton>
    </div>
  );
}
