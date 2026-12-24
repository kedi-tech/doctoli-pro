'use client';

import { ShieldCheck } from 'lucide-react';
import { View } from '@/features/pharmacy/rn';

import { Card } from '@/features/pharmacy/components/ui/card';
import { Icon } from '@/features/pharmacy/components/ui/icon';
import { Text } from '@/features/pharmacy/components/ui/text';
import type { InsurerScore } from '@doctoli/domain/insurer-score';
import { formatDaysToPay, formatRejectionRate, formatSample } from '@/features/pharmacy/lib/insurer-score-format';

const NBSP = ' ';

/**
 * One insurer's reliability, as the pharmacy has lived it: how long it really
 * takes to pay, and how often it refuses. Numbers the pharmacy can put on the
 * table when an insurer pays late.
 */
export function InsurerScoreCard({ name, score }: { name: string; score: InsurerScore }) {
  return (
    <Card className="min-w-64 flex-1 gap-2 p-gutter">
      <View className="flex-row items-center gap-2">
        <Icon as={ShieldCheck} size={20} className="text-primary" />
        <Text variant="small" className="flex-1" numberOfLines={1}>
          {name}
        </Text>
      </View>
      <Text style={{ fontVariant: ['tabular-nums'] }}>
        {`Délai moyen de paiement${NBSP}: `}
        <Text className="font-semibold">{formatDaysToPay(score.averageDaysToPay)}</Text>
      </Text>
      <Text style={{ fontVariant: ['tabular-nums'] }}>
        {`Rejets${NBSP}: `}
        <Text className="font-semibold">{formatRejectionRate(score.rejectionRatePct)}</Text>
      </Text>
      <Text variant="muted">{formatSample(score.sample)}</Text>
    </Card>
  );
}
