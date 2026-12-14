import Link from "next/link";
import PageIntro from "@/components/design/PageIntro";
import ContentEndAd from "@/components/ads/ContentEndAd";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import ResearchIndexClient from "./ResearchIndexClient";
import { getResearchArticlesNewestFirst, RESEARCH_SYMPTOM_TAGS } from "@/data/researchData";
import { collectionPageJsonLd, SITE_AUTHOR } from "@/config/seo";
import { PAGE_REVISIONS, PUBLIC_COPY_REVISED_AT } from "@/config/contentUpdates";

const title = "研究アーカイブ";
const description = "鍼灸に関する新しい研究を1本ずつ紹介する記録です。どんな研究か、結果、そして盲検や人数といった研究の限界までをセットで書いています。";

export default function ResearchIndexPage() {
  const articles = getResearchArticlesNewestFirst();

  return (
    <div className="page-layout space-y-8 sm:space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        "/research", title, description, "研究紹介の一覧", articles.map((article) => ({ href: `/research/${article.slug}`, name: article.title })),
        { author: SITE_AUTHOR, dateModified: PAGE_REVISIONS["/research"] ?? PUBLIC_COPY_REVISED_AT },
      ) }} />
      <PageBreadcrumb items={[{ href: "/research", name: title }]} />

      <PageIntro eyebrow="新しい研究の紹介" title={title} description={description} art="reading" />

      <aside aria-label="このコーナーについて" className="border-l-2 border-[var(--tokiwa-green)] bg-panel px-4 text-sm sm:px-5">
        <p className="py-3 leading-[1.85]">
          ここに並ぶのは、論文として発表された鍼灸の研究の紹介です。研究の記録であって、効果を約束するものではありません。
          結果が良かった研究だけを選ぶことはせず、思うような結果が出なかった研究も対象にします。
          各記事には、どんな研究か・結果・この研究の限界・ひとこと・出典を必ずセットで書いています。
        </p>
      </aside>

      <section aria-label="研究紹介の一覧" className="space-y-4">
        <h2 className="font-bold text-lg text-ink">新しい順（{articles.length}件）</h2>
        <ResearchIndexClient articles={articles} tags={RESEARCH_SYMPTOM_TAGS} />
      </section>

      <nav aria-label="関連する読み物" className="flex flex-wrap gap-x-6 gap-y-1">
        <Link href="/learn" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">東洋医学の講義へ</Link>
        <Link href="/library" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">文献・古典・症例教材へ</Link>
      </nav>
      <ContentEndAd />
    </div>
  );
}
