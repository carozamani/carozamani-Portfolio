'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardTitle } from '@/components/admin-ui/card';
import { format, useLocale } from '@/lib/i18n/LocaleProvider';
import type { ContentKind, ContentViews } from '@/types/dashboard';
import { useFormatters } from '../../hooks/useFormatters';
import type { Inventory } from '../../hooks/useContentInventory';
import { seriesColor } from './charts/chartColors';
import { SegmentedBar } from './charts/SegmentedBar';
import { Sparkline } from './charts/Sparkline';
import { CONTENT_KINDS } from './contentKinds';
import { DeltaBadge } from './DeltaBadge';

type Props = {
  kind: ContentKind;
  /** null while loading or when the request failed. */
  inventory: Inventory | null;
  /** null while loading or when the request failed. */
  views: ContentViews | null;
};

/** One content type at a glance: how many exist and how much they are read. */
export function ContentOverviewCard({ kind, inventory, views }: Props) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();
  const { Icon, navKey, href } = CONTENT_KINDS[kind];
  const name = t.nav[navKey];

  const published = inventory?.published ?? 0;
  const draft = inventory?.draft ?? 0;
  const count = (value: number) => (inventory ? fmt.number(value) : '—');

  return (
    <Card className="gap-4 py-5">
      <Link
        href={href}
        aria-label={format(t.dashboard.openSection, { name })}
        className="group flex items-center justify-between gap-3 px-5"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="bg-secondary text-primary grid size-9 shrink-0 place-items-center rounded-lg">
            <Icon className="size-4" />
          </span>
          <CardTitle className="text-muted-foreground group-hover:text-foreground truncate text-sm font-medium transition-colors">
            {name}
          </CardTitle>
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-colors rtl:-scale-x-100"
        />
      </Link>

      <CardContent className="grid gap-4 px-5">
        <div className="text-foreground text-3xl font-bold">{count(published + draft)}</div>

        <SegmentedBar
          ariaLabel={name}
          segments={[
            {
              key: 'published',
              label: t.common.published,
              value: published,
              display: count(published),
              color: seriesColor(0),
            },
            {
              key: 'draft',
              label: t.common.draft,
              value: draft,
              display: count(draft),
              color: seriesColor(2),
            },
          ]}
        />

        <div className="border-border flex items-end justify-between gap-3 border-t pt-4">
          <div className="grid gap-1">
            <span className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
              {t.dashboard.views30}
            </span>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-foreground text-xl font-bold">
                {views ? fmt.number(views.views) : '—'}
              </span>
              {views && <DeltaBadge value={views.changePct} />}
            </div>
          </div>
          {views && <Sparkline values={views.trend} className="h-10 w-24 shrink-0" />}
        </div>
      </CardContent>
    </Card>
  );
}
