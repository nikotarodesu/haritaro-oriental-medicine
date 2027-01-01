import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CLINICAL_COMPLAINTS, CLINICAL_PATTERNS } from '@/data/clinicalWorkflow';
import ClinicalEvidenceKey from '@/components/clinical/ClinicalEvidenceKey';
import InlineConceptFigure from '@/components/reading/InlineConceptFigure';
import PageIntro from '@/components/design/PageIntro';
import ContentEndAd from '@/components/ads/ContentEndAd';
import AuthorSupervisorCard from '@/components/common/AuthorSupervisorCard';
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from '@/config/seo';
import PageBreadcrumb from '@/components/design/PageBreadcrumb';
import { PAGE_REVISIONS } from '@/config/contentUpdates';
import { PATTERN_AGREEMENT_HREF, SYMPTOM_RESEARCH_LINKS } from '@/config/acupunctureLearning';
import { getResearchArticlesMatchingSymptom } from '@/data/researchData';
import { readingPartHref } from '@/data/publicLectures/readingUnitCatalog';
import { SYMPTOM_LEARNING_RESOURCES } from '@/utils/symptomGuides';
import { ACUPOINT_LOOKUP } from '@/data/acupointLookup';
import { ArrowRight, ClipboardList, GitCompareArrows, NotebookPen, RefreshCw } from 'lucide-react';

const guideSections = [
  { href: '#questions', label: '問診の項目', Icon: ClipboardList },
  { href: '#patterns', label: '候補を比べる', Icon: GitCompareArrows },
  { href: '#record', label: '配穴の理由', Icon: NotebookPen },
  { href: '#review', label: '次回の確認', Icon: RefreshCw },
];

export function generateStaticParams() { return CLINICAL_COMPLAINTS.map(item => ({ slug: item.slug })); }
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = CLINICAL_COMPLAINTS.find(complaint => complaint.slug === slug);
  if (!item) return { title: '主訴別ガイドが見つかりません' };
  const path = `/clinical/symptoms/${slug}`;
  const title = seriesPageTitle(`${item.title}の問診・再評価｜臨床演習ガイド`, "practice");
  const description = `鍼灸師・学習者向けの臨床演習ガイドです。${item.summary} 問診、配穴の理由、次回に確かめる項目をまとめています。`;
  return { title, description, alternates: { canonical: path }, ...pageSocialMetadata(title, description, path) };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const item = CLINICAL_COMPLAINTS.find(complaint => complaint.slug === slug);
  if (!item) notFound();
  const researchLink = slug === 'back' ? SYMPTOM_RESEARCH_LINKS['lower-back-pain-sciatica']
    : slug === 'headache' ? SYMPTOM_RESEARCH_LINKS['headache-stiff-neck'] : undefined;
  const archiveArticles = getResearchArticlesMatchingSymptom([item.title]);
  const publicGuide = Object.entries(SYMPTOM_LEARNING_RESOURCES).find(([, guide]) => guide.clinicalSlug === slug);
  const patterns = item.patternIds.map(id => CLINICAL_PATTERNS.find(candidate => candidate.id === id)!);
  const relatedPoints = [...new Map(patterns.flatMap(pattern => pattern.points).map(point => [point.code.toUpperCase(), point])).values()]
    .map(point => ({ ...point, info: ACUPOINT_LOOKUP.find(entry => entry.code === point.code.toUpperCase()) }))
    .filter(point => point.info);
  const patternLectures = new Map<string, string[]>();
  for (const pattern of patterns) {
    const href = readingPartHref(pattern.lectureId);
    const names = patternLectures.get(href) ?? [];
    names.push(pattern.name);
    patternLectures.set(href, names);
  }
  const pagePath = `/clinical/symptoms/${slug}`;
  const revisedAt = PAGE_REVISIONS[pagePath];
  const pageTitle = seriesPageTitle(`${item.title}の問診・再評価｜臨床演習ガイド`, "practice");
  const pageDescription = `鍼灸師・学習者向けの臨床演習ガイドです。${item.summary} 問診、配穴の理由、次回に確かめる項目をまとめています。`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['WebPage', 'LearningResource'],
    '@id': `${SITE_ORIGIN}${pagePath}#webpage`,
    url: `${SITE_ORIGIN}${pagePath}`,
    name: pageTitle,
    description: pageDescription,
    inLanguage: 'ja',
    learningResourceType: '臨床演習ガイド',
    author: SITE_AUTHOR,
    dateModified: revisedAt,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
  };
  return <article className="page-layout page-layout--reading space-y-7">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <PageBreadcrumb items={[{ href: "/clinical", name: "臨床演習" }, { href: pagePath, name: `${item.title}の問診・再評価` }]} />
    <PageIntro compact art="care" eyebrow="鍼灸学生・鍼灸師向けの臨床演習ガイド" title={`${item.title}の問診・再評価`} description={item.summary} />
    <p><Link href={publicGuide ? `/symptoms/${publicGuide[0]}#safety` : '/symptoms'} className="ui-text-link inline-flex min-h-11 items-center">
      {publicGuide ? 'この症状の受診の目安を読む（一般向け）' : '症状から受診の目安を探す（一般向け）'}
    </Link></p>
    <nav aria-label="ガイドの項目" className="grid grid-cols-2 gap-x-4 sm:grid-cols-4">
      {guideSections.map(({ href, label, Icon }) => (
        <a href={href} key={href} className="flex min-h-11 min-w-0 items-center gap-2 border-b border-frame py-2 text-sm font-semibold text-accent hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2">
          <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
    <section id="questions" className="page-section space-y-3"><h2 className="page-section-heading">1. 問診で聞くこと</h2><ul className="list-disc space-y-3 pl-5">{item.questions.map(question => <li key={question}>{question}</li>)}</ul><p className="text-sm leading-relaxed">受診を急ぐ症状があるときは、施術より先に医療機関での評価を優先します。以前の病気、服薬、受診の結果も確認します。</p><Link href="/safety" className="ui-text-link">受診の目安を読む</Link></section>
    <section id="patterns" className="page-section space-y-3">
      <h2 className="page-section-heading">2. 伝統医学の候補を比べる</h2>
      <p className="text-sm">東洋医学では、症状や診察で分かったことから考える体の状態を「証」と呼びます。候補ごとに、当てはまること、食い違うこと、まだ確かめていないことを書きます。</p>
      <div className="page-link-grid">
        {patterns.map(pattern => (
          <section className="page-link-card page-link-card--stack !gap-2" key={pattern.id}>
            <h3>{pattern.name}</h3>
            <p>{item.patternExamples?.[pattern.id] ?? pattern.distinguish}</p>
            <p>施術の考え方（治法）の例 {pattern.principle}</p>
          </section>
        ))}
      </div>
      <nav aria-label="候補に関連する講義" className="flex flex-wrap gap-x-4 border-t border-divider pt-1">
        {[...patternLectures].map(([href, names]) => (
          <Link key={href} href={href} className="ui-text-link inline-flex min-h-11 min-w-0 items-center gap-2 text-sm">
            {href === readingPartHref('lecture-diagnosis-9') ? '臓腑と経絡の見立て方を学ぶ' : `${names.join('・')}の講義へ`}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
        ))}
      </nav>
    </section>
    <section id="record" className="page-section space-y-3"><h2 className="page-section-heading">3. ツボを組み合わせる理由を残す</h2><p className="leading-relaxed">{item.recordPrompt}</p><Link className="page-secondary-action" href="/tsubo">候補にしたツボの位置と分類を調べる<ArrowRight aria-hidden="true" /></Link><Link className="page-secondary-action" href="/clinical/records">カルテ（施術録）の書き方を見る<ArrowRight aria-hidden="true" /></Link></section>
    {relatedPoints.length > 0 && (
      <section id="points" className="page-section space-y-3">
        <h2 className="page-section-heading">4. 関連するツボ</h2>
        <p className="text-sm leading-relaxed">候補の証で例に挙げたツボです。位置と目印は図鑑の各ページで確認できます。</p>
        <div className="page-link-grid">
          {relatedPoints.map(point => (
            <section className="page-link-card page-link-card--stack !gap-2" key={point.code}>
              <h3><Link href={`/tsubo/${point.info!.code.toLowerCase()}`} className="ui-text-link">{point.info!.name}（{point.info!.code}）</Link></h3>
              <p>{point.purpose}。{point.condition}。</p>
              <p className="text-sm">{point.info!.locationSimple}</p>
            </section>
          ))}
        </div>
      </section>
    )}
    <section id="review" className="page-section space-y-3">
      <h2 className="page-section-heading">5. 次回の問診で比べること</h2>
      <InlineConceptFigure figure={{ ...item.review, id: `review-${slug}`, layout: item.review.graphic === 'timeline' ? 'steps' : 'compare' }} />
      <p>症状が元に戻ったときや新しい症状が出たときは、いつ、何をしていたかを聞き直します。</p>
      <Link className="page-secondary-action" href={readingPartHref(item.lectureId)}>この症状に関係する四診の講義へ<ArrowRight aria-hidden="true" /></Link>
    </section>
    <ClinicalEvidenceKey sourceKeys={item.sourceKeys} />
    {researchLink && <p><Link href={researchLink.href} className="ui-text-link">{researchLink.label}</Link></p>}
    {slug === 'headache' && <p><Link href="/curriculum/lecture-treatment-12" className="ui-text-link">頭痛の架空例で、施術方法の決定を保留する理由を考える</Link></p>}
    {archiveArticles.map(article => <p key={article.slug}><Link href={`/research/${article.slug}`} className="ui-text-link">{article.title}（研究アーカイブ）</Link></p>)}
    {slug === 'back' && <p><Link href={PATTERN_AGREEMENT_HREF} className="ui-text-link">腰痛の所見から、二人の見立てを比べる</Link></p>}
    <AuthorSupervisorCard revisedAt={revisedAt} />
    <ContentEndAd key={slug} />
  </article>;
}
