import Link from "next/link";
import { ALL_ACUPOINTS, DETAILED_ACUPOINTS, MERIDIANS } from "@/data/tsubo";
import { ArrowRight, BookOpen, FlaskConical, Layers, ListFilter, MapPinned, Ruler, ShieldCheck } from "lucide-react";
import ClinicalPairsSection from "@/components/ClinicalPairsSection";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import PointPenPortrait, { hasPointPenPortrait } from "@/components/tsubo/PointPenPortrait";
import FeaturedAcupointPairs from "@/components/tsubo/FeaturedAcupointPairs";
import NearbyComparisonArtwork from "@/components/tsubo/atlas/NearbyComparisonArtwork";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import TsuboInteractiveClient from "@/components/tsubo/TsuboInteractiveClient";
import TsuboReviewEntry from "@/components/tsubo/TsuboReviewEntry";
import { SERIES } from "@/config/series";
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH } from "@/config/acupunctureLearning";
import { collectionPageJsonLd } from "@/config/seo";
import { ATLAS_STUDIES, getAtlasStudyPoint } from "@/data/tsubo/atlas/evidence";
import { ATLAS_LITERATURE_SEARCH_COUNTS, ATLAS_LITERATURE_SEARCH_DATE } from "@/data/tsubo/atlas/literatureSearch";
import { TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import { ACUPOINT_NAME_INDEX_PATH } from "@/data/tsubo/names/characterIndex";
import { EXTRA_POINTS, EXTRA_POINTS_PATH } from "@/data/tsubo/extraPoints";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import { ATLAS_COMPARISON_GUIDES } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import { NEARBY_COMPARISON_LINKS } from "@/data/tsubo/atlas/nearbyComparisonLinks";
import { comparisonSize, NEARBY_COMPARISONS } from "@/data/tsubo/atlas/nearbyComparisons";
import styles from "./atlas-index.module.css";
import AtlasPointIndexes from "./AtlasPointIndexes";
import { bodyMapChoices } from "./bodyMapChoices";

const flagshipCodes = ["li4", "st36", "lr3", "pc6", "sp6", "gv20", "lu7", "ki1", "bl23", "cv12", "gb20", "ht7"];
const flagshipPoints = flagshipCodes.map(code => ALL_ACUPOINTS.find(point => point.codeLower === code)).filter(point => !!point);
const anatomyCards = [
  { code: "pc6", structure: "手首から2寸" },
  { code: "pc5", structure: "手首から3寸" },
  { code: "pc4", structure: "手首から5寸" },
  { code: "li11", structure: "ひじの外側" },
  { code: "lu5", structure: "腱の親指側" },
  { code: "pc3", structure: "腱の小指側" },
  { code: "li4", structure: "中手骨と筋" },
  { code: "st36", structure: "すねの骨と筋" },
].flatMap(({ code, structure }) => {
  const point = ALL_ACUPOINTS.find(point => point.codeLower === code);
  return point && DETAILED_ACUPOINTS[code]?.crossSection ? [{ point, structure }] : [];
});
const featuredPoints = flagshipPoints.slice(0, 4);
const otherFlagshipPoints = flagshipPoints.slice(featuredPoints.length);
const studyGroups = [
  { label: "一つのツボへの刺激を比較した研究", studies: ATLAS_STUDIES.filter(study => study.kind === "point") },
  { label: "複数のツボを用いた研究", studies: ATLAS_STUDIES.filter(study => study.kind === "combination") },
];

const DESCRIPTION = `標準361経穴を名前・部位・経絡から探せるツボ図鑑です。体表図と断面模式図で位置や周囲の骨・筋を確認できます。奇穴はWHO名称案の${EXTRA_POINTS.length}項目を別の索引にまとめています。`;

export default function TsuboPage() {
  const guideLinks = (
    <nav aria-label="ツボ図鑑の資料とガイド" className="atlas-directory-actions atlas-directory-guides">
      <Link prefetch={false} href="/tsubo/basics" className="atlas-text-action">図鑑の読み方</Link>
      <Link prefetch={false} href={ACUPOINT_NAME_INDEX_PATH} className="atlas-text-action">漢字から探す</Link>
      <Link prefetch={false} href="/tsubo/basics/bone-cun" className="atlas-text-action"><Ruler size={17} aria-hidden="true" />寸の測り方</Link>
      <Link prefetch={false} href={ACUPUNCTURE_GUIDE.href} className="atlas-text-action"><BookOpen size={17} aria-hidden="true" />{ACUPUNCTURE_GUIDE.label}</Link>
    </nav>
  );
  const indexLinks = (
    <details className="atlas-disclosure dictionary-index-links">
      <summary>資料・ガイド</summary>
      <nav aria-label="ツボ図鑑の関連資料">
        <a href="#atlas-research-index" className="atlas-search-index-link">研究から探す</a>
        <Link prefetch={false} href="/symptoms" className="atlas-search-index-link">受診の目安を調べる</Link>
        <Link prefetch={false} href={KEY_POINT_TYPES_GUIDE} className="atlas-text-action"><ListFilter size={16} aria-hidden="true" />要穴の分類</Link>
        <Link prefetch={false} href={EXTRA_POINTS_PATH} className="atlas-text-action"><MapPinned size={16} aria-hidden="true" />奇穴の図鑑（{EXTRA_POINTS.length}項目）</Link>
      </nav>
    </details>
  );

  return (
    <div className={`page-layout atlas-page atlas-directory ${styles.index}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/tsubo", SERIES.dictionary.name, DESCRIPTION, "代表的なツボ",
        flagshipPoints.map(({ codeLower, name }) => ({ name, href: `/tsubo/${codeLower}` })),
      ) }} />
      <TsuboInteractiveClient bodyMapChoices={bodyMapChoices} indexLinks={indexLinks} heading={
        <header className={styles.header}>
          <p className="flex-wrap">
            {MERIDIANS.length}経脈<span>全{ALL_ACUPOINTS.length}穴</span>
            <Link href={EXTRA_POINTS_PATH} prefetch={false} className="atlas-source-link">奇穴{EXTRA_POINTS.length}項目</Link>
            <Link href="/tsubo/compare?empty=1" prefetch={false} className="atlas-source-link" aria-label="ツボを比較する">比較</Link>
          </p>
          <h1>{SERIES.dictionary.name}</h1>
          <p className={styles.intro}>361穴すべてを図解。運営は現役の鍼灸師のはり太郎です。</p>
        </header>
      } symptomSearch={
        <Link prefetch={false} href={TSUBO_SYMPTOM_INDEX_PATH} className="dictionary-comparison-link">
          <span>{TSUBO_SYMPTOM_INDEX_TITLE}</span><ArrowRight size={16} aria-hidden="true" />
        </Link>
      } featuredPoints={
        <nav aria-label="代表的なツボ" className={styles.featured}>
          <h2 className="topic-heading">代表的なツボ</h2>
          <ul>
            {featuredPoints.map(({ name, kana, code, codeLower }) => (
              <li key={code}>
                <Link href={`/tsubo/${codeLower}#acupoint-location`} prefetch={false}>
                  {hasPointPenPortrait(codeLower) && (
                    <PointPenPortrait code={codeLower} className={styles.portrait} sizes="(max-width: 760px) 64px, 92px" />
                  )}
                  <span className={styles.featureLabel}>
                    <small>{code}</small>
                    <strong>{name}</strong>
                    <span>{kana}</span>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      } nearbyComparisons={
        <section id="nearby-comparisons" tabIndex={-1} aria-labelledby="nearby-comparisons-title" className={`atlas-target ${styles.comparisonSection}`}>
          <h2 id="nearby-comparisons-title">近くのツボを同じ図で見る</h2>
          <Link href="/tsubo/compare?empty=1" prefetch={false} className="atlas-text-action">自分で2〜3穴を並べる</Link>
          <ul className={styles.comparisonGuides}>
            {ATLAS_COMPARISON_GUIDES.map(({ id, title, href, cardSummary }) => {
              const comparison = NEARBY_COMPARISONS.find(entry => entry.id === id);
              if (!comparison) return null;
              const { region, points, size = comparisonSize } = comparison;

              return (
                <li key={id}>
                  <Link href={href} prefetch={false} className={styles.comparisonGuide}>
                    <svg className={styles.comparisonPreview} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true" focusable="false">
                      <NearbyComparisonArtwork id={comparison.id} />
                      <g className="atlas-comparison-marker" data-selected="true">
                        {points.map(({ code, position: [x, y] }) => <circle key={code} cx={x} cy={y} r="8" />)}
                      </g>
                    </svg>
                    <span><small>{region}</small><strong>{title}</strong></span>
                    <ArrowRight size={16} aria-hidden="true" />
                    <span className={styles.comparisonCue}>{cardSummary}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <details className="atlas-disclosure dictionary-index-disclosure">
            <summary>ほかの部位の比較</summary>
            <ul className={styles.nearbyList}>
              {NEARBY_COMPARISON_LINKS.filter(({ guideHref }) => !guideHref).map(({ id, region, codes, names, href }) => (
                <li key={id}>
                  <Link href={href} prefetch={false} className={styles.nearbyRegion} aria-label={`${region}の比較図を開く`}>
                    <strong>{region}</strong>
                    <span>比較図</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <ul className={styles.nearbyPoints}>
                    {codes.map((code, index) => (
                      <li key={code}><Link href={`/tsubo/${code}#acupoint-location`} prefetch={false} className="atlas-index-point">{names[index]}</Link></li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </details>
        </section>
      } />

      <HashTargetDetails
        id="atlas-anatomy-index"
        className="atlas-disclosure atlas-target dictionary-index-disclosure"
        summary={<h2 id="atlas-anatomy-index-title"><Layers size={17} aria-hidden="true" />断面図から見る</h2>}
      >
        <div className={styles.anatomy}>
          <div className="atlas-directory-anatomy">
            <ul>
              {anatomyCards.map(({ point, structure }) => (
                <li key={point.code}>
                  {/* Use browser fragment navigation to reveal the nested disclosure on arrival. */}
                  <a href={`/tsubo/${point.codeLower}#acupoint-anatomy-diagram`}>
                    <span className="atlas-anatomy-card-title"><strong>{point.name}</strong><small>{point.code}</small></span>
                    <span>{structure}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </HashTargetDetails>

      <details className="atlas-disclosure atlas-region-index">
        <summary>ほかの代表的なツボ</summary>
        <ul className="flex flex-wrap gap-2 pb-3">
          {otherFlagshipPoints.map(({ name, code, codeLower }) => (
            <li key={code}><Link href={`/tsubo/${codeLower}#acupoint-location`} prefetch={false} className="atlas-index-point">{name}<span>{code}</span></Link></li>
          ))}
        </ul>
      </details>

      <HashTargetDetails id="atlas-research-index" className="atlas-disclosure atlas-target dictionary-index-disclosure" summary={<h2 id="atlas-research-index-title"><FlaskConical size={17} aria-hidden="true" />研究から探す</h2>}>
        <div className={styles.learning}>
        <Link prefetch={false} href={ACUPUNCTURE_RESEARCH.href} className="atlas-text-action">鍼灸の研究を読む</Link>
        {studyGroups.map(({ label, studies }) => (
          <details key={label} className="atlas-disclosure atlas-region-index">
            <summary>{label}（{studies.length}件）</summary>
            <ul className="atlas-research-index pb-3">
              {studies.map(study => {
                const point = getAtlasStudyPoint(study);
                return point ? <li key={study.id}><Link href={`/tsubo/${point}#${study.id}`} prefetch={false}>{study.topic}</Link></li> : null;
              })}
            </ul>
          </details>
        ))}
        <HashTargetDetails id="atlas-research-search" className="atlas-disclosure atlas-target" summary="文献の調べ方">
          <div className="atlas-study-details">
            <p>人を対象とした比較試験を取り上げ、どの群でどのツボを使い、何を測ったかを原著論文で確認しています。比較群だけで使ったツボや、候補に挙がっても使用人数が分からないツボは、各ページにその旨を記しています。</p>
            <p><time dateTime={ATLAS_LITERATURE_SEARCH_DATE}>{ATLAS_LITERATURE_SEARCH_DATE}</time> に、研究が未掲載だった{Object.keys(ATLAS_LITERATURE_SEARCH_COUNTS).length}穴を経穴名とコードで調べました。PubMedでは題名や抄録を、PubMed Centralでは本文の方法欄を検索しました。追加調査ではSciteで引用文献をたどりました。</p>
            <p><time dateTime="2026-11-23">2026-11-23</time> には、なお未掲載だった38穴を和名・ローマ字表記・コードで再検索し、結果が公表された論文から経穴を追加しました。</p>
            <ul className="atlas-source-links" aria-label="文献検索で使用したデータベース">
              <li><a href="https://pubmed.ncbi.nlm.nih.gov/help/">PubMedの検索方法</a></li>
              <li><a href="https://pmc.ncbi.nlm.nih.gov/about/userguide/">PubMed Centralの検索方法</a></li>
            </ul>
          </div>
        </HashTargetDetails>
        </div>
      </HashTargetDetails>

      <AtlasPointIndexes />

      <FeaturedAcupointPairs />

      <HashTargetDetails className="atlas-disclosure dictionary-index-disclosure" summary={<h2 id="dictionary-reading" className="atlas-target">学習ガイド・復習</h2>}>
        <div className={styles.learning}>
          {guideLinks}
          <PublicLectureIndex series="dictionary" />
          <TsuboReviewEntry placement="dictionary" />
          <nav className="dictionary-tools" aria-label="経穴の学習ツール">
            <Link prefetch={false} href="/kikei">奇経八脈<ArrowRight aria-hidden="true" size={16} /></Link>
          </nav>
          <ClinicalPairsSection />
        </div>
      </HashTargetDetails>

      <footer className="atlas-directory-policy" aria-labelledby="atlas-directory-policy-title">
        <h2 id="atlas-directory-policy-title">
          <ShieldCheck size={18} aria-hidden="true" />
          掲載範囲と参照資料
        </h2>
        <p>
          正経十二経脈・任脈・督脈の全361穴を収録しています。各ツボの「位置の資料」から、WHO標準経穴部位（2009年改訂再版）の該当ページを開けます。経穴の解説には『新版 東洋医学概論』『経絡経穴概論』も参照しています。
        </p>
        <p>
          断面図は骨や筋の位置関係を学ぶための模式図です。個人の診断や、鍼を刺す方向・深さの判断には使えません。
        </p>
      </footer>
    </div>
  );
}
