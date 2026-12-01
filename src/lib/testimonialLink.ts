export interface TestimonialLink {
  href: string;
  /** A full web address: opens in a new tab. Otherwise a path of this site. */
  external: boolean;
}

const MAX_LENGTH = 2048;
const BLANK_OR_CONTROL = /[\u0000-\u0020\u007f]/;
const WEB_ADDRESS = /^https?:\/\/[^\s/?#]/i;

// The backend applies the same rule when a testimonial is saved; this copy keeps a bad value from being
// submitted, and keeps a card from linking anywhere unsafe even if bad data got in some other way.
export function isValidTestimonialLink(value: string): boolean {
  if (value.length > MAX_LENGTH || BLANK_OR_CONTROL.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//') && !value.includes('\\');
  if (!WEB_ADDRESS.test(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export function resolveTestimonialLink(value?: string | null): TestimonialLink | null {
  const link = value?.trim();
  if (!link || !isValidTestimonialLink(link)) return null;
  return { href: link, external: !link.startsWith('/') };
}
