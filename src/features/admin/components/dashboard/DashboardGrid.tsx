import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Columns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * How many of the 12 columns a tile takes. Each size inherits the one before it, so
 * `{ xl: 8 }` means "full width, then 8 columns from `xl` up".
 *
 * `xl` (not `lg`) is where tiles go side by side: the admin sidebar eats ~256px, so at `lg` the
 * content area is still too narrow for two boxes next to each other.
 */
type Span = { base?: Columns; md?: Columns; xl?: Columns };

/** 12-column grid for the dashboard. Put a `DashboardTile` in it for every chart or box. */
export function DashboardGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-12 gap-3 sm:gap-4 xl:gap-5', className)}>{children}</div>
  );
}

type TileProps = {
  children: ReactNode;
  span?: Span;
  /** Rows the tile spans from `xl` up, for tall boxes next to a few short ones. */
  rows?: number;
  /**
   * Take the height the neighbouring tiles set and scroll inside, instead of making the row taller.
   * For lists whose length should not decide how tall the dashboard row is. `xl` and up only; when
   * tiles are stacked each one is as tall as its content.
   */
  contained?: boolean;
  className?: string;
};

export function DashboardTile({
  children,
  span = {},
  rows = 1,
  contained = false,
  className,
}: TileProps) {
  const base = span.base ?? 12;
  const md = span.md ?? base;
  const xl = span.xl ?? md;

  // Passed as custom properties because Tailwind can only emit classes it can see written out in full;
  // every size is always set, so a size never falls back to an invalid value.
  const style = {
    '--span-base': base,
    '--span-md': md,
    '--span-xl': xl,
    '--rows': rows,
  } as CSSProperties;

  return (
    <div
      style={style}
      className={cn(
        'col-span-(--span-base) grid min-w-0 md:col-span-(--span-md) xl:col-span-(--span-xl) xl:row-span-(--rows)',
        contained && 'xl:h-0 xl:min-h-full xl:grid-rows-[minmax(0,1fr)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
