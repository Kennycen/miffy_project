'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { PixelIcon } from './pixel-icon';

/**
 * Accessible modal on native <dialog> (focus trap + Esc for free).
 * `variant="drawer"` slides in from the right edge.
 */
export function PixelModal({
  open,
  onClose,
  title,
  children,
  variant = 'center',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: 'center' | 'drawer';
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  const position =
    variant === 'drawer'
      ? 'ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md my-0'
      : 'm-auto w-[min(92vw,32rem)] max-h-[85dvh]';

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="modal-title"
      className={`bg-transparent p-0 text-text ${position}`}
    >
      <div className={`pixel-box m-2 flex flex-col bg-paper ${variant === 'drawer' ? 'h-[calc(100dvh-1rem)]' : ''}`}>
        <header className="flex items-center justify-between border-b-4 border-line bg-accent px-3 py-2 text-accent-text">
          <h2 id="modal-title" className="font-pixel text-lg leading-none">
            ♡ {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="pixel-border-sm cursor-pointer bg-paper p-1 text-text"
          >
            <PixelIcon name="close" size={12} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </dialog>
  );
}
