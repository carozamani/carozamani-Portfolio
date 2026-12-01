'use client';

import { useLocale } from '@/lib/i18n/LocaleProvider';
import { useDashboardAnalytics } from '../hooks/useDashboardAnalytics';
import { DevicesCard, SourcesCard } from './dashboard/AudienceCard';
import { ContentMixCard } from './dashboard/ContentMixCard';
import { DashboardGrid, DashboardTile } from './dashboard/DashboardGrid';
import { EngagementCard } from './dashboard/EngagementCard';
import { HeatmapCard } from './dashboard/HeatmapCard';
import { MessagesCard } from './dashboard/MessagesCard';
import { VisitsChart } from './VisitsChart';

/**
 * Dashboard layout: site-wide analytics only. The boxes about one content type live on that
 * type's own page (`ContentOverview` for podcasts, articles and case studies; the message counts
 * on the messages page).
 *
 * To add a chart or a box, put it in a `DashboardTile` and choose its width:
 * `span={{ md: 6, xl: 4 }}` is half the row on tablets and a third from `xl` up (12 columns per row).
 */
export function DashboardModule() {
  const { dict } = useLocale();
  const t = dict.admin;
  const analytics = useDashboardAnalytics();

  return (
    <>
      <h1 className="text-foreground text-3xl font-bold">{t.nav.dashboard}</h1>

      <DashboardGrid>
        {/* Top row: the four engagement boxes. */}
        <DashboardTile span={{ xl: 12 }}>
          <EngagementCard metrics={analytics.engagement} />
        </DashboardTile>

        {/*
          Below it, one grid of three equal columns from `xl` up (stacked, then two per row, below that).
          The first row holds messages, the visits chart and the content-mix donut: they share
          one grid row, so they always have the same height. The second row holds the heatmap, the
          traffic-sources box right beside it, and the devices box.
          Each box is placed explicitly (`xl:col-start-*` / `xl:row-start-*`).
        */}
        <DashboardTile span={{ xl: 12 }}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 xl:gap-5">
            <div className="grid min-w-0 xl:col-start-1 xl:row-start-1">
              <MessagesCard />
            </div>
            <div className="grid min-w-0 xl:col-start-2 xl:row-start-1">
              <VisitsChart />
            </div>
            <div className="grid min-w-0 xl:col-start-3 xl:row-start-1">
              <ContentMixCard views={analytics.contentViews} />
            </div>

            <div className="grid min-w-0 content-start xl:col-start-1 xl:row-start-2 xl:self-start">
              <HeatmapCard data={analytics.heatmap} />
            </div>
            <div className="grid min-w-0 xl:col-start-2 xl:row-start-2">
              <SourcesCard data={analytics.audience} />
            </div>
            <div className="grid min-w-0 xl:col-start-3 xl:row-start-2">
              <DevicesCard data={analytics.audience} />
            </div>
          </div>
        </DashboardTile>
      </DashboardGrid>
    </>
  );
}
