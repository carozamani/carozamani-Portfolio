'use client';

import { useMemo } from 'react';
import { format, useLocale } from '@/lib/i18n/LocaleProvider';
import type { VisitHeatmap } from '@/types/dashboard';
import { ChartCard } from './ChartCard';
import { Heatmap } from './charts/Heatmap';

const BLOCK_HOURS = 3;
const BLOCKS = 8;
const DAY_MS = 86_400_000;
// 2024-01-01 was a Monday (UTC); used only to read each weekday's localized name.
const MONDAY = Date.UTC(2024, 0, 1);

type Props = {
  /** null while loading or when the request failed. */
  data: VisitHeatmap | null;
};

/** Visits per weekday and 3-hour block of the day, over the last 90 days. */
export function HeatmapCard({ data }: Props) {
  const { locale, dict } = useLocale();
  const t = dict.admin.dashboard;

  const number = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const weekdayShort = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    [locale],
  );
  const weekdayLong = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long' }), [locale]);
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Date(MONDAY + i * DAY_MS)),
    [],
  );

  const rows = weekdays.map((date) => weekdayShort.format(date));
  const columns = Array.from({ length: BLOCKS }, (_, i) => number.format(i * BLOCK_HOURS));

  return (
    <ChartCard title={t.heatmapTitle} description={t.heatmapHint}>
      {data ? (
        <Heatmap
          rows={rows}
          columns={columns}
          values={data}
          ariaLabel={t.heatmapTitle}
          lessLabel={t.less}
          moreLabel={t.more}
          cellLabel={(r, c, value) =>
            format(t.heatmapCell, {
              day: weekdayLong.format(weekdays[r]),
              from: number.format(c * BLOCK_HOURS),
              to: number.format((c + 1) * BLOCK_HOURS),
              count: number.format(value),
            })
          }
        />
      ) : (
        <div className="text-muted-foreground py-10 text-center text-2xl">—</div>
      )}
    </ChartCard>
  );
}
