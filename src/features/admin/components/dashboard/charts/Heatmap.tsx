import { Fragment } from 'react';

type Props = {
  rows: string[];
  columns: string[];
  /** `values[row][column]` */
  values: number[][];
  cellLabel: (row: number, column: number, value: number) => string;
  ariaLabel: string;
  lessLabel: string;
  moreLabel: string;
};

const MIN_OPACITY = 0.08;
const LEGEND_STEPS = [0, 0.25, 0.5, 0.75, 1];

const opacityFor = (value: number, max: number) =>
  MIN_OPACITY + (1 - MIN_OPACITY) * (max > 0 ? value / max : 0);

/** Intensity grid: darker cells mean more visits. Best for "when" questions (weekday x time). */
export function Heatmap({
  rows,
  columns,
  values,
  cellLabel,
  ariaLabel,
  lessLabel,
  moreLabel,
}: Props) {
  const max = Math.max(...values.flat(), 0);

  return (
    <div className="grid gap-3" dir="ltr">
      <div
        role="group"
        aria-label={ariaLabel}
        className="grid gap-1"
        style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        <span />
        {columns.map((column, c) => (
          <span key={c} className="text-muted-foreground text-center text-[10px] tabular-nums">
            {column}
          </span>
        ))}
        {rows.map((row, r) => (
          <Fragment key={r}>
            <span className="text-muted-foreground self-center pe-2 text-[11px]">{row}</span>
            {values[r].map((value, c) => (
              <div
                key={c}
                title={cellLabel(r, c, value)}
                className="bg-primary h-6 rounded-[4px]"
                style={{ opacity: opacityFor(value, max) }}
              />
            ))}
          </Fragment>
        ))}
      </div>

      <div className="text-muted-foreground flex items-center justify-end gap-2 text-[11px]">
        <span>{lessLabel}</span>
        <span aria-hidden="true" className="flex gap-1">
          {LEGEND_STEPS.map((step) => (
            <span
              key={step}
              className="bg-primary size-3 rounded-[3px]"
              style={{ opacity: opacityFor(step, 1) }}
            />
          ))}
        </span>
        <span>{moreLabel}</span>
      </div>
    </div>
  );
}
