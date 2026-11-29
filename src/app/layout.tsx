import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Zen_Maru_Gothic } from 'next/font/google';
import { AppProviders } from '@/app/_components/app-providers';
import { THEMES } from '@/features/settings/schema';
import { SETTINGS_KEY } from '@/features/settings/store';
import './globals.css';
import { CHARACTER } from '@/features/mascot/character';

const pixelify = Pixelify_Sans({ variable: '--font-pixelify', subsets: ['latin'] });
// Zen Maru Gothic: rounded and very legible for reading text; Pixelify Sans stays for titles only.
const zenMaru = Zen_Maru_Gothic({ variable: '--font-zen-maru', subsets: ['latin'], weight: ['400', '500', '700'] });

export const metadata: Metadata = {
  title: `${CHARACTER.appName} ♡`,
  description: `A cozy pixel study timer with ${CHARACTER.name} the ${CHARACTER.species}: pomodoro, tasks, an AI study buddy, and gentle encouragement.`,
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
      className={`${pixelify.variable} ${zenMaru.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-round antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
