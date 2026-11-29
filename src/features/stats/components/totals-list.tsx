import { TAG_BG } from '@/features/tasks/components/tag-colors';
import type { TagColor } from '@/features/tasks/schema';

function fmt(minutes: number) {
  const m = Math.round(minutes);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}

/** Ranked list with a stepped bar per row. */
export function TotalsList({
  rows,
  empty,
}: {
  rows: { key: string; label: string; minutes: number; color?: TagColor }[];
  empty: string;
}) {
  if (rows.length === 0) return <p className="text-text-soft">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.minutes));
  return (
    <ul className="flex flex-col gap-3">
      {rows.slice(0, 8).map((r) => (
        <li key={r.key} className="flex flex-col gap-1">
          <div className="flex justify-between gap-3">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 text-text-soft tabular-nums">{fmt(r.minutes)}</span>
          </div>
          <div className="h-3 bg-paper-2 shadow-[0_0_0_2px_var(--line)]">
            <div
              className={`h-full ${r.color ? TAG_BG[r.color] : 'bg-accent'}`}
              style={{ width: `${Math.max(4, Math.round((r.minutes / max) * 25) * 4)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
