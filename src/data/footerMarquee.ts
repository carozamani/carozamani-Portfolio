import type { Locale } from '@/lib/i18n/config';

// The short lines that scroll sideways under the contact form (FooterMarquee). Kept short on purpose: they
// are read in passing, one after another, so each one has to land on its own.
export const footerMarquee: Record<Locale, string[]> = {
  en: [
    'Have an idea? Let’s talk',
    'From vague idea to clear product',
    'Designed with implementation in mind',
    'Let’s build something clear',
  ],
  fa: [
    'ایده‌ای داری؟ بیا حرف بزنیم',
    'از ایدهٔ مبهم تا محصول روشن',
    'طراحی با نگاه به پیاده‌سازی',
    'بیا چیزی روشن بسازیم',
  ],
};
