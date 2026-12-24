/**
 * Unified sign-in (backend POST /auth/sign-in/*): the staff web app and the
 * patient/courier mobile app sign in without naming an app. The account the
 * number belongs to decides where the person lands.
 *
 * verify → `signed_in` (one account), `choose_account` (several: show a
 * picker, then `select`) or `choose_role` (mobile, new number: ask patient or
 * courier, then `register`).
 */

import type { ServerSession, VerifyOtpResponse } from './auth';
import type { AppName, HttpClient } from './http';

export type Surface = 'web' | 'mobile';

export type AccountChoice = {
  accountId: string;
  app: AppName;
  role: string;
  fullName: string | null;
  /** Establishment or insurer name, when the account belongs to one. */
  organisation: string | null;
  courierStatus: CourierStatus | null;
};

export type CourierStatus = 'en_attente' | 'approuve' | 'refuse';

export type SignedIn = { status: 'signed_in' } & VerifyOtpResponse;

export type SignInStep =
  | SignedIn
  | { status: 'choose_account'; selectionToken: string; accounts: AccountChoice[] }
  | { status: 'choose_role'; selectionToken: string; accounts: [] };

export type UnifiedSignIn = {
  request(phone: string): Promise<void>;
  verify(phone: string, code: string): Promise<SignInStep>;
  select(selectionToken: string, accountId: string): Promise<SignedIn>;
  /** Mobile only. A courier needs `fullName` and starts `en_attente`. */
  register(selectionToken: string, as: 'patient' | 'courier', fullName?: string): Promise<SignedIn>;
};

/**
 * `http` only carries the calls: tokens are not saved here, because which store
 * they belong in depends on the account chosen. Use `session` + the tokens of
 * the `SignedIn` result to save them where that account's section reads them.
 */
export function createUnifiedSignIn(http: HttpClient, surface: Surface): UnifiedSignIn {
  return {
    async request(phone) {
      await http.post('/auth/sign-in/request', { phone, surface }, { auth: false });
    },
    verify(phone, code) {
      return http.post<SignInStep>('/auth/sign-in/verify', { phone, surface, code }, { auth: false });
    },
    select(selectionToken, accountId) {
      return http.post<SignedIn>('/auth/sign-in/select', { selectionToken, surface, accountId }, { auth: false });
    },
    register(selectionToken, as, fullName) {
      return http.post<SignedIn>('/auth/sign-in/register', { selectionToken, as, fullName }, { auth: false });
    },
  };
}

export type { ServerSession };
