import type { ReactNode } from 'react';

/** A cozy retro "window" with a title bar. */
export function PixelCard({
  title,
  icon = '♡',
  actions,
  children,
  className = '',
  bodyClassName = 'p-4',
  as: Tag = 'section',
  labelId,
}: {
  title?: string;
  icon?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  as?: 'section' | 'div' | 'aside';
  labelId?: string;
}) {
  return (
    <Tag className={`pixel-box flex flex-col bg-paper ${className}`} aria-labelledby={title ? labelId : undefined}>
      {title && (
        <header className="flex items-center justify-between gap-2 border-b-4 border-line bg-accent px-3 py-1.5 text-accent-text">
          <h2 id={labelId} className="flex items-center gap-2 font-press text-[11px] leading-none tracking-wide">
            <span aria-hidden>{icon}</span>
            {title}
          </h2>
          <div className="flex items-center gap-1.5">
            {actions}
            <span aria-hidden className="flex gap-1">
              <i className="block h-2.5 w-2.5 bg-paper shadow-[0_0_0_2px_var(--line)]" />
              <i className="block h-2.5 w-2.5 bg-paper shadow-[0_0_0_2px_var(--line)]" />
            </span>
          </div>
        </header>
      )}
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </Tag>
  );
}
