import { describe, expect, it } from 'vitest';
import { formatDuration, sharePercent, sum } from './dashboardFormat';

describe('sum', () => {
  it('adds the values and treats an empty list as zero', () => {
    expect(sum([1, 2, 3])).toBe(6);
    expect(sum([])).toBe(0);
  });
});

describe('sharePercent', () => {
  it('returns the percentage of the total', () => {
    expect(sharePercent(1, 4)).toBe(25);
  });

  it('returns 0 instead of dividing by zero', () => {
    expect(sharePercent(5, 0)).toBe(0);
  });
});

describe('formatDuration', () => {
  it('formats seconds as minutes and zero-padded seconds', () => {
    expect(formatDuration(161, 'en')).toBe('2:41');
    expect(formatDuration(0, 'en')).toBe('0:00');
    expect(formatDuration(9, 'en')).toBe('0:09');
  });

  it('carries a rounded-up minute instead of showing 60 seconds', () => {
    expect(formatDuration(59.6, 'en')).toBe('1:00');
  });

  it('uses Persian digits for the fa locale', () => {
    expect(formatDuration(161, 'fa')).toBe('۲:۴۱');
  });
});
