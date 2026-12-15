import { ArticleByline } from "@/components/common/AuthorSupervisorCard";
import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { KIKEI_VESSELS } from "@/data/kikeiData";
import KikeiDetailClient from "@/components/kikei/KikeiDetailClient";
import ContentEndAd from "@/components/ads/ContentEndAd";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return KIKEI_VESSELS.map((vessel) => ({
    slug: vessel.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vessel = KIKEI_VESSELS.find((v) => v.slug === slug);

  if (!vessel) {
    return {
      title: "奇経八脈が見つかりません",
    };
  }

  const title = seriesPageTitle(`${vessel.name}（${vessel.reading}）の流注図・交会穴・古典の記述`, "reading");
  const description = `${vessel.name}の流注図と、対応する八脈交会穴「${vessel.masterPoint.name}」を紹介します。${vessel.couplePoint.name}との組み合わせや、『${vessel.classicQuote.book}』${vessel.classicQuote.chapter}の原文と訳も読めます。`;

  return {
    title,
    description,
    alternates: { canonical: "/kikei/" + vessel.slug },
    ...pageSocialMetadata(title, description, `/kikei/${vessel.slug}`),
  };
}

export default async function KikeiDetailPage({ params }: Props) {
  const { slug } = await params;
  const vessel = KIKEI_VESSELS.find((v) => v.slug === slug);

  if (!vessel) {
    notFound();
  }

  const pagePath = `/kikei/${vessel.slug}`;
  const title = seriesPageTitle(`${vessel.name}（${vessel.reading}）の流注図・交会穴・古典の記述`, "reading");
  const description = `${vessel.name}の流注図と、対応する八脈交会穴「${vessel.masterPoint.name}」を紹介します。${vessel.couplePoint.name}との組み合わせや、『${vessel.classicQuote.book}』${vessel.classicQuote.chapter}の原文と訳も読めます。`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "LearningResource"],
    "@id": `${SITE_ORIGIN}${pagePath}#webpage`,
    url: `${SITE_ORIGIN}${pagePath}`,
    name: title,
    description,
    inLanguage: "ja",
    learningResourceType: "奇経八脈の解説",
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[pagePath] ?? "2026-11-27",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <KikeiDetailClient vessel={vessel} />
      <div className="page-layout page-layout--reading">
        <ArticleByline revisedAt={jsonLd.dateModified} className="mt-6 border-t border-divider pt-4" />
        <ContentEndAd key={slug} />
      </div>
    </>
  );
}
