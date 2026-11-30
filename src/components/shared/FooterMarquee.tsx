'use client';

import { footerMarquee } from '@/data/footerMarquee';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import styles from './FooterMarquee.module.css';

const GROUPS = ['original', 'copy'] as const;

export function FooterMarquee() {
  const { locale } = useLocale();
  const lines = footerMarquee[locale];
  const dir = locale === 'fa' ? 'rtl' : 'ltr';

  return (
    <div className={styles.marquee}>
      <div className={styles.track}>
        {GROUPS.map((group) => (
          <ul
            key={group}
            className={styles.group}
            aria-hidden={group === 'copy' ? true : undefined}
          >
            {lines.map((line) => (
              <li key={line} className={styles.item}>
                <span className={styles.text} dir={dir}>
                  {line}
                </span>
                <span className={styles.separator} aria-hidden="true">
                  ✦
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
