'use client';

import { Cross } from 'lucide-react';

/** Shown while the stored session is read back, in the pharmacy's Medical Green. */
export function BrandSplash() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3" style={{ backgroundColor: '#006c49' }}>
      <div className="flex size-16 items-center justify-center rounded-lg bg-white/15">
        <Cross className="size-8 text-white" />
      </div>
      <span className="text-4xl font-bold tracking-[2px] text-white">DÔCTÔLI</span>
      <div className="h-0.5 w-12 rounded-full bg-white/70" />
      <span className="text-label-md text-white/90 uppercase">Pharmacie</span>
    </div>
  );
}
