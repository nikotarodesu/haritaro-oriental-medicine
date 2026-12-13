import { pageSocialMetadata, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS, PUBLIC_COPY_REVISED_AT } from "@/config/contentUpdates";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getToolItem, getToolItemsByCategory, TOOL_ITEMS } from "@/data/toolsReviewData";
import ContentEndAd from "@/components/ads/ContentEndAd";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import PageIntro from "@/components/design/PageIntro";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return TOOL_ITEMS.map((item) => ({ id: item.id }));
}

function toolDescription(item: NonNullable<ReturnType<typeof getToolItem>>) {
  return `${item.summary}製品の情報と、実際に使った感想（良かった点・気になった点・現在の使用状況）を記録しています。`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getToolItem(id);

  if (!item) {
    return {
      title: "道具が見つかりません",
      description: "指定された道具の記録は存在しないか、移動した可能性があります。",
    };
  }

  const title = `${item.name}｜鍼灸用品レビュー`;
  const description = toolDescription(item);
  const path = `/tools/${item.id}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    ...pageSocialMetadata(title, description, path),
  };
}

export default async function ToolDetailPage({ params }: Props) {
  const { id } = await params;
  const item = getToolItem(id);

  if (!item) {
    notFound();
  }

  const path = `/tools/${item.id}`;
  const url = SITE_ORIGIN + path;
  const siblings = getToolItemsByCategory(item.category);
  const siblingIndex = siblings.findIndex((sibling) => sibling.id === item.id);
  const previousItem = siblings[siblingIndex - 1];
  const nextItem = siblings[siblingIndex + 1];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url,
    url,
    name: `${item.name}｜鍼灸用品レビュー`,
    description: toolDescription(item),
    inLanguage: "ja",
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[path] ?? PUBLIC_COPY_REVISED_AT,
    isPartOf: { "@type": "CollectionPage", "@id": SITE_ORIGIN + "/tools" },
  };

  return (
    <div className="page-layout page-layout--reading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[
        { href: "/tools", name: "鍼灸用品レビュー" },
        { href: path, name: item.name },
      ]} />

      <PageIntro eyebrow={`鍼灸用品・${item.category}`} title={item.name} description={item.summary} art="practice" />

      {(item.maker || item.meta) && (
        <dl className="mt-4 space-y-1 text-sm text-muted">
          {item.maker && (
            <div className="flex gap-2">
              <dt className="font-semibold">メーカー</dt>
              <dd>{item.maker}</dd>
            </div>
          )}
          {item.meta?.map((line) => (
            <div key={line} className="flex gap-2">
              <dt className="sr-only">補足</dt>
              <dd>{line}</dd>
            </div>
          ))}
        </dl>
      )}

      {item.image && (
        <figure className="mt-6">
          <Image src={item.image} alt={`${item.name}の写真`} width={800} height={600} className="h-auto w-full rounded-xl border border-frame" />
        </figure>
      )}

      <div className="mt-8 space-y-8">
        {item.sections.map((section) => (
          <section key={section.heading} aria-labelledby={`${item.id}-${section.heading}`}>
            <h2 id={`${item.id}-${section.heading}`} className="page-section-heading">{section.heading}</h2>
            <p className="mt-2 leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>

      <nav aria-label="同じ分類の道具" className="reader-navigation mt-10">
        {previousItem ? (
          <Link href={`/tools/${previousItem.id}`} className="page-secondary-action">
            <ArrowLeft size={16} aria-hidden="true" />{previousItem.name}
          </Link>
        ) : (
          <Link href="/tools" className="page-secondary-action">
            <ArrowLeft size={16} aria-hidden="true" />鍼灸用品の一覧へ
          </Link>
        )}
        {nextItem ? (
          <Link href={`/tools/${nextItem.id}`} className="page-secondary-action">
            {nextItem.name}<ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : (
          <Link href="/tools" className="page-secondary-action">
            鍼灸用品の一覧へ<ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
      <AuthorSupervisorCard revisedAt={PAGE_REVISIONS[path] ?? PUBLIC_COPY_REVISED_AT} className="mt-10" />
      <ContentEndAd key={item.id} />
    </div>
  );
}
