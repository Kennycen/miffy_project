import { MODE_LABEL, type Mode, type Status } from '@/features/timer/engine';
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
    <div className="flex flex-col items-center gap-3">
      <p
        className="font-pixel text-[clamp(4.5rem,14vw,7.5rem)] leading-none tracking-wider tabular-nums"
        aria-label={`${clock} remaining, ${MODE_LABEL[mode]}${status === 'paused' ? ', paused' : ''}`}
      >
        {clock}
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
