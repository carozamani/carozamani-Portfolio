'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/admin-ui/card';
import { getAdminMessages, getAdminVisits, getToken } from '@/lib/api';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { caseStudiesApi } from '../lib/adminApi';
import { useContentInventory } from '../hooks/useContentInventory';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';
import { AudienceCard } from './dashboard/AudienceCard';
import { CONTENT_ORDER } from './dashboard/contentKinds';
import { ContentMixCard } from './dashboard/ContentMixCard';
import { ContentOverviewCard } from './dashboard/ContentOverviewCard';
import { DashboardGrid, DashboardTile } from './dashboard/DashboardGrid';
import { EngagementCard } from './dashboard/EngagementCard';
import { FunnelCard } from './dashboard/FunnelCard';
import { HeatmapCard } from './dashboard/HeatmapCard';
import { TopContentCard } from './dashboard/TopContentCard';
import { RecentMessages } from './RecentMessages';
import { VisitsChart } from './VisitsChart';

const VISITS_WINDOW_DAYS = 30;

const STAT_KEYS = ['messages', 'unread', 'caseStudies', 'visits'] as const;
type StatKey = (typeof STAT_KEYS)[number];
// null = not loaded yet (or the request failed): shown as a dash instead of a made-up number
type Stats = Record<StatKey, number | null>;

const EMPTY_STATS: Stats = { messages: null, unread: null, caseStudies: null, visits: null };

/** Each number comes from its own request, so one failing source doesn't blank the others. */
function useDashboardStats(): Stats {
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    const put = (change: Partial<Stats>) => {
      if (!cancelled) setStats((prev) => ({ ...prev, ...change }));
    };

    getAdminMessages(token)
      .then((messages) =>
        put({
          messages: messages.length,
          unread: messages.filter((m) => !m.read && !m.archived).length,
        }),
      )
      .catch(() => undefined);

    caseStudiesApi
      .list()
      .then((studies) => put({ caseStudies: studies.length }))
      .catch(() => undefined);

    getAdminVisits(token)
      .then(({ daily }) =>
        put({ visits: daily.slice(-VISITS_WINDOW_DAYS).reduce((total, day) => total + day, 0) }),
      )
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
}

/**
 * Dashboard layout. To add a chart or a box, put it in a `DashboardTile` and choose its width:
 * `span={{ md: 6, xl: 4 }}` is half the row on tablets and a third from `xl` up (12 columns per row).
 */
export function DashboardModule() {
  const { locale, dict } = useLocale();
  const t = dict.admin;
  const number = new Intl.NumberFormat(locale);
  const stats = useDashboardStats();
  const inventory = useContentInventory();
  const analytics = useDashboardAnalytics();

  return (
    <>
      <h1 className="text-foreground text-3xl font-bold">{t.nav.dashboard}</h1>

      <DashboardGrid>
        {STAT_KEYS.map((key) => (
          <DashboardTile key={key} span={{ base: 3 }}>
            <Card className="aspect-square justify-center gap-1 py-2 lg:aspect-auto lg:gap-6 lg:py-6">
              <CardHeader className="justify-items-center px-1 text-center sm:px-2 lg:justify-items-start lg:px-6 lg:text-start">
                <CardTitle className="text-muted-foreground text-[10px] leading-tight font-medium sm:text-xs lg:text-sm">
                  {t.dashboard.stats[key]}
                </CardTitle>
                <div className="text-foreground text-xl font-bold sm:text-3xl">
                  {stats[key] === null ? '—' : number.format(stats[key])}
                </div>
              </CardHeader>
            </Card>
          </DashboardTile>
        ))}

        <DashboardTile span={{ xl: 8 }}>
          <VisitsChart />
        </DashboardTile>

        <DashboardTile span={{ xl: 4 }} contained>
          <RecentMessages />
        </DashboardTile>

        {CONTENT_ORDER.map((kind) => (
          <DashboardTile key={kind} span={{ md: 6, xl: 4 }}>
            <ContentOverviewCard
              kind={kind}
              inventory={inventory[kind]}
              views={analytics.contentViews?.[kind] ?? null}
            />
          </DashboardTile>
        ))}

        <DashboardTile span={{ xl: 5 }}>
          <ContentMixCard views={analytics.contentViews} />
        </DashboardTile>

        <DashboardTile span={{ xl: 7 }} contained>
          <TopContentCard items={analytics.topContent} />
        </DashboardTile>

        <DashboardTile span={{ xl: 12 }}>
          <EngagementCard metrics={analytics.engagement} />
        </DashboardTile>

        <DashboardTile span={{ xl: 7 }}>
          <HeatmapCard data={analytics.heatmap} />
        </DashboardTile>

        <DashboardTile span={{ xl: 5 }} contained>
          <FunnelCard steps={analytics.funnel} />
        </DashboardTile>

        <DashboardTile span={{ xl: 12 }}>
          <AudienceCard data={analytics.audience} />
        </DashboardTile>
      </DashboardGrid>
    </>
  );
}
