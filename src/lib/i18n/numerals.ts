import type { Locale } from './config';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** English digits → Persian digits (e.g. for display: "2024" → "۲۰۲۴"). Leaves non-digit characters as-is. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Persian or Arabic-Indic digits → English digits, so text typed on a Persian keyboard is safe to
 * validate, parse, or send to the backend (e.g. "۲۰۲۴" → "2024"). English digits pass through unchanged.
 */
export function toEnglishDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);
    if (persianIndex !== -1) return String(persianIndex);
    return String(ARABIC_INDIC_DIGITS.indexOf(digit));
  });
}

/** A word that has to keep its English digits: a link, an email, a markdown link target, or a name such as "H2", "MP3" or "3D". */
function keepsEnglishDigits(word: string): boolean {
  if (/https?:\/\/|www\.|\w@\w|\]\(/i.test(word)) return true;
  return /[A-Za-z]/.test(word) && /[0-9]/.test(word);
}

/**
 * Free text (a title, a paragraph, a date) → the same text with Persian digits. This is the one to use
 * for anything that comes from the backend, because the backend stores English digits and the admin may
 * also type Arabic-Indic ones: all of them end up as "۰۱۲۳۴۵۶۷۸۹".
 *
 * Digits that belong to something machine-readable are left alone: links, emails, markdown link
 * targets (`![photo](/img/2.webp)`) and words that mix letters and digits ("H2", "MP3", "i18n").
 * Running it twice gives the same result.
 */
export function localizeDigitsInText(text: string): string {
  return text.replace(/\S+/g, (word) => {
    if (keepsEnglishDigits(word)) return word;
    return toPersianDigits(
      word.replace(/[٠-٩]/g, (digit) => PERSIAN_DIGITS[ARABIC_INDIC_DIGITS.indexOf(digit)]),
    );
  });
}

/** Digits in the script of the language: Persian digits for Farsi, text and numbers as they are for English. */
export function toLocaleDigits(value: string | number, locale: Locale): string {
  const text = String(value);
  return locale === 'fa' ? localizeDigitsInText(text) : text;
}
