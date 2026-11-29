import type { MetadataRoute } from 'next';
import { CHARACTER } from '@/features/mascot/character';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CHARACTER.appName,
    short_name: CHARACTER.name,
    description: `A cozy pixel study timer with ${CHARACTER.name} the ${CHARACTER.species}.`,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFEEF2',
    theme_color: '#F7B6C2',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
