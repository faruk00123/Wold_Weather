import type { MetadataRoute } from 'next';

/** Lightweight PWA manifest. Data is fetched live, but the shell can be installed and cached by the browser. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Weatherverse — Global Weather Intelligence',
    short_name: 'Weatherverse',
    description: 'A live, country-themed weather observatory with a 3D Earth, maps, forecasts and alerts.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#060913',
    theme_color: '#060913',
    categories: ['weather', 'education', 'travel'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
