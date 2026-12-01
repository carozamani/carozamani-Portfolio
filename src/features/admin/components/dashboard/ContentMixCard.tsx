'use client';

import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { ContentViewsByKind } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { sharePercent, sum } from '../../lib/dashboardFormat';
import { ChartCard } from './ChartCard';
import { seriesColor } from './charts/chartColors';
import { DonutChart } from './charts/DonutChart';
import { CONTENT_KINDS, CONTENT_ORDER } from './contentKinds';

type Props = {
  /** null while loading or when the request failed. */
  views: ContentViewsByKind | null;
};

/** How the views split between podcasts, articles and case studies. */
export function ContentMixCard({ views }: Props) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  const total = views ? sum(CONTENT_ORDER.map((kind) => views[kind].views)) : 0;

  return (
    <ChartCard title={t.dashboard.mixTitle} description={t.dashboard.last30}>
      {views && total > 0 ? (
        <DonutChart
          ariaLabel={t.dashboard.mixTitle}
          slices={CONTENT_ORDER.map((kind, i) => {
            const value = views[kind].views;
            return {
              key: kind,
              label: t.nav[CONTENT_KINDS[kind].navKey],
              value,
              display: `${fmt.number(value)} · ${fmt.percent(sharePercent(value, total))}`,
              color: seriesColor(i),
            };
          })}
          center={
            <>
              <span className="text-foreground text-2xl font-bold">{fmt.number(total)}</span>
              <span className="text-muted-foreground text-xs">{t.dashboard.totalViewsLabel}</span>
            </>
          }
        />
      ) : (
        <div className="text-muted-foreground py-10 text-center text-2xl">—</div>
      )}
    </ChartCard>
  );
}
