import * as React from 'react';
import { cn } from '@/lib/utils';

export function Badge({
  className,
  tone = 'accent',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: 'accent' | 'neutral' | 'danger' | 'success' }) {
  const tones = {
    accent: 'border-accent/35 bg-accent/12 text-accent',
    neutral: 'border-line/20 bg-panel/60 text-muted',
    danger: 'border-red-400/40 bg-red-400/12 text-red-300',
    success: 'border-emerald-400/40 bg-emerald-400/12 text-emerald-300',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
