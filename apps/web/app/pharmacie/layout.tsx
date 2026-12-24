import type { Metadata } from 'next';

import { SectionMark } from '@/components/section-mark';
import { PharmacyShell } from '@/features/pharmacy/components/app-shell';
import { PharmacyGate } from '@/features/pharmacy/components/gate';
import { SessionProvider } from '@/features/pharmacy/hooks/use-session';
import { AlertHost } from '@/features/pharmacy/rn';

import '../themes/pharmacy.css';

export const metadata: Metadata = { title: 'DÔCTÔLI — Comptoir pharmacie' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SectionMark name="pharmacy" />
      <PharmacyGate>
        <PharmacyShell>{children}</PharmacyShell>
        <AlertHost />
      </PharmacyGate>
    </SessionProvider>
  );
}
