/** Chunky stepped progress bar. `value` is 0..1. Width snaps to 4px steps. */
export function PixelProgress({
  value,
  label,
  className = '',
  color = 'stripes',
}: {
  value: number;
  label: string;
  className?: string;
  color?: 'stripes' | 'focus' | 'break' | 'long';
}) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const fill = color === 'stripes' ? 'pixel-stripes' : { focus: 'bg-focus', break: 'bg-break', long: 'bg-long' }[color];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={`pixel-inset h-5 bg-paper-2 ${className}`}
    >
      <div className={`h-full ${fill}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
