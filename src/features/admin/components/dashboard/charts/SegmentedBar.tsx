import { ChartLegend, type LegendItem } from './ChartLegend';

export type Segment = LegendItem & { value: number };

/** One bar split into parts that add up to a whole (published vs draft, device mix). */
export function SegmentedBar({ segments, ariaLabel }: { segments: Segment[]; ariaLabel: string }) {
  return (
    <div className="grid gap-3">
      <div
        role="img"
        aria-label={ariaLabel}
        className="bg-muted flex h-2.5 gap-0.5 overflow-hidden rounded-full"
      >
        {segments.map((segment) => (
          <div
            key={segment.key}
            className="h-full min-w-0"
            // grows by value so the gaps between parts never push the bar past 100%
            style={{ flex: `${segment.value} 1 0`, background: segment.color }}
          />
        ))}
      </div>
      <ChartLegend items={segments} />
    </div>
  );
}
