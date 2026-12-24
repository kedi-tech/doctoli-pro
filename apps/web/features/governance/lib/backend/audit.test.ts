import { describe, expect, it } from 'vitest';

import { actionLabel, isHighImpact } from '@/features/governance/lib/domain/audit';

import { toAuditEntry } from './audit';

const NAMES = new Map([
  ['pha-1', 'Pharmacie de Dixinn'],
  ['acc-1', 'Sekou Keita'],
]);
const read = (action: string, subjectId: string, before: unknown = null, after: unknown = null) =>
  toAuditEntry(
    { id: 'a1', at: '2026-12-18T09:00:00Z', actor: { id: 'acc-2', fullName: 'Aliou Diallo' }, action, subject: { type: 'x', id: subjectId }, before, after },
    NAMES,
  )!;

describe('the server audit log in the journal', () => {
  it('names the order action and its subject', () => {
    const entry = read('order.prepared', 'DOC-1');
    expect(actionLabel(entry.action)).toBe('Commande préparée');
    expect(entry).toMatchObject({ subject: 'DOC-1', actor: 'Aliou Diallo', before: undefined, after: undefined });
  });

  it('tells establishment decisions apart and keeps the reason', () => {
    const suspended = read('establishment.status', 'pha-1', { status: 'actif' }, { status: 'suspendu', reason: 'Licence expirée' });
    expect(suspended).toMatchObject({ action: 'establishment.suspended', subject: 'Pharmacie de Dixinn', reason: 'Licence expirée' });
    expect(isHighImpact(suspended.action)).toBe(true);
    expect(read('establishment.status', 'pha-1', { status: 'suspendu' }, { status: 'actif' }).action).toBe('establishment.reinstated');
    expect(read('establishment.status', 'pha-1', { status: 'en_attente' }, { status: 'actif' }).action).toBe('establishment.activated');
  });

  it('tells account changes apart', () => {
    const active = { role: 'reader', active: true };
    expect(read('account.update', 'acc-1', active, { active: false })).toMatchObject({ action: 'account.revoked', subject: 'Sekou Keita' });
    expect(read('account.update', 'acc-1', active, { role: 'administrator' })).toMatchObject({
      action: 'account.roleChanged',
      before: 'Lecteur',
      after: 'Administrateur',
    });
    expect(read('account.update', 'acc-1', active, { fullName: 'Sekou Keita' }).action).toBe('account.update');
  });

  it('shows stock changes in words, not JSON', () => {
    expect(read('stock.quantity', 'med-sro', { quantity: 10 }, { quantity: 0 })).toMatchObject({ before: '10 en rayon', after: '0 en rayon' });
  });

  it('shows what the reviewer corrected on a medicine', () => {
    const proposed = { name: 'Paracetamol 1g', form: 'comprimé', dispensingClass: 'libre' };
    expect(read('medicine.approve', 'p1', proposed, { approved: true, ...proposed, name: 'Paracétamol 1 g' })).toMatchObject({
      subject: 'Paracetamol 1g',
      before: 'Paracetamol 1g · comprimé · sans ordonnance',
      after: 'Paracétamol 1 g · comprimé · sans ordonnance',
    });
    expect(read('medicine.refuse', 'p1', proposed, { approved: false, reason: 'Non autorisé' })).toMatchObject({ reason: 'Non autorisé', after: undefined });
  });

  it('never passes an unknown action off as another one', () => {
    expect(actionLabel(read('something.new', 'x').action)).toBe('Autre action');
  });
});
