'use client';

import { format, useLocale } from '@/lib/i18n/LocaleProvider';
import type { FunnelKey, Share } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { ChartCard } from './ChartCard';
import { barGradient } from './charts/chartColors';

type Props = {
  /** null while loading or when the request failed. Ordered visitors → explored → caseStudy → message. */
  steps: Share<FunnelKey>[] | null;
};

/** Visitors → opened some content → opened a case study → sent a message, each against the step before. */
export function FunnelCard({ steps }: Props) {
  const { locale, dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();
  const fill = barGradient(locale === 'fa');

  return (
    <ChartCard title={t.dashboard.funnelTitle} description={t.dashboard.funnelHint}>
      {steps && steps.length > 0 ? (
        <ul className="grid gap-3.5">
          {steps.map((step, i) => {
            const max = steps[0].value || 1;
            const previous = i > 0 ? steps[i - 1].value : null;
            const rate = previous ? (step.value / previous) * 100 : null;
            return (
              <li key={step.key} className="grid gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-foreground">{t.dashboard.funnel[step.key]}</span>
                  <span className="text-muted-foreground flex items-baseline gap-2 text-xs tabular-nums">
                    <span className="text-foreground text-sm font-semibold">
                      {fmt.number(step.value)}
                    </span>
                    {rate !== null && (
                      <span>{format(t.dashboard.ofPrevious, { rate: fmt.percent(rate) })}</span>
                    )}
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full" aria-hidden="true">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(step.value / max) * 100}%`, background: fill }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="text-muted-foreground py-10 text-center text-2xl">—</div>
      )}
    </ChartCard>
  );
}
