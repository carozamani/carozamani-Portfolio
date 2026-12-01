'use client';

import type { ReactNode } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { Audience, DeviceKey, SourceKey } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { sharePercent, sum } from '../../lib/dashboardFormat';
import { ChartCard } from './ChartCard';
import { SOURCE_COLORS, seriesColor } from './charts/chartColors';
import { DonutChart, type DonutSlice } from './charts/DonutChart';

type Props = {
  /** null while loading or when the request failed. */
  data: Audience | null;
};

const EMPTY = <div className="text-muted-foreground py-10 text-center text-2xl">—</div>;

/** Shared by the donut boxes: the box frame, the center text and the slices of a share list. */
function useDonutBox() {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  const totalOf = (shares: { value: number }[]) => sum(shares.map((s) => s.value));

  const centerOf = (total: number): ReactNode => (
    <>
      <span className="text-foreground text-2xl font-bold">{fmt.number(total)}</span>
      <span className="text-muted-foreground text-xs">{t.dashboard.totalVisits}</span>
    </>
  );

  /** One donut box. `null` slices (still loading) or an all-zero total show a dash. */
  const donutBox = (title: string, slices: DonutSlice[] | null, center: ReactNode) => (
    <ChartCard title={title}>
      {slices && sum(slices.map((s) => s.value)) > 0 ? (
        <DonutChart ariaLabel={title} slices={slices} center={center} layout="row" />
      ) : (
        EMPTY
      )}
    </ChartCard>
  );

  /** `colorOf` picks a slice's color by its key (e.g. a brand color); without it the series palette is used. */
  const shareSlices = <K extends string>(
    shares: { key: K; value: number }[],
    labels: Record<K, string>,
    colorOf?: (key: K) => string,
  ): DonutSlice[] => {
    const total = totalOf(shares);
    return shares.map((share, i) => ({
      key: share.key,
      label: labels[share.key],
      value: share.value,
      display: fmt.percent(sharePercent(share.value, total)),
      color: colorOf ? colorOf(share.key) : seriesColor(i),
    }));
  };

  return { t, totalOf, centerOf, donutBox, shareSlices };
}

/**
 * The audience donut boxes: where visitors come from and what they browse on.
 * Each one is its own component so the dashboard can place it anywhere.
 */
export function SourcesCard({ data }: Props) {
  const { t, totalOf, centerOf, donutBox, shareSlices } = useDonutBox();
  return donutBox(
    t.dashboard.sourcesTitle,
    data
      ? shareSlices<SourceKey>(data.sources, t.dashboard.sources, (key) => SOURCE_COLORS[key])
      : null,
    centerOf(data ? totalOf(data.sources) : 0),
  );
}

export function DevicesCard({ data }: Props) {
  const { t, totalOf, centerOf, donutBox, shareSlices } = useDonutBox();
  return donutBox(
    t.dashboard.devicesTitle,
    data ? shareSlices<DeviceKey>(data.devices, t.dashboard.devices) : null,
    centerOf(data ? totalOf(data.devices) : 0),
  );
}
