import type { Metadata } from 'next';
import { StatsView } from './_components/stats-view';
import { APP_NAME } from '@/lib/brand';

// UI waits for localStorage hydration; opt out of dev-only instant-navigation validation
export const instant = false;

export const metadata: Metadata = { title: `Stats · ${APP_NAME}` };

export default function StatsPage() {
  return (
    <main>
      <StatsView />
    </main>
  );
}
