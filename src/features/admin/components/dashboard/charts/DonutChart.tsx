'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { sum } from '../../../lib/dashboardFormat';
import { ChartLegend, type LegendItem } from './ChartLegend';

export type DonutSlice = LegendItem & { value: number };

const RADIUS = 42;
const STROKE = 11;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 1.6;

type Props = {
  slices: DonutSlice[];
  ariaLabel: string;
  /** Shown in the hole, e.g. the total. */
  center: ReactNode;
  /** `stacked`: legend underneath (default). `row`: legend beside the chart, wrapping under it when narrow. */
  layout?: 'stacked' | 'row';
};

/** Share of a whole across a few categories, with its legend underneath or beside it. */
export function DonutChart({ slices, ariaLabel, center, layout = 'stacked' }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const isRow = layout === 'row';

  const total = sum(slices.map((slice) => slice.value));
  const lengths = slices.map((slice) => (total > 0 ? (slice.value / total) * CIRCUMFERENCE : 0));
  const starts = lengths.map((_, i) => sum(lengths.slice(0, i)));

  return (
    <div
      className={cn(
        isRow
          ? 'flex flex-wrap items-center justify-center gap-5'
          : 'grid justify-items-center gap-5',
      )}
    >
      <div className={cn('relative shrink-0', isRow ? 'size-36' : 'size-40')} dir="ltr">
        <svg viewBox="0 0 100 100" role="img" aria-label={ariaLabel} className="size-full">
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            className="stroke-muted"
          />
          {slices.map((slice, i) => {
            const dash = Math.max(lengths[i] - GAP, 0);
            return (
              <circle
                key={slice.key}
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE}
                strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                strokeDashoffset={-starts[i]}
                transform="rotate(-90 50 50)"
                stroke={slice.color}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                className={cn(
                  'transition-opacity',
                  active !== null && active !== i && 'opacity-30',
                )}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          {center}
        </div>
      </div>

      <ChartLegend
        items={slices}
        activeIndex={active}
        onActiveChange={setActive}
        className={isRow ? 'min-w-40 flex-1' : 'w-full'}
      />
    </div>
  );
}
