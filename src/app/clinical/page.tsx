import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronDown, GitCompareArrows, GraduationCap, Info, NotebookPen, ShieldCheck } from 'lucide-react';
import { PAGE_REVISIONS } from '@/config/contentUpdates';
import { ALL_NAV_ITEMS } from '@/config/navigationItems';
import { KNEE_RESEARCH_HREF, PATTERN_AGREEMENT_HREF } from '@/config/acupunctureLearning';
import { pageSocialMetadata, SITE_ORIGIN } from '@/config/seo';
import { CASE_STUDY_DESCRIPTORS } from '@/data/cases/caseStudyCatalog';
import CaseStudyResume from '@/components/cases/CaseStudyResume';
import { ClinicalCheckArtwork } from '@/components/clinical/ClinicalArtwork';
import ClinicalDashboard from '@/components/clinical/ClinicalDashboard';
import CaseNotebook from './CaseNotebook';
import LearningCredits from '@/components/common/LearningCredits';
import HashTargetDetails from '@/components/common/HashTargetDetails';
import PublicLectureIndex from '@/components/curriculum/PublicLectureIndex';

const path = '/clinical';
const url = SITE_ORIGIN + path;
const revisedAt = PAGE_REVISIONS[path];
const title = '鍼灸の模擬症例・配穴演習・見立ての練習｜はり太郎の臨床演習';
const description = '登録なしで利用できる鍼灸の臨床演習です。架空の症例で、本人が話したことと四診の所見を読み、見立てや配穴を考えます。五労チェッカーと気血水の体質チェックも使えます。';
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: url },
  ...pageSocialMetadata(title, description, path),
};

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-4';
const checks = [
  {
    kind: 'gorou',
    href: ALL_NAV_ITEMS.gorou.href,
    label: '五労チェッカー',
    description: '長く続けがちな動作を選び、休憩や体の動かし方の例を読みます。',
  },
  {
    kind: 'constitution',
    href: ALL_NAV_ITEMS.diagnosis.href,
    label: '気血水の体質チェック（学習用）',
    description: '12問の回答から、気虚・気滞・血虚などの伝統的な分類を学びます。',
  },
] as const;

const caseCatalog = { ...ALL_NAV_ITEMS.cases, label: `全${CASE_STUDY_DESCRIPTORS.length}例から選ぶ` };
const simulation = ALL_NAV_ITEMS.clinical_simulation;

const exercises = [
  { ...ALL_NAV_ITEMS.simulator, label: '所見を変えて見立てを練習', description: '3つの模擬症例を6段階で検討します。条件を変え、見立てを見直します。' },
  { ...ALL_NAV_ITEMS.haiketsu, label: '配穴を練習する', description: 'ツボを組み合わせ、選んだ理由を書きます。' },
];

const headacheCourseIntroHref = '/curriculum/lecture-practice-1';
const headacheCourseStages = [
  { href: '/curriculum/lecture-practice-2', label: '相談と安全確認' },
  { href: '/curriculum/lecture-practice-4', label: '問診と弁証' },
  { href: '/curriculum/lecture-practice-6', label: '目標と施術計画' },
  { href: '/curriculum/lecture-practice-8', label: '説明・同意と記録' },
  { href: '/curriculum/lecture-practice-9', label: '施術直後の反応' },
  { href: '/curriculum/lecture-practice-10', label: '7日後の再評価' },
];
const headacheCourseHrefs = [headacheCourseIntroHref, ...headacheCourseStages.map(({ href }) => href)];

const researchExercises = [
  { href: PATTERN_AGREEMENT_HREF, label: '同じ症例で弁証が分かれる理由を考える', icon: GitCompareArrows },
  { href: KNEE_RESEARCH_HREF, label: '膝の痛みを比べた試験を読む', icon: BookOpen },
  { href: '/curriculum/lecture-treatment-9#lecture-section-4', label: '施術後の胸痛・息苦しさに対応する', icon: ShieldCheck },
];

const schema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': url + '#webpage',
  url,
  name: title,
  description,
  inLanguage: 'ja',
  dateModified: revisedAt,
  isPartOf: { '@id': SITE_ORIGIN + '/#website' },
  publisher: { '@id': SITE_ORIGIN + '/#organization' },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: [caseCatalog, simulation, ...exercises, ...checks].map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.label, url: SITE_ORIGIN + item.href,
    })),
  },
};

export default function ClinicalLandingPage() {
  const firstCase = CASE_STUDY_DESCRIPTORS[0];
  const firstCaseHref = firstCase ? `/cases/${firstCase.id}` : undefined;
  return (
    <div className="clinical-page clinical-page--focused">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <header className="case-intro">
        <div className="case-heading">
          <span className="case-audience">臨床演習 · 鍼灸学生・鍼灸師向け</span>
          <h1 id="clinical-series-heading">症例・ゲームで練習する</h1>
        </div>
        <CaseNotebook />
        <div className="case-summary">
          <p>登録なしで架空の症例を読み、所見から見立てとツボの組み合わせを考えます。</p>
          <Link href="/symptoms" className="ui-text-link mt-2 inline-flex min-h-11 items-center text-sm">症状から受診の目安を探す（一般向け）</Link>
        </div>
      </header>

      <div className="clinical-entry-choices print:hidden">
        <section aria-labelledby="case-entry-title" className="clinical-case-entry">
          <h2 id="case-entry-title">症例で練習する</h2>
          <p>所見を読み、5問から見立てを考えます。</p>
          <div className="case-start print:hidden">
            <CaseStudyResume studies={CASE_STUDY_DESCRIPTORS} className="case-resume" fallback={firstCaseHref && (
              <Link href={firstCaseHref} className="page-primary-action">
                頭痛の初級5問を解く<ArrowRight size={16} aria-hidden="true" />
              </Link>
            )} />
            <Link href={`${caseCatalog.href}#case-catalog`} className="ui-text-link inline-flex min-h-11 items-center gap-2 text-sm">
              {caseCatalog.label}<ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      <Link className="case-simulation print:hidden" href={simulation.href}>
        <span className="case-scene" aria-hidden="true" />
        <span>
          <strong>ゲームで練習する</strong>
          <span>臨床シミュレーションで問診・見立て・配穴。再来院での変化も追えます。</span>
        </span>
        <span>ゲームを始める<ArrowRight size={18} aria-hidden="true" /></span>
      </Link>
      </div>

      <section id="tools" tabIndex={-1} className="clinical-directory" aria-labelledby="clinical-practice-heading">
        <h2 id="clinical-practice-heading" className="clinical-title">弁証・配穴の演習</h2>
        <ul className="clinical-list">
          {exercises.map(({ icon: Icon, ...tool }) => (
            <li key={tool.href}>
              <Link href={tool.href} className="clinical-choice">
                <span className="clinical-symbol"><Icon aria-hidden="true" /></span>
                <div className="clinical-copy">
                  <h3>{tool.label}</h3>
                  <p>{tool.description}</p>
                </div>
                <ArrowRight className="clinical-arrow" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="headache-course" className="case-course" aria-labelledby="headache-course-heading">
        <div className="case-guide">
          <div>
            <h2 id="headache-course-heading" className="clinical-title">頭痛の連続演習：初回から7日後まで</h2>
            <p>夕方の頭痛で仕事や家事に支障がある人の記録を6段階で読み、痛みと普段の生活の変化を比べます。</p>
          </div>
          <Link href={headacheCourseIntroHref} className="case-guide-link">
            連続演習の進め方を読む<ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ol className="case-stages" role="list">
          {headacheCourseStages.map(({ href, label }, index) => (
            <li key={href}>
              <Link href={href} prefetch={false} className="case-stage" aria-label={`第${index + 1}段階：${label}`}>
                <span className="case-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{label}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section id="quick-checks" tabIndex={-1} className="clinical-directory" aria-labelledby="clinical-checks-heading">
        <h2 id="clinical-checks-heading" className="clinical-title">生活・体調のチェック</h2>
        <p className="clinical-scope">
          <Info aria-hidden="true" />
          <span>チェック結果は東洋医学を学ぶための目安です。病気の診断や施術の判断には使えません。</span>
        </p>
        <ul className="clinical-list">
          {checks.map(check => (
            <li key={check.kind}>
              <Link href={check.href} className="clinical-choice" data-kind={check.kind}>
                <div className="clinical-copy">
                  <h3>{check.label}</h3>
                  <p>{check.description}</p>
                </div>
                <ClinicalCheckArtwork kind={check.kind} className="clinical-drawing" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="records" tabIndex={-1} className="clinical-directory" aria-labelledby="clinical-records-heading">
        <h2 id="clinical-records-heading" className="clinical-title">施術録の書き方</h2>
        <ul className="clinical-list">
          <li>
            <Link href="/clinical/records" className="clinical-choice">
              <span className="clinical-symbol"><NotebookPen aria-hidden="true" /></span>
              <div className="clinical-copy">
                <h3>頭痛の例で学ぶカルテの書き方</h3>
                <p>書く項目をSOAPで分け、施術内容は順序と記号で短く残します。頭痛の記録例で、混ぜて書いた例との違いを確認できます。</p>
              </div>
              <ArrowRight className="clinical-arrow" aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </section>

      <ClinicalDashboard />

      <div className="clinical-reading">
        <section className="clinical-extra" aria-labelledby="clinical-study-exercises">
          <h2 id="clinical-study-exercises" className="clinical-title">研究と安全対応の演習</h2>
          <ul className="clinical-papers">
            {researchExercises.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="clinical-paper">
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="clinical-extra" aria-labelledby="practice-reading">
          <h2 id="practice-reading" className="clinical-title">問診・四診・配穴の講義</h2>
          <HashTargetDetails className="clinical-course-disclosure" summary={<><span>関連する実践講義を選ぶ</span><ChevronDown size={16} aria-hidden="true" /></>}>
            <PublicLectureIndex series="practice" excludeHrefs={headacheCourseHrefs} />
          </HashTargetDetails>
        </section>
      </div>
      <section aria-labelledby="clinical-help-heading" className="clinical-help">
        <h2 id="clinical-help-heading">教材について</h2>
        <details className="border-b border-frame">
          <summary className={`min-h-11 cursor-pointer py-3 font-semibold ${focusClass}`}>教材の出典・確認範囲</summary>
          <p className="pb-4 text-sm leading-relaxed ui-muted">教材は新版東洋医学概論・経絡経穴概論、WHO標準経穴部位、中医基礎理論などを参照しています。資料ごとに、何を参照したかを示しています。伝統理論の分類と医学的な評価を区別して利用してください。</p>
        </details>
      </section>
      <LearningCredits revisedAt={revisedAt} />
      <nav aria-label="関連する案内" className="clinical-related-links"><Link href="/learn"><GraduationCap aria-hidden="true" />はり太郎の東洋医学</Link><Link href="/note"><NotebookPen aria-hidden="true" />はり太郎のnote記事</Link></nav>
    </div>
  );
}
