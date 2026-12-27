import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';
import { trustTone } from '@/lib/format';
import { cn } from '@/lib/utils';

const TONE = {
  high: { label: 'Trusted', cls: 'bg-emerald-50 text-emerald-700', Icon: ShieldCheck },
  medium: { label: 'Fair', cls: 'bg-amber-50 text-amber-700', Icon: Shield },
  low: { label: 'New', cls: 'bg-slate-100 text-slate-600', Icon: ShieldAlert },
} as const;

export function TrustBadge({
  score,
  showLabel = true,
  className,
}: {
  score: number;
  showLabel?: boolean;
  className?: string;
}) {
  const tone = TONE[trustTone(score)];
  const { Icon } = tone;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        tone.cls,
        className,
      )}
      title={`Seller trust score: ${score}/100`}
    >
      <Icon className="size-3.5" />
      {showLabel ? tone.label : null} {score}
    </span>
  );
}
