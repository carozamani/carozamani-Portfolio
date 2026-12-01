'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/admin-ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/admin-ui/card';
import type { AdminMessage } from '@/data/admin';
import { getAdminMessages, getToken } from '@/lib/api';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { cn } from '@/lib/utils';

const LATEST_LIMIT = 6;

/** Newest first; archived messages stay on the messages page. */
function latest(messages: AdminMessage[]): AdminMessage[] {
  return messages
    .filter((m) => !m.archived)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, LATEST_LIMIT);
}

/** The newest messages from the contact form, with the unread ones marked. */
export function MessagesCard() {
  const { locale, dict } = useLocale();
  const t = dict.admin;
  // null = not loaded yet (or the request failed): the box shows a dash instead of a made-up list
  const [messages, setMessages] = useState<AdminMessage[] | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    let cancelled = false;
    getAdminMessages(token)
      .then((list) => {
        if (!cancelled) setMessages(list);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const unread = messages ? messages.filter((m) => !m.read && !m.archived).length : 0;
  const items = messages ? latest(messages) : [];
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
  const formatDate = (iso: string) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : day.format(date);
  };

  return (
    <Card className="min-h-0 gap-4 py-5">
      <CardHeader className="flex flex-row items-start justify-between gap-3 px-5">
        <div className="grid gap-1">
          <CardTitle className="text-muted-foreground text-sm font-medium">
            {t.dashboard.messagesTitle}
          </CardTitle>
          <CardDescription className="text-xs">{t.dashboard.messagesHint}</CardDescription>
        </div>
        {unread > 0 && <Badge>{unread}</Badge>}
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-3 px-5">
        {messages === null ? (
          <div className="text-muted-foreground py-10 text-center text-2xl">—</div>
        ) : items.length === 0 ? (
          <div className="text-muted-foreground py-10 text-center text-sm">
            {t.messages.noMessages}
          </div>
        ) : (
          <ul className="-mx-2 min-h-0 flex-1 overflow-y-auto">
            {items.map((m) => (
              <li key={m.id}>
                <Link
                  href="/admin/messages"
                  className="hover:bg-muted flex flex-col gap-0.5 rounded-md px-2 py-2 transition-colors"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'flex min-w-0 items-center gap-2 text-sm',
                        m.read ? 'text-muted-foreground' : 'text-foreground font-medium',
                      )}
                    >
                      {!m.read && (
                        <span
                          className="bg-primary size-2 shrink-0 rounded-full"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{m.name}</span>
                    </span>
                    <span className="text-muted-foreground/70 shrink-0 text-xs">
                      {formatDate(m.date)}
                    </span>
                  </span>
                  <span className="text-muted-foreground truncate text-xs">{m.message}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/admin/messages"
          className="text-primary mt-auto text-xs font-medium hover:underline"
        >
          {t.dashboard.viewAllMessages}
        </Link>
      </CardContent>
    </Card>
  );
}
