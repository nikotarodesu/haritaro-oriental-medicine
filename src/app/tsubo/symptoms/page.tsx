import type { Metadata } from "next";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle, SITE_AUTHOR } from "@/config/seo";
import { ATLAS_READABILITY_REVISED_AT, PAGE_REVISIONS } from "@/config/contentUpdates";
import { CONSOLIDATED_SYMPTOMS, TRADITIONAL_SYMPTOMS, TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import SymptomDirectory from "./SymptomDirectory";
import SymptomIndexNotice from "./SymptomIndexNotice";
import ConsolidatedSymptoms from "./ConsolidatedSymptoms";
import styles from "./symptom-atlas.module.css";

const title = seriesPageTitle(TSUBO_SYMPTOM_INDEX_TITLE, "dictionary");
const description = "症状名を選ぶと、伝統資料でその症状とともに挙げられたツボと、記載の出典を確認できます。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: TSUBO_SYMPTOM_INDEX_PATH },
  ...pageSocialMetadata(title, description, TSUBO_SYMPTOM_INDEX_PATH),
};

export default function TsuboSymptomIndexPage() {
  return (
    <article className={`page-layout atlas-page ${styles.page}`}>
      <PageBreadcrumb items={[
        { href: "/tsubo", name: "ツボ図鑑" },
        { href: TSUBO_SYMPTOM_INDEX_PATH, name: TSUBO_SYMPTOM_INDEX_TITLE },
      ]} />
      <header className={styles.heading}>
        <h1>{TSUBO_SYMPTOM_INDEX_TITLE}</h1>
        <p>{description}</p>
      </header>
      <SymptomIndexNotice href="/symptoms" linkText="今の症状で困っている方は、症状別ガイド（受診の目安）へ" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE, description, "伝統資料に記載された症状",
        TRADITIONAL_SYMPTOMS.map(({ href, label }) => ({ href, name: label })),
        { author: SITE_AUTHOR, dateModified: PAGE_REVISIONS[TSUBO_SYMPTOM_INDEX_PATH] ?? ATLAS_READABILITY_REVISED_AT },
      ) }} />
      <SymptomDirectory entries={TRADITIONAL_SYMPTOMS.map(({ slug, label, href, points }) => ({ slug, label, href, count: points.length }))} />
      <ConsolidatedSymptoms symptoms={CONSOLIDATED_SYMPTOMS.map(({ slug, label, points }) => ({ slug, label, point: points[0] }))} />
    </article>
  );
}
