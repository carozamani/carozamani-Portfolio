import { describe, expect, it } from 'vitest';
import { moveRecommended, toggleRecommended } from './recommended';

describe('toggleRecommended', () => {
  it('appends a new pick at the end', () => {
    expect(toggleRecommended(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
  });

  it('removes a pick that is already there and keeps the order of the rest', () => {
    expect(toggleRecommended(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });

  it('refuses a new pick once the limit is reached, but still allows removing', () => {
    expect(toggleRecommended(['a', 'b'], 'c', 2)).toEqual(['a', 'b']);
    expect(toggleRecommended(['a', 'b'], 'b', 2)).toEqual(['a']);
  });

  it('does not change the list it was given', () => {
    const list = ['a'];
    toggleRecommended(list, 'b');
    expect(list).toEqual(['a']);
  });
});

describe('moveRecommended', () => {
  it('moves a pick up or down one place', () => {
    expect(moveRecommended(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveRecommended(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b']);
  });

  it('leaves the list alone at either end or for a bad index', () => {
    const list = ['a', 'b', 'c'];
    expect(moveRecommended(list, 0, -1)).toEqual(list);
    expect(moveRecommended(list, 2, 1)).toEqual(list);
    expect(moveRecommended(list, 9, -1)).toEqual(list);
  });
});
