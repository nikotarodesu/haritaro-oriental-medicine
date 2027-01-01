import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import ArticleCover from "@/components/articles/ArticleCover";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import CourseMiniCase from "@/components/learning/CourseMiniCase";
import { COURSE_MINI_CASES } from "@/data/courseMiniCases";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { getArticlePreviews } from "@/data/articleData";
import { readingPartHref, readingUnits } from "@/data/publicLectures/readingUnits";
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH } from "@/config/acupunctureLearning";
import styles from "./learning-entry.module.css";

const heading = "東洋医学の講義";
const title = seriesPageTitle(`東洋医学の入門講座｜陰陽・五行から問診まで全${readingUnits.length}講`, "reading");
const introduction = "眠りや食事、夕方の疲れを例に、陰陽・五行の基礎から問診までを学びます。各講に要点まとめと確認問題があります。";
const minutes = readingUnits.map(unit => unit.minutes);
const description = `全${readingUnits.length}講。${introduction}`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/learn" },
  ...pageSocialMetadata(title, description, "/learn"),
};

const FEATURED_ARTICLES = [
  { id: "science-of-yinyang-gogyo", summary: "陰陽で何を比べるか、五行でどう分けるか。" },
  { id: "science-of-qi-blood-fluid", summary: "気・血・津液の意味と、古典での使い分け。" },
  { id: "science-of-meridians-network", summary: "経絡の走り方と、神経・筋膜の研究で調べたこと。" },
] as const;

function FiveElementsPlate() {
  const elements = ["木", "火", "土", "金", "水"];
  return (
    <Link className={styles.plate} href={readingPartHref("lecture-wuxing-3")} aria-label="五行の相生を読む。木・火・土・金・水の順に巡って木に戻る">
      <svg viewBox="-140 -140 280 280" width="280" height="280" aria-hidden="true" fill="none" stroke="currentColor">
        <circle r="130" strokeWidth=".65" opacity=".3" />
        <circle r="125" strokeDasharray="1 4" opacity=".3" />
        <circle r="58" strokeWidth=".75" opacity=".32" />
        <circle r="54" strokeWidth=".75" opacity=".32" />
        <circle r="45" fill="var(--bg-card)" />
        <path d="M0-45A45 45 0 0 1 0 45A22.5 22.5 0 0 1 0 0A22.5 22.5 0 0 0 0-45Z" fill="currentColor" />
        <circle cy="-22.5" r="6.5" fill="currentColor" />
        <circle cy="22.5" r="6.5" fill="var(--bg-card)" stroke="none" />
        {elements.map((element, index) => (
          <g key={element} transform={`rotate(${72 * index})`}>
            <path d="M29-90.5A95 95 0 0 1 77-55.5" strokeWidth="1.5" />
            <path d="M48-81.5L61-73 47-75.5 52-77Z" fill="currentColor" stroke="none" />
            <g transform={`translate(0 -95) rotate(${-72 * index})`}>
              <circle r="23.5" strokeWidth="1.3" />
              <circle r="20" strokeWidth=".7" opacity=".5" />
              <text dominantBaseline="central" textAnchor="middle" fontSize="22" stroke="none" fill="currentColor">{element}</text>
            </g>
          </g>
        ))}
      </svg>
      <span>五行の相生を読む<ArrowRight size={15} aria-hidden="true" /></span>
    </Link>
  );
}

export default function LearnGuidePage() {
  const articles = getArticlePreviews(FEATURED_ARTICLES.map(({ id }) => id));

  return (
    <div className={`page-layout learning-guide ${styles.entry}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/learn", heading, description, "講義の目次",
        readingUnits.map(({ href, title }) => ({ href, name: title })),
      ) }} />
      <header className={styles.opening}>
        <div className={styles.title}>
          <p>全{readingUnits.length}講<span>1講 約{Math.min(...minutes)}〜{Math.max(...minutes)}分</span></p>
          <h1>{heading}</h1>
        </div>
        <p className={styles.intro}>{introduction}</p>
        <div className={styles.actions}>
          <PublicReadingStart firstHref={readingUnits[0].href} className="reading-start" />
          <div className="flex flex-wrap gap-x-6">
            <Link href="#reading-topics" className="ui-text-link">全{readingUnits.length}講から選ぶ<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/learn/essentials" prefetch={false} className="ui-text-link">要点を図で見る<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
        <FiveElementsPlate />
      </header>

      <section id="learn-courses-heading" aria-labelledby="reading-topics" className={styles.contents}>
        <h2 id="reading-topics" className="reader-section-title"><span id="learning-path-title" className={styles.contentsAnchor} aria-hidden="true" />講義の目次</h2>
        <PublicLectureIndex series="reading" showTopics />
      </section>

      <nav aria-label="学んだことを確かめる" className={styles.next}>
        <Link href="/learn/review" className={styles.clinical}>確認問題・復習<ArrowRight size={17} aria-hidden="true" /></Link>
        <Link href="/clinical" className={styles.clinical}>症例・ゲームで練習<ArrowRight size={17} aria-hidden="true" /></Link>
      </nav>
      <HashTargetDetails className={styles.more} summary={<><span>図解記事・文献・関連演習</span><ChevronDown size={18} aria-hidden="true" /></>}>
        <div className={styles.moreContents}>
          <section aria-labelledby="oriental-reading" className={styles.contents}>
            <h2 id="oriental-reading" className="reader-section-title">図解記事</h2>
            <div>
              <ul className={styles.articles}>
                {FEATURED_ARTICLES.map(({ id, summary }) => {
                  const article = articles.find(candidate => candidate.id === id);
                  if (!article) return null;
                  return (
                    <li key={article.id}>
                      <Link href={`/articles/${article.id}`} className={styles.article}>
                        <ArticleCover articleId={id} className={styles.cover} />
                        <span>
                          <strong>{article.title}</strong>
                          <span className="learning-article-summary">{summary}</span>
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <nav aria-label="関連する読み物" className={styles.links}>
                <Link href="/learn/essentials" className="ui-text-link">図で要点を振り返る<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link href="/articles" className="ui-text-link">図解記事を一覧で見る<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link href={ACUPUNCTURE_GUIDE.href} className="ui-text-link">{ACUPUNCTURE_GUIDE.label}<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link href={ACUPUNCTURE_RESEARCH.href} className="ui-text-link">{ACUPUNCTURE_RESEARCH.title}<ArrowRight size={16} aria-hidden="true" /></Link>
              </nav>
            </div>
          </section>

          <div className={styles.resources}>
            <nav aria-label="東洋医学を詳しく調べる" className={styles.links}>
              <Link href="/diagnosis" className="ui-text-link">気血水の体質チェック（学習用）</Link>
              <Link href="/glossary" className="ui-text-link">用語集</Link>
              <Link href="/library" className="ui-text-link">古典・論文</Link>
              <Link href="/editorial-policy" className="ui-text-link">出典の確認方法と監修状況</Link>
            </nav>
          </div>
          <section aria-labelledby="exercise-topics" className={styles.contents}>
            <h2 id="exercise-topics" className="reader-section-title">講義別の関連演習</h2>
            <PublicLectureIndex separateChapterAnchors excludeHrefs={readingUnits.map(unit => unit.href)} />
          </section>

          <section aria-labelledby="mini-case-topics" className={styles.contents}>
            <h2 id="mini-case-topics" className="reader-section-title">ミニケース</h2>
            <div className={styles.cases}>
              {Object.keys(COURSE_MINI_CASES).map(seriesId => (
                <HashTargetDetails key={seriesId} className="reader-contents"
                  summary={<><span>{COURSE_MINI_CASES[seriesId].title}</span><ChevronDown aria-hidden="true" /></>}>
                  <CourseMiniCase seriesId={seriesId} headingLevel={3} />
                </HashTargetDetails>
              ))}
            </div>
          </section>
        </div>
      </HashTargetDetails>
    </div>
  );
}
