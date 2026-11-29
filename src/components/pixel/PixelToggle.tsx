'use client';

/** Pixel on/off switch built on a real checkbox-role button. */
export function PixelToggle({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  id?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <span id={id ? `${id}-label` : undefined} className="block">
          {label}
        </span>
        {description && <span className="block text-sm text-text-soft">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id ? `${id}-label` : undefined}
        aria-label={id ? undefined : label}
        onClick={() => onChange(!checked)}
        className={`px-box-flat px-thin relative h-7 w-14 shrink-0 cursor-pointer ${checked ? 'bg-accent-strong' : 'bg-paper-2'}`}
      >
        <span
          aria-hidden
          className={`absolute top-1 block h-5 w-5 bg-paper shadow-[0_0_0_2px_var(--line)] ${checked ? 'left-[30px]' : 'left-1'}`}
        />
      </button>
    </div>
  );
}
