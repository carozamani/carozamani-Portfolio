'use client';

import { FlaskConical } from 'lucide-react';
import { Badge } from '@/components/admin-ui/badge';
import { useLocale } from '@/lib/i18n/LocaleProvider';

/** Marks a box whose numbers are placeholders until the backend can supply the real ones. */
export function SampleBadge() {
  const { dict } = useLocale();
  const t = dict.admin.dashboard;

  return (
    <Badge variant="outline" title={t.sampleHint} className="text-muted-foreground border-dashed">
      <FlaskConical />
      {t.sample}
    </Badge>
  );
}
