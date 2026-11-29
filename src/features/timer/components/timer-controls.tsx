'use client';

import type { Status } from '@/features/timer/engine';
import { PixelButton } from '@/components/ui/pixel-button';

export function TimerControls({
  status,
  onToggle,
  onReset,
  onSkip,
}: {
  status: Status;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}) {
  const running = status === 'running';
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      <PixelButton
        icon="reset"
        onClick={onReset}
        disabled={status === 'idle'}
        aria-label="Reset (R)"
        title="Reset (R)"
      />
      <PixelButton
        variant="primary"
        size="lg"
        icon={running ? 'pause' : 'play'}
        onClick={onToggle}
        aria-keyshortcuts="Space"
        className="min-w-36 sm:min-w-44"
      >
        {running ? 'Pause' : status === 'paused' ? 'Resume' : 'Start'}
      </PixelButton>
      <PixelButton icon="skip" onClick={onSkip} aria-label="Skip to next (S)" title="Skip (S)" />
    </div>
  );
}
