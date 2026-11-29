import type { HeatCell } from '../aggregate';

const SHADE = [
  'bg-paper-2',
  'bg-[color-mix(in_srgb,var(--accent-strong)_25%,var(--paper))]',
  'bg-[color-mix(in_srgb,var(--accent-strong)_50%,var(--paper))]',
  'bg-[color-mix(in_srgb,var(--accent-strong)_75%,var(--paper))]',
  'bg-accent-strong',
];
const LEGEND = ['none', 'under 30 min', '30–59 min', '1–2 h', '2 h+'];

/** 16 weeks of study days as pixel squares, Sunday on top. */
export function Heatmap({ weeks }: { weeks: HeatCell[][] }) {
  const studied = weeks.flat().filter((c) => c.minutes > 0).length;
  return (
    <figure className="flex flex-col gap-3">
      <div className="overflow-x-auto pb-1">
        <div
          role="img"
          aria-label={`Study heatmap for the last 16 weeks: ${studied} days with focus sessions`}
          className="inline-grid grid-flow-col grid-rows-7 gap-1"
        >
          {weeks.flat().map((c) => (
            <span
              key={c.day}
              title={c.future ? undefined : `${c.day}: ${Math.round(c.minutes)} min`}
              className={`block h-4 w-4 ${c.future ? 'opacity-0' : `${SHADE[c.level]} shadow-[0_0_0_1px_var(--line)]`}`}
            />
          ))}
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center gap-3 text-sm text-text-soft">
        {LEGEND.map((l, i) => (
          <span key={l} className="flex items-center gap-1.5">
            <span className={`block h-3 w-3 ${SHADE[i]} shadow-[0_0_0_1px_var(--line)]`} />
            {l}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
