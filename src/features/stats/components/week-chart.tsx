import type { lastDays } from '../aggregate';

const BAR_MAX_PX = 128;

/** Seven chunky pixel bars; heights snap to 8px steps. */
export function WeekChart({ days, goal }: { days: ReturnType<typeof lastDays>; goal: number }) {
  const max = Math.max(goal, ...days.map((d) => d.minutes), 1);
  const step = (m: number) => Math.round(((m / max) * BAR_MAX_PX) / 8) * 8;
  const total = Math.round(days.reduce((m, d) => m + d.minutes, 0));
  return (
    <figure className="flex flex-col gap-3">
      <div
        role="img"
        aria-label={`Focus minutes for the last 7 days: ${days.map((d) => `${d.label} ${Math.round(d.minutes)}`).join(', ')}`}
        className="relative flex items-end justify-between gap-2"
        style={{ height: BAR_MAX_PX + 24 }}
      >
        {goal > 0 && (
          <div
            aria-hidden
            className="absolute right-0 left-0 border-t-2 border-dashed border-accent-strong"
            style={{ bottom: step(goal) + 24 }}
          />
        )}
        {days.map((d, i) => (
          <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`w-full max-w-10 ${i === days.length - 1 ? 'bg-accent-strong' : 'bg-accent'} shadow-[0_0_0_2px_var(--line)]`}
              style={{ height: Math.max(d.minutes > 0 ? 8 : 0, step(d.minutes)) }}
              title={`${Math.round(d.minutes)} min`}
            />
            <span className="text-sm text-text-soft">{d.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="text-text-soft">
        {total} minutes this week{goal > 0 ? ', dashed line is your daily goal' : ''}.
      </figcaption>
    </figure>
  );
}
