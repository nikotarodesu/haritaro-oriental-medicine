import type { Metadata } from "next";
import Link from "next/link";
import PageIntro from "@/components/design/PageIntro";
import { ACUPUNCTURE_RESEARCH_ARTICLES } from "@/data/acupunctureResearch";
import { acupunctureResearchHref, ACUPUNCTURE_RESEARCH } from "@/config/acupunctureLearning";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle, SITE_AUTHOR } from "@/config/seo";
import { VERIFIED_PAPERS } from "@/data/references/papersData";
import { CLASSICAL_TEXTS } from "@/data/classicalTextsData";
import { CLINICAL_CASES } from "@/data/clinicalCasesData";
import { RESEARCH_ARTICLES } from "@/data/researchData";
import { normalizeSearchText } from "@/utils/search";
import LibraryClient from "./LibraryClient";
import { getLibraryGroups } from "./LibraryRecords";

const title = seriesPageTitle("文献・古典・症例教材", "reading");
const description = `鍼灸の研究論文${VERIFIED_PAPERS.length}件の対象・結果・限界と書誌情報、古典${CLASSICAL_TEXTS.length}件の引用・出典と現代語解説、模擬症例${CLINICAL_CASES.length}件を収録。ツボ名、著者、年、DOI、PMIDから探せます。`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/library" },
  ...pageSocialMetadata(title, description, "/library"),
};

export default function LibraryPage() {
  const groups = getLibraryGroups();
  const abstracts = VERIFIED_PAPERS.filter(paper => paper.verificationScope === "abstract").length;
  const fullTexts = VERIFIED_PAPERS.filter(paper => paper.verificationScope === "selected_full_text").length;
  const bibliography = VERIFIED_PAPERS.length - abstracts - fullTexts;

  return <div className="library-page page-layout text-base leading-relaxed">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
      "/library", "文献・古典・症例教材", description, "資料の分類",
      groups.map(group => ({ name: group.title, href: `/library#library-${group.id}` })),
      { author: { "@id": SITE_AUTHOR["@id"] } },
    ) }} />
    <PageIntro title="文献・古典・症例教材" description="研究の結果と限界、古典の引用と現代語解説、学習用の模擬症例を探せます。" art="reading" compact>
      <span className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <Link href={ACUPUNCTURE_RESEARCH.href} className="ui-text-link min-h-11">{ACUPUNCTURE_RESEARCH.title}</Link>
        <Link href="/research" className="ui-text-link min-h-11">研究アーカイブ</Link>
        <Link href="/editorial-policy" className="ui-text-link min-h-11">出典の確認方針</Link>
      </span>
    </PageIntro>
    <LibraryClient groups={groups} archive={RESEARCH_ARTICLES.map(article => ({
      title: article.title, pmid: article.pmid, href: "/research/" + article.slug,
      search: normalizeSearchText([article.title, article.summary, article.paperTitle, article.authors, article.journal,
        article.pmid, article.doi, article.paperPublishedAt, ...article.symptomTags, ...article.points.map(point => point.name)].join(" ")),
    }))} themes={ACUPUNCTURE_RESEARCH_ARTICLES.map(article => ({
      title: article.title, href: acupunctureResearchHref(article.slug),
      search: normalizeSearchText([article.title, article.description, ...article.tags, ...article.sources.flatMap(source => [source.label, source.url])].join(" ")),
    }))}>
      <details className="reference-disclosure library-source-disclosure">
        <summary>引用元と確認した箇所</summary>
        <div className="reference-disclosure-body">
          <p>論文は著者・題名・掲載誌を照合しています。{abstracts}件は抄録、{fullTexts}件は本文の一部まで確認しました。
            {bibliography > 0 && `残り${bibliography}件は書誌情報のみを確認しています。`}</p>
          <p>古典は『素問』『霊枢』『難経』などの引用と、学習用の解説を分けて掲載しています。</p>
          <p>出典の確認方法と監修の状況は<Link href="/editorial-policy" className="underline">編集方針</Link>にまとめています。</p>
        </div>
      </details>
    </LibraryClient>
  </div>;
}
