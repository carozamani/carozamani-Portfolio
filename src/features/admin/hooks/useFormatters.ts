import { useMemo } from 'react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { formatDuration } from '../lib/dashboardFormat';

/** Number formatters for the dashboard, in the digits of the current language. */
export function useFormatters() {
  const { locale } = useLocale();

  return useMemo(() => {
    const number = new Intl.NumberFormat(locale);
    const decimal = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });

    return {
      number: (value: number) => number.format(value),
      decimal: (value: number) => decimal.format(value),
      /** Takes 0-100, not 0-1. */
      percent: (value: number) => percent.format(value / 100),
      duration: (seconds: number) => formatDuration(seconds, locale),
    };
  }, [locale]);
}
