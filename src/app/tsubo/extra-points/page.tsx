import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { EXTRA_POINTS, EXTRA_POINTS_PATH, EXTRA_POINTS_REVISED_AT, EXTRA_POINTS_WHO_NOMENCLATURE, EXTRA_POINTS_CHINA_STANDARD_GUIDE } from "@/data/tsubo/extraPoints";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import ExtraPointDiagram from "./ExtraPointDiagram";
import styles from "./extra-points.module.css";

const title = "奇穴の図鑑";
const pageTitle = seriesPageTitle("奇穴の図鑑｜印堂・太陽の場所", "dictionary");
const description = `眉間の印堂（EX-HN3）と、こめかみの太陽（EX-HN5）の${EXTRA_POINTS.length}穴を収録。顔の図で位置を確かめ、奇穴の名称と規格による分類の違いを調べられます。`;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  ...pageSocialMetadata(pageTitle, description, EXTRA_POINTS_PATH),
  alternates: { canonical: EXTRA_POINTS_PATH },
};

export default function ExtraPointsIndex() {
  const schema = collectionPageJsonLd(EXTRA_POINTS_PATH, title, description, "収録した奇穴", EXTRA_POINTS, {
    dateModified: EXTRA_POINTS_REVISED_AT,
    citations: [
      { name: "WHOの国際鍼灸名称案（1991年、3.5節）", url: EXTRA_POINTS_WHO_NOMENCLATURE + "#page=20" },
      { name: "中国国家規格 GB/T 40997—2021 の解説", url: EXTRA_POINTS_CHINA_STANDARD_GUIDE },
    ],
  });
  return (
    <div className={`page-layout atlas-page ${styles.page}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <header className={styles.header}>
        <PageBreadcrumb items={[{ href: "/tsubo", name: "はり太郎のツボ図鑑" }, { href: EXTRA_POINTS_PATH, name: title }]} />
        <h1>{title}</h1>
        <p>奇穴（きけつ）は、十四経脈の経穴とは別に名前と位置が伝えられてきたツボです。標準361経穴とは分け、現在は印堂・太陽の{EXTRA_POINTS.length}穴を掲載しています。</p>
        <Link href={KEY_POINT_TYPES_GUIDE} className="atlas-text-action">標準経穴とツボの分類を読む<ArrowRight size={16} aria-hidden="true" /></Link>
      </header>
      <details className="atlas-disclosure">
        <summary>収録範囲と出典</summary>
        <p><a className="atlas-source-link" href={EXTRA_POINTS_WHO_NOMENCLATURE + "#page=20"}>WHOの国際鍼灸名称案（1991年）</a>は奇穴を48項目、<a className="atlas-source-link" href={EXTRA_POINTS_CHINA_STANDARD_GUIDE}>中国の国家規格 GB/T 40997—2021</a>は常用の経外奇穴を51項目掲載しています。どちらも選定リストで、歴史上の奇穴すべてを数えたものではありません。</p>
        <p>この図鑑はWHO名称案のコードを基本とし、同じツボでも分類が異なる場合は併記します。印堂は中国の別規格では督脈（GV24+）です。</p>
      </details>
      <section aria-labelledby="extra-points-heading">
        <h2 id="extra-points-heading" className={styles.sectionTitle}>顔の奇穴</h2>
        <ul className={styles.cards}>
          {EXTRA_POINTS.map(point => (
            <li key={point.slug}>
              <Link href={point.href} className={styles.pointCard}>
                <div className={styles.thumbnail}><ExtraPointDiagram point={point} decorative /></div>
                <div className={styles.cardCopy}>
                  <span className={styles.code}>{point.code}</span>
                  <h3>{point.name}<small>{point.kana}</small></h3>
                  <p>{point.position}</p>
                  <ArrowRight className={styles.cardArrow} size={19} aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link className="atlas-text-action" href="/tsubo">361経穴の図鑑へ<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
  );
}
