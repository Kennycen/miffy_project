import type { Metadata } from 'next';
import { StyleGuide } from './_components/style-guide';
import { APP_NAME } from '@/lib/brand';

export const metadata: Metadata = { title: `Style guide · ${APP_NAME}` };

export default function DevComponentsPage() {
  return (
    <main>
      <StyleGuide />
    </main>
  );
}
