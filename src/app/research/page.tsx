import Link from "next/link";
import PageIntro from "@/components/design/PageIntro";
import ContentEndAd from "@/components/ads/ContentEndAd";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import ResearchIndexClient from "./ResearchIndexClient";
import { getResearchArticlesNewestFirst, RESEARCH_SYMPTOM_TAGS, RESEARCH_DESCRIPTION as description } from "@/data/researchData";
import { collectionPageJsonLd, SITE_AUTHOR } from "@/config/seo";
import { PAGE_REVISIONS, PUBLIC_COPY_REVISED_AT } from "@/config/contentUpdates";
import { normalizeSearchText } from "@/utils/search";

const title = "研究アーカイブ";
export default function ResearchIndexPage() {
  const articles = getResearchArticlesNewestFirst();

  return (
    <div className="page-layout space-y-5 sm:space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/research", title, description, "研究紹介の一覧", articles.map((article) => ({ href: `/research/${article.slug}`, name: article.title })),
        { author: SITE_AUTHOR, dateModified: PAGE_REVISIONS["/research"] ?? PUBLIC_COPY_REVISED_AT },
      ) }} />
      <PageBreadcrumb items={[{ href: "/research", name: title }]} />

      <PageIntro title={title} description={description} art="reading" compact />

      <ResearchIndexClient
        articles={articles.map(article => ({
          slug: article.slug, title: article.title, publishedAt: article.publishedAt,
          symptomTags: article.symptomTags, design: article.design, summary: article.summary,
          pmid: article.pmid, fullTextChecked: article.fullTextChecked,
          search: normalizeSearchText([
            article.title, article.paperTitle, article.authors, article.paperPublishedAt, article.design,
            article.journal, article.pmid, article.doi, article.population, ...article.symptomTags,
            ...article.points.map(point => point.name),
          ].join(" ")),
        }))}
        tags={RESEARCH_SYMPTOM_TAGS}
      />

      <aside aria-label="研究記事の読み方" className="border-l-2 border-[var(--tokiwa-green)] pl-4 text-sm leading-relaxed text-muted">
        研究結果は個人への効果を保証するものではありません。各記事の「この研究の限界」と原著の抄録や本文もあわせてご確認ください。
      </aside>

      <nav aria-label="関連する読み物" className="flex flex-wrap gap-x-6 gap-y-1">
        <Link href="/learn" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">東洋医学の講義へ</Link>
        <Link href="/learn/acupuncture/research" className="ui-text-link inline-flex min-h-11 items-center">テーマ別の研究解説を読む</Link>
        <Link href="/library" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">文献・古典・症例教材へ</Link>
      </nav>
      <ContentEndAd />
    </div>
  );
}
