import Link from "next/link";
import PageIntro from "@/components/design/PageIntro";
import ContentEndAd from "@/components/ads/ContentEndAd";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { ArrowRight } from "lucide-react";
import { getToolItemsByCategory, TOOL_CATEGORIES, TOOL_ITEMS } from "@/data/toolsReviewData";
import { collectionPageJsonLd, SITE_AUTHOR } from "@/config/seo";
import { PAGE_REVISIONS, PUBLIC_COPY_REVISED_AT } from "@/config/contentUpdates";
import { SERIES } from "@/config/series";

const title = "鍼灸用品レビュー";
const description = "臨床で実際に買って使った鍼灸用品の記録です。製品の情報に加えて、使ってみて良かった点と気になった点、今も使っているかどうかを書いています。";

export default function ToolsIndexPage() {
  return (
    <div className="page-layout space-y-8 sm:space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/tools", title, description, "道具の一覧", TOOL_ITEMS.map((item) => ({ href: `/tools/${item.id}`, name: item.name })),
        { author: SITE_AUTHOR, dateModified: PAGE_REVISIONS["/tools"] ?? PUBLIC_COPY_REVISED_AT },
      ) }} />
      <PageBreadcrumb items={[{ href: SERIES.practice.href, name: SERIES.practice.shortName }, { href: "/tools", name: title }]} />

      <PageIntro eyebrow="鍼灸学生・鍼灸師向け" title={title} description={description} art="practice" />

      <aside aria-label="このコーナーについて" className="rounded-xl border border-frame px-3 text-sm sm:px-4">
        <p className="py-3 leading-relaxed">
          ここに並ぶのは、開業以来、実際に買って臨床で使った道具です。販売ページではありませんし、購入をすすめるものでもありません。
          良かった点だけでなく、気になった点や、使わなくなった理由もそのまま書いています。
          道具そのものの使い心地の記録で、症状への効き目を語るページではない点も、あらかじめお断りしておきます。
          鍼灸用品のレビューや掲載のご相談は、<Link href="/contact" className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">お問い合わせ</Link>から受け付けています。
        </p>
      </aside>

      {TOOL_CATEGORIES.map((category) => {
        const items = getToolItemsByCategory(category);
        if (items.length === 0) return null;
        return (
          <section key={category} className="space-y-4" aria-labelledby={`tools-${category}`}>
            <h2 id={`tools-${category}`} className="font-bold text-lg text-ink">{category}</h2>
            <ul role="list" className="grid gap-3 sm:grid-cols-2">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/tools/${item.id}`}
                    className="group flex h-full items-start justify-between gap-3 rounded-xl border border-frame px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <span>
                      <span className="block font-semibold text-ink">{item.name}</span>
                      {item.maker && <span className="mt-0.5 block text-xs text-muted">{item.maker}</span>}
                      <span className="mt-1 block text-sm leading-relaxed text-muted">{item.summary}</span>
                    </span>
                    <ArrowRight size={16} aria-hidden="true" className="mt-1 shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <nav aria-label="関連する演習" className="flex flex-wrap gap-x-6 gap-y-1">
        <Link href="/clinical" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">臨床演習のトップへ</Link>
        <Link href="/cases" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">模擬症例で練習する</Link>
      </nav>
      <ContentEndAd />
    </div>
  );
}
