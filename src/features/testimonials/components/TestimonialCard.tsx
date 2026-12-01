import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { resolveTestimonialLink, type TestimonialLink } from '@/lib/testimonialLink';
import { localeDirection, type Locale } from '@/lib/i18n/config';
import type { Testimonial } from '@/types/testimonial';

import { getInitials } from '../lib/getInitials';
import styles from './TestimonialsModule.module.css';

const AVATAR_PX = 192;

interface TestimonialCardProps {
  testimonial: Testimonial;
  locale: Locale;
  /** Names the link for screen readers, e.g. "Open the recommendation from Sara" */
  openLabel: string;
  /** A copy laid out only so the row can loop: hidden from screen readers, which hear each message once */
  repeated?: boolean;
}

interface CardLinkProps {
  link: TestimonialLink;
  label: string;
  hidden: boolean;
  children: ReactNode;
}

// `draggable={false}`: a link that can be dragged natively would cancel the mouse drag of the row.
function CardLink({ link, label, hidden, children }: CardLinkProps) {
  const shared = {
    className: styles.link,
    'aria-label': label,
    draggable: false,
    // the looped copies are skipped by the keyboard as well, so Tab visits each card once
    tabIndex: hidden ? -1 : undefined,
  };

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" {...shared}>
        {children}
      </a>
    );
  }

  return (
    <Link href={link.href} {...shared}>
      {children}
    </Link>
  );
}

// One recommendation as a glass card: a quote mark, the words, then a rule and the person's round photo
// (or their initials) beside their name and job position. Each card sets its own reading direction, so
// in Persian everything mirrors. The carousel (TestimonialsCarousel) scales the card through the --focus
// variable it sets on this <li>. With a link set, the whole card leads there.
export function TestimonialCard({
  testimonial,
  locale,
  openLabel,
  repeated = false,
}: TestimonialCardProps) {
  const { name } = testimonial;
  const link = resolveTestimonialLink(testimonial.link);

  const card = (
    <figure className={styles.card}>
      <span className={styles.gridPattern} aria-hidden="true" />
      <span className={styles.rim} aria-hidden="true" />
      <span className={styles.mark} aria-hidden="true" />
      <blockquote className={styles.quote}>
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption className={styles.author}>
        <span className={styles.avatar}>
          {testimonial.image ? (
            // Uploads are already optimized by the backend; the image optimizer would only add a
            // dependency on the /uploads rewrite for a 3rem photo.
            <Image
              src={testimonial.image}
              alt=""
              width={AVATAR_PX}
              height={AVATAR_PX}
              draggable={false}
              unoptimized
              className={styles.avatarImage}
            />
          ) : (
            <span aria-hidden="true">{getInitials(name)}</span>
          )}
        </span>
        <span className={styles.who}>
          <span className={styles.name}>{name}</span>
          {testimonial.role && <span className={styles.role}>{testimonial.role}</span>}
        </span>
      </figcaption>
    </figure>
  );

  return (
    <li className={styles.slide} dir={localeDirection[locale]} aria-hidden={repeated || undefined}>
      {link ? (
        <CardLink link={link} label={openLabel} hidden={repeated}>
          {card}
        </CardLink>
      ) : (
        card
      )}
    </li>
  );
}
