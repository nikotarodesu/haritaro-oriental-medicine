import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import PageIntro from "@/components/design/PageIntro";
import { NOTE_POSTS, NOTE_PROFILE } from "@/data/notePosts";
import { collectionPageJsonLd, pageSocialMetadata, SITE_AUTHOR } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const title = "はり太郎のnote記事";
const description = "身近なツボの話、初めての鍼治療の思い出、症例を読み解く連載など、はり太郎がnoteに書いた記事をテーマ別に紹介します。";
const topics = [
  ["points", "ツボの話"], ["essays", "日々の臨床"], ["practice", "実践論"],
  ["theory", "治法論"], ["news", "お知らせ"],
] as const;
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/note" },
  ...pageSocialMetadata(title, description, "/note"),
};

export default function NoteIndex() {
  return <div className="page-layout page-layout--reading space-y-7">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
      "/note", title, description, "note記事", NOTE_POSTS.map(post => ({ href: NOTE_PROFILE + "/n/" + post.id, name: post.title })),
      { author: SITE_AUTHOR, dateModified: PAGE_REVISIONS["/note"] },
    ) }} />
    <PageBreadcrumb items={[{ href: "/note", name: title }]} />
    <PageIntro title={title} description={description} art="reading" compact />
    <nav aria-label="記事のテーマ" className="flex flex-wrap gap-x-5 border-y border-frame">
      {topics.map(([id, label]) => <a key={id} href={"#" + id} className="ui-text-link inline-flex min-h-11 items-center">{label}</a>)}
    </nav>
    <p className="text-sm page-muted">記事はnoteで開きます（別タブ）。体調が気になる方は、先に<Link href="/safety" className="ui-text-link">受診の目安</Link>をご覧ください。</p>
    {topics.map(([id, label]) => <section key={id} id={id} className="scroll-mt-28 space-y-3">
      <h2 className="page-section-heading">{label}</h2>
      <ul className="divide-y divide-current/15">
        {NOTE_POSTS.filter(post => post.topic === label).map(post => <li key={post.id} id={post.id} className="scroll-mt-28 target:bg-emerald-700/10">
          <a href={NOTE_PROFILE + "/n/" + post.id} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 py-4 hover:underline underline-offset-4">
            <span className="flex-1"><time className="block text-sm page-muted mb-1" dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
              <strong className="leading-relaxed">{post.title}</strong></span><ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </li>)}
      </ul>
    </section>)}
    <a className="page-primary-action" href={NOTE_PROFILE} target="_blank" rel="noopener noreferrer">新着を含む全記事をnoteで見る<ArrowUpRight size={18} aria-hidden="true" /></a>
  </div>;
}
