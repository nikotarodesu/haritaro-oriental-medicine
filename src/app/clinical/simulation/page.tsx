import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Expand } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const path = "/clinical/simulation";
const title = seriesPageTitle("東洋医学 臨床シミュレーション｜架空の患者を診る学習ゲーム", "practice");
const description = "架空の患者を問診・四診・証立て・施術まで通して診る、物語形式の臨床シミュレーションゲームです。症例はすべて架空で、学習用に作られています。進行はお使いの端末に保存され、登録なしで遊べます。";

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
    <article className="page-layout page-layout--reading space-y-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/clinical", name: "臨床演習" }, { href: path, name: "臨床シミュレーション" }]} />
      <Link className="inline-flex min-h-11 items-center gap-2 text-sm page-muted" href="/clinical"><ArrowLeft aria-hidden="true" className="h-4 w-4" />臨床演習に戻る</Link>
      <PageIntro compact art="care" eyebrow="鍼灸学生・鍼灸師向けの学習ゲーム" title="東洋医学 臨床シミュレーション" description={description} />

      <section aria-label="ゲーム画面" className="space-y-3">
        <iframe
          src="/clinical-simulation/index.html"
          title="東洋医学 臨床シミュレーション"
          className="block h-[100dvh] w-full rounded-xl border border-frame bg-[#1d2329]"
          loading="eager"
        />
        <p className="text-sm">
          <a href="/clinical-simulation/index.html" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline underline-offset-4">
            <Expand aria-hidden="true" className="h-4 w-4" />全画面で開く
          </a>
        </p>
      </section>

      <section aria-label="このゲームについて" className="space-y-2 text-sm leading-relaxed page-muted">
        <p>登場する患者と症例はすべて架空です。学習用のシミュレーションであり、実際の診断や治療の代わりにはなりません。</p>
        <p>進行状況（経験値・スキル・所持品・物語の進み具合）は、この端末のブラウザの中にだけ保存されます。サーバーへ送信されることはありません。別の端末やブラウザでは続きから遊べません。</p>
      </section>
    </article>
  );
}
