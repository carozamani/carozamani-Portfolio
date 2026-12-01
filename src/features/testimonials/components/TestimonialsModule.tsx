'use client';

import { useContent } from '@/lib/ContentProvider';

import { TestimonialsCarousel } from './TestimonialsCarousel';

/**
 * Recommendations as a row of Telegram-style message cards, read from what the admin published. The row
 * stays still until the visitor swipes it, drags it (mouse), or uses the arrow keys; then it snaps so one
 * card rests in the middle (see TestimonialsCarousel).
 */
export function TestimonialsModule() {
  const { testimonials = [] } = useContent();
  if (testimonials.length === 0) return null;

  // A different set of cards lays the row out again from the start
  return (
    <TestimonialsCarousel
      key={testimonials.map((testimonial) => testimonial.id).join('|')}
      testimonials={testimonials}
    />
  );
}
