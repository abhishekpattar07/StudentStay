import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'StudentStay – Find your stay. Focus on your future.',
    short_name: 'StudentStay',
    description:
      "India's 100% free student accommodation discovery platform for PGs and hostels.",
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F0',
    theme_color: '#174B3B',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
