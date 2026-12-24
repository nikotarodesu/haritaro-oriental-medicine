import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BedDouble, Footprints, HeartHandshake, Utensils } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import ContentEndAd from "@/components/ads/ContentEndAd";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";
import { DIAGNOSIS_RESULTS } from "@/data/diagnosisData";
import { getYoseiGuide, YOSEI_GUIDES } from "@/data/yoseiGuides";
import { getDiagnosisStudyLinks } from "@/utils/diagnosisStudyLinks";

export function generateStaticParams() {
  return YOSEI_GUIDES.map(guide => ({ slug: guide.slug }));
}

function pagePath(slug: string) {
  return `/diagnosis/guide/${slug}`;
}

function headingFor(name: string, reading: string) {
  return `${name}（${reading}）とは？ 東洋医学の養生と関連するツボ`;
}

function titleFor(name: string, reading: string) {
  return seriesPageTitle(headingFor(name, reading), "reading");
}

function descriptionFor(name: string, reading: string) {
  return `東洋医学でいう${name}（${reading}）の考え方とサイン、起居・食・運動・気持ちの養生、学習用の関連ツボをまとめました。病気の診断や治療のためのものではありません。`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getYoseiGuide(slug);
  if (!guide) return {};
  const result = DIAGNOSIS_RESULTS[guide.type];
  const title = titleFor(result.name, result.reading);
  const description = descriptionFor(result.name, result.reading);
  const path = pagePath(slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    ...pageSocialMetadata(title, description, path),
  };
}

export default async function YoseiGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getYoseiGuide(slug);
  if (!guide) notFound();
  const result = DIAGNOSIS_RESULTS[guide.type];
  const path = pagePath(slug);
  const title = titleFor(result.name, result.reading);
  const description = descriptionFor(result.name, result.reading);
  const studyLinks = getDiagnosisStudyLinks()[guide.type];
  const others = YOSEI_GUIDES.filter(other => other.slug !== slug);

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

  const pillars = [
    { label: "起居 ― 暮らし方", body: guide.pillars.living, Icon: BedDouble },
    { label: "食 ― 食べ方", body: guide.pillars.food, Icon: Utensils },
    { label: "運動 ― 動き方", body: guide.pillars.movement, Icon: Footprints },
    { label: "気持ち ― 休み方", body: guide.pillars.mind, Icon: HeartHandshake },
  ];

  return (
    <article className="page-layout page-layout--reading space-y-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/diagnosis", name: "気血水チェック" }, { href: "/diagnosis/guide", name: "結果別の養生ガイド" }, { href: path, name: `${result.name}の養生` }]} />
      <Link className="inline-flex min-h-11 items-center gap-2 text-sm page-muted" href="/diagnosis/guide"><ArrowLeft aria-hidden="true" className="h-4 w-4" />養生ガイドの一覧に戻る</Link>
      <PageIntro compact art="care" eyebrow="気血水チェック結果別の養生ガイド" title={headingFor(result.name, result.reading)} description={description} />

      <nav aria-label="養生ガイドの項目" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <a className="ui-text-link inline-flex min-h-11 items-center" href="#guide-features">特徴</a>
        <a className="ui-text-link inline-flex min-h-11 items-center" href="#guide-safety">受診の目安</a>
        <a className="ui-text-link inline-flex min-h-11 items-center" href="#guide-lifestyle">養生</a>
        {studyLinks && studyLinks.points.length > 0 && (
          <a className="ui-text-link inline-flex min-h-11 items-center" href="#guide-points">関連するツボ</a>
        )}
      </nav>

      <section id="guide-features" className="page-section space-y-3">
        <h2 className="page-section-heading">1. このタイプについて</h2>
        <p className="leading-relaxed">{result.summary}</p>
        <p className="leading-relaxed">{guide.about}</p>
        <p className="text-sm leading-relaxed">分類や養生の工夫だけでは病気の診断・治療はできません。<a href="#guide-safety" className="ui-text-link">受診の目安</a>も確認してください。</p>
      </section>

      <section className="page-section space-y-3">
        <h2 className="page-section-heading">2. 出やすいサイン</h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          {result.symptoms.map(symptom => <li key={symptom}>{symptom}</li>)}
        </ul>
        <p className="text-sm leading-relaxed">チェックをまだしていない人は、<Link href="/diagnosis" className="ui-text-link">気血水チェック</Link>で当てはまる項目を数えられます。</p>
      </section>

      <section id="guide-lifestyle" className="page-section space-y-3">
        <h2 className="page-section-heading">3. 養生の4つ</h2>
        <p className="leading-relaxed">養生は日々の暮らしを振り返り、体調を整える工夫です。起居・食・運動・気持ちの4つから、続けられるものを選びます。</p>
        <ul className="space-y-2.5">
          {pillars.map(({ label, body, Icon }) => (
            <li key={label} className="rounded-xl border border-frame bg-panel p-3.5 sm:p-4">
              <p className="flex items-center gap-2 font-bold"><Icon aria-hidden="true" className="h-4 w-4 shrink-0" />{label}</p>
              <p className="mt-1.5 text-sm leading-relaxed">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="page-section space-y-3">
        <h2 className="page-section-heading">4. 食べ物の例と、記録すること</h2>
        <p className="leading-relaxed">{result.advice.food.join("、")}</p>
        <p className="leading-relaxed">{result.advice.lifestyle}</p>
      </section>

      {studyLinks && studyLinks.points.length > 0 && (
        <section id="guide-points" className="page-section space-y-3">
          <h2 className="page-section-heading">5. 関連するツボ</h2>
          <ul className="flex flex-wrap gap-2">
            {studyLinks.points.map(point => (
              <li key={point.href}>
                <Link href={point.href} className="ui-text-link inline-flex min-h-11 items-center rounded-lg border border-frame bg-panel px-3 text-sm font-semibold">
                  {point.title}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed">伝統医学の分類と関連する学習例であり、このチェックで治療に使うツボを決めたり、効果を保証したりするものではありません。場所と注意点は図鑑で確認できます。</p>
        </section>
      )}

      <section id="guide-safety" className="page-section space-y-3">
        <h2 className="page-section-heading">6. 気をつけること・受診の目安</h2>
        <p className="leading-relaxed">{result.cause}</p>
        <p className="leading-relaxed">このガイドは、伝統医学の分類にもとづく生活の工夫をまとめたものです。病気の診断や治療のためのものではありません。症状が続くとき、強くなるときは、養生で様子を見続けず、医療機関に相談してください。</p>
        <p><Link href="/symptoms" className="ui-text-link inline-flex min-h-11 items-center">症状から受診の目安を探す（一般向け）</Link></p>
      </section>

      <section className="page-section space-y-3">
        <h2 className="page-section-heading">他のタイプの養生</h2>
        <ul className="flex flex-wrap gap-2">
          {others.map(other => {
            const otherResult = DIAGNOSIS_RESULTS[other.type];
            return (
              <li key={other.slug}>
                <Link href={pagePath(other.slug)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-frame bg-panel px-3 text-sm font-semibold text-accent hover:border-accent">
                  {otherResult.name}の養生<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <AuthorSupervisorCard revisedAt={PAGE_REVISIONS[path] ?? "2026-12-09"} />
      <ContentEndAd />
    </article>
  );
}
