'use client';

import { View, type ViewProps } from '@/features/pharmacy/rn';

import { cn } from '@/features/pharmacy/lib/utils';

export function Separator({
  className,
  orientation = 'horizontal',
  ...props
}: ViewProps & { orientation?: 'horizontal' | 'vertical' }) {
  return (
    <View
      className={cn(
        'bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      )}
      {...props}
    />
  );
}
