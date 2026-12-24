/**
 * The counter's connection to the DÔCTÔLI backend. `NEXT_PUBLIC_API_URL` set:
 * the real server; unset: the mock (FRONTEND-API §1). Tokens live in
 * sessionStorage under `doctoli.pharmacy.tokens`, where the shared login at
 * /connexion saves them.
 */

import {
  createAuthClient,
  createHttpClient,
  IntentKeys,
  keyValueTokenStore,
  memoryTokenStore,
  webStorage,
} from '@doctoli/api-client';

export const API_URL: string | undefined = process.env.NEXT_PUBLIC_API_URL?.trim() || undefined;

export const USE_BACKEND = API_URL !== undefined;

const sessionLostListeners = new Set<() => void>();

/** Called when the refresh token is refused or the 60-minute idle timeout hit. */
export function onSessionLost(cb: () => void): () => void {
  sessionLostListeners.add(cb);
  return () => void sessionLostListeners.delete(cb);
}

export const http = createHttpClient({
  baseUrl: API_URL ?? 'http://localhost:3000',
  tokens:
    typeof window !== 'undefined'
      ? keyValueTokenStore(webStorage(window.sessionStorage), 'doctoli.pharmacy.tokens')
      : memoryTokenStore(),
  onSessionLost: () => sessionLostListeners.forEach((l) => l()),
});

export const authClient = createAuthClient(http, 'pharmacy');

export const intents = new IntentKeys();
