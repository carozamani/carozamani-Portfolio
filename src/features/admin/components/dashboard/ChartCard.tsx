import type { ReactNode } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin-ui/card';
import { cn } from '@/lib/utils';
import { SampleBadge } from './SampleBadge';

type Props = {
  title: string;
  description?: string;
  /** Shows the "Sample data" badge. */
  sample?: boolean;
  className?: string;
  children: ReactNode;
};

/** The frame every dashboard chart sits in: a small title, an optional hint and the sample badge. */
export function ChartCard({ title, description, sample = false, className, children }: Props) {
  return (
    <Card className={cn('gap-4 py-5', className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-3 px-5">
        <div className="grid gap-1">
          <CardTitle className="text-muted-foreground text-sm font-medium">{title}</CardTitle>
          {description && <CardDescription className="text-xs">{description}</CardDescription>}
        </div>
        {sample && <SampleBadge />}
      </CardHeader>
      <CardContent className="px-5">{children}</CardContent>
    </Card>
  );
}
