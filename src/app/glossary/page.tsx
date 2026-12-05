import type { Metadata } from 'next';
import { GLOSSARY_TERMS } from '@/data/glossaryData';
import { pageSocialMetadata, seriesPageTitle, SITE_ORIGIN } from '@/config/seo';
import PageIntro from '@/components/design/PageIntro';
import GlossaryIndex from '@/components/GlossaryIndex';
import { getReadingUnitForLecture, readingPartHref } from '@/data/publicLectures/readingUnitCatalog';

const title = seriesPageTitle("東洋医学の用語集｜読み方・要点・関連講義", "reading");

const description = '陰陽・五行・気虚・四診など、東洋医学の用語を漢字や読み方から調べられます。用語の意味と関連講義を掲載しています。';

export const metadata: Metadata = { title, description, ...pageSocialMetadata(title, description, '/glossary'), alternates: { canonical: '/glossary' } };
export default function GlossaryPage() {
  const terms = Object.values(GLOSSARY_TERMS)
    .sort((a, b) => a.reading.localeCompare(b.reading, 'ja'))
    .map(term => {
      if (!term.relatedLectureId) return term;
      const part = getReadingUnitForLecture(term.relatedLectureId)?.parts.find(part => part.lectureId === term.relatedLectureId);
      return {
        ...term,
        relatedLectureHref: readingPartHref(term.relatedLectureId),
        relatedLectureTitle: part ? `講義「${part.label}」を読む` : term.relatedLectureTitle,
      };
    });
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${SITE_ORIGIN}/glossary#termset`,
    url: `${SITE_ORIGIN}/glossary`,
    name: '東洋医学の用語集',
    description,
    inLanguage: 'ja',
    hasDefinedTerm: terms.map(term => ({
      '@type': 'DefinedTerm',
      '@id': `${SITE_ORIGIN}/glossary#term-${term.term}`,
      name: term.displayTerm ?? term.term,
      alternateName: term.reading,
      description: term.oneLiner,
      url: `${SITE_ORIGIN}/glossary#term-${term.term}`,
      inDefinedTermSet: `${SITE_ORIGIN}/glossary#termset`,
    })),
  };
  return <div className="glossary-page page-layout space-y-6 text-[#232826] dark:text-[#FAF8F5]">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <PageIntro title="東洋医学の用語集" description={`陰陽・気虚・四診など${terms.length}語を掲載しています。「気虚」や「ききょ」のように、漢字や読み方で探せます。`} art="reading" compact />
    <GlossaryIndex terms={terms} />
  </div>;
}
