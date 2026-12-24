import type { Metadata } from 'next';

import { AppShell } from '@/features/governance/components/app-shell';
import { AuthGate } from '@/features/governance/components/sign-in';
import { SessionProvider } from '@/features/governance/lib/session';
import { StoreProvider } from '@/features/governance/lib/store';
import { SectionMark } from '@/components/section-mark';

import '../themes/governance.css';

export const metadata: Metadata = { title: 'DÔCTÔLI — Gouvernance' };

/* The store mounts inside the gate: nothing is fetched or held before there is
   a named account accountable for reading it. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SectionMark name="governance" />
      <AuthGate>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </AuthGate>
    </SessionProvider>
  );
}
