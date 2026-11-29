import type { Metadata } from 'next';
import { StatsView } from './_components/stats-view';

export const metadata: Metadata = { title: 'Stats · Mochi Study' };

export default function StatsPage() {
  return (
    <main>
      <StatsView />
    </main>
  );
}
