import { describe, expect, it } from 'vitest';

import { navItems } from '@/features/insurer/lib/domain/access';
import { InsurerRole } from '@/features/insurer/lib/domain/permissions';

describe('navItems', () => {
  it('lists the eight screens in order for both roles', () => {
    const labels = [
      'Tableau de bord',
      'Assurés',
      'Autorisations',
      'Réclamations',
      'Alertes',
      'Bordereaux',
      'Réseau',
      'Entreprises',
    ];
    expect(navItems(InsurerRole.AGENT).map((i) => i.label)).toEqual(labels);
    expect(navItems(InsurerRole.ADMIN).map((i) => i.label)).toEqual(labels);
  });

  it('marks the administrator screens read-only for an agent, and only those', () => {
    const readOnly = navItems(InsurerRole.AGENT)
      .filter((i) => i.readOnly)
      .map((i) => i.href);
    expect(readOnly).toEqual(['/bordereaux', '/reseau']);
    expect(navItems(InsurerRole.ADMIN).some((i) => i.readOnly)).toBe(false);
  });
});
