'use client';

import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { TopContentItem } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import { ChartCard } from './ChartCard';
import { BarList } from './charts/BarList';
import { CONTENT_KINDS } from './contentKinds';

type Props = {
  /** null while loading or when the request failed. */
  items: TopContentItem[] | null;
};

/** The most viewed podcasts, articles and case studies of the last 30 days. */
export function TopContentCard({ items }: Props) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();

  return (
    <ChartCard title={t.dashboard.topTitle} description={t.dashboard.topHint}>
      {items && items.length > 0 ? (
        <BarList
          rows={items.map((item) => {
            const { Icon } = CONTENT_KINDS[item.kind];
            return {
              key: `${item.kind}:${item.id}`,
              label: (
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="text-muted-foreground size-3.5 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </span>
              ),
              value: item.views,
              display: fmt.number(item.views),
            };
          })}
        />
      ) : (
        <div className="text-muted-foreground py-10 text-center text-2xl">—</div>
      )}
    </ChartCard>
  );
}
