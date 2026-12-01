import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { LazyToaster } from '@/components/shared/LazyToaster';
import { PageScrollbar } from '@/components/shared/PageScrollbar';
import { PageStarfield } from '@/components/shared/PageStarfield';
import { PageTransition } from '@/components/shared/PageTransition';
import { RELOAD_FLAG_SCRIPT } from '@/lib/transition/reloadFlag';
import { SiteChrome } from '@/components/shared/SiteChrome';
import { SiteFooter } from '@/components/shared/SiteFooter';
import { SmoothScroll } from '@/components/shared/SmoothScroll';
import { VisitTracker } from '@/components/shared/VisitTracker';
import { PodcastPlayerProvider } from '@/features/media/components/PodcastPlayerProvider';
import { ContentProvider } from '@/lib/ContentProvider';
import { getSiteContent } from '@/lib/content';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { localeDirection } from '@/lib/i18n/config';
import { dictionaries } from '@/lib/i18n/dictionaries';
import { getLocale } from '@/lib/i18n/server';

import '@/styles/colors.css';
import '@/styles/typography.css';
import '@/styles/spacing.css';
import '@/styles/shadows.css';
import '@/styles/shapes.css';
import '@/styles/glass.css';
import '@/styles/motion.css';
import '@/styles/depth.css';
import '@/styles/lenis.css';

import './globals.css';

// Self-hosted rather than next/font/google: the build machine can't reach Google Fonts,
// which silently degraded every page to Arial.
const brandFont = localFont({
  src: '../assets/fonts/outfit-latin-variable.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-outfit',
});

const persianFont = localFont({
  src: '../assets/fonts/vazirmatn-arabic-variable.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-vazirmatn',
  // only Persian pages render Arabic-script glyphs; preloading would cost English visitors ~45KB
  preload: false,
  declarations: [
    { prop: 'unicode-range', value: 'U+0600-06FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC' },
  ],
});

const wordmarkFont = localFont({
  src: '../assets/fonts/abeatbykai.otf',
  display: 'swap',
  variable: '--font-wordmark',
});

export const viewport: Viewport = {
  themeColor: '#000814',
};

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = dictionaries[await getLocale()];

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: meta.title,
    description: meta.description,
    openGraph: { title: meta.title, description: meta.description, type: 'website' },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description },
  };
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Caro Zamani',
  jobTitle: 'UX & Product Designer',
  description:
    'Caro Zamani is a UX/Product Designer crafting seamless, user-centered digital experiences.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  sameAs: ['https://linkedin.com/in/carozamani', 'https://github.com/carozamani'],
  knowsAbout: ['UX Design', 'Product Design', 'UI Design', 'Design Systems'],
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default async function RootLayout({ children }: Readonly<RootLayoutProps>) {
  const locale = await getLocale();
  const dict = dictionaries[locale];
  const content = await getSiteContent();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      dir={localeDirection[locale]}
      className={`${brandFont.variable} ${persianFont.variable} ${wordmarkFont.variable}`}
    >
      <body className="relative min-h-screen w-full bg-cover bg-top bg-no-repeat">
        {/* Runs before the black screen can be painted: a refresh is marked on <html> (see PageTransition).
            It lives here because a <script> rendered by a client component never runs. */}
        <script dangerouslySetInnerHTML={{ __html: RELOAD_FLAG_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <PageStarfield />
        <LocaleProvider locale={locale} dict={dict}>
          <ContentProvider content={content}>
            <PodcastPlayerProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:border-2 focus:border-(--color-brand-primary) focus:bg-(--color-surface-canvas) focus:px-5 focus:py-3 focus:text-(--color-text-primary)"
              >
                {dict.skipLink}
              </a>

              <SiteChrome />

              <main id="main-content" className="relative z-20 h-full w-full">
                {children}
              </main>

              <SiteFooter />

              <LazyToaster />
              <SmoothScroll />
              <PageScrollbar />
              <PageTransition />
              <VisitTracker />
            </PodcastPlayerProvider>
          </ContentProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
