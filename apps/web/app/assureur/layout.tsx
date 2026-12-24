import type { Metadata } from 'next';

import { AppShell } from '@/features/insurer/components/app-shell';
import { AuthGate } from '@/features/insurer/components/sign-in';
import { SessionProvider } from '@/features/insurer/lib/session';
import { StoreProvider } from '@/features/insurer/lib/store';
import { SectionMark } from '@/components/section-mark';

import '../themes/insurer.css';

export const metadata: Metadata = { title: 'DÔCTÔLI — Portail assureur' };

/* The store mounts inside the gate: nothing is fetched or held before there is
   a named account accountable for reading it. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SectionMark name="insurer" />
      <AuthGate>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </AuthGate>
    </SessionProvider>
  );
}
