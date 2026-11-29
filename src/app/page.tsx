import { StudyApp } from '@/app/_components/study-app';

// The whole UI waits for localStorage hydration, so dev-only instant-navigation validation can't render it.
export const instant = false;

export default function Home() {
  return (
    <main>
      <StudyApp />
    </main>
  );
}
