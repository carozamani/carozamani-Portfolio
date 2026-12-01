export interface Testimonial {
  id: string;
  name: string;
  /** The person's job position. */
  role: string;
  /** What the person wrote about working with Caro. */
  quote: string;
  /** Path of the person's photo under /uploads. Without one the card shows the person's initials. */
  image?: string;
  /** Where a click on the card leads: an http(s) address or a path of this site. */
  link?: string;
}
