"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { ResearchArticle } from "@/data/researchData";
import { normalizeSearchText, prepareSearchQuery, publicationIdentifier, SEARCH_QUERY_LIMIT } from "@/utils/search";

type ArchiveEntry = Pick<ResearchArticle,
  "slug" | "title" | "publishedAt" | "symptomTags" | "design" | "summary" | "pmid" | "fullTextChecked"
> & { search: string };

interface Props {
  articles: readonly ArchiveEntry[];
  tags: readonly string[];
}

export default function ResearchIndexClient({ articles, tags }: Props) {
  const [activeTag, setActiveTag] = useState("");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  // Keep the search on the archive's history entry, out of URLs and referrers.
  function rememberFilters(event: MouseEvent<HTMLUListElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element) || !event.target.closest("a[href]")) return;
    if (!query && !activeTag) return;
    try {
      window.history.replaceState({ ...window.history.state, researchFilter: { query, activeTag } }, "");
    } catch { /* A browser history restriction must not block the article link. */ }
  }

  useEffect(() => {
    const saved = window.history.state?.researchFilter;
    if (!saved) return;
    const frame = requestAnimationFrame(() => {
      if (typeof saved.query === "string") setQuery(saved.query.slice(0, SEARCH_QUERY_LIMIT));
      if (tags.includes(saved.activeTag)) setActiveTag(saved.activeTag);
      const state = { ...window.history.state };
      delete state.researchFilter;
      window.history.replaceState(state, "");
    });
    return () => cancelAnimationFrame(frame);
  }, [tags]);

  const { tokens } = prepareSearchQuery(publicationIdentifier(normalizeSearchText(query)) ?? query);
  const visible = articles.filter(article =>
    (!activeTag || article.symptomTags.includes(activeTag)) &&
    tokens.every(token => article.search.includes(token) || normalizeSearchText(article.summary).includes(token))
  );

  return (
    <section aria-label="研究紹介の一覧" className="research-index">
      <div className="research-filters" role="search" aria-label="研究記事を探す" data-clarity-sensitive>
        <label>
          <Search aria-hidden="true" size={18} />
          <input ref={input} type="search" value={query} maxLength={SEARCH_QUERY_LIMIT}
            aria-label="ツボ名・論文名・著者・PMID・DOIで検索" placeholder="ツボ名、PMID、DOIなど"
            onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="症状で絞り込む" value={activeTag} onChange={event => setActiveTag(event.target.value)}>
          <option value="">すべての症状</option>
          {tags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
        </select>
      </div>
      <div className="research-count">
        <h2 aria-live="polite" aria-atomic="true">{activeTag || "研究記事"}（{visible.length}件）</h2>
        {query || activeTag ? (
          <button type="button" className="ui-text-link" onClick={() => {
            setActiveTag("");
            setQuery("");
            input.current?.focus();
          }}>絞り込みを解除</button>
        ) : <span>公開日の新しい順</span>}
      </div>
      <ul role="list" onClickCapture={rememberFilters}>
        {visible.map((article) => (
          <li key={article.slug} className="research-record">
            <div className="research-meta">
              <strong>{article.symptomTags.join("・")}</strong>
              <time dateTime={article.publishedAt}>{article.publishedAt}</time>
            </div>
            <div className="min-w-0">
              <p className="research-design">{article.design}</p>
              <h3>
                <Link href={`/research/${article.slug}`} prefetch={false}>
                  {article.title}<ArrowRight size={18} aria-hidden="true" />
                </Link>
              </h3>
              <div className="research-record-links">
                <Link href={`/research/${article.slug}#${article.slug}-results`} prefetch={false}>結果</Link>
                <Link href={`/research/${article.slug}#${article.slug}-limitations`} prefetch={false}>研究の限界</Link>
                <Link href={`/research/${article.slug}#${article.slug}-source`} prefetch={false}>出典・PMID {article.pmid}</Link>
              </div>
              <details>
                <summary>要約を読む（{article.fullTextChecked ? "本文の図表も確認" : "抄録を確認"}）</summary>
                <p>{article.summary}</p>
              </details>
            </div>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="py-6">該当する研究が見つかりません。症状の指定を外すか、検索語を短くしてみてください。</p>
      )}
    </section>
  );
}
