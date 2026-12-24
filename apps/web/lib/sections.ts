/**
 * Where each staff account lands after sign-in. The role is a property of the
 * account, never chosen in the UI; the section follows from the account's app.
 */

import type { AppName, ConsoleApp } from '@doctoli/api-client';

export type Section = { app: ConsoleApp; path: string; label: string };

export const SECTIONS: Record<ConsoleApp, Section> = {
  pharmacy: { app: 'pharmacy', path: '/pharmacie', label: 'Pharmacie' },
  clinic: { app: 'clinic', path: '/clinique', label: 'Espace clinique' },
  insurer: { app: 'insurer', path: '/assureur', label: 'Portail assureur' },
  ops: { app: 'ops', path: '/ops', label: 'Opérations' },
  governance: { app: 'governance', path: '/gouvernance', label: 'Gouvernance' },
};

export function sectionOf(app: AppName): Section | undefined {
  return (SECTIONS as Partial<Record<AppName, Section>>)[app];
}

/** The section a path belongs to, for `/connexion?next=` (only same-app paths are honoured). */
export function sectionForPath(path: string): Section | undefined {
  return Object.values(SECTIONS).find((s) => path === s.path || path.startsWith(`${s.path}/`));
}

export const ROLE_LABELS: Record<string, string> = {
  pharmacien: 'Pharmacien',
  medecin: 'Médecin',
  accueil: 'Accueil',
  agent_sinistres: 'Agent sinistres',
  admin_assureur: 'Administrateur assureur',
  AGENT: 'Agent',
  SUPERVISEUR: 'Superviseur',
  owner: 'Propriétaire',
  administrator: 'Administrateur',
  reader: 'Lecture seule',
};

/** Remembered on this device so `/` can reopen the last section without asking. */
export const LAST_SECTION_KEY = 'doctoli.web.lastSection';
