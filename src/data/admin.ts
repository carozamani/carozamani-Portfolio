export type AdminMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
  read: boolean;
  archived?: boolean;
};

export const adminNav = [
  { href: '/admin', key: 'dashboard' },
  { href: '/admin/messages', key: 'messages' },
  { href: '/admin/case-studies', key: 'caseStudies' },
  { href: '/admin/articles', key: 'articles' },
  { href: '/admin/podcasts', key: 'podcasts' },
  { href: '/admin/testimonials', key: 'testimonials' },
  { href: '/admin/settings', key: 'settings' },
] as const;

export const adminMessages: AdminMessage[] = [
  {
    id: '1',
    name: 'Sara Ahmadi',
    email: 'sara@example.com',
    message:
      'Hi Caro, loved your FinFlow case study. Are you available for a freelance project next month?',
    date: '2026-09-24',
    read: false,
  },
  {
    id: '2',
    name: 'Daniel Moore',
    email: 'daniel@studio.io',
    message: 'We are hiring a Product Designer and would love to chat about your experience.',
    date: '2026-09-22',
    read: false,
  },
  {
    id: '3',
    name: 'Neda Karimi',
    email: 'neda@example.com',
    message: 'Thanks for the great podcast episode! One question about your research process.',
    date: '2026-09-18',
    read: true,
  },
];

// Placeholder until the real admin email is configured on the backend.
export const adminEmailMasked = 'c***@gmail.com';
