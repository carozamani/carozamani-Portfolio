'use client';

import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { EngagementMetric } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { ChartCard } from './ChartCard';
import { Sparkline } from './charts/Sparkline';
import { DeltaBadge } from './DeltaBadge';

type Props = {
  /** null while loading or when the request failed. */
  metrics: EngagementMetric[] | null;
};

const PLACEHOLDER_KEYS = ['avgTime', 'bounce', 'pages', 'completion'] as const;

/** Time on site, bounce rate, pages per visit and podcast completion, each with its trend. */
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

  return (
    <ChartCard title={t.dashboard.engagementTitle}>
      <div className="grid grid-cols-2 gap-5 xl:grid-cols-4">
        {metrics
          ? metrics.map((metric) => (
              <div key={metric.key} className="grid gap-2">
                <span className="text-muted-foreground text-xs">
                  {t.dashboard.engagement[metric.key]}
                </span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-foreground text-xl font-bold">{display(metric)}</span>
                  <DeltaBadge value={metric.changePct} higherIsBetter={metric.higherIsBetter} />
                </div>
                <Sparkline values={metric.trend} className="h-8 w-full" />
              </div>
            ))
          : PLACEHOLDER_KEYS.map((key) => (
              <div key={key} className="grid gap-2">
                <span className="text-muted-foreground text-xs">{t.dashboard.engagement[key]}</span>
                <span className="text-foreground text-xl font-bold">—</span>
              </div>
            ))}
      </div>
    </ChartCard>
  );
}
