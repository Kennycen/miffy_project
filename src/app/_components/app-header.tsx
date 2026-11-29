'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { PixelButton } from '@/components/ui/pixel-button';
import { PixelIcon, type IconName } from '@/components/ui/pixel-icon';
import { CompanionPicker } from '@/features/mascot/components/companion-picker';
import { SettingsDrawer } from '@/features/settings/components/settings-drawer';
import { APP_NAME } from '@/lib/brand';
import { ThemePicker } from '@/features/settings/components/theme-picker';

const NAV: { href: '/' | '/stats'; label: string; icon: IconName }[] = [
  { href: '/', label: 'Study', icon: 'home' },
  { href: '/stats', label: 'Stats', icon: 'chart' },
];

export function AppHeader() {
  const pathname = usePathname();
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 pt-6 sm:px-6">
      <div className="contents sm:flex sm:items-center sm:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-3 whitespace-nowrap">
          <span className="sr-only">{APP_NAME}</span>
          <span aria-hidden className="pixel-border-sm bg-accent px-2 py-0.5 font-pixel text-xl text-accent-text">
            study
          </span>
          <span aria-hidden className="font-pixel text-2xl sm:text-3xl">
            burrow ♡
          </span>
        </Link>
        <nav aria-label="Main" className="order-last flex w-full gap-3 sm:order-none sm:w-auto">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={`pixel-box-sm flex flex-1 items-center justify-center gap-2 px-3 py-1 text-base sm:flex-none ${active ? 'bg-accent text-accent-text' : 'bg-paper'}`}
              >
                <PixelIcon name={n.icon} size={12} />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex items-center gap-5">
        <div className="hidden sm:block">
          <ThemePicker size="sm" />
        </div>
        <PixelButton icon="gear" onClick={() => setSettingsOpen(true)} aria-label="Open settings">
          <span className="hidden sm:inline">settings</span>
        </PixelButton>
      </div>
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        companionPicker={<CompanionPicker />}
      />
    </header>
  );
}
