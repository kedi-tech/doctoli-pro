'use client';

import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import type { ReviewedProposal } from '@/features/governance/lib/domain/medicines';
import { useStore, type ActionResult } from '@/features/governance/lib/store';
import { Button } from '@doctoli/console-ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@doctoli/console-ui/dialog';
import { Input } from '@doctoli/console-ui/input';
import { Label } from '@doctoli/console-ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@doctoli/console-ui/select';
import { Textarea } from '@doctoli/console-ui/textarea';

const SALE = { libre: 'Sans ordonnance', sur_ordonnance: 'Sur ordonnance' } as const;

/** Correct, then approve; or refuse with a reason the pharmacy will read. */
export function MedicineReview({ proposal, onClose }: { proposal: ReviewedProposal; onClose: () => void }) {
  const { approveMedicine, refuseMedicine } = useStore();
  const [name, setName] = useState(proposal.name);
  const [form, setForm] = useState(proposal.form);
  const [sale, setSale] = useState<keyof typeof SALE>(proposal.prescriptionRequired ? 'sur_ordonnance' : 'libre');
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function decide(decision: Promise<ActionResult>, done: string) {
    setBusy(true);
    const result = await decision;
    setBusy(false);
    if (!result.ok) return setError(result.message);
    toast.success(done);
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{refusing ? 'Refuser ce médicament' : 'Examiner le médicament'}</DialogTitle>
          <DialogDescription>
            {refusing
              ? `${proposal.name}, proposé par ${proposal.pharmacyName}.`
              : `Proposé par ${proposal.pharmacyName}. Corrigez si besoin : toutes les pharmacies verront cette fiche.`}
          </DialogDescription>
        </DialogHeader>

        <div className="gap-stack-md flex flex-col">
          {refusing ? (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="med-reason">Motif, transmis à la pharmacie</Label>
              <Textarea
                id="med-reason"
                rows={3}
                autoFocus
                maxLength={255}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          ) : (
            <>
              {proposal.similar.length > 0 && (
                <div className="bg-warning-container text-on-warning-container text-body-sm flex gap-2 rounded-md p-3">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>Déjà au catalogue : {proposal.similar.join(', ')}. Vérifiez que ce n’est pas un doublon.</span>
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="med-name">Nom et dosage</Label>
                <Input id="med-name" maxLength={160} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="med-form">Forme et conditionnement</Label>
                <Input id="med-form" maxLength={80} value={form} onChange={(e) => setForm(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="med-sale">Vente</Label>
                <Select items={SALE} value={sale} onValueChange={(v) => v && setSale(v as keyof typeof SALE)}>
                  <SelectTrigger id="med-sale">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(SALE).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-destructive text-body-sm">
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          {refusing ? (
            <>
              <Button variant="outline" disabled={busy} onClick={() => setRefusing(false)}>
                Retour
              </Button>
              <Button
                variant="destructive"
                disabled={busy || !reason.trim()}
                onClick={() => decide(refuseMedicine(proposal.id, reason.trim()), 'Médicament refusé')}
              >
                Refuser
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" disabled={busy} onClick={() => setRefusing(true)}>
                Refuser…
              </Button>
              <Button
                disabled={busy || !name.trim() || !form.trim()}
                onClick={() =>
                  decide(
                    approveMedicine(proposal.id, {
                      name: name.trim(),
                      form: form.trim(),
                      prescriptionRequired: sale === 'sur_ordonnance',
                    }),
                    `${name.trim()} ajouté au catalogue`,
                  )
                }
              >
                Approuver
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
