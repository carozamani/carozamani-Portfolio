'use client';

import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { ContentViewsByKind } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { sharePercent, sum } from '../../lib/dashboardFormat';
import { ChartCard } from './ChartCard';
import { seriesColor } from './charts/chartColors';
import { DonutChart, type DonutSlice } from './charts/DonutChart';
import { CONTENT_KINDS, CONTENT_ORDER } from './contentKinds';

type Props = {
  /** null while loading or when the request failed: shown as zero views. */
  views: ContentViewsByKind | null;
};

/**
 * How the views split between podcasts, articles and case studies: one donut with the total in
 * its hole and a legend with each kind's share (percent only). With no views the ring stays empty
 * and everything shows 0, so the box keeps its size.
 */
export function ContentMixCard({ views }: Props) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  const viewsOf = (kind: (typeof CONTENT_ORDER)[number]) => views?.[kind]?.views ?? 0;
  const total = sum(CONTENT_ORDER.map(viewsOf));

  const slices: DonutSlice[] = CONTENT_ORDER.map((kind, i) => {
    const value = viewsOf(kind);
    return {
      key: kind,
      label: t.nav[CONTENT_KINDS[kind].navKey],
      value,
      display: fmt.percent(total > 0 ? sharePercent(value, total) : 0),
      color: seriesColor(i),
    };
  });

  return (
    <ChartCard title={t.dashboard.mixTitle} description={t.dashboard.last30}>
      <DonutChart
        ariaLabel={t.dashboard.mixTitle}
        slices={slices}
        layout="row"
        center={
          <>
            <span className="text-foreground text-2xl font-bold">{fmt.number(total)}</span>
            <span className="text-muted-foreground text-xs">{t.dashboard.totalViewsLabel}</span>
          </>
        }
      />
    </ChartCard>
  );
}
