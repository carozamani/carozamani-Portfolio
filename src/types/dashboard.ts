export type ContentKind = 'podcast' | 'article' | 'caseStudy';

export type LocalizedText = { en: string; fa: string };

export type ContentViews = {
  /** Views in the last 30 days. */
  views: number;
  /** Change against the 30 days before, in percent. */
  changePct: number;
  /** Daily views, oldest first. */
  trend: number[];
};

export type ContentViewsByKind = Record<ContentKind, ContentViews>;

/** Views in the last 30 days per item, keyed by slug; an item nobody opened is absent. */
export type ItemViews = Record<string, number>;

export type TopContentItem = {
  id: string;
  kind: ContentKind;
  /** The title as the admin wrote it; the backend stores one string, not one per language. */
  title: string;
  views: number;
};

export type EngagementKey = 'avgTime' | 'bounce' | 'pages' | 'completion';

/** `duration` is in seconds, `percent` is 0-100, `decimal` is shown with one fraction digit. */
export type EngagementUnit = 'duration' | 'percent' | 'decimal';

export type EngagementMetric = {
  key: EngagementKey;
  value: number;
  unit: EngagementUnit;
  changePct: number;
  /** Whether a rising number is good news (a rising bounce rate is not). */
  higherIsBetter: boolean;
  trend: number[];
};

export type SourceKey = 'direct' | 'linkedin' | 'google' | 'telegram' | 'instagram' | 'other';
export type DeviceKey = 'mobile' | 'desktop' | 'tablet';
export type LanguageKey = 'fa' | 'en';
export type FunnelKey = 'visitors' | 'explored' | 'caseStudy' | 'message';

export type Share<K extends string> = { key: K; value: number };

export type CountryShare = {
  /** ISO 3166-1 alpha-2, turned into a localized name with `Intl.DisplayNames`. */
  code: string;
  value: number;
};

/** Visits per weekday (Monday first) and per 3-hour block of the day, from midnight. */
export type VisitHeatmap = number[][];

/** Where visitors come from, on what device, in which language and country (last 30 days). */
export type Audience = {
  sources: Share<SourceKey>[];
  devices: Share<DeviceKey>[];
  languages: Share<LanguageKey>[];
  countries: CountryShare[];
};
