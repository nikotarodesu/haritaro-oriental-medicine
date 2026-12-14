import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Droplets, Network, Scale } from "lucide-react";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import CourseMiniCase from "@/components/learning/CourseMiniCase";
import { COURSE_MINI_CASES } from "@/data/courseMiniCases";
import PageIntro from "@/components/design/PageIntro";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { getArticlePreviews } from "@/data/articleData";
import { readingUnits } from "@/data/publicLectures/readingUnits";
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH } from "@/config/acupunctureLearning";
import styles from "./learning-entry.module.css";

const heading = "東洋医学の講義";
const title = seriesPageTitle(`${heading}｜全${readingUnits.length}講と要点まとめ`, "reading");
const introduction = "夕方の疲れ、眠り、食事。身近な例から、東洋医学の見方を少しずつ学ぶ全16講です。1講ごとに、要点まとめと確認問題があります。";
const description = introduction;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/learn" },
  ...pageSocialMetadata(title, description, "/learn"),
};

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
        <PageIntro title={heading} description={introduction} art="study" compact />
        <PublicReadingStart firstHref={readingUnits[0].href} className="reading-start" />
        <p>
          <Link href={ACUPUNCTURE_GUIDE.href} className="ui-text-link">初めての方は「{ACUPUNCTURE_GUIDE.label}」から<ArrowRight aria-hidden="true" /></Link>
        </p>
      </div>

      <section id="learn-courses-heading" aria-labelledby="reading-topics" className={styles.contents}>
        <h2 id="reading-topics" className="reader-section-title"><span id="learning-path-title" className={styles.contentsAnchor} aria-hidden="true" />講義の目次</h2>
        <PublicLectureIndex series="reading" />
      </section>

      <section aria-labelledby="exercise-topics" className={styles.contents}>
        <h2 id="exercise-topics" className="reader-section-title">演習の目次</h2>
        <PublicLectureIndex separateChapterAnchors excludeHrefs={readingUnits.map(unit => unit.href)} />
      </section>

      <section aria-labelledby="mini-case-topics" className={styles.contents}>
        <h2 id="mini-case-topics" className="reader-section-title">ミニケース</h2>
        {Object.keys(COURSE_MINI_CASES).map(seriesId => (
          <HashTargetDetails key={seriesId} className="reader-contents"
            summary={<><span>{COURSE_MINI_CASES[seriesId].title}</span><ChevronDown aria-hidden="true" /></>}>
            <CourseMiniCase seriesId={seriesId} headingLevel={3} />
          </HashTargetDetails>
        ))}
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

      <div className={styles.resources}>
        <nav aria-label="学んだことを確かめる" className="page-actions">
          <Link href="/clinical" className="page-secondary-action">臨床演習へ進む</Link>
        </nav>

        <nav aria-label="東洋医学を詳しく調べる" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/diagnosis" className="ui-text-link">気血水の体質チェック（学習用）</Link>
          <Link href="/glossary" className="ui-text-link">用語集</Link>
          <Link href="/library" className="ui-text-link">古典・論文</Link>
          <Link href="/research" className="ui-text-link">研究アーカイブ（新しい研究の紹介）</Link>
          <Link href="/editorial-policy" className="ui-text-link">出典の確認方法と監修状況</Link>
        </nav>
      </div>
    </div>
  );
}
