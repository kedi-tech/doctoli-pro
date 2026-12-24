import type { Metadata } from 'next';

import { AppShell } from '@/features/ops/components/app-shell';
import { AuthGate } from '@/features/ops/components/sign-in';
import { SessionProvider } from '@/features/ops/lib/session';
import { StoreProvider } from '@/features/ops/lib/store';
import { SectionMark } from '@/components/section-mark';

import '../themes/ops.css';

export const metadata: Metadata = { title: 'DÔCTÔLI — Salle de contrôle' };

/* The store mounts inside the gate: nothing is fetched or held before there is
   a named account accountable for reading it. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SectionMark name="ops" />
      <AuthGate>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </AuthGate>
    </SessionProvider>
  );
}
