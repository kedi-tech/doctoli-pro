'use client';

import { ArrowRight, Building2, LogIn } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';

import {
  createHttpClient,
  createUnifiedSignIn,
  isApiError,
  keyValueTokenStore,
  memoryTokenStore,
  webStorage,
  type AccountChoice,
  type SignInStep,
  type SignedIn,
} from '@doctoli/api-client';
import { recordSignIn } from '@doctoli/console-session';
import { Button } from '@doctoli/console-ui/button';
import { OtpSignIn, type OtpSignInResult } from '@doctoli/console-ui/otp-sign-in';
import { normalisePhone } from '@doctoli/domain/session';

import { API_URL, USE_BACKEND } from '@/lib/api';
import { LAST_SECTION_KEY, ROLE_LABELS, SECTIONS, sectionForPath, sectionOf } from '@/lib/sections';

const IDLE_NOTICE = 'Session fermée après une période d’inactivité. Reconnectez-vous.';

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="bg-background min-h-screen" aria-busy="true" />}>
      {USE_BACKEND ? <UnifiedSignIn /> : <DemoSections />}
    </Suspense>
  );
}

/**
 * One login for every staff account. The number decides the section: a
 * pharmacist lands on /pharmacie, an insurer agent on /assureur. Someone with
 * accounts in two places (an ops agent who also owns a pharmacy) picks one.
 */
function UnifiedSignIn() {
  const params = useSearchParams();
  const next = params.get('next') ?? '';
  const idle = params.get('raison') === 'inactivite';

  const auth = useMemo(
    () => createUnifiedSignIn(createHttpClient({ baseUrl: API_URL!, tokens: memoryTokenStore() }), 'web'),
    [],
  );
  const [choice, setChoice] = useState<{ selectionToken: string; accounts: AccountChoice[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);

  async function open(result: SignedIn) {
    const section = sectionOf(result.session.app);
    if (!section) {
      setError('Ce compte ne s’ouvre pas dans l’espace professionnel.');
      return;
    }
    // Saved where the section's own session code reads it (sessionStorage, per app).
    const tokens = keyValueTokenStore(webStorage(window.sessionStorage), `doctoli.${section.app}.tokens`);
    await tokens.save({ accessToken: result.accessToken, refreshToken: result.refreshToken });
    recordSignIn(section.app);
    try {
      window.localStorage.setItem(LAST_SECTION_KEY, section.app);
    } catch {
      /* not remembered on this device */
    }
    const destination = sectionForPath(next)?.app === section.app ? next : section.path;
    // A full load, so the section's session store starts from the saved tokens.
    window.location.assign(destination);
  }

  async function verify(phone: string, code: string): Promise<OtpSignInResult<SignInStep>> {
    try {
      return { ok: true, session: await auth.verify(normalisePhone(phone), code) };
    } catch (e) {
      if (!isApiError(e)) throw e;
      if (e.code === 'unknown_account' || e.code === 'account_disabled') return { ok: false, reason: 'unknown_account', message: e.message };
      if (['wrong_otp', 'otp_expired', 'otp_locked', 'too_many_requests'].includes(e.code)) return { ok: false, reason: 'invalid_code', message: e.message };
      throw e;
    }
  }

  async function signedIn(step: SignInStep) {
    if (step.status === 'signed_in') return open(step);
    if (step.status === 'choose_account') return setChoice(step);
    setError('Aucun compte professionnel pour ce numéro.');
  }

  async function pick(account: AccountChoice) {
    if (!choice) return;
    setOpening(account.accountId);
    setError(null);
    try {
      await open(await auth.select(choice.selectionToken, account.accountId));
    } catch (e) {
      setOpening(null);
      setError(isApiError(e) ? e.message : 'Connexion impossible. Réessayez.');
    }
  }

  if (choice) {
    return (
      <main className="bg-surface-container-low flex min-h-screen items-center justify-center p-6">
        <div className="surface-card w-full max-w-md p-6">
          <h1 className="text-headline-md">Choisissez un espace</h1>
          <p className="text-body-md text-muted-foreground mt-1">Ce numéro a plusieurs comptes. Lequel ouvrir ?</p>
          <ul className="mt-5 flex flex-col gap-2">
            {choice.accounts.map((account) => {
              const section = sectionOf(account.app);
              return (
                <li key={account.accountId}>
                  <button
                    type="button"
                    disabled={opening !== null}
                    onClick={() => pick(account)}
                    className="surface-card-interactive flex w-full items-center gap-3 p-4 text-left disabled:opacity-60"
                  >
                    <Building2 className="text-primary size-5 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="text-title-md block">{section?.label ?? account.app}</span>
                      <span className="text-body-sm text-muted-foreground block truncate">
                        {[ROLE_LABELS[account.role] ?? account.role, account.organisation].filter(Boolean).join(' · ')}
                      </span>
                    </span>
                    <ArrowRight className="text-muted-foreground size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
          {error && <p className="text-body-sm text-destructive mt-4">{error}</p>}
          <Button variant="ghost" className="mt-4 w-full" onClick={() => setChoice(null)}>
            Utiliser un autre numéro
          </Button>
        </div>
      </main>
    );
  }

  return (
    <>
      <OtpSignIn
        icon={<LogIn className="size-7" />}
        eyebrow="Espace professionnel"
        cardShadowClassName="shadow-[0_4px_24px_-8px_rgb(10_79_163_/_0.14)]"
        title="Connexion"
        // intro="Pharmacies, établissements de santé, assureurs et équipes DÔCTÔLI : entrez votre numéro personnel, votre espace s’ouvre selon votre compte."
        openLabel="Ouvrir mon espace"
        unknownAccountMessage="Ce numéro n’est lié à aucun compte professionnel DÔCTÔLI."
        notice={error ?? (idle ? IDLE_NOTICE : null)}
        requestOtp={(phone) => auth.request(normalisePhone(phone))}
        verifyOtp={verify}
        onSignedIn={signedIn}
      />
    </>
  );
}

/** No backend configured: every section runs on its own mock, with its own demo numbers. */
function DemoSections() {
  return (
    <main className="bg-surface-container-low flex min-h-screen items-center justify-center p-6">
      <div className="surface-card w-full max-w-md p-6">
        <h1 className="text-headline-md">DÔCTÔLI Pro — démo</h1>
        <p className="text-body-md text-muted-foreground mt-1">Sans serveur, chaque espace utilise ses données de démonstration.</p>
        <ul className="mt-5 flex flex-col gap-2">
          {Object.values(SECTIONS).map((s) => (
            <li key={s.app}>
              <Link href={s.path} className="surface-card-interactive text-title-md flex items-center justify-between p-4">
                {s.label}
                <ArrowRight className="text-muted-foreground size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
