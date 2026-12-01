'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/admin-ui/badge';
import { cn } from '@/lib/utils';
import { useFormatters } from '../../hooks/useFormatters';

type Props = {
  /** Change in percent. */
  value: number;
  /** False for numbers where going up is bad news, like a bounce rate. */
  higherIsBetter?: boolean;
};

/** Green when the change is good news and red when it is not, whichever way the number moved. */
export function DeltaBadge({ value, higherIsBetter = true }: Props) {
  const { number } = useFormatters();
  const rising = value >= 0;
  const good = rising === higherIsBetter;

  return (
    <Badge
      variant="outline"
      className={cn(
        good ? 'border-emerald-500/40 text-emerald-400' : 'border-destructive/40 text-destructive',
      )}
    >
      {rising ? <ArrowUpRight /> : <ArrowDownRight />}
      {number(Math.abs(Math.round(value * 10) / 10))}%
    </Badge>
  );
}
