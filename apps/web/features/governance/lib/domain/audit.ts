/**
 * The journal.
 *
 * Every write this console makes appends one entry, and nothing removes or
 * edits one. That is the point of the module existing at all rather than the
 * store simply pushing strings into an array: the append is the only operation
 * exposed, so there is no `updateEntry` for a later screen to reach for.
 *
 * Entries record **who, what, which record, and why** — the "why" being the
 * field that is usually missing three months later when somebody asks why a
 * pharmacy in Ratoma was suspended for a week.
 */

export const AuditAction = {
  ESTABLISHMENT_REVIEWED: 'establishment.reviewed',
  ESTABLISHMENT_ACTIVATED: 'establishment.activated',
  ESTABLISHMENT_REFUSED: 'establishment.refused',
  ESTABLISHMENT_SUSPENDED: 'establishment.suspended',
  ESTABLISHMENT_REINSTATED: 'establishment.reinstated',
  ESTABLISHMENT_TERMINATED: 'establishment.terminated',
  DOCUMENT_VERIFIED: 'document.verified',
  COMMISSION_CHANGED: 'commission.changed',
  PAYOUT_SENT: 'payout.sent',
  MEDICINE_PROPOSED: 'medicine.propose',
  MEDICINE_APPROVED: 'medicine.approve',
  MEDICINE_REFUSED: 'medicine.refuse',
  ACCOUNT_CREATED: 'account.created',
  ACCOUNT_ROLE_CHANGED: 'account.roleChanged',
  ACCOUNT_REVOKED: 'account.revoked',
} as const;

export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

const ACTION_LABELS: Record<AuditAction, string> = {
  'establishment.reviewed': 'Dossier mis en vérification',
  'establishment.activated': 'Établissement activé',
  'establishment.refused': 'Candidature refusée',
  'establishment.suspended': 'Établissement suspendu',
  'establishment.reinstated': 'Établissement réactivé',
  'establishment.terminated': 'Établissement résilié',
  'document.verified': 'Document vérifié',
  'commission.changed': 'Commission modifiée',
  'payout.sent': 'Règlement envoyé',
  'medicine.propose': 'Médicament proposé',
  'medicine.approve': 'Médicament approuvé',
  'medicine.refuse': 'Médicament refusé',
  'account.created': 'Compte créé',
  'account.roleChanged': 'Rôle modifié',
  'account.revoked': 'Compte révoqué',
};

/** What staff do in the other apps. The server logs all of it in the same journal. */
const SERVER_ACTION_LABELS = {
  'establishment.create': 'Établissement enregistré',
  'document.add': 'Document ajouté',
  'document.refused': 'Document refusé',
  'account.update': 'Compte modifié',
  'settlement.run': 'Règlements calculés',
  'network.update': 'Réseau de soins modifié',
  'tariff.upsert': 'Tarif modifié',
  'counter.status': 'Statut du guichet modifié',
  'stock.price': 'Prix modifié',
  'stock.quantity': 'Stock modifié',
  'quote.save': 'Devis enregistré',
  'quote.send': 'Devis envoyé',
  'order.confirm_direct': 'Commande confirmée',
  'order.reject': 'Commande refusée',
  'order.prepared': 'Commande préparée',
  'handover.courier': 'Commande remise au livreur',
  'handover.retrait': 'Commande remise au patient',
  'prescription.view': 'Ordonnance consultée',
  'prescription.image': 'Photo d’ordonnance consultée',
  'prescription.create': 'Ordonnance délivrée',
  'attestation.request': 'Attestation demandée',
  'attestation.decide': 'Attestation traitée',
  'voucher.issue': 'Bon de soins délivré',
  'voucher.use': 'Bon de soins utilisé',
  'voucher.cancel': 'Bon de soins annulé',
  'consultation.triage': 'Consultation orientée',
  'consultation.reply': 'Réponse à une consultation',
  'courier.arrival': 'Arrivée du livreur',
  'courier.payout': 'Versement au livreur',
  'delivery.failed': 'Échec de livraison',
  'enrolment.card_view': 'Carte d’assuré consultée',
  'rights.verify': 'Droits vérifiés',
  'authorisation.decide': 'Accord préalable traité',
  'claim.image_view': 'Pièce de facture consultée',
  'claim.decide': 'Facture traitée',
  'fraud.review': 'Alerte de fraude examinée',
  'batch.generate': 'Bordereau généré',
  'ops.relaunch_pharmacy': 'Pharmacie relancée',
  'ops.reassign_pharmacy': 'Pharmacie réattribuée',
  'ops.assign_courier': 'Livreur attribué',
  'ops.relaunch_delivery': 'Livraison relancée',
  'ops.return': 'Retour de commande',
  'ops.refund': 'Remboursement',
  'ops.cancel': 'Commande annulée',
  'incident.create': 'Incident ouvert',
  'incident.resolve': 'Incident résolu',
  other: 'Autre action',
} as const;

export type ServerAction = keyof typeof SERVER_ACTION_LABELS;
export type JournalAction = AuditAction | ServerAction;

const LABELS: Record<JournalAction, string> = { ...ACTION_LABELS, ...SERVER_ACTION_LABELS };

export function isJournalAction(action: string): action is JournalAction {
  return Object.hasOwn(LABELS, action);
}

export function actionLabel(action: JournalAction): string {
  return LABELS[action];
}

/**
 * Which entries are worth pulling the eye. Suspension, termination, commission
 * and owner-level account changes are the ones somebody may need to answer for.
 */
const HIGH_IMPACT: readonly JournalAction[] = [
  AuditAction.ESTABLISHMENT_SUSPENDED,
  AuditAction.ESTABLISHMENT_TERMINATED,
  AuditAction.ESTABLISHMENT_REFUSED,
  AuditAction.COMMISSION_CHANGED,
  AuditAction.ACCOUNT_ROLE_CHANGED,
  AuditAction.ACCOUNT_REVOKED,
];

export function isHighImpact(action: JournalAction): boolean {
  return HIGH_IMPACT.includes(action);
}

export type AuditEntry = {
  id: string;
  at: Date;
  /** The signed-in account, by name — never "système" for a human action. */
  actor: string;
  action: JournalAction;
  /** What it was done to: an establishment, an account, a medicine, or an order number. */
  subject: string;
  /** The reason the actor gave. Required for anything destructive. */
  reason?: string;
  /** For value changes: what it was, and what it became. */
  before?: string;
  after?: string;
};

/**
 * Appends an entry, returning a new list.
 *
 * Newest first, because the journal is read from the top and nobody scrolls to
 * the bottom of an audit log to find this morning.
 */
export function append(
  entries: AuditEntry[],
  entry: Omit<AuditEntry, 'id' | 'at'>,
): AuditEntry[] {
  return [
    {
      ...entry,
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      at: new Date(),
    },
    ...entries,
  ];
}
