import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUp } from "lucide-react";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { EXTRA_POINTS, EXTRA_POINTS_PATH, EXTRA_POINTS_REVISED_AT, EXTRA_POINTS_WHO_NOMENCLATURE, EXTRA_POINTS_CHINA_STANDARD_GUIDE } from "@/data/tsubo/extraPoints";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import ExtraPointDiagram from "./ExtraPointDiagram";
import styles from "./extra-points.module.css";

const title = "奇穴の図鑑";
const pageTitle = seriesPageTitle(`奇穴の図鑑｜WHO名称案の${EXTRA_POINTS.length}項目を部位から探す`, "dictionary");
const description = `印堂・太陽・四神聡・内膝眼など、WHOの名称案（1991年）にある奇穴${EXTRA_POINTS.length}項目の一覧です。頭・首から脚・足まで、部位ごとに読み方、EXコード、位置図と目印を確認できます。`;

// Keep the atlas' numeric order within each WHO region.
const regions = [
  { prefix: "EX-HN", label: "頭・首" },
  { prefix: "EX-CA", label: "胸・腹" },
  { prefix: "EX-B", label: "背・腰" },
  { prefix: "EX-UE", label: "腕・手" },
  { prefix: "EX-LE", label: "脚・足" },
].map(({ prefix, label }) => ({
  id: prefix.toLowerCase(),
  label,
  points: EXTRA_POINTS.filter(point => point.code.startsWith(prefix)),
}));

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  ...pageSocialMetadata(pageTitle, description, EXTRA_POINTS_PATH),
  alternates: { canonical: EXTRA_POINTS_PATH },
};

export default function ExtraPointsIndex() {
  const schema = collectionPageJsonLd(EXTRA_POINTS_PATH, title, description, "収録した奇穴", regions.flatMap(region => region.points), {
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
        <p>奇穴（きけつ）は、標準361経穴とは別に扱うツボです。WHOの名称案にある全{EXTRA_POINTS.length}項目を、部位から探せます。</p>
        <nav id="extra-points-heading" tabIndex={-1} aria-label="奇穴を部位から探す" className={`atlas-target ${styles.regionNav}`}>
          {regions.map(({ id, label, points }) => (
            <a key={id} href={`#${id}`}>{label}<small>{points.length}項目</small></a>
          ))}
        </nav>
        <details className={`atlas-disclosure ${styles.scope}`}>
          <summary>収録範囲と出典</summary>
          <p><a className="atlas-source-link" href={EXTRA_POINTS_WHO_NOMENCLATURE + "#page=20"}>WHOの国際鍼灸名称案（1991年、3.5節）</a>が選んだ48項目を収録しています。たとえば四神聡は頭頂の4か所をまとめて1項目と数えます。歴史上の奇穴をすべて数えたものではありません。</p>
          <p>この図鑑では名称とコードをWHOの案に合わせ、位置の出典は各ページの「位置の資料」に示しています。名称案は治療効果を示すものではありません。</p>
          <p><a className="atlas-source-link" href={EXTRA_POINTS_CHINA_STANDARD_GUIDE}>中国の国家規格 GB/T 40997—2021</a>は、常用の経外奇穴を51項目選んでいます。たとえば印堂は、WHOの名称案では奇穴（EX-HN3）、中国の別規格では督脈（GV24+）です。金津と玉液はWHOの案では別項目、中国国家規格では一項にまとめています。</p>
          <Link href={KEY_POINT_TYPES_GUIDE} className="atlas-text-action">標準経穴とツボの分類を読む<ArrowRight size={16} aria-hidden="true" /></Link>
        </details>
      </header>
      {regions.map(({ id, label, points }) => (
        <section key={id} id={id} tabIndex={-1} className={`atlas-target ${styles.region}`} aria-labelledby={`${id}-heading`}>
          <div className={styles.regionHeading}>
            <h2 id={`${id}-heading`} className={styles.sectionTitle}>{label}の奇穴</h2>
            <a className="atlas-text-action" href="#extra-points-heading">部位一覧へ<ArrowUp size={15} aria-hidden="true" /></a>
          </div>
          <ul className={styles.cards}>
            {points.map(point => (
              <li key={point.slug}>
                <Link href={point.href} prefetch={false} className={styles.pointCard}>
                  <div className={styles.thumbnail}><ExtraPointDiagram point={point} decorative /></div>
                  <div className={styles.cardCopy}>
                    <span className={styles.code}>{point.code}</span>
                    <h3>{point.name}<small>{point.kana}</small></h3>
                    <p>{point.position}</p>
                  </div>
                  <ArrowRight className={styles.cardArrow} size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link className="atlas-text-action" href="/tsubo">361経穴の図鑑へ<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
  );
}
