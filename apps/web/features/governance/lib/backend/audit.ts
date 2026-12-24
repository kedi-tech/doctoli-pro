/** Reading the server's audit log into the journal. Pure, so it is tested without a server. */

import { AuditAction, isJournalAction, type AuditEntry } from '@/features/governance/lib/domain/audit';
import { formatBps } from '@/features/governance/lib/domain/billing';
import { bps, formatGnf, gnf } from '@doctoli/domain/money';

type Loose = Record<string, unknown>;

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v : undefined);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const obj = (v: unknown): Loose => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Loose) : {});

const STATUS_ACTIONS: Record<string, AuditAction> = {
  en_attente: AuditAction.ESTABLISHMENT_REVIEWED,
  actif: AuditAction.ESTABLISHMENT_ACTIVATED,
  suspendu: AuditAction.ESTABLISHMENT_SUSPENDED,
  refuse: AuditAction.ESTABLISHMENT_REFUSED,
  resilie: AuditAction.ESTABLISHMENT_TERMINATED,
};

const ROLE_LABELS: Record<string, string> = {
  owner: 'Propriétaire',
  administrator: 'Administrateur',
  reader: 'Lecteur',
};

/** The server names some actions once where the console tells the outcomes apart. */
function actionOf(action: string, before: Loose, after: Loose): AuditEntry['action'] {
  switch (action) {
    case 'establishment.status':
      if (after.status === 'actif' && before.status === 'suspendu') return AuditAction.ESTABLISHMENT_REINSTATED;
      return STATUS_ACTIONS[str(after.status) ?? ''] ?? 'other';
    case 'commission.change':
      return AuditAction.COMMISSION_CHANGED;
    case 'settlement.paid':
      return AuditAction.PAYOUT_SENT;
    case 'document.decide':
      return after.approved === true ? AuditAction.DOCUMENT_VERIFIED : 'document.refused';
    case 'account.create':
      return AuditAction.ACCOUNT_CREATED;
    case 'account.update':
      if (after.active === false && before.active !== false) return AuditAction.ACCOUNT_REVOKED;
      if (str(after.role) && after.role !== before.role) return AuditAction.ACCOUNT_ROLE_CHANGED;
      return 'account.update';
    default:
      // An action this console has not been taught is shown as unknown, never as another one.
      return isJournalAction(action) ? action : 'other';
  }
}

function describeMedicine(m: Loose): string {
  return [str(m.name), str(m.form), m.dispensingClass === 'libre' ? 'sans ordonnance' : 'sur ordonnance']
    .filter(Boolean)
    .join(' · ');
}

/** The values a reader can use; ids and technical fields are left out. */
function describe(action: string, value: Loose): string | undefined {
  if (action === 'account.update') return ROLE_LABELS[str(value.role) ?? ''] ?? str(value.role);
  const quantity = action === 'stock.quantity' ? num(value.quantity) : undefined;
  if (quantity !== undefined) return `${quantity} en rayon`;
  const price = num(value.unitPrice) ?? num(value.amount);
  if (price !== undefined) return formatGnf(gnf(price));
  const rate = num(value.commissionBps);
  return rate === undefined ? undefined : formatBps(bps(rate));
}

/** `names` gives the establishments and accounts by id, so a subject reads as a name. */
export function toAuditEntry(raw: unknown, names: ReadonlyMap<string, string>): AuditEntry | null {
  const e = obj(raw);
  const id = str(e.id);
  if (!id) return null;
  const action = str(e.action) ?? '';
  const [before, after, actor] = [obj(e.before), obj(e.after), obj(e.actor)];
  const at = new Date(str(e.at) ?? Number.NaN);
  const subjectId = str(obj(e.subject).id) ?? '';

  const entry: AuditEntry = {
    id,
    at: Number.isNaN(at.getTime()) ? new Date() : at,
    actor: str(actor.fullName) ?? str(actor.id) ?? 'Système',
    action: actionOf(action, before, after),
    subject: names.get(subjectId) ?? str(after.name) ?? subjectId,
    reason: str(after.reason) ?? str(after.resolution),
    before: describe(action, before),
    after: describe(action, after),
  };
  if (!action.startsWith('medicine.')) return entry;

  const proposed = str(before.name) ? before : after;
  const corrected = action === AuditAction.MEDICINE_APPROVED && describeMedicine(after) !== describeMedicine(proposed);
  return {
    ...entry,
    subject: str(proposed.name) ?? subjectId,
    before: corrected ? describeMedicine(proposed) : undefined,
    after: action === AuditAction.MEDICINE_REFUSED ? undefined : describeMedicine(after),
  };
}
