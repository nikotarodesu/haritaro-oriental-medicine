import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Droplets, List, Network, Scale } from "lucide-react";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import PageIntro from "@/components/design/PageIntro";
import StudyDiagram from "@/components/reading/StudyDiagram";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { getArticlePreviews } from "@/data/articleData";
import { foundationDiagrams } from "@/data/publicLectures/diagrams/foundations";
import { readingPartHref, readingUnits } from "@/data/publicLectures/readingUnits";
import { LEARNING_COURSES } from "@/data/learningCourses";
import { LEARNING_COURSES_SECTION_ID } from "@/utils/courseJourney";
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH } from "@/config/acupunctureLearning";
import styles from "./learning-entry.module.css";

const heading = "東洋医学の講義";
const title = seriesPageTitle(`${heading}｜全${readingUnits.length}講と要点まとめ`, "reading");
const introduction = "夕方の疲れ、眠り、食事。身近な例から、東洋医学の見方を少しずつ学びます。中心は全16講の講義で、1講ごとに要点まとめと確認問題があります。ほかに図解記事や用語集などの読み物もあり、合わせると全38本です。";
const description = `${introduction} 各講義に要点まとめと確認問題があります。`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/learn" },
  ...pageSocialMetadata(title, description, "/learn"),
};

const THEORY_MAP_STEPS = [
  { stage: "入り口", label: "全体像", note: "東洋医学とは何か", href: "#chapter-intro" },
  { stage: "第1段・原理", label: "陰陽", note: "比べ方で変わる二つの面", href: "#chapter-yin-yang" },
  { stage: "第2段・構造", label: "五行", note: "五つの働きの関係", href: "#chapter-five-elements" },
  { stage: "第3段・実体", label: "気・血・津液", note: "動かす・養う・潤す", href: "#chapter-qi-blood-water" },
  { stage: "第4段・仕組み", label: "臓腑と巡り", note: "受け持ちと、気の巡り", href: "#chapter-zangfu" },
  { stage: "第5段・伝達", label: "経絡とツボ", note: "働きが届く道筋", href: "#chapter-meridians" },
  { stage: "第6段・進み方", label: "病因と病機", note: "きっかけと、進む順序", href: "#chapter-pathology" },
  { stage: "第7段・読み方", label: "四診と八綱", note: "所見から状態を見立てる", href: "#chapter-diagnosis" },
  { stage: "第8段・方向", label: "治法", note: "どちらへ動かすか", href: "#chapter-treatment" },
] as const;

const FEATURED_ARTICLES = [
  { id: "science-of-yinyang-gogyo", icon: Scale, summary: "陰陽で何を比べるか、五行でどう分けるか。" },
  { id: "science-of-qi-blood-fluid", icon: Droplets, summary: "気・血・津液の意味と、古典での使い分け。" },
  { id: "science-of-meridians-network", icon: Network, summary: "経絡の走り方と、神経・筋膜の研究で調べたこと。" },
] as const;

export default function LearnGuidePage() {
  const articles = getArticlePreviews(FEATURED_ARTICLES.map(({ id }) => id));

  return (
    <div className={`page-layout learning-guide ${styles.entry}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/learn", heading, introduction, "講義の目次",
        readingUnits.map(({ href, title }) => ({ href, name: title })),
      ) }} />
      <div className="learning-guide-intro">
        <PageIntro title={heading} description={introduction} art="study" />
        <nav aria-label="講義を読む・復習する">
          <div className={styles.options}>
            <PublicReadingStart firstHref={readingUnits[0].href} className={`learning-option ${styles.primaryOption}`} />
            <a href="#learn-courses-heading" className={`learning-option ${styles.secondaryOption}`}>
              <span className="learning-option-icon"><List size={21} aria-hidden="true" /></span>
              <span className="learning-option-label"><strong>全{readingUnits.length}講から選ぶ</strong></span>
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.supplementaryOptions}>
            <Link href="/learn/essentials" className="ui-text-link">要点を図で見る<ArrowRight aria-hidden="true" /></Link>
            <Link href="/learn/review" className="ui-text-link">確認問題と復習<ArrowRight aria-hidden="true" /></Link>
            <Link href="/curriculum" className="ui-text-link">読み物・講義 全38本の目次<ArrowRight aria-hidden="true" /></Link>
          </div>
        </nav>
      </div>

      <section id="learn-courses-heading" aria-labelledby="reading-topics" className={styles.contents}>
        <h2 id="reading-topics" className="reader-section-title"><span id="learning-path-title" className={styles.contentsAnchor} aria-hidden="true" />講義の目次</h2>
        <div className={styles.theoryMap}>
          <p className={styles.theoryMapLead}>
            東洋医学の理論は、陰陽という<strong>原理</strong>から始まり、五行の<strong>構造</strong>、気・血・津液という<strong>実体</strong>、体の<strong>仕組み</strong>、働きを届ける<strong>伝達</strong>、不調の<strong>進み方</strong>、状態の<strong>読み方</strong>、施術の<strong>方向</strong>へと積み上がります。講義はこの順に並んでいます。
          </p>
          <ol className={styles.theoryMapSteps}>
            {THEORY_MAP_STEPS.map(step => (
              <li key={step.label}>
                <a href={step.href} className={styles.theoryMapStep}>
                  <span className={styles.theoryMapStage}>{step.stage}</span>
                  <strong>{step.label}</strong>
                  <span className={styles.theoryMapNote}>{step.note}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.lectureOverview}>
          <PublicLectureIndex series="reading" openFirstChapter linkSingleLectures />
          <div className={styles.diagramExample}>
            <StudyDiagram id="learn-yin-yang-example" diagram={foundationDiagrams["lecture-yinyang-2"]} />
            <Link href={readingPartHref("lecture-yinyang-2")} className="ui-text-link">
              講義で陰陽の比べ方を読む<ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="oriental-reading" className="space-y-4">
        <h2 id="oriental-reading" className="reader-section-title">図解記事</h2>
        <ul className="page-link-grid">
          {FEATURED_ARTICLES.map(({ id, icon: Icon, summary }) => {
            const article = articles.find(candidate => candidate.id === id);
            if (!article) return null;
            return (
              <li key={article.id}>
                <Link href={`/articles/${article.id}`} className={`page-link-card ${styles.articleCard}`}>
                  <span className={styles.articleIcon}><Icon size={20} aria-hidden="true" /></span>
                  <span>
                    <strong>{article.title}</strong>
                    <span className="learning-article-summary">{summary}</span>
                  </span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/articles" className="ui-text-link">図解記事を一覧で見る<ArrowRight aria-hidden="true" /></Link>
          <Link href={ACUPUNCTURE_GUIDE.href} className="ui-text-link">{ACUPUNCTURE_GUIDE.label}<ArrowRight aria-hidden="true" /></Link>
          <Link href={ACUPUNCTURE_RESEARCH.href} className="ui-text-link">{ACUPUNCTURE_RESEARCH.title}<ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section id={LEARNING_COURSES_SECTION_ID} aria-labelledby="learning-course-title" className="scroll-mt-28 space-y-3">
        <h2 id="learning-course-title" className="reader-section-title">学習コース</h2>
        <p>テーマを一つ選び、節ごとの確認問題に取り組みながら進めます。</p>
        <ul className="page-link-grid">
          {LEARNING_COURSES.map(course => (
            <li key={course.slug}>
              <Link href={`/learn/courses/${course.slug}`} className="ui-text-link">
                {course.title}（{course.steps.length}ステップ）<ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.resources}>
        <nav aria-label="学んだことを確かめる" className="page-actions">
          <Link href="/clinical" className="page-secondary-action">臨床演習へ進む</Link>
        </nav>

        <nav aria-label="東洋医学を詳しく調べる" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/diagnosis" className="ui-text-link">気血水の体質チェック（学習用）</Link>
          <Link href="/glossary" className="ui-text-link">用語集</Link>
          <Link href="/library" className="ui-text-link">古典・論文</Link>
          <Link href="/editorial-policy" className="ui-text-link">出典の確認方法と監修状況</Link>
          <Link href="/curriculum" className="ui-text-link">講義・読み物・演習の全目次<ArrowRight aria-hidden="true" /></Link>
        </nav>
      </div>
    </div>
  );
}
