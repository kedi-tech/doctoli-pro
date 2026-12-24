'use client';

import { ClipboardList, Cross, PackageCheck, Pill, ReceiptText, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/features/pharmacy/lib/utils';
import { PHARMACY_BASE } from '@/features/pharmacy/router';

const ITEMS = [
  { href: PHARMACY_BASE, label: 'File d’attente', icon: ClipboardList },
  { href: `${PHARMACY_BASE}/catalogue`, label: 'Catalogue', icon: Pill },
  { href: `${PHARMACY_BASE}/remises`, label: 'Remises', icon: PackageCheck },
  { href: `${PHARMACY_BASE}/factures`, label: 'Factures', icon: ReceiptText },
  { href: `${PHARMACY_BASE}/profil`, label: 'Profil', icon: UserRound },
];

/**
 * The counter's navigation: a rail down the left on a docked tablet or a
 * desktop, a bottom bar on a phone — the same split the native app made at 700px.
 */
export function PharmacyShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = (href: string) =>
    href === PHARMACY_BASE ? pathname === href || pathname.startsWith(`${PHARMACY_BASE}/commandes`) : pathname.startsWith(href);

  return (
    <div className="bg-background flex min-h-screen">
      <nav className="border-border bg-card fixed inset-y-0 left-0 z-40 hidden w-56 flex-col gap-1 border-r px-3 py-4 min-[700px]:flex">
        <div className="mb-4 flex items-center gap-2.5 px-3">
          <div className="bg-primary flex size-9 items-center justify-center rounded-md">
            <Cross className="text-primary-foreground size-5" />
          </div>
          <div>
            <p className="text-headline-sm text-primary font-bold">DÔCTÔLI</p>
            <p className="text-label-md text-structure uppercase">Comptoir</p>
          </div>
        </div>
        {ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active(item.href) ? 'page' : undefined}
            className={cn(
              'text-body-md flex h-12 items-center gap-3 rounded-md px-3 font-semibold',
              active(item.href) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            <item.icon className="size-[22px]" />
            {item.label}
          </Link>
        ))}
      </nav>

      <main className="min-w-0 flex-1 pb-16 min-[700px]:pb-0 min-[700px]:pl-56">{children}</main>

      <nav className="border-border bg-card fixed inset-x-0 bottom-0 z-40 flex border-t min-[700px]:hidden">
        {ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex h-16 flex-1 flex-col items-center justify-center gap-0.5',
              active(item.href) ? 'text-primary font-semibold' : 'text-muted-foreground',
            )}
          >
            <item.icon className="size-[22px]" />
            <span className="text-label-sm">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
