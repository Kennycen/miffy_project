'use client';

import { THEMES, type Theme } from '@/features/settings/schema';
import { useSettingsStore } from '@/features/settings/store';

export const THEME_INFO: Record<Theme, { label: string; swatch: string; dot: string }> = {
  strawberry: { label: 'Strawberry milk', swatch: '#F7B6C2', dot: '#E86A8A' },
  matcha: { label: 'Matcha latte', swatch: '#A8D5BA', dot: '#4F9A6F' },
  blueberry: { label: 'Blueberry soda', swatch: '#A9D4F5', dot: '#4F8FCC' },
  lavender: { label: 'Lavender dream', swatch: '#CDB8F0', dot: '#8C6BCF' },
  lemon: { label: 'Lemon cake', swatch: '#FFE9A3', dot: '#E0982E' },
  night: { label: 'Night lamp', swatch: '#2B2A4C', dot: '#FFD98A' },
};

export function ThemePicker({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const box = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  return (
    <div role="radiogroup" aria-label="Color theme" className="flex flex-wrap items-center gap-2.5">
      {THEMES.map((t) => {
        const info = THEME_INFO[t];
        const active = t === theme;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={info.label}
            title={info.label}
            onClick={() => setTheme(t)}
            className={`relative ${box} cursor-pointer ${active ? '-translate-y-0.5 shadow-[0_0_0_3px_var(--line),3px_5px_0_0_var(--shadow)]' : 'shadow-[0_0_0_2px_var(--line)]'}`}
            style={{ background: info.swatch }}
          >
            <span
              aria-hidden
              className="absolute right-1 bottom-1 block h-1.5 w-1.5"
              style={{ background: info.dot }}
            />
          </button>
        );
      })}
    </div>
  );
}
