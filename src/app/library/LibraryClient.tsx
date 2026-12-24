"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, FileText, GraduationCap, Search, X } from "lucide-react";
import { prepareSearchQuery, publicationIdentifier, normalizeSearchText } from "@/utils/search";
import Link from "next/link";

export type LibraryGroup = {
  id: "papers" | "classics" | "cases" | "archives";
  title: string;
  label: string;
  intro?: ReactNode;
  records: { id: string; search: string; content: ReactNode }[];
};

type Category = "all" | LibraryGroup["id"];
const icons = { all: Search, papers: GraduationCap, classics: BookOpen, cases: FileText, archives: FileText };

export default function LibraryClient({ groups, archive = [], themes = [], children }: {
  themes?: { title: string; href: string; search: string }[];
  groups: LibraryGroup[]; archive?: { title: string; pmid: string; href: string; search: string }[]; children: ReactNode;
}) {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let frame = 0;
    function reveal() {
      cancelAnimationFrame(frame);
      const record = document.getElementById(window.location.hash.slice(1))?.closest("article.library-record");
      if (!record) {
        const match = /^#pmid-(\d{1,9})$/.exec(window.location.hash);
        if (match && archive.some(item => item.pmid === match[1])) {
          setQuery(match[1]);
          setCategory("all");
          document.getElementById("library-search-panel")?.scrollIntoView();
        }
        return;
      }
      if (record.closest("[hidden]")) {
        setCategory("all");
        setQuery("");
      }
      frame = requestAnimationFrame(() => {
        const details = record.querySelector<HTMLDetailsElement>("details[data-library-detail]");
        if (details) details.open = true;
        record.scrollIntoView({ block: "start" });
        record.querySelector("h3")?.focus({ preventScroll: true });
      });
    }

    frame = requestAnimationFrame(reveal);
    window.addEventListener("hashchange", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
    };
  }, [archive]);

  function filter(next: Category, value: string) {
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setQuery(value);
    setCategory(next);
  }

  const { tokens } = prepareSearchQuery(publicationIdentifier(normalizeSearchText(query)) ?? query);
  // Match articles independently of the selected category. They are separate
  // results, not additional papers in the underlying literature collection.
  const articleMatches = tokens.length
    ? archive.filter(article => tokens.every(token => article.search.includes(token))) : [];
  const explanationMatches = tokens.length
    ? themes.filter(article => tokens.every(token => article.search.includes(token))) : [];
  const allAdditionalCount = articleMatches.length + explanationMatches.length;
  const showArticles = category === "all" || category === "papers";
  const articles = showArticles ? articleMatches : [];
  const explanations = showArticles ? explanationMatches : [];
  const additionalCount = articles.length + explanations.length;
  const results = groups.map(group => {
    const matches = new Set(group.records.filter(item => tokens.every(token => item.search.includes(token))).map(item => item.id));
    return { ...group, matches, count: matches.size };
  });
  const total = results.reduce((sum, group) => sum + group.count, 0);
  const allMatchCount = total + allAdditionalCount;
  const tabs = [
    { id: "all" as const, count: allMatchCount, label: "すべて" },
    ...results.map(group => ({
      ...group,
      label: group.id === "papers" && allAdditionalCount > 0 ? "論文・研究" : group.label,
      count: group.count + (group.id === "papers" ? allAdditionalCount : 0),
    })),
  ];
  const count = category === "all" ? total : results.find(group => group.id === category)?.count ?? 0;
  const selectedMatchCount = count + additionalCount;
  const hasOtherMatches = category !== "all" && allMatchCount > selectedMatchCount;

  function showAllMatches() {
    filter("all", query);
    input.current?.focus();
  }

  return <>
    <section id="library-search-panel" tabIndex={-1} aria-label="資料を探す" className="library-discovery scroll-mt-28">
      <div className="library-search">
        <div className="library-search-label">
          <label htmlFor="library-search" className="text-sm font-bold text-pine">資料を検索</label>
          <p id="library-search-hint" className="text-sm ui-muted">症状・ツボ・古典名・著者・掲載誌・年・DOI・PMID</p>
        </div>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 ui-muted" aria-hidden="true" />
          <input id="library-search" type="search" ref={input} aria-describedby="library-search-hint" value={query}
            onChange={event => filter(category, event.target.value)} placeholder="例　不眠 2025"
            className="w-full min-h-11 pl-10 pr-14 py-3 rounded-lg text-base bg-panel border border-linen text-coal placeholder:text-muted"
          />
          {query && <button type="button" aria-label="検索をクリア" onClick={() => { filter(category, ""); input.current?.focus(); }}
            className="absolute right-1 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-md ui-muted">
            <X size={20} aria-hidden="true" />
          </button>}
        </div>
      </div>
      <div role="group" aria-label="資料の分類" className="library-category-filters text-sm">
        {tabs.map(tab => {
          const Icon = icons[tab.id];
          return <button key={tab.id} type="button" aria-pressed={tab.id === category}
            onClick={() => filter(tab.id, query)} className="library-category-button font-semibold">
            <Icon aria-hidden="true" size={18} /><span>{tab.label}</span><span>({tab.count})</span>
          </button>;
        })}
      </div>
      <div className="library-result-summary">
        <h2 aria-live="polite" aria-atomic="true" className="font-serif text-base font-bold text-coal">
          {additionalCount ? <>資料{count}件・別枠の研究記事{additionalCount}件</> : <>検索結果：{count}件</>}
        </h2>
        {children}
      </div>
      {tokens.length > 0 && selectedMatchCount > 0 && hasOtherMatches && (
        <button type="button" className="ui-text-link inline-flex min-h-11 items-center text-sm" onClick={showAllMatches}>
          全分類の{allMatchCount}件を見る
        </button>
      )}
    </section>

    {!tokens.length && category === "all" && archive.length > 0 && <details className="reference-disclosure">
      <summary>研究アーカイブをPMIDから選ぶ（{archive.length}件）</summary>
      <ul className="reference-disclosure-body">{archive.map(article => (
        <li key={article.href} id={"pmid-" + article.pmid} className="scroll-mt-28">
          <Link href={article.href} prefetch={false} className="ui-text-link inline-flex min-h-11 items-center py-2">PMID {article.pmid}　{article.title}</Link>
        </li>
      ))}</ul>
    </details>}
    {articles.length > 0 && <section className="rounded-xl border border-frame p-4 space-y-2" aria-label="研究アーカイブの検索結果">
      <h2 className="font-serif text-lg font-bold" aria-live="polite">研究アーカイブに{articles.length}件</h2>
      <p className="text-sm ui-muted">上の資料数には含まれない、はり太郎の研究紹介記事です。</p>
      <ul>{articles.map(article => <li key={article.href} id={"pmid-" + article.pmid} className="scroll-mt-28">
        <Link href={article.href} className="ui-text-link inline-flex min-h-11 flex-wrap items-center gap-x-3 py-2">{article.title}<span className="text-sm">PMID {article.pmid}</span></Link>
      </li>)}</ul>
      <Link href="/learn/acupuncture/research" className="ui-text-link">テーマ別の研究解説を読む</Link>
    </section>}
    {explanations.length > 0 && <section className="rounded-xl border border-frame p-4 space-y-2" aria-label="テーマ別の研究解説">
      <h2 className="font-serif text-lg font-bold" aria-live="polite">テーマ別の研究解説に{explanations.length}件</h2>
      <ul>{explanations.map(article => <li key={article.href}>
        <Link href={article.href} className="ui-text-link inline-flex min-h-11 items-center">{article.title}</Link>
      </li>)}</ul>
    </section>}
    {count === 0 && !explanations.length && !articles.length && <section aria-labelledby="library-empty-title" className="rounded-xl bg-panel p-5 sm:p-6 space-y-3">
      <h2 id="library-empty-title" className="font-serif text-xl font-bold">該当する資料がありません</h2>
      <p>{hasOtherMatches ? "ほかの分類に一致する資料や研究記事があります。" : "語句を短くするか、検索をクリアしてお試しください。"}</p>
      <button type="button" className="page-secondary-action" onClick={() => {
        if (hasOtherMatches) showAllMatches();
        else { filter("all", ""); input.current?.focus(); }
      }}>
        {hasOtherMatches ? `全分類の${allMatchCount}件を見る` : "検索をクリア"}
      </button>
    </section>}

    {results.map(group => (
      <section key={group.id} hidden={!group.count || (category !== "all" && category !== group.id)}
        className="library-group" aria-labelledby={`library-${group.id}`}>
        <header>
          <h2 id={`library-${group.id}`}>{group.title} <span>{group.count}件</span></h2>
          {group.id === "cases" && <Link className="ui-text-link" href="/cases">模擬症例を一覧で見る</Link>}
        </header>
        {group.intro}
        <div className="library-grid">
          {group.records.map(item => (
            <article key={item.id} id={item.id} hidden={!group.matches.has(item.id)}
              className={`library-record scroll-mt-28${group.id === "papers" ? " library-paper-card" : ""}`}>
              {group.id !== "cases" && <div className="library-shortcuts">
                <a href={`#${item.id}`} aria-describedby={item.id.replace("-", "-title-")}>固定リンク</a>
                <a href="#library-search-panel">資料の検索に戻る</a>
              </div>}
              {item.content}
            </article>
          ))}
        </div>
        <a href="#library-search-panel" className="ui-text-link min-h-11 text-sm">資料の検索に戻る ↑</a>
      </section>
    ))}
  </>;
}
