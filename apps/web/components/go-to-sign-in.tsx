'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Shown by a section's gate when nobody is signed in to it: off to the shared login, back here afterwards. */
export function GoToSignIn({ idle }: { idle: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const query = new URLSearchParams({ next: pathname });
    if (idle) query.set('raison', 'inactivite');
    router.replace(`/connexion?${query}`);
  }, [router, pathname, idle]);
  return <div className="bg-background min-h-screen" aria-busy="true" />;
}
