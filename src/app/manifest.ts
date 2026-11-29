import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mochi Study',
    short_name: 'Mochi',
    description: 'A cozy pixel study timer with Mochi the bunny.',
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
