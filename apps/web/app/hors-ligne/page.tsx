import { WifiOff } from 'lucide-react';

export const metadata = { title: 'DÔCTÔLI Pro — hors ligne' };

/** Served by the service worker when a page cannot be reached and was never opened on this device. */
export default function Offline() {
  return (
    <main className="bg-surface-container-low flex min-h-screen items-center justify-center p-6">
      <div className="surface-card w-full max-w-md p-6 text-center">
        <WifiOff className="text-muted-foreground mx-auto size-10" />
        <h1 className="text-headline-md mt-4">Pas de connexion</h1>
        <p className="text-body-md text-muted-foreground mt-2">
          DÔCTÔLI Pro a besoin du réseau pour afficher des données à jour. Vérifiez la connexion, puis réessayez.
        </p>
        {/* A full page load on purpose: it goes back through the network, not the cached client router. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="bg-primary text-primary-foreground text-label-md mt-6 inline-flex h-10 items-center rounded-md px-5 font-semibold">
          Réessayer
        </a>
      </div>
    </main>
  );
}
