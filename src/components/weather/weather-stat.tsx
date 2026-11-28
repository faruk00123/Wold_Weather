import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function WeatherStat({
  icon: Icon,
  label,
  value,
  detail,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div className={cn('group rounded-xl border border-line/10 bg-panel/35 p-3 transition-colors hover:border-accent/30', className)}>
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
        <Icon className="h-3.5 w-3.5 text-accent/80" />
        <span className="truncate">{label}</span>
      </div>
      <p className="mt-2 text-lg font-bold text-ink">{value}</p>
      {detail && <p className="mt-0.5 truncate text-[10px] text-muted">{detail}</p>}
    </div>
  );
}
