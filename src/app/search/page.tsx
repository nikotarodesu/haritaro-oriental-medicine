import SearchGuidance from "@/components/search/SearchGuidance";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import PlatformSearchForm from "@/components/search/PlatformSearchForm";
import PlatformSearchResults from "@/components/search/PlatformSearchResults";
import PlatformSearchResultCard from "@/components/search/PlatformSearchResultCard";
import { preparePurposeSearchQuery, SEARCH_PURPOSES } from "@/utils/searchPurpose";
import { atlasClassificationHref } from "@/utils/atlasClassificationSearch";
import { findPublicReadingResults } from "@/data/publicReadingSearch";
import { getPointSearchTopic, matchesSearchCategory, normalizeSearchText, parseSearchCategory, SEARCH_CATEGORIES, SEARCH_QUERY_LIMIT, searchResultsHref } from "@/utils/search";

export const metadata: Metadata = {
  title: "サイト内検索｜ツボ・症状・東洋医学",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

const PAGE_SIZE = 24;

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[]; category?: string | string[]; purpose?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, SEARCH_QUERY_LIMIT) : "";
  const category = parseSearchCategory(params.category);
  const selectedPurpose = SEARCH_PURPOSES.find(option => option.id === params.purpose) ?? SEARCH_PURPOSES[0];
  const requestedPurpose = selectedPurpose.id;
  const categoryLabel = SEARCH_CATEGORIES.find(option => option.id === category)?.label;
  const { matchedTopic, classification, purpose } = preparePurposeSearchQuery(query, requestedPurpose);
  const normalizedQuery = normalizeSearchText(query.replace(/[?？。!！]+\s*$/, ""));
  const dictionaryHref = getPointSearchTopic(normalizedQuery) !== normalizedQuery
    ? `/tsubo?${new URLSearchParams({ q: query })}` : null;
  const allResults = findPublicReadingResults(query, requestedPurpose);
  const results = category === "all" ? allResults : allResults.filter(result => matchesSearchCategory(result.item, category));
  const hasResultsInOtherCategories = results.length === 0 && allResults.length > 0;
  const hasAtlasPoints = results.some(result => result.item.type === "acupoint");
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const requestedPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(totalPages, requestedPage)) : 1;
  const searchUrl = (nextPage: number) => searchResultsHref(query, category, nextPage, requestedPurpose);
  const emptyMessage = hasResultsInOtherCategories ? "この種類には該当するページがありません。" : "一致するページが見つかりませんでした。";

  return (
    <PlatformSearchResults key={searchUrl(page)} count={query ? results.length : undefined}>
      <h1 className="font-serif text-3xl font-bold">サイト内検索</h1>
      <PlatformSearchForm key={query} query={query} category={category} purpose={requestedPurpose} />
      {query && <section className="space-y-4" aria-labelledby="search-results-title">
        <h2 id="search-results-title" className="sr-only">「{query}」の検索結果</h2>
        <SearchGuidance query={query} />
        <details className="platform-search-filters">
          <summary>
            <SlidersHorizontal aria-hidden="true" size={16} />
            <span className="sr-only">種類と表示順を変更</span>
            <span>{categoryLabel}</span>
            <span className="platform-search-order">{selectedPurpose.label}</span>
            <span className="platform-search-count" role="status" aria-live="polite" aria-atomic="true">
              {results.length}件
              {totalPages > 1 && <span className="hidden sm:inline">（{(page - 1) * PAGE_SIZE + 1}〜{Math.min(page * PAGE_SIZE, results.length)}件目）</span>}
            </span>
            <ChevronDown aria-hidden="true" size={17} />
          </summary>
          <nav className="platform-search-categories" aria-label="検索結果の種類で絞り込む">
            <span className="text-sm font-semibold">種類</span>
            {SEARCH_CATEGORIES.map(filter => <Link key={filter.id} href={searchResultsHref(query, filter.id, 1, requestedPurpose)} aria-current={filter.id === category ? "true" : undefined} prefetch={false}>
              {filter.label}<span className="text-sm tabular-nums">{allResults.filter(({ item }) => matchesSearchCategory(item, filter.id)).length}件</span>
            </Link>)}
          </nav>
          <nav className="platform-search-categories" aria-label="検索結果の表示順">
            <span className="text-sm font-semibold">表示順</span>
            {SEARCH_PURPOSES.map(option => <Link key={option.id} href={searchResultsHref(query, category, 1, option.id)} aria-current={option.id === requestedPurpose ? "true" : undefined} prefetch={false}>{option.label}</Link>)}
          </nav>
        </details>
        {matchedTopic && <p className="ui-muted text-sm [overflow-wrap:anywhere]">「{matchedTopic}」で検索しました。</p>}
        {classification && purpose !== "research" && (category === "all" || category === "atlas")
          ? <Link href={atlasClassificationHref(classification)} prefetch={false} className="page-secondary-action">{classification.name}の{classification.count}穴を図鑑で見る</Link>
          : !classification && hasAtlasPoints && category === "all" && dictionaryHref && results[0]?.item.type !== "acupoint" && <Link href={dictionaryHref} className="page-secondary-action">この検索語でツボ図鑑を絞り込む</Link>}
        {hasAtlasPoints && results.some(result => result.item.type === "symptom" || result.item.searchRole === "professional-guide") && <p className="ui-muted text-sm">ツボ図鑑の結果では、ツボの位置や注意点を確認できます。</p>}
        {results.length === 0 ? <div className="space-y-2 rounded-xl border border-frame px-4 py-3">
          <p className="font-semibold">{emptyMessage}</p>
          {hasResultsInOtherCategories ? <Link href={searchResultsHref(query, "all", 1, requestedPurpose)} className="ui-text-link inline-flex min-h-11 items-center break-all">
            「{query}」の全{allResults.length}件を見る
          </Link> : <>
            <p className="ui-muted">ツボは名前（合谷）、読み方（ごうこく）、経穴コード（LI4）で検索できます。症状は「肩こり」のように短く入力するか、<Link href="/symptoms" className="ui-text-link">症状別ガイド</Link>から探してください。</p>
            <a href="/search#platform-query" className="ui-text-link inline-flex min-h-11 items-center">別の言葉で検索する</a>
          </>}
        </div> : (
          <ul className="platform-result-list">
            {results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(({ item, hint, href }) => (
              <li key={item.id}>
                <PlatformSearchResultCard query={query} item={item} href={href} hint={hint} />
              </li>
            ))}
          </ul>
        )}
        {totalPages > 1 && <nav aria-label="検索結果のページ" className="platform-result-pagination">
          {page > 1 && <Link href={searchUrl(page - 1)} className="ui-text-link">前のページ</Link>}
          <span>{page} / {totalPages}</span>
          {page < totalPages && <Link href={searchUrl(page + 1)} className="ui-text-link">次のページ</Link>}
        </nav>}
      </section>}
    </PlatformSearchResults>
  );
}
