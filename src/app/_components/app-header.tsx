'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon, type IconName } from '@/components/ui/pixel-icon';
import { SettingsDrawer } from '@/features/settings/components/settings-drawer';
import { CHARACTER } from '@/features/mascot/character';
import { ThemePicker } from '@/features/settings/components/theme-picker';

const NAV: { href: '/' | '/stats'; label: string; icon: IconName }[] = [
  { href: '/', label: 'Study', icon: 'home' },
  { href: '/stats', label: 'Stats', icon: 'chart' },
];

export function AppHeader() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6">
      <div className="flex items-center gap-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="pixel-border-sm bg-accent px-2 py-0.5 font-pixel text-xl text-accent-text">{CHARACTER.name.toLowerCase()}</span>
          <span className="font-pixel text-3xl">study ♡</span>
        </Link>
        <nav aria-label="Main" className="flex gap-3">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={`pixel-box-sm flex items-center gap-2 px-3 py-1 text-base ${active ? 'bg-accent text-accent-text' : 'bg-paper'}`}
              >
                <PixelIcon name={n.icon} size={12} />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex items-center gap-5">
        <ThemePicker size="sm" />
        <PixelButton icon="gear" onClick={() => setSettingsOpen(true)} aria-label="Open settings">
          <span className="hidden sm:inline">settings</span>
        </PixelButton>
      </div>
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
