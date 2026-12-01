'use client';

import { useMemo } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { Audience, DeviceKey, LanguageKey, SourceKey } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { sharePercent, sum } from '../../lib/dashboardFormat';
import { ChartCard } from './ChartCard';
import { seriesColor } from './charts/chartColors';
import { BarList } from './charts/BarList';
import { SegmentedBar, type Segment } from './charts/SegmentedBar';

type Props = {
  /** null while loading or when the request failed. */
  data: Audience | null;
};

/** Where visitors come from, what they browse on, which language they use, and which countries. */
export function AudienceCard({ data }: Props) {
  const { dict, locale } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  const countryName = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: 'region' });
    } catch {
      return null;
    }
  }, [locale]);

  const shareSegments = <K extends string>(
    shares: { key: K; value: number }[],
    labels: Record<K, string>,
  ): Segment[] => {
    const total = sum(shares.map((s) => s.value));
    return shares.map((share, i) => ({
      key: share.key,
      label: labels[share.key],
      value: share.value,
      display: fmt.percent(sharePercent(share.value, total)),
      color: seriesColor(i),
    }));
  };

  return (
    <ChartCard title={t.dashboard.audienceTitle}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid gap-3">
          <div className="grid gap-0.5">
            <h3 className="text-foreground text-sm font-medium">{t.dashboard.sourcesTitle}</h3>
            <p className="text-muted-foreground text-xs">{t.dashboard.sourcesHint}</p>
          </div>
          {data ? (
            <SegmentedBar
              ariaLabel={t.dashboard.sourcesTitle}
              segments={shareSegments<SourceKey>(data.sources, t.dashboard.sources)}
            />
          ) : (
            <div className="text-muted-foreground py-4 text-center text-sm">—</div>
          )}
        </div>

        <div className="grid gap-3">
          <h3 className="text-foreground text-sm font-medium">{t.dashboard.devicesTitle}</h3>
          {data ? (
            <SegmentedBar
              ariaLabel={t.dashboard.devicesTitle}
              segments={shareSegments<DeviceKey>(data.devices, t.dashboard.devices)}
            />
          ) : (
            <div className="text-muted-foreground py-4 text-center text-sm">—</div>
          )}
        </div>

        <div className="grid gap-3">
          <h3 className="text-foreground text-sm font-medium">{t.dashboard.languagesTitle}</h3>
          {data ? (
            <SegmentedBar
              ariaLabel={t.dashboard.languagesTitle}
              segments={shareSegments<LanguageKey>(data.languages, t.dashboard.languages)}
            />
          ) : (
            <div className="text-muted-foreground py-4 text-center text-sm">—</div>
          )}
        </div>

        <div className="grid gap-3">
          <h3 className="text-foreground text-sm font-medium">{t.dashboard.countriesTitle}</h3>
          {data && data.countries.length > 0 ? (
            <BarList
              rows={data.countries.map((country) => ({
                key: country.code,
                label: countryName?.of(country.code) ?? country.code,
                value: country.value,
                display: fmt.number(country.value),
              }))}
            />
          ) : (
            <div className="text-muted-foreground py-4 text-center text-sm">—</div>
          )}
        </div>
      </div>
    </ChartCard>
  );
}
