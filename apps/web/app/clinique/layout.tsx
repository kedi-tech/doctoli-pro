import type { Metadata } from 'next';

import { AppShell } from '@/features/clinic/components/app-shell';
import { AuthGate } from '@/features/clinic/components/sign-in';
import { SessionProvider } from '@/features/clinic/lib/session';
import { StoreProvider } from '@/features/clinic/lib/store';
import { SectionMark } from '@/components/section-mark';

import '../themes/clinic.css';

export const metadata: Metadata = { title: 'DÔCTÔLI — Espace clinique' };

/* The store mounts inside the gate: nothing is fetched or held before there is
   a named account accountable for reading it. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SectionMark name="clinic" />
      <AuthGate>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </AuthGate>
    </SessionProvider>
  );
}
