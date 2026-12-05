import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle, SITE_AUTHOR } from "@/config/seo";
import { ATLAS_READABILITY_REVISED_AT, PAGE_REVISIONS } from "@/config/contentUpdates";
import { getTraditionalSymptom, TRADITIONAL_SYMPTOMS, TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import styles from "../symptom-atlas.module.css";

type Props = { params: Promise<{ symptom: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TRADITIONAL_SYMPTOMS.map(({ slug }) => ({ symptom: slug }));
}

async function symptomFromParams(params: Props["params"]) {
  const { symptom: slug } = await params;
  const symptom = getTraditionalSymptom(slug);
  if (!symptom) notFound();
  return symptom;
}

function pageCopy(label: string) {
  const heading = `「${label}」の記載があるツボ`;
  const description = `伝統資料に「${label}」とともに記されたツボを紹介します。各ツボの部位と記載の出典を確認できます。`;
  return { heading, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { label, href } = await symptomFromParams(params);
  const { heading, description } = pageCopy(label);
  const title = seriesPageTitle(heading, "dictionary");
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: href },
    ...pageSocialMetadata(title, description, href),
  };
}

const urgentSymptoms: Readonly<Partial<Record<string, string>>> = {
  "胸のつかえ": "急に息が苦しくなったり、胸の中央を締め付けるような痛みが2〜3分続いたりするときは、119番に連絡してください。",
  "嘔吐": "血を吐いたときは、119番に連絡してください。",
};

export default async function TsuboSymptomPage({ params }: Props) {
  const { label, href, points } = await symptomFromParams(params);
  const { heading, description } = pageCopy(label);
  const urgent = urgentSymptoms[label];
  const pointLinks = points.map(({ href, name }) => ({ href, name }));
  const bodyParts = [...new Set(points.map(({ bodyPart }) => bodyPart))];
  const revisedAt = PAGE_REVISIONS[href] && PAGE_REVISIONS[href] > ATLAS_READABILITY_REVISED_AT ? PAGE_REVISIONS[href] : ATLAS_READABILITY_REVISED_AT;
  return (
    <article className={`page-layout atlas-page ${styles.page}`}>
      <PageBreadcrumb items={[
        { href: "/tsubo", name: "ツボ図鑑" },
        { href: TSUBO_SYMPTOM_INDEX_PATH, name: TSUBO_SYMPTOM_INDEX_TITLE },
        { href, name: label },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(href, heading, description, heading, pointLinks, { author: SITE_AUTHOR, dateModified: revisedAt }) }} />
      <header className={styles.heading}>
        <h1>{heading}</h1>
        <p>伝統資料に記載されているのは{points.length}穴です。</p>
        <p>このページは、伝統資料に「{label}」とともに記されたツボを、出典とあわせて紹介するものです。記載があることは、そのツボが症状に効くことを示すものではありません。各ツボの場所は、部位（{bodyParts.join("、")}）ごとに、それぞれの図鑑ページで図と目印から確認できます。</p>
      </header>
      {urgent && (
        <aside className="atlas-caution-priority" aria-label="受診を急ぐ症状">
          <p>{urgent}</p>
          <a className="atlas-source-link" href="https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html">厚生労働省「こんな時は迷わず119へ」</a>
        </aside>
      )}
      <ul className={styles.results} aria-label="該当するツボ" role="list">
        {points.map(({ code, name, kana, bodyPart, location, href, source }) => (
          <li key={code} className={styles.result}>
            <Link href={href} prefetch={false} className={styles.point}>
              <span>
                <strong>{name}</strong> <small>{kana}・{code}</small>
                <span className={styles.pointRegion}>{bodyPart}：{location}</span>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </Link>
            <details className={styles.sourceDetails}>
              <summary aria-label={`${name}の出典`}>出典</summary>
              <a href={source.url} className={`atlas-source-link ${styles.source}`}>{source.label}</a>
            </details>
          </li>
        ))}
      </ul>
      <section aria-labelledby="tsubo-symptom-guide-connection">
        <h2 id="tsubo-symptom-guide-connection">今の症状が気になるときは</h2>
        <p>このページは伝統資料の記載をたどるための索引です。今ある症状について、受診を急ぐ目安や医療機関に相談する目安を知りたいときは、症状別ガイドで確認してください。ツボの記載と、受診の目安は、別の目的の情報です。</p>
        <p><Link href="/symptoms" className="atlas-text-action">症状別ガイドで受診の目安を調べる</Link></p>
      </section>
      <nav className={styles.continue} aria-label="関連する検索とガイド">
        <Link href={TSUBO_SYMPTOM_INDEX_PATH} className="atlas-text-action">伝統資料の症状別索引に戻る</Link>
        <Link href="/symptoms" className="atlas-text-action">受診の目安を調べる</Link>
      </nav>
      <AuthorSupervisorCard revisedAt={revisedAt} />
    </article>
  );
}
