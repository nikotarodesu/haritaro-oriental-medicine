import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import ContentEndAd from "@/components/ads/ContentEndAd";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";
import { DIAGNOSIS_RESULTS } from "@/data/diagnosisData";
import { YOSEI_GUIDES } from "@/data/yoseiGuides";

const path = "/diagnosis/guide";
const title = seriesPageTitle("気血水チェック結果別の養生ガイド｜6タイプの起居・食・運動・気持ち", "reading");
const description = "気血水チェックの6つの分類（気虚・気滞・血虚・瘀血・水滞・痰湿・陽虚）ごとに、養生の工夫をまとめたガイドです。起居・食・運動・気持ちの4つから、日常でできることと関連するツボを紹介します。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  ...pageSocialMetadata(title, description, path),
};

export default function YoseiGuideIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "LearningResource"],
    "@id": `${SITE_ORIGIN}${path}#webpage`,
    url: `${SITE_ORIGIN}${path}`,
    name: title,
    description,
    inLanguage: "ja",
    learningResourceType: "養生ガイド",
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[path] ?? "2026-12-09",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };

  return (
    <article className="page-layout page-layout--reading space-y-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/diagnosis", name: "気血水チェック" }, { href: path, name: "結果別の養生ガイド" }]} />
      <Link className="inline-flex min-h-11 items-center gap-2 text-sm page-muted" href="/diagnosis"><ArrowLeft aria-hidden="true" className="h-4 w-4" />気血水チェックに戻る</Link>
      <PageIntro compact art="care" eyebrow="気血水チェックの結果から読む" title="結果別の養生ガイド" description={description} />
      <section className="page-section space-y-3">
        <h2 className="page-section-heading">体質は、偏りのクセ</h2>
        <p className="leading-relaxed">伝統医学では、体質を生まれつきで固定したものとは考えません。生活の積み重ねで偏りが作られ、生活で戻していける、動的なバランスのクセとして読みます。チェックの結果は「今の偏り」の目安です。当てはまった分類のガイドから、起居（暮らし方）・食・運動・気持ちの4つで、無理のない工夫を選んでください。</p>
        <p className="leading-relaxed">まだチェックをしていない人は、先に<Link href="/diagnosis" className="ui-text-link">気血水チェック</Link>からどうぞ。このガイドは病気の診断や治療のためのものではありません。気になる症状が続くときは、医療機関に相談してください。</p>
      </section>
      <section className="page-section space-y-3">
        <h2 className="page-section-heading">6つの分類から選ぶ</h2>
        <ul className="space-y-2.5">
          {YOSEI_GUIDES.map(guide => {
            const result = DIAGNOSIS_RESULTS[guide.type];
            if (!result) return null;
            return (
              <li key={guide.slug}>
                <Link href={`/diagnosis/guide/${guide.slug}`} className="flex min-h-11 items-center gap-3 rounded-xl border border-frame bg-panel p-3.5 hover:border-accent sm:p-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{result.name}（{result.reading}）の養生</span>
                    <span className="mt-0.5 block text-sm leading-relaxed page-muted">{result.symptoms.join("／")}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <ContentEndAd />
    </article>
  );
}
