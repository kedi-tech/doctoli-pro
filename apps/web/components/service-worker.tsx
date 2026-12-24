'use client';

import { useEffect } from 'react';

/** Registers /sw.js in production builds only: in dev it would cache pages behind hot reload. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* no offline page; the app still works online */
    });
  }, []);
  return null;
}
