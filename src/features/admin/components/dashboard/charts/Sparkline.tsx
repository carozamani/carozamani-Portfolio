import { useId } from 'react';
import { cn } from '@/lib/utils';
import { smoothPath } from '../../../lib/smoothPath';

const W = 100;
const H = 32;
const PAD = 3;

/** A tiny trend line with no axes: it shows the shape of the last days, not exact numbers. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const gradientId = useId();
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const points = values.map((value, i): [number, number] => [
    PAD + (i / (values.length - 1)) * (W - PAD * 2),
    H - PAD - ((value - min) / span) * (H - PAD * 2),
  ]);
  const line = smoothPath(points);
  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L${last[0]},${H} L${first[0]},${H} Z`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('block overflow-visible', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={line}
        fill="none"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
