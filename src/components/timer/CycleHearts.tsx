import { PixelIcon } from '@/components/pixel/PixelIcon';

/** Hearts showing progress toward the next long break. */
export function CycleHearts({ cycleCount, every }: { cycleCount: number; every: number }) {
  const filled = cycleCount % every === 0 && cycleCount > 0 ? every : cycleCount % every;
  return (
    <div
      className="flex items-center gap-1 text-accent-strong"
      aria-label={`${filled} of ${every} focus sessions until a long break`}
      role="img"
    >
      {Array.from({ length: every }, (_, i) => (
        <PixelIcon key={i} name={i < filled ? 'heart' : 'heartOutline'} size={16} />
      ))}
    </div>
  );
}
