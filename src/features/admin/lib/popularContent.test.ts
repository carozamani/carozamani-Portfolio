import { describe, expect, it } from 'vitest';
import { popularSlugs } from './popularContent';

describe('popularSlugs', () => {
  it('picks the most viewed items, most viewed first', () => {
    const views = { a: 5, b: 40, c: 12, d: 1 };
    expect([...popularSlugs(views, 2)]).toEqual(['b', 'c']);
  });

  it('returns at most three by default', () => {
    const views = { a: 1, b: 2, c: 3, d: 4, e: 5 };
    expect(popularSlugs(views).size).toBe(3);
  });

  it('never flags an item nobody opened', () => {
    expect(popularSlugs({ a: 0, b: 0 }).size).toBe(0);
    expect([...popularSlugs({ a: 0, b: 3 })]).toEqual(['b']);
  });

  it('breaks ties by slug so the flag does not jump around between loads', () => {
    expect([...popularSlugs({ b: 7, a: 7, c: 7 }, 2)]).toEqual(['a', 'b']);
  });

  it('flags nothing while the views are not loaded', () => {
    expect(popularSlugs(null).size).toBe(0);
  });
});
