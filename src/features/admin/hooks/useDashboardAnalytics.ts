import { useEffect, useState } from 'react';
import type {
  Audience,
  ContentViewsByKind,
  EngagementMetric,
  VisitHeatmap,
} from '@/types/dashboard';
import { analyticsApi } from '../lib/analyticsApi';

// null = not loaded yet (or the request failed): the box shows a dash instead of a made-up number
export type DashboardAnalytics = {
  contentViews: ContentViewsByKind | null;
  engagement: EngagementMetric[] | null;
  audience: Audience | null;
  heatmap: VisitHeatmap | null;
};

const EMPTY: DashboardAnalytics = {
  contentViews: null,
  engagement: null,
  audience: null,
  heatmap: null,
};

/** Loads every analytics box of the dashboard. Each box comes from its own request. */
export function useDashboardAnalytics(): DashboardAnalytics {
  const [analytics, setAnalytics] = useState<DashboardAnalytics>(EMPTY);

  useEffect(() => {
    let cancelled = false;

    const load = <K extends keyof DashboardAnalytics>(
      key: K,
      request: Promise<NonNullable<DashboardAnalytics[K]>>,
    ) => {
      request
        .then((data) => {
          if (!cancelled) setAnalytics((prev) => ({ ...prev, [key]: data }));
        })
        .catch(() => undefined);
    };

    load('contentViews', analyticsApi.contentViews());
    load('engagement', analyticsApi.engagement());
    load('audience', analyticsApi.audience());
    load('heatmap', analyticsApi.heatmap());

    return () => {
      cancelled = true;
    };
  }, []);

  return analytics;
}
