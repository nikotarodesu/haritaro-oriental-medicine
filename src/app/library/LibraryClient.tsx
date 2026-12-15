"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, FileText, GraduationCap, Search, X } from "lucide-react";
import { prepareSearchQuery } from "@/utils/search";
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

export default function LibraryClient({ groups, children }: { groups: LibraryGroup[]; children: ReactNode }) {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let frame = 0;
    function reveal() {
      cancelAnimationFrame(frame);
      const record = document.getElementById(window.location.hash.slice(1))?.closest("article.library-record");
      if (!record) return;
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
  }, []);

  function filter(next: Category, value: string) {
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setQuery(value);
    setCategory(next);
  }

  const { tokens } = prepareSearchQuery(query);
  const results = groups.map(group => {
    const matches = new Set(group.records.filter(item => tokens.every(token => item.search.includes(token))).map(item => item.id));
    return { ...group, matches, count: matches.size };
  });
  const total = results.reduce((sum, group) => sum + group.count, 0);
  const tabs = [{ id: "all" as const, count: total, label: "すべて" }, ...results];
  const count = tabs.find(tab => tab.id === category)?.count ?? 0;

  return <>
    <section id="library-search-panel" tabIndex={-1} aria-label="資料を探す" className="library-discovery scroll-mt-28 rounded-xl border border-frame bg-panel p-4 sm:p-6">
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
            onClick={() => filter(tab.id, query)} className="library-category-button rounded-xl border font-semibold">
            <Icon aria-hidden="true" size={18} /><span>{tab.label}</span><span>({tab.count})</span>
          </button>;
        })}
      </div>
      <div className="library-result-summary">
        <h2 aria-live="polite" aria-atomic="true" className="font-serif text-base font-bold text-coal">検索結果：{count}件</h2>
        {children}
      </div>
    </section>

    {count === 0 && <section aria-labelledby="library-empty-title" className="rounded-xl bg-panel p-5 sm:p-6 space-y-3">
      <h2 id="library-empty-title" className="font-serif text-xl font-bold">該当する資料がありません</h2>
      <p>{total ? "ほかの分類に一致する資料があります。" : "語句を短くするか、検索をクリアしてお試しください。"}</p>
      <button type="button" className="page-secondary-action" onClick={() => { filter("all", total ? query : ""); input.current?.focus(); }}>
        {total ? `全分類の${total}件を見る` : "検索をクリア"}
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
