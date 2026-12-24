'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { LAST_SECTION_KEY, SECTIONS } from '@/lib/sections';

/** Reopens the section last used on this device when its session is still in this tab; otherwise the login. */
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    let target = '/connexion';
    try {
      const last = window.localStorage.getItem(LAST_SECTION_KEY) as keyof typeof SECTIONS | null;
      if (last && SECTIONS[last] && window.sessionStorage.getItem(`doctoli.${last}.tokens`)) target = SECTIONS[last].path;
    } catch {
      /* storage unavailable: sign in again */
    }
    router.replace(target);
  }, [router]);
  return <div className="bg-background min-h-screen" aria-busy="true" />;
}
