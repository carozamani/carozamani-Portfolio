'use client';

import type { ReactNode } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { barGradient } from './chartColors';

export type BarRow = {
  key: string;
  label: ReactNode;
  value: number;
  /** The number as shown at the end of the row. */
  display: string;
};

/** Ranked horizontal bars, all measured against the largest row. Best for comparing categories. */
export function BarList({ rows }: { rows: BarRow[] }) {
  const { locale } = useLocale();
  const max = Math.max(...rows.map((row) => row.value), 1);
  const fill = barGradient(locale === 'fa');

  return (
    <ul className="grid gap-3.5">
      {rows.map((row) => (
        <li key={row.key} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-foreground min-w-0">{row.label}</span>
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {row.display}
            </span>
          </div>
          <div className="bg-muted h-1.5 overflow-hidden rounded-full" aria-hidden="true">
            <div
              className="h-full rounded-full"
              style={{ width: `${(row.value / max) * 100}%`, background: fill }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
