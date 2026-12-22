import type { Metadata } from 'next';
import Link from 'next/link';
import { getResearchArticlesNewestFirst } from "@/data/researchData";
import { SITE_UPDATES } from '@/config/contentUpdates';
import { pageSocialMetadata, seriesPageTitle } from '@/config/seo';
import PageIntro from '@/components/design/PageIntro';
import { ArrowUpRight } from 'lucide-react';

const title = seriesPageTitle('更新情報', "reading");
const description = 'はり太郎の研究記事、講義、ツボ図鑑などの更新と訂正を新しい順に紹介します。会員サービスとマイノートの提供終了に関するお知らせも確認できます。';
const path = '/updates';
export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  ...pageSocialMetadata(title, description, path),
};

function UpdateList({ updates }: { updates: typeof SITE_UPDATES }) {
  return (
    <ul className="space-y-4">{updates.map(update => <li key={update.label} className="page-link-card page-link-card--stack">
      <time dateTime={update.date} className="page-muted text-sm">{update.date.replaceAll('-', '.')}</time>
      <div className="contents" data-nosnippet={update.retiredService ? '' : undefined}>
        <h3 className="text-lg font-semibold">{update.label}</h3>
        <p className="page-muted leading-relaxed">{update.text}</p>
        {update.links ? <div className="flex flex-wrap gap-x-4 gap-y-1">{update.links.map(({ href, label }) => (
          <Link className="ui-text-link inline-flex min-h-11 items-center" key={href} href={href}>{label}</Link>
        ))}</div> : update.href && <Link href={update.href} className="ui-text-link inline-flex min-h-11 items-center gap-1.5" aria-label={`「${update.label}」の関連ページを開く`}>関連ページを開く<ArrowUpRight size={16} aria-hidden="true" /></Link>}
      </div>
    </li>)}</ul>
  );
}

export default function UpdatesPage() {
  const months = Array.from(new Set(SITE_UPDATES.map(update => update.date.slice(0, 7))));
  const latest = months[0];
  return <div className="page-layout page-layout--reading space-y-6">
    <Link href="/" className="ui-text-link">トップへ</Link>
    <PageIntro title="更新情報" description="新しく公開した教材と、解説や図を修正した箇所をお知らせします。" art="reading" compact />
    <nav aria-label="更新情報の目次" className="flex flex-wrap gap-x-5 border-y border-frame text-sm">
      <a href="#earlier-updates" className="ui-text-link inline-flex min-h-11 items-center">過去の更新</a>
      <a href="#membership-ended" className="ui-text-link inline-flex min-h-11 items-center">会員サービスの終了</a>
      <a href="#notes-ended" className="ui-text-link inline-flex min-h-11 items-center">マイノートの終了</a>
    </nav>
    <section aria-labelledby="new-research" className="space-y-3">
      <h2 className="page-section-heading" id="new-research">新着の研究記事</h2>
      <p className="page-muted text-sm">日付はこのサイトでの記事公開日です。訂正は下の更新履歴に掲載します。</p>
      <ul>{getResearchArticlesNewestFirst().slice(0, 6).map(article =>
        <li key={article.slug} className="border-b border-frame">
          <Link href={"/research/" + article.slug} className="ui-text-link flex flex-wrap gap-x-4 py-3">
            <time dateTime={article.publishedAt}>{article.publishedAt}</time>{article.title}
          </Link>
        </li>)}</ul>
      <Link href="/research" className="ui-text-link">研究記事をすべて見る</Link>
    </section>
    <section className="space-y-4">
      <h2 className="page-section-heading">最近の更新</h2>
      <UpdateList updates={SITE_UPDATES.filter(update => update.date.startsWith(latest))} />
    </section>
    <section id="earlier-updates" className="scroll-mt-28 space-y-3">
      <h2 className="page-section-heading">過去の更新</h2>
      <p className="page-muted text-sm">2026年11月18日より前の履歴には、終了した会員サービスに関する案内も含まれます。</p>
      {months.slice(1).map(month => {
        const updates = SITE_UPDATES.filter(update => update.date.startsWith(month));
        return (
          <details key={month} className="border-b border-frame pb-2">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold">
              {month.slice(0, 4)}年{Number(month.slice(5))}月（{updates.length}件）
            </summary>
            <UpdateList updates={updates} />
          </details>
        );
      })}
    </section>
    <section id="membership-ended" className="page-link-card page-link-card--stack scroll-mt-28">
      <h2 className="text-lg font-semibold">会員登録・ログイン・有料プランの終了</h2>
      <p className="page-muted leading-relaxed">会員登録、ログイン、有料プランは2026年11月18日に終了しました。ツボ図鑑、東洋医学の講義、臨床演習は登録なしで利用できます。</p>
      <Link href="/" className="ui-text-link">図鑑・講義・演習の入口へ</Link>
    </section>
    <section id="notes-ended" className="page-link-card page-link-card--stack scroll-mt-28">
      <h2 className="text-lg font-semibold">マイノートの提供終了</h2>
      <p className="page-muted leading-relaxed">臨床ノートや配穴ストックの保存機能は終了しました。旧マイノートのデータの取り扱いは、お問い合わせフォームからご相談ください。端末内とクラウドのどちらに保存していたか、分かる範囲でお知らせください。</p>
      <p className="page-muted leading-relaxed">現在の講義や確認問題の学習履歴は、利用中のブラウザーに保存されます。旧マイノートのデータとは別に扱います。</p>
      <Link href="/contact?topic=legacy-notes" className="ui-text-link">旧マイノートの保存データについて問い合わせる</Link>
    </section>
  </div>;
}
