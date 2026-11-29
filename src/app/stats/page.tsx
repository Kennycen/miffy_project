import type { Metadata } from 'next';
import { StatsView } from './_components/stats-view';
import { CHARACTER } from '@/features/mascot/character';

// UI waits for localStorage hydration; opt out of dev-only instant-navigation validation
export const instant = false;

export const metadata: Metadata = { title: `Stats · ${CHARACTER.appName}` };

export default function StatsPage() {
  return (
    <main>
      <StatsView />
    </main>
  );
}
