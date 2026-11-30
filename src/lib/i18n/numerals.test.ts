import { describe, expect, it } from 'vitest';
import { localizeDigitsInText, toEnglishDigits, toLocaleDigits, toPersianDigits } from './numerals';

describe('toPersianDigits / toEnglishDigits', () => {
  it('converts both ways and leaves other characters alone', () => {
    expect(toPersianDigits('2024/08/01')).toBe('۲۰۲۴/۰۸/۰۱');
    expect(toEnglishDigits('۲۰۲۴ و ٢٠٢٤')).toBe('2024 و 2024');
  });
});

describe('localizeDigitsInText', () => {
  it('turns English and Arabic-Indic digits into Persian ones', () => {
    expect(localizeDigitsInText('بیش از 10 پروژه و ٤٥٦ نفر')).toBe('بیش از ۱۰ پروژه و ۴۵۶ نفر');
    expect(localizeDigitsInText('28:40')).toBe('۲۸:۴۰');
  });

  it('keeps links, emails and markdown link targets readable by machines', () => {
    expect(localizeDigitsInText('https://site.com/p2')).toBe('https://site.com/p2');
    expect(localizeDigitsInText('me2@site.com')).toBe('me2@site.com');
    expect(localizeDigitsInText('![عکس](/img/2.webp)')).toBe('![عکس](/img/2.webp)');
  });

  it('keeps names that mix letters and digits', () => {
    expect(localizeDigitsInText('طراحی 3D با H2 و i18n در 2026')).toBe(
      'طراحی 3D با H2 و i18n در ۲۰۲۶',
    );
  });

  it('gives the same result when run twice', () => {
    const once = localizeDigitsInText('سال 2026 و ٣ نفر');
    expect(localizeDigitsInText(once)).toBe(once);
  });
});

describe('toLocaleDigits', () => {
  it('is Persian for Farsi and untouched for English', () => {
    expect(toLocaleDigits(12, 'fa')).toBe('۱۲');
    expect(toLocaleDigits('01', 'fa')).toBe('۰۱');
    expect(toLocaleDigits(12, 'en')).toBe('12');
    expect(toLocaleDigits('۰۱', 'en')).toBe('۰۱');
  });
});
