'use client';

import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/admin-ui/card';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { EngagementMetric } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { DeltaBadge } from './DeltaBadge';

type Props = {
  /** null while loading or when the request failed. */
  metrics: EngagementMetric[] | null;
};

const PLACEHOLDER_KEYS = ['avgTime', 'bounce', 'pages', 'completion'] as const;

/**
 * Time on site, bounce rate, pages per visit and podcast completion: four separate boxes.
 * In each box the title is on the start side (right in Persian) and the value with its change
 * on the opposite side, in the same row. Side by side in one row from `xl` up (two per row below that).
 */
export function EngagementCard({ metrics }: Props) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  const display = (metric: EngagementMetric) => {
    switch (metric.unit) {
      case 'duration':
        return fmt.duration(metric.value);
      case 'percent':
        return fmt.percent(metric.value);
      case 'decimal':
        return fmt.decimal(metric.value);
    }
  };

  const box = (key: string, title: string, value: ReactNode) => (
    <Card key={key} className="py-5">
      <CardContent className="flex items-center justify-between gap-3 px-5">
        <span className="text-muted-foreground min-w-0 text-sm font-medium">{title}</span>
        <div className="flex shrink-0 items-center gap-2">{value}</div>
      </CardContent>
    </Card>
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
      {metrics
        ? metrics.map((metric) =>
            box(
              metric.key,
              t.dashboard.engagement[metric.key],
              <>
                <span className="text-foreground text-xl font-bold">{display(metric)}</span>
                <DeltaBadge value={metric.changePct} higherIsBetter={metric.higherIsBetter} />
              </>,
            ),
          )
        : PLACEHOLDER_KEYS.map((key) =>
            box(
              key,
              t.dashboard.engagement[key],
              <span className="text-foreground text-xl font-bold">—</span>,
            ),
          )}
    </div>
  );
}
