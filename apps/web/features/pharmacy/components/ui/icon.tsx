'use client';

import type { LucideIcon, LucideProps } from 'lucide-react';

export type IconProps = LucideProps & {
  as: LucideIcon;
  className?: string;
};

/** A lucide glyph; on the web the colour comes straight from the text-* class. */
export function Icon({ as: LucideGlyph, size = 20, className, ...props }: IconProps) {
  return <LucideGlyph size={size} className={['shrink-0', className].filter(Boolean).join(' ')} {...props} />;
}
