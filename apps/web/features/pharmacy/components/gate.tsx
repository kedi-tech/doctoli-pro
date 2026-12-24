'use client';

import { Cross } from 'lucide-react';
import { useRef } from 'react';

import { idleSignOutNotice, useIdleSignOut } from '@doctoli/console-session';
import { OtpSignIn } from '@doctoli/console-ui/otp-sign-in';
import type { CounterSession } from '@doctoli/domain/counter-session';

import { GoToSignIn } from '@/components/go-to-sign-in';
import { authApi, MOCK_ENROLLED_PHONE, USE_BACKEND } from '@/features/pharmacy/api/client';
import { BrandSplash } from '@/features/pharmacy/components/brand-splash';
import { useSession } from '@/features/pharmacy/hooks/use-session';

/** Splash, sign-in or counter. Against the backend, sign-in is the shared /connexion. */
export function PharmacyGate({ children }: { children: React.ReactNode }) {
  const { session, loading, signOut } = useSession();
  useIdleSignOut('pharmacy', () => void signOut(), { enabled: session !== null });

  if (loading) return <BrandSplash />;
  if (!session) return USE_BACKEND ? <GoToSignIn idle={false} /> : <DemoSignIn />;
  return <>{children}</>;
}

/** No backend: the counter's mock, with its enrolled demo number. */
function DemoSignIn() {
  const { setSession } = useSession();
  const challenge = useRef<string | null>(null);
  return (
    <OtpSignIn<CounterSession>
      icon={<Cross className="size-7" />}
      eyebrow="Comptoir"
      cardShadowClassName="shadow-[0_4px_24px_-8px_rgb(0_108_73_/_0.16)]"
      title="Connexion pharmacie"
      intro="Entrez le numéro du pharmacien enregistré pour cette officine."
      openLabel="Ouvrir le comptoir"
      unknownAccountMessage="Ce numéro n’est pas enregistré comme pharmacien."
      notice={null}
      demoNumbers={MOCK_ENROLLED_PHONE ? `Numéro enregistré : ${MOCK_ENROLLED_PHONE}` : undefined}
      requestOtp={async (phone) => {
        const result = await authApi.requestOtp(phone);
        if (!result.ok) throw new Error(result.reason === 'unknown_account' ? 'Ce numéro n’est pas enregistré comme pharmacien.' : 'Ce compte est suspendu.');
        challenge.current = result.challenge.challengeId;
      }}
      verifyOtp={async (_phone, code) => {
        const result = await authApi.verifyOtp(challenge.current ?? '', code);
        if (result.ok) return { ok: true, session: result.session };
        return { ok: false, reason: 'invalid_code', message: result.reason === 'expired' ? 'Code expiré.' : undefined };
      }}
      onSignedIn={setSession}
    />
  );
}

export { idleSignOutNotice };
