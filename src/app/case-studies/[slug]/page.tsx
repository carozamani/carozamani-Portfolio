import { notFound } from 'next/navigation';
import { getCaseStudies } from '@/lib/api';
import { localizeCaseStudyDigits } from '@/lib/i18n/localizeContent';
import { getLocale } from '@/lib/i18n/server';
import CaseStudyDetail from '@/features/case-studies/components/CaseStudyDetail';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const caseStudies = (await getCaseStudies()).map((study) =>
    localizeCaseStudyDigits(study, locale),
  );
  const index = caseStudies.findIndex((study) => study.slug === slug);
  const caseStudy = index === -1 ? undefined : caseStudies[index];

  if (!caseStudy) {
    notFound();
  }

  const prevStudy = index > 0 ? caseStudies[index - 1] : undefined;
  const nextStudy = index < caseStudies.length - 1 ? caseStudies[index + 1] : undefined;

  return <CaseStudyDetail caseStudy={caseStudy} prevStudy={prevStudy} nextStudy={nextStudy} />;
}
