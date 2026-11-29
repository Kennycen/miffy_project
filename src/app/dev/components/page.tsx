import type { Metadata } from 'next';
import { StyleGuide } from './_components/style-guide';

export const metadata: Metadata = { title: 'Style guide · Mochi Study' };

export default function DevComponentsPage() {
  return (
    <main>
      <StyleGuide />
    </main>
  );
}
