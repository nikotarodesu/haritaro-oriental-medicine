import type { Metadata } from "next";
import Link from "next/link";
import SimulationPlayer from "./SimulationPlayer";
import styles from "./simulation.module.css";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const path = "/clinical/simulation";
const title = seriesPageTitle("鍼灸の臨床シミュレーションゲーム｜問診・証立て・配穴の練習", "practice");
const description = "鍼灸学生・鍼灸師向けの東洋医学学習ゲーム。架空の患者さんの経過を追い、問診・舌診・脈診から証立てと配穴までを練習できます。18種類の証と60のツボが登場。登録不要で、見習いの90日間から独立開業後まで遊べます。";
const guide = [
  ["初めてでも遊べますか？", "登録は不要です。「院長と一緒に診察する」から始めましょう。最初の院長との練習では、間違えてもハートが減りません。証を選ぶときは「証の手引き」、ツボを選ぶときは「院長のヒント」を開けます。"],
  ["どんな練習ができますか？", "問診と舌診・脈診などの観察で手がかりを集め、体の状態を表す「証」とその根拠を選びます。ゲーム内でツボを3〜5点選び、鍼か灸かを選択。患者さんの反応を確かめ、追加の要否や施術を見送る判断も練習します。結果画面で見立てと配穴の評価を振り返れます。"],
  ["90日間で何が変わりますか？", "再来院した患者さんの訴えを前回のカルテと比べます。30日目からは、中心となる主証と、背景にある兼証を見分ける複合症例も登場します。90日間を終えて独立開業した後も、期限なく遊べます。物語の完了とは別に、4つの試験の合格で修業認定を受けられます。未合格の試験は追試できます。"],
  ["途中で閉じても続けられますか？", "成績とカルテはこのブラウザに保存されます。本編の問診・観察・証立て・施術確定前では「保存して拠点へ」を選び、拠点の「続きから再開」から戻れます。途中保存は手動です。再開後も、閉じる前にもう一度保存してください。保存できない場合はゲーム内に案内が出ます。端末やブラウザの変更、サイトデータの削除で記録は引き継がれません。"],
];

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
    teaches: ["問診", "舌診", "脈診", "証立て", "配穴"],
    audience: { "@type": "Audience", audienceType: "鍼灸学生・鍼灸師" },
    mainEntity: {
      "@type": "VideoGame",
      "@id": `${SITE_ORIGIN}${path}#game`,
      name: "鍼灸の臨床シミュレーションゲーム",
      url: `${SITE_ORIGIN}${path}`,
      description,
      inLanguage: "ja",
      gamePlatform: "Webブラウザ",
      genre: "教育シミュレーション",
    },
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[path] ?? "2026-12-16",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };

  return (
    <article className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/clinical", name: "臨床演習" }, { href: path, name: "臨床シミュレーション" }]} />
      <SimulationPlayer />
      <section className={styles.note} aria-labelledby="play-guide">
        <h2 id="play-guide">鍼灸の臨床シミュレーションの遊び方</h2>
        <p>鍼灸学生・鍼灸師が、架空の患者さんを通して東洋医学の考え方を練習できるブラウザゲームです。18種類の証と60のツボが登場します。拠点の「カルテ」では、日付を進めずに復習できます。</p>
        {guide.map(([question, answer]) => (
          <details key={question} id={question === "途中で閉じても続けられますか？" ? "game-save" : undefined} className="scroll-mt-28">
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
        <p>得点や患者さんの反応はゲーム内の設定です。実際の診断や施術の判断には使えません。</p>
      </section>
      <nav className={styles.links} aria-label="関連する演習">
        <Link href="/clinical">臨床演習に戻る</Link>
        <Link href="/simulator">弁証を練習する</Link>
        <Link href="/practice/haiketsu">配穴を練習する</Link>
        <Link href="/cases#case-catalog">模擬症例を読む</Link>
      </nav>
    </article>
  );
}
