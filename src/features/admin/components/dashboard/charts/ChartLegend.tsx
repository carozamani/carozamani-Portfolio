import { cn } from '@/lib/utils';

export type LegendItem = {
  key: string;
  label: string;
  display: string;
  color: string;
};

type Props = {
  items: LegendItem[];
  activeIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
  className?: string;
};

/** Color key for a chart. With `onActiveChange` it also drives the hover highlight of the chart. */
export function ChartLegend({ items, activeIndex = null, onActiveChange, className }: Props) {
  return (
    <ul className={cn('grid gap-2', className)} onPointerLeave={() => onActiveChange?.(null)}>
      {items.map((item, i) => (
        <li
          key={item.key}
          onPointerEnter={() => onActiveChange?.(i)}
          className={cn(
            'flex items-center justify-between gap-3 text-sm transition-opacity',
            activeIndex !== null && activeIndex !== i && 'opacity-50',
          )}
        >
          <span className="text-foreground flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: item.color }}
            />
            <span className="truncate">{item.label}</span>
          </span>
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            {item.display}
          </span>
        </li>
      ))}
    </ul>
  );
}
