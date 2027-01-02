import DiagramPlayer from "@/components/design/DiagramPlayer";
import CitationCopy from "@/components/common/CitationCopy";
import { pageSocialMetadata, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";
import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getResearchArticle, getResearchArticlesNewestFirst, RESEARCH_ARTICLES } from "@/data/researchData";
import ContentEndAd from "@/components/ads/ContentEndAd";
import AuthorSupervisorCard, { ArticleByline } from "@/components/common/AuthorSupervisorCard";
import DoseResponseFigure from "@/components/research/DoseResponseFigure";
import FactorialFigure from "@/components/research/FactorialFigure";
import ShamMatrixFigure from "@/components/research/ShamMatrixFigure";
import PointsFigure from "@/components/research/PointsFigure";
import MetaAnalysisFigure from "@/components/research/MetaAnalysisFigure";
import ProcedureFigure from "@/components/research/ProcedureFigure";
import TimelineFigure from "@/components/research/TimelineFigure";
import NeedleDepthAnimation from "@/components/research/NeedleDepthAnimation";
import ResearchFlowAnimation from "@/components/research/ResearchFlowAnimation";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import PageIntro from "@/components/design/PageIntro";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return RESEARCH_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getResearchArticle(slug);

  if (!article) {
    return {
      title: "記事が見つかりません",
      description: "指定された研究紹介は存在しないか、移動した可能性があります。",
    };
  }

  const title = `${article.title}｜研究アーカイブ`;
  const path = `/research/${article.slug}`;

  const social = pageSocialMetadata(title, article.summary, path, true);
  return {
    title,
    description: article.summary,
    alternates: { canonical: path },
    ...social,
    openGraph: {
      ...social.openGraph,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: PAGE_REVISIONS[path] ?? article.updatedAt ?? article.publishedAt,
    },
  };
}

export default async function ResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = getResearchArticle(slug);

  if (!article) {
    notFound();
  }

  const path = `/research/${article.slug}`;
  const url = SITE_ORIGIN + path;
  const revisedAt = PAGE_REVISIONS[path] ?? article.updatedAt ?? article.publishedAt;
  const ordered = getResearchArticlesNewestFirst();
  const index = ordered.findIndex((candidate) => candidate.slug === article.slug);
  const newerArticle = ordered[index - 1];
  const olderArticle = ordered[index + 1];
  const related = ordered.filter(other => other.slug !== slug && other.symptomTags.some(tag =>
    article.symptomTags.some(current => current === tag || (current.startsWith("がん") && tag.startsWith("がん"))
      || (current.startsWith("脳卒中") && tag.startsWith("脳卒中")))
  ));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": url,
    url,
    headline: article.title,
    image: `${url}/opengraph-image`,
    mainEntityOfPage: url,
    articleSection: "研究アーカイブ",
    keywords: article.symptomTags,
    publisher: { "@id": SITE_ORIGIN + "/#organization" },
    description: article.summary,
    inLanguage: "ja",
    author: SITE_AUTHOR,
    datePublished: article.publishedAt,
    dateModified: revisedAt,
    isPartOf: { "@type": "CollectionPage", "@id": SITE_ORIGIN + "/research" },
    citation: {
      "@type": "ScholarlyArticle",
      "@id": `https://doi.org/${article.doi}`,
      identifier: [
        { "@type": "PropertyValue", propertyID: "PMID", value: article.pmid },
        { "@type": "PropertyValue", propertyID: "DOI", value: article.doi },
      ],
      name: article.paperTitle,
      datePublished: article.paperPublishedAt,
      url: `https://pubmed.ncbi.nlm.nih.gov/${article.pmid}/`,
      sameAs: `https://doi.org/${article.doi}`,
      isPartOf: { "@type": "Periodical", name: article.journal },
    },
  };

  const sections = [
    { id: "about", heading: "どんな研究か", paragraphs: article.about },
    { id: "results", heading: "結果", paragraphs: article.results },
    { id: "limitations", heading: "この研究の限界", paragraphs: article.limitations },
    { id: "comment", heading: "読み方のポイント", paragraphs: article.comment },
  ] as const;

  return (
    <div className="page-layout page-layout--reading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb hideCurrent items={[
        { href: "/research", name: "研究アーカイブ" },
        { href: path, name: article.title },
      ]} />

      <PageIntro eyebrow={`研究アーカイブ・${article.symptomTags.join("・")}`} title={article.title} description={article.summary} art="reading" compact />

      <ArticleByline className="mt-4" />
      <nav aria-label="研究記事の目次" className="research-section-links">
        {[...sections, { id: "source", heading: "出典" }].map(({ id, heading }) => (
          <a key={id} href={`#${article.slug}-${id}`}>{id === "comment" ? "読み方" : heading}</a>
        ))}
      </nav>
      <dl className="mt-5 grid gap-2 border-y border-frame py-4 text-sm leading-relaxed text-muted [&_dt]:shrink-0 [&_dt]:w-24">
        <div className="flex gap-2">
          <dt className="font-semibold">確認範囲</dt>
          <dd><a className="ui-text-link" href={"#" + article.slug + "-source"}>{article.fullTextChecked ? "抄録と本文の表・図を照合" : "原著の抄録を確認"}</a></dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold">研究の種類</dt>
          <dd>{article.design}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold">研究の対象</dt>
          <dd>{article.population}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold">{article.paperIssueMonth ? "原著の先行公開日" : "原著の掲載日"}</dt>
          <dd><time dateTime={article.paperPublishedAt}>{article.paperPublishedAt}</time>（{article.journal}
            {article.paperIssueMonth && <>、掲載号 <time dateTime={article.paperIssueMonth}>{article.paperIssueMonth}</time></>}）</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold">記事の公開日</dt>
          <dd><time dateTime={article.publishedAt}>{article.publishedAt}</time></dd>
        </div>
        {revisedAt !== article.publishedAt && (
          <div className="flex gap-2">
            <dt className="font-semibold">記事の更新日</dt>
            <dd><time dateTime={revisedAt}>{revisedAt}</time></dd>
          </div>
        )}
      </dl>

      <div className="mt-8 space-y-8 leading-loose [&_h2]:scroll-mt-28">
        {sections.map((section) => (
          <section key={section.id} className={section.id === "limitations" ? "border-l-4 border-[var(--amber-warm)] bg-panel p-4 sm:p-6" : section.id === "results" ? "border-l-4 border-[var(--tokiwa-green)] bg-panel p-4 sm:p-6" : undefined} aria-labelledby={`${article.slug}-${section.id}`}>
            <h2 id={`${article.slug}-${section.id}`} className="page-section-heading">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-3 leading-[1.9] [overflow-wrap:anywhere]">{paragraph}</p>
            ))}
            {section.id === "about" && article.flow && (
              <div className="mt-4">
                <DiagramPlayer><ResearchFlowAnimation flow={article.flow} /></DiagramPlayer>
              </div>
            )}
            {section.id === "about" && article.depthFigure && (
              <div className="mt-4">
                <DiagramPlayer><NeedleDepthAnimation figure={article.depthFigure} /></DiagramPlayer>
              </div>
            )}
            {section.id === "about" && article.procedureFigure && (
              <div className="mt-4">
                <ProcedureFigure figure={article.procedureFigure} />
              </div>
            )}
            {section.id === "about" && article.timelineFigure && (
              <div className="mt-4">
                <TimelineFigure figure={article.timelineFigure} />
              </div>
            )}
            {section.id === "about" && article.factorialFigure && (
              <div className="mt-4">
                <FactorialFigure figure={article.factorialFigure} />
              </div>
            )}
            {section.id === "about" && article.shamMatrixFigure && (
              <div className="mt-4">
                <ShamMatrixFigure figure={article.shamMatrixFigure} />
              </div>
            )}
            {section.id === "about" && article.pointsFigure && (
              <div className="mt-4">
                <PointsFigure figure={article.pointsFigure} />
              </div>
            )}
            {section.id === "results" && article.doseFigure && (
              <div className="mt-4">
                <DoseResponseFigure figure={article.doseFigure} />
              </div>
            )}
            {section.id === "results" && article.metaFigure && (
              <div className="mt-4">
                <MetaAnalysisFigure figure={article.metaFigure} />
              </div>
            )}
            {section.id === "about" && article.points.length > 0 && (
              <>
                <h3 className="mt-4 font-semibold text-ink">使ったツボ</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {article.points.map((point) => (
                    <li key={point.code}>
                      <Link
                        href={`/tsubo/${point.code}`}
                        className="inline-flex min-h-11 items-center rounded-full border border-frame px-4 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
                      >
                        {point.name}（{point.codeLabel}）{point.note ? `・${point.note}` : ""}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        ))}

        <section aria-labelledby={`${article.slug}-source`}>
          <h2 id={`${article.slug}-source`} className="page-section-heading">出典</h2>
          <details className="rounded-xl border border-frame p-3 print:hidden">
            <summary className="cursor-pointer py-2 font-semibold">引用用の書誌情報をコピー</summary>
            <div className="mt-2 grid gap-3">
              <CitationCopy label="原著の書誌情報をコピー"
                text={`${article.authors}. ${article.paperTitle} ${article.journal}. ${(article.paperIssueMonth ?? article.paperPublishedAt).slice(0, 4)}. https://doi.org/${article.doi} PMID: ${article.pmid}`} />
              <CitationCopy label="はり太郎の解説の出典をコピー"
                text={`${SITE_AUTHOR.name}「${article.title}」研究アーカイブ（${revisedAt}） ${url}`} />
              <p className="text-sm">論文の結果を紹介するときは原著を、図や解説に言及するときはこのページを示してください。<Link className="ui-text-link" href="/learn/lectures/reading-evidence">論文の読み方を学ぶ</Link></p>
            </div>
          </details>
          <nav className="flex flex-wrap gap-x-5 text-sm" aria-label="出典の照会">
            <Link className="ui-text-link inline-flex min-h-11 items-center" href={"/library#pmid-" + article.pmid}>文献ライブラリでこのPMIDを探す</Link>
            <Link className="ui-text-link inline-flex min-h-11 items-center" prefetch={false} href={"/contact?source=" + encodeURIComponent(path)}>この記事の掲載内容・出典の訂正を依頼する</Link>
          </nav>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            <time dateTime={article.abstractCheckedAt}>{article.abstractCheckedAt}</time> に{article.fullTextChecked ? "原著の抄録を確認し、本文の表・図と照合しました。" : "PubMedの原著抄録を確認しました。記事の解説は抄録の記載に基づきます。"}
          </p>
          <p className="mt-3 leading-[1.9] [overflow-wrap:anywhere]">
            {article.authors}. “{article.paperTitle}” {article.journal}, {(article.paperIssueMonth ?? article.paperPublishedAt).slice(0, 4)}.
          </p>
          <ul className="mt-2 space-y-1 text-sm [overflow-wrap:anywhere]">
            <li>
              <a href={`https://pubmed.ncbi.nlm.nih.gov/${article.pmid}/`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
                PubMedで抄録を読む（PMID {article.pmid}）
              </a>
            </li>
            <li>
              <a href={`https://doi.org/${article.doi}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
                出版社のページを開く（DOI {article.doi}）
              </a>
            </li>
          </ul>
        </section>
        {related.length > 0 && (
          <section aria-labelledby="related-studies" className="print:hidden">
            <h2 className="page-section-heading" id="related-studies">関連する研究を読み比べる</h2>
            <ul>{related.map(other => <li key={other.slug}>
              <Link className="ui-text-link inline-flex min-h-11 items-center" href={`/research/${other.slug}`} prefetch={false}>{other.title}</Link>
            </li>)}</ul>
          </section>
        )}
      </div>

      <nav aria-label="ほかの研究紹介" className="reader-navigation mt-10">
        {olderArticle ? (
          <Link href={`/research/${olderArticle.slug}`} className="page-secondary-action">
            <ArrowLeft size={16} aria-hidden="true" />古い記事（{olderArticle.publishedAt}）　{olderArticle.title}
          </Link>
        ) : (
          <Link href="/research" className="page-secondary-action">
            <ArrowLeft size={16} aria-hidden="true" />研究アーカイブの一覧へ
          </Link>
        )}
        {newerArticle ? (
          <Link href={`/research/${newerArticle.slug}`} className="page-secondary-action">
            新しい記事（{newerArticle.publishedAt}）　{newerArticle.title}<ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : olderArticle ? (
          <Link href="/research" className="page-secondary-action">
            研究アーカイブの一覧へ<ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : null}
      </nav>
      <AuthorSupervisorCard className="mt-10" />
      <ContentEndAd key={article.slug} />
    </div>
  );
}
