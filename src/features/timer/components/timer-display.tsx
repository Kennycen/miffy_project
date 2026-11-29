import { MODE_LABEL, type Mode, type Status } from '@/features/timer/engine';
import { PixelDigits } from '@/components/ui/pixel-digits';
import { PixelProgress } from '@/components/ui/pixel-progress';

const BAR: Record<Mode, 'focus' | 'break' | 'long'> = { focus: 'focus', short: 'break', long: 'long' };

export function TimerDisplay({
  clock,
  mode,
  status,
  progress,
}: {
  clock: string;
  mode: Mode;
  status: Status;
  progress: number;
}) {
  return (
    <div className="flex flex-col items-center gap-5">
      <p
        role="timer"
        aria-label={`${clock} remaining, ${MODE_LABEL[mode]}${status === 'paused' ? ', paused' : ''}`}
        className={status === 'paused' ? 'opacity-70' : ''}
        data-testid="clock"
        data-value={clock}
      >
        {/* integer pixel sizes only: 12px cells on wide screens, 7px on phones */}
        <PixelDigits value={clock} cell={11} className="hidden sm:block" />
        <PixelDigits value={clock} cell={6} className="sm:hidden" />
      </p>
      <PixelProgress
        value={progress}
        label={`${MODE_LABEL[mode]} progress`}
        color={BAR[mode]}
        className="w-full max-w-md"
      />
    </div>
  );
}
