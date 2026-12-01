import { describe, expect, it } from 'vitest';
import { isValidTestimonialLink, resolveTestimonialLink } from './testimonialLink';

describe('resolveTestimonialLink', () => {
  it('opens a web address in a new tab', () => {
    expect(resolveTestimonialLink('https://example.com/a')).toEqual({
      href: 'https://example.com/a',
      external: true,
    });
  });

  it('treats a path of the site as an internal link', () => {
    expect(resolveTestimonialLink('/testimonials/sara')).toEqual({
      href: '/testimonials/sara',
      external: false,
    });
  });

  it('trims the value', () => {
    expect(resolveTestimonialLink('  https://example.com  ')?.href).toBe('https://example.com');
  });

  it.each([undefined, null, '', '   '])('gives no link for %j', (value) => {
    expect(resolveTestimonialLink(value)).toBeNull();
  });

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,hi',
    '//evil.example.com',
    '/\\evil.example.com',
    'example.com',
    'ftp://example.com',
    'https://exa mple.com',
  ])('refuses %j', (value) => {
    expect(resolveTestimonialLink(value)).toBeNull();
    expect(isValidTestimonialLink(value)).toBe(false);
  });
});
