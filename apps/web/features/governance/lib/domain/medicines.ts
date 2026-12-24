/** Medicines proposed by pharmacies, as the reviewer sees them. */

import type { MedicineProposal } from '@doctoli/domain/medicine-proposal';

export type ReviewedProposal = MedicineProposal & {
  pharmacyName: string;
  proposedBy?: string;
  /** Catalogue entries with the same first word: a likely duplicate or another dose. */
  similar: string[];
};

/** What enters the shared catalogue, once the reviewer has corrected it. */
export type MedicineCorrection = Pick<MedicineProposal, 'name' | 'form' | 'prescriptionRequired'>;
