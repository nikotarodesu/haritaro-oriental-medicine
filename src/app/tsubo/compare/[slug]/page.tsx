import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import AtlasDictionaryReturnLink from "@/components/tsubo/AtlasDictionaryReturnLink";
import { ComparisonGuideFigure } from "@/components/tsubo/atlas/ComparisonGuideFigure";
import { SERIES } from "@/config/series";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { getAcupointByCode } from "@/data/tsubo";
import { NEARBY_COMPARISONS } from "@/data/tsubo/atlas/nearbyComparisons";
import { ATLAS_COMPARISON_GUIDES } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import { nearbyPracticeReview } from "@/data/tsubo/atlas/practiceReviews";
import { WHO_ATLAS_PDF, whoAtlasPages } from "@/data/tsubo/atlas/whoAtlasPages";
import { comparisonSelectionHref } from "../selection";
import styles from "./comparison-guide.module.css";
import PrintWorksheet from "./PrintWorksheet";
import CitationCopy from "@/components/common/CitationCopy";
import { regionSections } from "../../directorySections";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ATLAS_COMPARISON_GUIDES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = ATLAS_COMPARISON_GUIDES.find(entry => entry.slug === slug);
  if (!guide) return {};
  const title = seriesPageTitle(`${guide.title}｜ツボの位置を図で比較`, "dictionary");
  return {
    title,
    description: guide.description,
    alternates: { canonical: guide.href },
    ...pageSocialMetadata(title, guide.description, guide.href, true),
  };
}

export default async function ComparisonGuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = ATLAS_COMPARISON_GUIDES.find(entry => entry.slug === slug);
  if (!guide) notFound();
  const comparison = NEARBY_COMPARISONS.find(entry => entry.id === guide.id);
  if (!comparison) notFound();

  const points = comparison.points.flatMap(({ code }) => {
    const point = getAcupointByCode(code);
    return point ? [{ code, name: point.name, codeLabel: point.code }] : [];
  });
  const { pointNotes } = guide;
  const practice = guide.practice ? nearbyPracticeReview(comparison) : undefined;
  const sourcePoints = [
    ...points,
    ...[...(comparison.referenceCodes ?? []), ...(guide.referenceCode ? [guide.referenceCode] : [])].flatMap(code => {
      const point = getAcupointByCode(code);
      return point ? [{ code, name: point.name }] : [];
    }),
  ];
  const sources = [...new Set(sourcePoints.map(({ code }) => whoAtlasPages[code]))].map(page => ({
    url: `${WHO_ATLAS_PDF}#page=${page}`,
    name: `WHO標準経穴部位 p.${page - 9}（${sourcePoints.filter(({ code }) => whoAtlasPages[code] === page).map(({ name }) => name).join("・")}、PDF）`,
  }));
  const url = SITE_ORIGIN + guide.href;
  const citation = `${SITE_AUTHOR.name}「${guide.title}」ツボ図鑑（${guide.revisedAt}） ${url}`;
  const region = Object.values(regionSections).flat().find(([, codes]) =>
    points.every(point => codes.split(" ").includes(point.code))
  );
  const otherPoints = region?.[1].split(" ").flatMap(code => {
    const point = getAcupointByCode(code);
    return point && !sourcePoints.some(p => p.code === code) ? [point] : [];
  });
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        headline: guide.title,
        description: guide.description,
        inLanguage: "ja",
        author: SITE_AUTHOR,
        publisher: { "@id": SITE_ORIGIN + "/#organization" },
        dateModified: guide.revisedAt,
        citation: sources.map(source => ({ "@type": "CreativeWork", ...source })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SERIES.dictionary.name, item: SITE_ORIGIN + "/tsubo" },
          { "@type": "ListItem", position: 2, name: guide.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className={`page-layout atlas-page ${styles.guide}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={styles.header}>
        <nav className="atlas-breadcrumb" aria-label="パンくず">
          <AtlasDictionaryReturnLink>{SERIES.dictionary.name}</AtlasDictionaryReturnLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">ツボの比較</span>
        </nav>
        <h1>{guide.title}</h1>
      </header>

      <ComparisonGuideFigure comparison={comparison} guide={guide} />
      <section className={styles.worksheet} aria-label="印刷用の復習シート">
        <p>図を見て、位置を区別する目印を一つずつ書いてみましょう。</p>
        {points.map(point => <p className={styles.line} key={point.code}>{point.name}（{point.codeLabel}）</p>)}
        <p>図の基準　{sources.map(source => source.name).join("、")}</p>
        <p>作成・解説　{citation}</p>
      </section>
      {practice && <Link href={practice.href} className="atlas-text-action justify-self-start" prefetch={false}>図で位置を当てる（1問）</Link>}

      <section aria-labelledby="compared-points">
        <h2 id="compared-points" className="atlas-section-title">詳しい位置図</h2>
        <ul className={styles.points} data-point-count={points.length} role="list">
          {points.map(({ code, codeLabel, name }) => (
            <li key={code}>
              <Link href={`/tsubo/${code}#acupoint-location`} className={styles.pointLink} prefetch={false}>
                <span><strong>{name}</strong><small>{codeLabel}</small></span><ArrowRight size={16} aria-hidden="true" />
              </Link>
              {pointNotes?.[code] && <p>{pointNotes[code]}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.landmarks} aria-labelledby="comparison-landmarks">
        <h2 id="comparison-landmarks" className="atlas-section-title">{guide.landmarkHeading}</h2>
        <p>{guide.landmark}</p>
        {guide.note && <p>{guide.note}</p>}
        {guide.referenceCode === "gb21" && (
          <p>肩の上の<Link href="/tsubo/gb21#acupoint-location" className="atlas-text-action" prefetch={false}>肩井（GB21）</Link>は、首の第7頸椎の突起と肩峰の外端を結ぶ線の中点です。肩の外側のくぼみとは別の場所です。</p>
        )}
        {(guide.id === "forearm" || guide.id === "shin" || guide.id === "ankle") && <Link href="/tsubo/basics/bone-cun#bone-cun-table" className="atlas-text-action">寸の測り方を見る</Link>}
      </section>

      <nav className={styles.related} aria-labelledby="comparison-related">
        <h2 id="comparison-related" className="atlas-section-title">続けて比べる</h2>
        <ul role="list">
          <li><Link href={`${comparisonSelectionHref(points.map(({ code }) => code))}&section=facts#tsubo-compare-facts-title`} className="atlas-text-action" prefetch={false}>この{points.length}穴の注意点・経絡を比べる</Link></li>
          {ATLAS_COMPARISON_GUIDES.filter(({ id }) => id !== guide.id).map(({ href, title }) => (
            <li key={href}><Link href={href} className="atlas-text-action" prefetch={false}>{title}</Link></li>
          ))}
        </ul>
      </nav>

      <section className={styles.sources} aria-labelledby="comparison-sources">
        <h2 id="comparison-sources" className="atlas-section-title">位置の出典</h2>
        <ul>
          {sources.map(source => <li key={source.url}><a href={source.url} className="atlas-text-action">{source.name}</a></li>)}
        </ul>
        <p>図はWHOの位置基準をもとにした模式図です。</p>
        <details className="atlas-disclosure mt-3 print:hidden" id="study-sheet">
          <summary>復習シートを印刷・出典をコピー</summary>
          <div className="grid justify-items-start gap-3 py-3">
            <p>図と書き込み欄、出典を印刷できます。各ツボの目印を書き出し、図の丸を選んで答え合わせをしてください。</p>
            <PrintWorksheet />
            <CitationCopy label="比較図の出典をコピー" text={citation} />
            <Link className="atlas-text-action" href="/privacy#policy-section-7">図や文章の利用条件を確認する</Link>
          </div>
        </details>
      </section>
      {region && otherPoints && otherPoints.length > 0 && (
        <details className="atlas-disclosure print:hidden">
          <summary>{region[0]}のほかの経穴を探す</summary>
          <ul className="grid grid-cols-2 gap-x-2 py-2 sm:grid-cols-3">
            {otherPoints.map(point => <li key={point.code}>
              <Link href={`/tsubo/${point.codeLower}#acupoint-location`} className="atlas-text-action inline-flex min-h-11 items-center text-sm" prefetch={false}>
                {point.name}（{point.code}）
              </Link>
            </li>)}
          </ul>
        </details>
      )}
    </article>
  );
}
