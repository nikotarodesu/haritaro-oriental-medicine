import type { Metadata } from "next";
import Link from "next/link";
import SimulationPlayer from "./SimulationPlayer";
import styles from "./simulation.module.css";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const path = "/clinical/simulation";
const title = seriesPageTitle("東洋医学 臨床シミュレーション｜架空の患者を診る学習ゲーム", "practice");
const description = "鍼灸院の見習いとして5日間の物語を進める学習ゲーム。架空の患者さんの問診と観察から、証立てと配穴までを練習できます。登録は不要です。";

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
        <p>登録不要。成績や物語の進み具合はこのブラウザに保存します。診察の途中でページを離れると、その症例は最初からになります。</p>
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
