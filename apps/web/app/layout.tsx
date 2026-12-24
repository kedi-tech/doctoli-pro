import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Inter } from 'next/font/google';

import { Toaster } from '@doctoli/console-ui/sonner';

import { ServiceWorker } from '@/components/service-worker';

import './globals.css';

/* Inter, per the design system: chosen for legibility in dense data. */
const inter = Inter({ variable: '--font-inter', subsets: ['latin', 'latin-ext'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'DÔCTÔLI Pro',
  description: 'Pharmacies, établissements de santé, assureurs et équipes DÔCTÔLI : un seul espace de travail.',
  applicationName: 'DÔCTÔLI Pro',
  appleWebApp: { capable: true, title: 'DÔCTÔLI Pro', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = { themeColor: '#0a4fa3' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="bg-background min-h-full">
        {children}
        <Toaster />
        <ServiceWorker />
      </body>
    </html>
  );
}
