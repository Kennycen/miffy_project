import type { Metadata } from 'next';
import { StatsView } from './_components/stats-view';
import { CHARACTER } from '@/features/mascot/character';

export const metadata: Metadata = { title: `Stats · ${CHARACTER.appName}` };

export default function StatsPage() {
  return (
    <main>
      <StatsView />
    </main>
  );
}
