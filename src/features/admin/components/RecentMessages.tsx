'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/admin-ui/card';
import type { AdminMessage } from '@/data/admin';
import { getAdminMessages, getToken } from '@/lib/api';
import { useLocale } from '@/lib/i18n/LocaleProvider';

const RECENT_MESSAGES_LIMIT = 8;

/** Compact list of the newest messages. Scrolls inside its box instead of growing the dashboard row. */
export function RecentMessages() {
  const { dict } = useLocale();
  const t = dict.admin.dashboard;
  const [messages, setMessages] = useState<AdminMessage[]>([]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    getAdminMessages(token)
      .then((all) => setMessages(all.slice(0, RECENT_MESSAGES_LIMIT)))
      .catch(() => setMessages([]));
  }, []);

  return (
    <Card className="min-h-0 gap-0 overflow-hidden py-0">
      <CardHeader className="px-4 py-3">
        <CardTitle className="text-sm">{t.recent}</CardTitle>
      </CardHeader>
      <CardContent className="border-border min-h-0 flex-1 overflow-y-auto border-t p-0">
        {messages.map((m) => (
          <div
            key={m.id}
            className="border-border flex items-start justify-between gap-3 border-b px-4 py-2.5 last:border-b-0"
          >
            <div className="min-w-0">
              <div className="text-foreground flex items-center gap-2 text-sm font-medium">
                {!m.read && <span className="bg-primary size-1.5 shrink-0 rounded-full" />}
                <span className="truncate">{m.name}</span>
              </div>
              <p className="text-muted-foreground truncate text-xs">{m.message}</p>
            </div>
            <span className="text-muted-foreground shrink-0 text-[11px]">{m.date}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
