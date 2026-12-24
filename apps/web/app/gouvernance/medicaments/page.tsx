'use client';

import { useState } from 'react';

import { MedicineReview } from '@/features/governance/components/medicine-review';
import { can } from '@/features/governance/lib/domain/accounts';
import { formatDateTime } from '@/features/governance/lib/domain/governance';
import type { ReviewedProposal } from '@/features/governance/lib/domain/medicines';
import { useAccount } from '@/features/governance/lib/session';
import { useStore } from '@/features/governance/lib/store';
import { Badge } from '@doctoli/console-ui/badge';
import { Button } from '@doctoli/console-ui/button';
import { Page, PageHeader } from '@doctoli/console-ui/page-header';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@doctoli/console-ui/table';
import { Tabs, TabsList, TabsTrigger } from '@doctoli/console-ui/tabs';
import { formatGnf } from '@doctoli/domain/money';

const STATUS = {
  en_attente: { label: 'À examiner', variant: 'warning' },
  approuve: { label: 'Approuvé', variant: 'success' },
  refuse: { label: 'Refusé', variant: 'danger' },
} as const;

/** Medicines pharmacies want to sell that the shared catalogue does not have yet. */
export default function MedicinesPage() {
  const { medicineProposals } = useStore();
  const mayDecide = can(useAccount().role, 'medicine.decide');
  const [filter, setFilter] = useState<'en_attente' | 'tous'>('en_attente');
  const [reviewing, setReviewing] = useState<ReviewedProposal | null>(null);

  const pending = medicineProposals.filter((p) => p.status === 'en_attente');
  const visible = filter === 'tous' ? medicineProposals : pending;

  return (
    <Page>
      <PageHeader
        title="Médicaments"
        description="Proposés par les pharmacies. Un médicament approuvé entre dans le catalogue commun, visible de toutes."
      />

      <Tabs value={filter} onValueChange={(v) => setFilter(v as 'en_attente' | 'tous')} className="mb-stack-md">
        <TabsList>
          <TabsTrigger value="en_attente">
            À examiner
            <span className="tabular text-label-xs text-muted-foreground ml-1.5 font-normal">{pending.length}</span>
          </TabsTrigger>
          <TabsTrigger value="tous">
            Tous
            <span className="tabular text-label-xs text-muted-foreground ml-1.5 font-normal">
              {medicineProposals.length}
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <div className="surface-card text-body-md text-muted-foreground p-10 text-center">
          {filter === 'tous' ? 'Aucun médicament proposé.' : 'Aucun médicament à examiner.'}
        </div>
      ) : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Médicament</TableHead>
                <TableHead>Vente</TableHead>
                <TableHead>Pharmacie</TableHead>
                <TableHead className="text-right">Prix</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="text-body-md font-semibold">{p.name}</p>
                    <p className="text-label-md text-muted-foreground font-normal">{p.form}</p>
                  </TableCell>
                  <TableCell className="text-body-md">
                    {p.prescriptionRequired ? 'Sur ordonnance' : 'Sans ordonnance'}
                  </TableCell>
                  <TableCell>
                    <p className="text-body-md">{p.pharmacyName}</p>
                    <p className="text-label-md text-muted-foreground font-normal">
                      {[p.proposedBy, formatDateTime(p.createdAt)].filter(Boolean).join(' · ')}
                    </p>
                  </TableCell>
                  <TableCell className="tabular text-body-md text-right">{formatGnf(p.unitPrice)}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS[p.status].variant}>{STATUS[p.status].label}</Badge>
                    {p.reason && (
                      <p className="text-label-md text-muted-foreground mt-1 max-w-56 font-normal whitespace-normal">
                        {p.reason}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    {p.status === 'en_attente' && (
                      <Button size="sm" variant="outline" disabled={!mayDecide} onClick={() => setReviewing(p)}>
                        Examiner
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {reviewing && <MedicineReview key={reviewing.id} proposal={reviewing} onClose={() => setReviewing(null)} />}
    </Page>
  );
}
