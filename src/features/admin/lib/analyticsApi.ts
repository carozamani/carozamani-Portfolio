import type {
  Audience,
  ContentKind,
  ContentViewsByKind,
  EngagementMetric,
  ItemViews,
  VisitHeatmap,
} from '@/types/dashboard';
import { adminRequest } from './adminApi';

const TOP_COUNTRIES_LIMIT = 5;

/** The dashboard's analytics boxes, one request each so a failing one doesn't blank the others. */
export const analyticsApi = {
  contentViews: () => adminRequest<ContentViewsByKind>('/analytics/content-views'),
  /** Views of each item of one content type in the last 30 days, keyed by the item's slug. */
  itemViews: (kind: ContentKind) => adminRequest<ItemViews>(`/analytics/item-views?kind=${kind}`),
  engagement: () => adminRequest<EngagementMetric[]>('/analytics/engagement'),
  audience: (limit = TOP_COUNTRIES_LIMIT) =>
    adminRequest<Audience>(`/analytics/audience?limit=${limit}`),
  heatmap: () => adminRequest<VisitHeatmap>('/analytics/heatmap'),
};
