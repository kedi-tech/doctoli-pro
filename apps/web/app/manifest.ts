import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DÔCTÔLI Pro',
    short_name: 'DÔCTÔLI Pro',
    description: 'Pharmacies, établissements de santé, assureurs et équipes DÔCTÔLI.',
    lang: 'fr',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#ffffff',
    theme_color: '#0a4fa3',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Comptoir pharmacie', url: '/pharmacie' },
      { name: 'Espace clinique', url: '/clinique' },
      { name: 'Portail assureur', url: '/assureur' },
    ],
  };
}
