'use client';

/**
 * expo-router's API as the counter screens use it, mapped onto the web app's
 * /pharmacie routes. Expo route names ('/(counter)', '/order/[id]') are
 * translated here, once.
 */

import { useParams, useRouter as useNextRouter } from 'next/navigation';
import { useEffect, useMemo, type EffectCallback } from 'react';

export const PHARMACY_BASE = '/pharmacie';

const ROUTES: Record<string, string> = {
  '/': PHARMACY_BASE,
  '/(counter)': PHARMACY_BASE,
  '/(counter)/index': PHARMACY_BASE,
  '/catalogue': `${PHARMACY_BASE}/catalogue`,
  '/(counter)/catalogue': `${PHARMACY_BASE}/catalogue`,
  '/remise': `${PHARMACY_BASE}/remises`,
  '/(counter)/remise': `${PHARMACY_BASE}/remises`,
  '/factures': `${PHARMACY_BASE}/factures`,
  '/(counter)/factures': `${PHARMACY_BASE}/factures`,
  '/profile': `${PHARMACY_BASE}/profil`,
  '/(counter)/profile': `${PHARMACY_BASE}/profil`,
};

export type Href = string | { pathname: string; params?: Record<string, string> };

export function toWebPath(href: Href): string {
  if (typeof href !== 'string') {
    if (href.pathname === '/order/[id]' && href.params?.id) return `${PHARMACY_BASE}/commandes/${encodeURIComponent(href.params.id)}`;
    return toWebPath(href.pathname);
  }
  if (href.startsWith('/order/')) return `${PHARMACY_BASE}/commandes/${href.slice('/order/'.length)}`;
  return ROUTES[href] ?? href;
}

export function useRouter() {
  const router = useNextRouter();
  return useMemo(
    () => ({
      push: (href: Href) => router.push(toWebPath(href)),
      replace: (href: Href) => router.replace(toWebPath(href)),
      back: () => router.back(),
      // Opened from a bookmark or a reload: no in-app page behind it.
      canGoBack: () => typeof window !== 'undefined' && window.history.length > 1 && document.referrer.startsWith(window.location.origin),
    }),
    [router],
  );
}

export function useLocalSearchParams<T extends Record<string, string>>(): Partial<T> {
  const params = useParams();
  return Object.fromEntries(
    Object.entries(params ?? {}).map(([k, v]) => [k, decodeURIComponent(Array.isArray(v) ? (v[0] ?? '') : (v ?? ''))]),
  ) as Partial<T>;
}

/** A web page is focused once, when it mounts. */
export function useFocusEffect(effect: EffectCallback) {
  useEffect(effect, [effect]);
}
