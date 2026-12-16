import type { Metadata } from "next";
import Link from "next/link";
import SimulationPlayer from "./SimulationPlayer";
import styles from "./simulation.module.css";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const path = "/clinical/simulation";
const title = seriesPageTitle("東洋医学 臨床シミュレーション｜架空の患者を診る学習ゲーム", "practice");
const description = "見習いから独立開業までの90日間を描く鍼灸の学習ゲーム。架空の患者さんの経過を追い、18種類の証や、主証と兼証を見分ける複合症例で問診・観察・証立て・配穴を練習。開業後も期限なく遊べます。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  ...pageSocialMetadata(title, description, path),
};

export default function ClinicalSimulationPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "LearningResource"],
    "@id": `${SITE_ORIGIN}${path}#webpage`,
    url: `${SITE_ORIGIN}${path}`,
    name: title,
    description,
    inLanguage: "ja",
    learningResourceType: "臨床シミュレーションゲーム",
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[path] ?? "2026-12-16",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };

  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/clinical", name: "臨床演習" }, { href: path, name: "臨床シミュレーション" }]} />
      <SimulationPlayer />
      <aside className={styles.note} aria-label="学習と保存について">
        <p>鍼灸学生・鍼灸師向けの架空症例です。得点や患者さんの反応はゲーム内の設定です。実際の診断や施術の判断には使えません。</p>
        <p>本編は90日間。18種類の証が登場し、30日目からは主証と兼証を見分ける複合症例も出てきます。拠点の「カルテ」では、日付を進めずに練習できます。</p>
        <p>開業後も期限なく遊べます。登録は不要です。成績とカルテはこのブラウザに保存され、診察中に離れるとその日の最初からになります。</p>
      </aside>
      <nav className={styles.links} aria-label="関連する演習">
        <Link href="/clinical">臨床演習に戻る</Link>
        <Link href="/simulator">弁証を練習する</Link>
        <Link href="/practice/haiketsu">配穴を練習する</Link>
        <Link href="/cases#case-catalog">模擬症例を読む</Link>
      </nav>
    </article>
  );
}
