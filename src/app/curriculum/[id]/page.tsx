import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import PublicLectureReader from "@/components/curriculum/PublicLectureReader";
import { PAGE_REVISIONS } from "@/config/contentUpdates";
import { SITE_AUTHOR, SITE_NAME, SITE_ORIGIN } from "@/config/seo";
import { SERIES } from "@/config/series";
import { getArticlePreviews } from "@/data/articleData";
import { createCurriculumReadingLinks, getCurriculumRelatedArticleIds } from "@/data/curriculumReadingGuides";
import { getPublicLectureArticle, getPublicLectureSeries } from "@/data/publicLectures";
import { approvedIntroId, approvedIntroReferences } from "@/data/publicLectures/approvedIntro";
import { getReadingUnitForLecture } from "@/data/publicLectures/readingUnits";
import { getPublicLectureReferences, publishedLectureRecords } from "@/data/publicLectures/resources";
import { resolveLegacyLectureId } from "@/utils/curriculumLegacyPaths";

interface Props {
  params: Promise<{ id: string }>;
}

function findLecture(rawId: string) {
  const id = resolveLegacyLectureId(rawId);
  const original = publishedLectureRecords.get(id);
  const article = getPublicLectureArticle(id);
  if (!original || !article) notFound();
  return { id, original, article, series: getPublicLectureSeries(id) };
}

export function generateStaticParams() {
  return [...publishedLectureRecords.keys()].map(id => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, article, series } = findLecture((await params).id);
  const title = `${article.title}｜${SERIES[series].name}`;
  const { description } = article;
  const unit = getReadingUnitForLecture(id);
  const canonical = unit?.href ?? `/curriculum/${id}`;
  // Share the complete reading unit when this legacy exercise is canonicalized.
  // The section title and its own questions remain visible on the legacy route.
  const socialTitle = unit ? `${unit.title}｜${SERIES.reading.name}` : title;
  const socialDescription = unit?.description ?? description;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: SITE_ORIGIN + canonical },
    openGraph: { siteName: SITE_NAME, title: socialTitle, description: socialDescription, url: SITE_ORIGIN + canonical, type: "article" },
    twitter: { card: "summary_large_image", title: socialTitle, description: socialDescription },
  };
}

export default async function CurriculumDetailPage({ params }: Props) {
  const { id: rawId } = await params;
  const { id, original, article, series } = findLecture(rawId);
  if (rawId !== id) permanentRedirect(`/curriculum/${id}`);

  const section = SERIES[series];
  const origin = SITE_ORIGIN;
  const unit = getReadingUnitForLecture(id);
  const path = `/curriculum/${id}`;
  const url = origin + path;
  const references = getPublicLectureReferences(original);
  const citations = id === approvedIntroId
    ? approvedIntroReferences
    : references.filter(reference => reference.claimsStatus !== "do-not-use" && reference.bibliographyStatus !== "retracted")
      .map(reference => ({ name: reference.title, url: reference.url }));
  const related = createCurriculumReadingLinks(id, getArticlePreviews(getCurriculumRelatedArticleIds(id)))
    .map(link => ({ href: link.href, label: link.title }));
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        headline: article.title,
        description: article.description,
        dateModified: PAGE_REVISIONS[path],
        articleSection: section.shortName,
        author: SITE_AUTHOR,
        citation: citations.map(({ name, url }) => ({ "@type": "CreativeWork", name, url })),
        inLanguage: "ja",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "ホーム", item: origin },
          { "@type": "ListItem", position: 2, name: section.name, item: origin + section.href },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      {/* The canonical reading unit describes the full article. Do not publish
          a competing Article or BreadcrumbList for its legacy section. */}
      {!unit && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
      <PublicLectureReader id={id} revisedAt={PAGE_REVISIONS[path]} article={article} series={series} references={references} related={related} />
    </>
  );
}
