'use client';

import type { ReactNode } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/admin-ui/card';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import type { ContentKind } from '@/types/dashboard';
import { useContentOverview } from '../hooks/useContentOverview';
import { useFormatters } from '../hooks/useFormatters';
import { CONTENT_KINDS } from './dashboard/contentKinds';
import { DeltaBadge } from './dashboard/DeltaBadge';

/**
 * The numbers for one content type on its own page, one box per value: how many exist,
 * how many are published, how many are drafts and the views of the last 30 days.
 */
export function ContentOverview({ kind }: { kind: ContentKind }) {
  const { dict } = useLocale();
  const t = dict.admin;
  const fmt = useFormatters();
  const { inventory, views } = useContentOverview(kind);
  const name = t.nav[CONTENT_KINDS[kind].navKey];

  // undefined = not loaded yet (or the request failed): a dash instead of a made-up number
  const count = (value: number | undefined) => (value === undefined ? '—' : fmt.number(value));
  const total = inventory ? inventory.published + inventory.draft : undefined;

  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
      <StatBox title={name} value={count(total)} />
      <StatBox title={t.common.published} value={count(inventory?.published)} />
      <StatBox title={t.common.draft} value={count(inventory?.draft)} />
      <StatBox
        title={t.dashboard.views30}
        value={views ? fmt.number(views.views) : '—'}
        extra={views && <DeltaBadge value={views.changePct} />}
      />
    </div>
  );
}

function StatBox({ title, value, extra }: { title: string; value: string; extra?: ReactNode }) {
  return (
    <Card className="gap-1 py-4">
      <CardHeader className="px-5">
        <CardTitle className="text-muted-foreground text-sm font-medium">{title}</CardTitle>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-foreground text-3xl font-bold">{value}</span>
          {extra}
        </div>
      </CardHeader>
    </Card>
  );
}
