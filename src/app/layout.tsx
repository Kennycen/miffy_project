import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Press_Start_2P } from 'next/font/google';
import { AppProviders } from '@/components/app/AppProviders';
import { THEMES } from '@/lib/storage/schema';
import { SETTINGS_KEY } from '@/store/useSettingsStore';
import './globals.css';

const pixelify = Pixelify_Sans({ variable: '--font-pixelify', subsets: ['latin'] });
const pressStart = Press_Start_2P({ variable: '--font-press-start', subsets: ['latin'], weight: '400' });

export const metadata: Metadata = {
  title: 'Mochi Study ♡',
  description: 'A cozy pixel study timer with Mochi the bunny: pomodoro, tasks, and gentle encouragement.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#FFEEF2',
};

// Applies the saved theme before first paint (no flash of the default theme).
const themeScript = `(function(){try{var r=localStorage.getItem(${JSON.stringify(SETTINGS_KEY)});if(!r)return;var t=JSON.parse(r).state.theme;if(${JSON.stringify(THEMES)}.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="strawberry"
      suppressHydrationWarning
      className={`${pixelify.variable} ${pressStart.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-pixel antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
