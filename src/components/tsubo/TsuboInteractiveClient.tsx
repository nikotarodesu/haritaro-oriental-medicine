"use client";

import { Suspense, useState, useMemo, useEffect, useRef, useCallback, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ATLAS_SEARCH_POINTS, type AtlasSearchPoint } from "@/data/tsubo/directorySearch";
import { compareAcupointsByMeridianOrder } from "@/data/tsubo/meridianOrder";
import { MERIDIANS } from "@/data/tsubo/meridiansData";
import { 
  Compass, 
  SlidersHorizontal,
  ChevronDown,
  Search, 
  ArrowRight, 
  RotateCcw, 
  LayoutGrid, 
  List, 
  ChevronLeft, 
  ChevronRight, 
  X 
} from "lucide-react";
import BodyMapSvg, { type BodyMapChoice } from "@/components/tsubo/BodyMapSvg";
import ResultThumbnail from "@/components/tsubo/ResultThumbnail";
import PosteriorNeckIndexLink from "@/components/tsubo/PosteriorNeckIndexLink";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import { getPointSearchTopic, normalizeSearchText } from "@/utils/search";
import { belongsToAtlasClassification, getAtlasClassification } from "@/utils/atlasClassificationSearch";
import { prepareAcupointSearch, getAcupointMatchReason, acupointLocationPriority } from "@/utils/acupointSearch";
import { getKeyPointFilterLabel, isAcupointInKeyPointType, KEY_POINT_FILTER_LABELS } from "@/data/tsubo/keyPointTypes";
import { setAnalyticsDisabled, trackAtlasIndexAction } from "@/utils/analytics";
import { readAtlasBodyMapView, atlasDictionaryHref, readAtlasIndexPosition, restoreAtlasIndexGroups, focusAtlasIndexPoint, revealAtlasIndexFragment, rememberAtlasDictionaryPosition, takeAtlasDictionaryRestore, type AtlasDictionaryPosition, type AtlasBodyMapView } from "@/utils/atlasDictionaryPosition";
import { EXTRA_POINTS } from "@/data/tsubo/extraPoints";
import { TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import { atlasLocationWithoutUnitNote } from "@/data/tsubo/friendlyLocations";

type SortOption = "meridian" | "kana" | "detailed";
type ViewMode = "grid" | "table";

const PAGE_SIZE = 24;

const extraPointKey = (term: string) => normalizeSearchText(term).replace(/[-\s]/g, "");
const extraPointLookup = new Map(EXTRA_POINTS.flatMap(point =>
  [point.name, point.kana, point.code, point.slug, ...point.alternateCodes]
    .map(term => [extraPointKey(term), point] as const),
));
// Keep official names and codes ahead of aliases; never guess on ambiguous aliases.
const extraPointAliases = new Map<string, (typeof EXTRA_POINTS)[number] | null>();
for (const point of EXTRA_POINTS) {
  for (const alias of point.aliases ?? []) {
    const key = extraPointKey(alias);
    if (!key || extraPointLookup.has(key)) continue;
    const previous = extraPointAliases.get(key);
    if (previous === undefined) extraPointAliases.set(key, point);
    else if (previous?.code !== point.code) extraPointAliases.set(key, null);
  }
}
const EXAMPLE_SEARCH_TERMS = ["合谷", "手首", "ひざ"];
const DEFAULT_SELECTION = {
  selectedBodyPart: "すべて",
  selectedMeridian: "すべて",
  selectedCategory: "すべて",
  onlyPublished: false,
};
const DEFAULT_FILTERS = {
  ...DEFAULT_SELECTION,
  searchQuery: "",
  sortOption: "meridian" as SortOption,
  viewMode: "grid" as ViewMode,
  currentPage: 1,
};
type Filters = typeof DEFAULT_FILTERS;
type Selection = typeof DEFAULT_SELECTION;
type SelectionKey = keyof Selection;

const selectionLabels: Record<SelectionKey, string> = {
  selectedBodyPart: "部位", selectedMeridian: "経絡", selectedCategory: "要穴", onlyPublished: "主要経穴",
};

function conflictingSelections(point: AtlasSearchPoint, filters: Selection) {
  const keys: SelectionKey[] = [];
  if (filters.selectedBodyPart !== "すべて" && point.bodyPart !== filters.selectedBodyPart) keys.push("selectedBodyPart");
  if (filters.selectedMeridian !== "すべて" && point.meridianShort !== filters.selectedMeridian) keys.push("selectedMeridian");
  if (filters.selectedCategory !== "すべて" && !isAcupointInKeyPointType(point.codeLower, filters.selectedCategory)) keys.push("selectedCategory");
  if (filters.onlyPublished && point.status !== "published") keys.push("onlyPublished");
  return keys;
}

function TsuboUrlSync({ restore }: { restore: (query: string) => void | (() => void) }) {
  const query = useSearchParams()?.toString() ?? "";
  useEffect(() => restore(query), [query, restore]);
  return null;
}

export default function TsuboInteractiveClient({ bodyMapChoices, heading, featuredPoints, nearbyComparisons, indexLinks, symptomSearch }: {
  heading: ReactNode;
  bodyMapChoices: BodyMapChoice[];
  featuredPoints?: ReactNode;
  nearbyComparisons?: ReactNode;
  indexLinks?: ReactNode;
  symptomSearch?: ReactNode;
}) {
  const allPoints = ATLAS_SEARCH_POINTS;
  const publishedCount = useMemo(() => allPoints.filter(point => point.status === "published").length, [allPoints]);
  const searchIndex = useMemo(() => new Map(allPoints.map(point => [point.code, prepareAcupointSearch(point)])), [allPoints]);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const { searchQuery, selectedBodyPart, selectedMeridian, selectedCategory, onlyPublished, sortOption, viewMode } = filters;
  const [selectedTsubo, setSelectedTsubo] = useState<AtlasSearchPoint | null>(null);
  const [showBodyMap, setShowBodyMap] = useState(true);
  const [bodyMapView, setBodyMapView] = useState<AtlasBodyMapView>("front");
  const [showFilters, setShowFilters] = useState(false);
  const [allPointsOpen, setAllPointsOpen] = useState(false);
  const [returnPosition, setReturnPosition] = useState<AtlasDictionaryPosition | null>(null);
  const lastQuery = useRef("");
  const firstUrlSync = useRef(true);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);
  const composingSearch = useRef(false);

  const restoreUrl = useCallback((query: string) => {
    const position = takeAtlasDictionaryRestore(window, firstUrlSync.current);
    firstUrlSync.current = false;
    if (!position && query === lastQuery.current) return;
    lastQuery.current = query;
    const params = new URLSearchParams(query);
    const sort = params.get("sort");
    const restored: Filters = {
      searchQuery: params.get("q") || "",
      selectedBodyPart: params.get("bodyPart") || DEFAULT_SELECTION.selectedBodyPart,
      selectedMeridian: params.get("meridian") || DEFAULT_SELECTION.selectedMeridian,
      selectedCategory: getKeyPointFilterLabel(params.get("category")) ?? DEFAULT_SELECTION.selectedCategory,
      onlyPublished: params.get("published") === "true",
      sortOption: sort === "kana" || sort === "detailed" ? sort : DEFAULT_FILTERS.sortOption,
      viewMode: params.get("view") === "table" ? "table" : "grid",
      currentPage: Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1),
    };
    setFilters(restored);
    if (position?.bodyMapView) setBodyMapView(position.bodyMapView);
    const openMeridians = position?.filtersOpen ?? (restored.selectedMeridian !== DEFAULT_SELECTION.selectedMeridian);
    setShowFilters(openMeridians);
    const enteringAtlas = !["q", "bodyPart", "meridian", "category", "published", "page", "sort", "view", "id", "highlight"].some(key => params.has(key));
    setShowBodyMap(!openMeridians && (position?.bodyMapOpen ?? enteringAtlas));
    setReturnPosition(position);

    const id = (params.get("id") || params.get("highlight") || "").replace(/^tsubo-/i, "").toLowerCase();
    const point = id ? allPoints.find(item =>
      item.codeLower === id || item.id.toLowerCase() === id || item.legacyId.toLowerCase() === id,
    ) : undefined;
    setSelectedTsubo(point ?? null);
    if (point && !position) {
      const timeout = window.setTimeout(() => {
        document.getElementById(`tsubo-card-${point.codeLower}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 350);
      return () => window.clearTimeout(timeout);
    }
  }, [allPoints]);

  useEffect(() => {
    if (!returnPosition || returnPosition.href !== atlasDictionaryHref(window.location)) return;
    const results = resultsRef.current?.closest("details");
    if (results) results.open = returnPosition.resultsOpen;
    restoreAtlasIndexGroups(returnPosition);
    const frame = window.requestAnimationFrame(() => {
      if (returnPosition.href === atlasDictionaryHref(window.location)) {
        window.scrollTo({ top: returnPosition.scrollY, behavior: "instant" });
        focusAtlasIndexPoint(returnPosition.pointLinkId);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [returnPosition]);

  useEffect(() => {
    let departingPoint: HTMLAnchorElement | null = null;
    function rememberPosition() {
      if (window.location.pathname !== "/tsubo") return;
      const results = resultsRef.current?.closest("details");
      rememberAtlasDictionaryPosition(window, {
        href: atlasDictionaryHref(window.location),
        scrollY: Math.max(0, window.scrollY),
        bodyMapOpen: document.getElementById("tsubo-body-filter")?.hidden === false,
        filtersOpen: document.getElementById("tsubo-detail-filters")?.hidden === false,
        resultsOpen: results?.open ?? false,
        bodyMapView: readAtlasBodyMapView(),
        ...readAtlasIndexPosition(departingPoint ?? document.activeElement),
      });
    }
    function onLinkClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const group = event.target.closest<HTMLDetailsElement>("details[data-atlas-index]");
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (group) {
        const { atlasIndex, atlasGroup } = group.dataset;
        if (link?.dataset.atlasPoint) trackAtlasIndexAction(atlasIndex, atlasGroup, link.dataset.atlasPoint);
        else if (!group.open && event.target.closest("summary")?.parentElement === group) trackAtlasIndexAction(atlasIndex, atlasGroup);
      }
      if (!link || link.target === "_blank") return;
      if (link.origin === window.location.origin && link.pathname === window.location.pathname && link.search === window.location.search) {
        // Reapply focus after the native jump, which does not emit hashchange for the same fragment.
        if (link.hash && link.hash === window.location.hash) window.requestAnimationFrame(revealAtlasIndexFragment);
        return;
      }
      departingPoint = link.matches("[data-atlas-point]") ? link : null;
      rememberPosition();
    }
    revealAtlasIndexFragment();
    window.addEventListener("hashchange", revealAtlasIndexFragment);
    document.addEventListener("click", onLinkClick, true);
    window.addEventListener("pagehide", rememberPosition);
    return () => {
      window.removeEventListener("hashchange", revealAtlasIndexFragment);
      document.removeEventListener("click", onLinkClick, true);
      window.removeEventListener("pagehide", rememberPosition);
    };
  }, []);

  function updateFilters(change: Partial<Filters>) {
    const next = { ...filters, ...change };
    setFilters(next);

    const url = new URL(window.location.href);
    const previous = url.searchParams.toString();
    const values = {
      q: next.searchQuery.trim(),
      bodyPart: next.selectedBodyPart !== DEFAULT_SELECTION.selectedBodyPart ? next.selectedBodyPart : "",
      meridian: next.selectedMeridian !== DEFAULT_SELECTION.selectedMeridian ? next.selectedMeridian : "",
      category: next.selectedCategory !== DEFAULT_SELECTION.selectedCategory ? next.selectedCategory : "",
      published: next.onlyPublished ? "true" : "",
      sort: next.sortOption !== DEFAULT_FILTERS.sortOption ? next.sortOption : "",
      view: next.viewMode !== DEFAULT_FILTERS.viewMode ? next.viewMode : "",
      page: next.currentPage > 1 ? String(next.currentPage) : "",
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    const query = url.searchParams.toString();
    if (query !== previous) {
      lastQuery.current = query;
      // Stop the Google tag before its history listener can see a search URL.
      if (query) setAnalyticsDisabled(true);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }

  const normalizedQuery = normalizeSearchText(searchQuery);
  const searchTopic = getPointSearchTopic(normalizedQuery);
  const classification = getAtlasClassification(searchTopic);
  const exactCode = searchIndex.has(searchTopic.toUpperCase()) ? searchTopic : undefined;

  // 検索・フィルタリング・並び替え処理
  const queryMatches = useMemo(() => allPoints.filter(point => {
    if (!searchTopic) return true;
    if (classification) return belongsToAtlasClassification(point, classification);
    if (exactCode) return point.codeLower.startsWith(exactCode);
    const indexed = searchIndex.get(point.code);
    return indexed ? getAcupointMatchReason(indexed, searchTopic) !== null : false;
  }), [allPoints, classification, exactCode, searchIndex, searchTopic]);

  const filteredTsubos = useMemo(() => {
    const selection = { selectedBodyPart, selectedMeridian, selectedCategory, onlyPublished };
    return queryMatches.filter(point => !conflictingSelections(point, selection).length)
      .sort((a, b) => {
        if (sortOption === "kana") {
          return a.kana.localeCompare(b.kana, "ja");
        }
        if (sortOption === "detailed") {
          if (a.hasDetailedAnatomy && !b.hasDetailedAnatomy) return -1;
          if (!a.hasDetailedAnatomy && b.hasDetailedAnatomy) return 1;
          if (a.status === "published" && b.status !== "published") return -1;
          if (a.status !== "published" && b.status === "published") return 1;
          return compareAcupointsByMeridianOrder(a, b);
        }

        // デフォルト：経絡順（検索語がある場合は完全一致優先）
        if (searchTopic && !classification) {
          const aIndexed = searchIndex.get(a.code)!;
          const bIndexed = searchIndex.get(b.code)!;
          const aExact = [aIndexed.name, aIndexed.code, aIndexed.kana, ...aIndexed.aliases].includes(searchTopic);
          const bExact = [bIndexed.name, bIndexed.code, bIndexed.kana, ...bIndexed.aliases].includes(searchTopic);
          if (aExact !== bExact) return aExact ? -1 : 1;
          const byLocation = acupointLocationPriority(bIndexed, searchTopic) - acupointLocationPriority(aIndexed, searchTopic);
          if (byLocation) return byLocation;
        }

        return compareAcupointsByMeridianOrder(a, b);
      });
  }, [queryMatches, searchIndex, searchTopic, classification, selectedBodyPart, selectedMeridian, selectedCategory, onlyPublished, sortOption]);

  // ページネーション計算
  const primaryResults = exactCode ? filteredTsubos.filter(point => point.codeLower === exactCode) : filteredTsubos;
  const similarCodes = exactCode ? filteredTsubos.filter(point => point.codeLower !== exactCode).sort(compareAcupointsByMeridianOrder) : [];
  const totalItems = primaryResults.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(filters.currentPage, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const paginatedTsubos = primaryResults.slice(pageStart, pageStart + PAGE_SIZE);

  // Offer the smallest set of changes that actually restores a primary match.
  let recoveryKeys: SelectionKey[] | undefined;
  if (totalItems === 0) {
    for (const point of queryMatches) {
      if (exactCode && point.codeLower !== exactCode) continue;
      const keys = conflictingSelections(point, filters);
      if (!recoveryKeys || keys.length < recoveryKeys.length) {
        recoveryKeys = keys;
      }
    }
  }
  const recoveryReset = Object.fromEntries((recoveryKeys ?? []).map(key => [key, DEFAULT_SELECTION[key]]));
  const restoredSelection = { ...filters, ...recoveryReset };
  const recoveredPoints = recoveryKeys ? queryMatches.filter(point =>
    (!exactCode || point.codeLower === exactCode) && !conflictingSelections(point, restoredSelection).length) : [];
  const singleRecovery = recoveredPoints.length === 1 ? recoveredPoints[0] : undefined;

  // 検索語を保って、部位・経脈などの条件だけを解除する。
  const resetSelectionFilters = () => {
    if (!hasSearchQuery) { setShowBodyMap(true); setShowFilters(false); }
    updateFilters({ ...DEFAULT_SELECTION, currentPage: 1 });
    searchInputRef.current?.focus();
  };
  const clearSearchQuery = () => {
    if (!hasSelectionFilters && !showFilters) setShowBodyMap(true);
    updateFilters({ searchQuery: "", currentPage: 1 });
    searchInputRef.current?.focus();
  };
  const searchExample = (term: string) => {
    setShowBodyMap(false);
    updateFilters({ ...DEFAULT_SELECTION, searchQuery: term, currentPage: 1 });
    focusResults();
  };
  const resetAllFilters = () => {
    setShowBodyMap(true); setShowFilters(false);
    updateFilters({ ...DEFAULT_SELECTION, searchQuery: "", currentPage: 1 });
    searchInputRef.current?.focus();
  };
  const goToPage = (page: number) => {
    if (browsingWithoutFilters) setAllPointsOpen(true);
    updateFilters({ currentPage: page });
    focusResults();
  };
  function focusResults() {
    window.requestAnimationFrame(() => {
      const list = resultsRef.current;
      list?.focus({ preventScroll: true });
      list?.scrollIntoView({ block: "start" });
    });
  }

  function recoverMatches() {
    if (!recoveryKeys) return;
    if (!hasSearchQuery) setAllPointsOpen(true);
    setShowBodyMap(false);
    setShowFilters(false);
    updateFilters({ ...recoveryReset, currentPage: 1 });
    if (singleRecovery) {
      // Back returns to the restored result, including its card or table link.
      rememberAtlasDictionaryPosition(window, {
        href: atlasDictionaryHref(window.location), scrollY: window.scrollY,
        bodyMapOpen: false, filtersOpen: false, resultsOpen: true,
        bodyMapView: readAtlasBodyMapView(),
        ...readAtlasIndexPosition(null), pointLinkId: `tsubo-card-${singleRecovery.codeLower}`,
      });
    } else {
      focusResults();
    }
  }

  const hasSearchQuery = searchQuery.trim().length > 0;
  const extraKey = searchTopic.replace(/[-\s]/g, "");
  const extraPoint = extraPointLookup.get(extraKey) ?? extraPointAliases.get(extraKey);
  const selectedFilters = [
    selectedBodyPart !== "すべて" && selectedBodyPart,
    selectedMeridian !== "すべて" && selectedMeridian,
    selectedCategory !== "すべて" && selectedCategory,
    onlyPublished && "主要経穴のみ",
  ].filter(Boolean);
  const hasSelectionFilters = selectedFilters.length > 0;
  const hasRegion = selectedBodyPart !== "すべて";
  const hasMeridian = selectedMeridian !== "すべて";
  const hasOtherFilters = selectedCategory !== "すべて" || onlyPublished;
  const regionalBrowse = !hasSearchQuery && !hasMeridian && !hasOtherFilters;
  const resultTerms = [...new Set([classification?.name ?? searchQuery.trim(), ...selectedFilters].filter(Boolean))];
  const resultLabel = resultTerms.join("・");
  const resultsLinkText = resultTerms.length === 1 ? `${resultLabel}の${totalItems}穴を見る` : `該当する${totalItems}穴を見る`;
  const showRegionOnCard = !hasRegion && classification?.type !== "region";
  const showMeridianOnCard = !hasMeridian && classification?.type !== "meridian";
  const browsingWithoutFilters = !hasSearchQuery && !hasSelectionFilters;
  const showResults = !browsingWithoutFilters || Boolean(selectedTsubo) || currentPage > 1 ||
    sortOption !== DEFAULT_FILTERS.sortOption || viewMode !== DEFAULT_FILTERS.viewMode;

  const similarCodeList = similarCodes.length > 0 && (
    <details key={exactCode} className="atlas-disclosure atlas-region-index" data-atlas-similar-codes>
      <summary>番号が似ているツボ（{similarCodes.length}穴）</summary>
      <ul className="flex flex-wrap gap-2 pb-3">
        {similarCodes.map(point => (
          <li key={point.code}>
            <Link id={`atlas-similar-${point.codeLower}`} data-atlas-point={point.codeLower}
              href={`/tsubo/${point.codeLower}#acupoint-location`} prefetch={false} className="atlas-index-point">
              {point.name}<span>{point.code}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
  const recoveryLabel = recoveryKeys && `${recoveryKeys.map(key => selectionLabels[key]).join("・")}の指定を外して${singleRecovery?.name ?? `${recoveredPoints.length}穴`}を見る`;
  const emptyRegion = totalItems === 0 && hasRegion && bodyMapChoices.find(region => region.name === selectedBodyPart);
  const emptyResults = totalItems === 0 && (
    <section id="tsubo-list" data-empty-results ref={resultsRef} tabIndex={-1} aria-label="ツボの検索結果" className="atlas-target tsubo-empty-results">
      <h3 role="status" aria-atomic="true">
        {resultTerms.map(term => `「${term}」`).join("と")}{extraPoint ? `に該当する経穴は0件です。${extraPoint.name}は奇穴です。` : "に該当するツボは0件です"}
      </h3>
      {extraPoint ? (
        <Link prefetch={false} href={`${extraPoint.href}#extra-point-location`} className="atlas-text-action">{extraPoint.name}の位置図を見る <ArrowRight size={16} aria-hidden="true" /></Link>
      ) : recoveryLabel ? (
        singleRecovery ? <Link href={`/tsubo/${singleRecovery.codeLower}#acupoint-diagram`} onNavigate={recoverMatches} prefetch={false} className="atlas-text-action">
          {recoveryLabel}<ArrowRight size={16} aria-hidden="true" />
        </Link> :
          <button type="button" onClick={recoverMatches} className="atlas-text-action">{recoveryLabel}<ArrowRight size={16} aria-hidden="true" /></button>
      ) : (
        <>
          <p>ツボの名前・読み・部位・番号で探し直せます。</p>
          <div className="flex flex-wrap gap-x-4">
            <button type="button" onClick={clearSearchQuery} className="atlas-text-action">検索語をクリア</button>
            {EXAMPLE_SEARCH_TERMS.map(term => <button key={term} type="button" onClick={() => searchExample(term)} className="atlas-text-action">「{term}」で探す</button>)}
          </div>
        </>
      )}
      {emptyRegion && <a href={`#atlas-group-region-${emptyRegion.id}`} className="tsubo-map-all">
        {emptyRegion.name}の全{emptyRegion.count}穴を見る <ArrowRight size={16} aria-hidden="true" />
      </a>}
      {similarCodeList}
    </section>
  );

  const browseTools = (
    <nav aria-label="ツボ図鑑のほかの探し方" className="dictionary-search-shortcuts" data-atlas-browse-tools>
      {!hasSearchQuery && browsingWithoutFilters && totalItems > 0 && (
        <a href="#tsubo-list" className="dictionary-comparison-link">
          <span>全{allPoints.length}穴を見る</span><ArrowRight size={16} aria-hidden="true" />
        </a>
      )}
      {symptomSearch}
      {nearbyComparisons && (
        <a href="#nearby-comparisons" className="dictionary-comparison-link">
          <span>部位別の比較図</span><ArrowRight size={16} aria-hidden="true" />
        </a>
      )}
      <Link prefetch={false} href="/tsubo/compare?empty=1" className="dictionary-comparison-link">
        <span>自分で選んで比べる<small>最大3穴</small></span><ArrowRight size={16} aria-hidden="true" />
      </Link>
    </nav>
  );

  return (
    <div className="tsubo-search-layout atlas-search-layout">
      <Suspense fallback={null}><TsuboUrlSync restore={restoreUrl} /></Suspense>
      <form action="/search" role="search" aria-label="ツボ図鑑内の検索" className="atlas-search-panel"
        data-panel={showBodyMap ? "map" : showFilters ? "meridians" : undefined}
        data-searching={hasSearchQuery || undefined} onSubmit={event => {
        event.preventDefault();
        if (composingSearch.current) return;
        const results = resultsRef.current;
        if (!results) return;
        const disclosure = results.closest("details");
        if (disclosure) disclosure.open = true;
        focusResults();
      }}>
        <div className="atlas-query">
          {heading}
          <label htmlFor="tsubo-search" className="sr-only">ツボを検索</label>
          <div className="atlas-query-field">
            <Search aria-hidden="true" size={19} />
            <input
              id="tsubo-search"
              name="q"
              ref={searchInputRef}
              aria-describedby="tsubo-search-examples"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              value={searchQuery}
              onCompositionStart={() => { composingSearch.current = true; }}
              onCompositionEnd={() => { composingSearch.current = false; }}
              onChange={event => {
                const value = event.target.value;
                if (!searchQuery.trim() && value.trim()) {
                  setShowBodyMap(false);
                  setShowFilters(false);
                }
                if (searchQuery.trim() && !value.trim() && !hasSelectionFilters && !showFilters) setShowBodyMap(true);
                updateFilters({ searchQuery: value, currentPage: 1 });
              }}
              placeholder="合谷、手首、LI4"
              className="atlas-search-input atlas-target"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearchQuery}
                className="atlas-query-clear"
                title="検索語をクリア"
                aria-label="検索語をクリア"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button type="submit" className="atlas-query-submit">検索</button>
          </div>
          <p id="tsubo-search-examples" className={hasSearchQuery ? "sr-only" : "atlas-query-hint"}>
            名前・読み・部位・経絡・コードで探せます。
          </p>
          {extraPoint && totalItems > 0 && (
            <div className="rounded-lg border border-frame bg-panel-selected px-3">
              <Link prefetch={false} href={extraPoint.href} className="atlas-text-action">
                奇穴の索引で{extraPoint.name}（{extraPoint.code}）を見る <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          )}
          <div className="tsubo-filter-toggles">
            <button type="button" onClick={() => { setShowBodyMap(!showBodyMap); setShowFilters(false); }}
              aria-expanded={showBodyMap} aria-controls="tsubo-body-filter" className="tsubo-filter-toggle">
              <Compass aria-hidden="true" className="h-4 w-4" />
              <span>{hasRegion ? `部位（${selectedBodyPart}）` : "人体図から探す"}</span>
              <ChevronDown aria-hidden="true" className="tsubo-toggle-chevron h-4 w-4" />
            </button>
            <button type="button" onClick={() => { setShowFilters(!showFilters); setShowBodyMap(false); }}
              aria-expanded={showFilters} aria-controls="tsubo-detail-filters" className="tsubo-filter-toggle">
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              <span>{hasMeridian ? `経絡（${selectedMeridian}）` : "経絡から探す"}</span>
              <ChevronDown aria-hidden="true" className="tsubo-toggle-chevron h-4 w-4" />
            </button>
          </div>
        </div>
        <section id="tsubo-body-filter" hidden={!showBodyMap} aria-label="部位を選択">
          <BodyMapSvg choices={bodyMapChoices} selectedBodyPart={selectedBodyPart} showCounts={regionalBrowse}
            emptyResults={showBodyMap && emptyResults}
            view={bodyMapView} onViewChange={setBodyMapView}
            onSelectBodyPart={part => {
              updateFilters({ selectedBodyPart: part, currentPage: 1 });
              if (part !== "すべて") { setShowBodyMap(false); focusResults(); }
            }} />
          <div className="atlas-filter-destinations">
            {totalItems > 0 && hasRegion && !regionalBrowse && <a href="#tsubo-list" className="tsubo-result-jump">{resultsLinkText}<ArrowRight aria-hidden="true" size={16} /></a>}
            {!hasRegion && <a href="#illustrated-points" className="atlas-search-index-link">部位別の索引</a>}
          </div>
        </section>
        <section id="tsubo-detail-filters" hidden={!showFilters} aria-label="経絡を選択">
          <h2>経絡を選ぶ</h2>
          <div className="atlas-filter-list atlas-meridian-choices">
            {MERIDIANS.map(({ id, shortName, codePrefix, totalPoints }) => (
              <button key={id} type="button" aria-pressed={selectedMeridian === shortName}
                onClick={() => updateFilters({ selectedMeridian: selectedMeridian === shortName ? "すべて" : shortName, currentPage: 1 })}>
                {shortName}<small>{codePrefix}{!hasSearchQuery && !hasRegion && !hasOtherFilters && ` · ${totalPoints}穴`}</small>
              </button>
            ))}
          </div>
          {showFilters && emptyResults}
          <div className="atlas-filter-destinations">
            {totalItems > 0 && hasMeridian && <a href="#tsubo-list" className="tsubo-result-jump">{resultsLinkText}<ArrowRight aria-hidden="true" size={16} /></a>}
            <a href="#tsubo-index" className="atlas-search-index-link">経絡別の索引</a>
          </div>
        </section>
        <div className="atlas-search-options">
          <details className="atlas-other-filters" open={hasOtherFilters || undefined}>
            <summary>
              <strong>絞り込み</strong>
              {hasOtherFilters ? [selectedCategory !== "すべて" && selectedCategory, onlyPublished && "主要経穴"].filter(Boolean).join("・") : "要穴・主要経穴"}
            </summary>
            <div className="atlas-filter-list" aria-label="要穴分類" role="group">
              {KEY_POINT_FILTER_LABELS.map(category => (
                <button key={category} type="button" aria-pressed={selectedCategory === category}
                  onClick={() => updateFilters({ selectedCategory: selectedCategory === category ? "すべて" : category, currentPage: 1 })}>
                  {category}
                </button>
              ))}
            </div>
            <label><input type="checkbox" checked={onlyPublished}
              onChange={event => updateFilters({ onlyPublished: event.target.checked, currentPage: 1 })} />
              主要経穴（{publishedCount}穴）のみ表示</label>
          </details>
          {!showBodyMap && !showFilters && emptyResults}
          {!browsingWithoutFilters && !hasSearchQuery && totalItems > 0 &&
            !(showBodyMap && hasRegion || showFilters && hasMeridian) && (
              <a href="#tsubo-list" className="tsubo-result-jump">{resultsLinkText}<ArrowRight size={16} aria-hidden="true" /></a>
            )}
          {/* PCでは下部の全面幅リンク行の代わりに、左カラムへ補助導線カードを積む（デザイン案9） */}
          {browsingWithoutFilters && (
            <nav aria-label="ツボ図鑑のほかの探し方（左カラム）" className="dictionary-browse-cards">
              {browsingWithoutFilters && totalItems > 0 && (
                <a href="#tsubo-list">
                  <span>全{allPoints.length}穴を見る</span><ArrowRight size={16} aria-hidden="true" />
                </a>
              )}
              <Link prefetch={false} href={TSUBO_SYMPTOM_INDEX_PATH}>
                <span>{TSUBO_SYMPTOM_INDEX_TITLE}</span><ArrowRight size={16} aria-hidden="true" />
              </Link>
              {nearbyComparisons && (
                <a href="#nearby-comparisons">
                  <span>部位別の比較図</span><ArrowRight size={16} aria-hidden="true" />
                </a>
              )}
              <Link prefetch={false} href="/tsubo/compare?empty=1">
                <span>自分で選んで比べる<small>最大3穴</small></span><ArrowRight size={16} aria-hidden="true" />
              </Link>
            </nav>
          )}
        </div>
      </form>
      {browsingWithoutFilters && <>{browseTools}{indexLinks}</>}

      {browsingWithoutFilters && <>{featuredPoints}{nearbyComparisons}</>}

      {/* 経穴一覧セクション */}
      {totalItems > 0 && <HashTargetDetails
        className={`atlas-disclosure dictionary-result-disclosure${showResults ? " dictionary-result-disclosure--active" : ""}`}
        summary={browsingWithoutFilters ? `全${allPoints.length}穴の一覧` : "絞り込み結果"}
        open={showResults || allPointsOpen}
        onToggle={event => {
          if (!showResults) setAllPointsOpen(event.currentTarget.open);
        }}
      >
      <section ref={resultsRef} id="tsubo-list" tabIndex={-1} aria-label="ツボの検索結果" className="atlas-target space-y-4">
        {/* 一覧上部コントロールバー */}
        <div className="tsubo-results-toolbar">
          <div className="min-w-0 space-y-1">
            <p role="status" aria-live="polite" aria-atomic="true" className="tsubo-result-count">
              {(showResults || allPointsOpen) && <>
                {resultLabel ? `${resultLabel}　` : "全"}{exactCode && "完全一致 "}<strong>{totalItems}</strong>穴
                {totalPages > 1 && <span className="tsubo-page-range">（{pageStart + 1}〜{pageStart + paginatedTsubos.length}穴目）</span>}
              </>}
              {searchTopic !== normalizedQuery && !classification && <span className="ms-2 inline-block text-sm">「{searchTopic}」で検索</span>}
            </p>
            {resultTerms.length === 1 && resultLabel === "首・肩" && <PosteriorNeckIndexLink />}
            {hasSelectionFilters && <div className="tsubo-reset-actions">
              {hasSearchQuery && <button type="button" onClick={resetSelectionFilters}>検索語を保って条件を解除</button>}
              <button type="button" onClick={resetAllFilters}><RotateCcw aria-hidden="true" className="h-4 w-4" />
                {hasSearchQuery || selectedFilters.length > 1 ? "すべて解除" : "条件を解除"}
              </button>
            </div>}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {/* 並び順 */}
            {!exactCode && <select
              value={sortOption}
              aria-label="経穴の並び順"
              onChange={event => updateFilters({ sortOption: event.target.value as SortOption, currentPage: 1 })}
              className="bg-white dark:bg-[#17212A] border border-[#D8CFC0] dark:border-[#2A3B4A] rounded-lg px-2.5 py-1 text-xs text-[#333835] dark:text-[#C5D2DB]"
            >
              <option value="meridian">{searchTopic && !classification ? "一致を優先" : "経絡順（流注順）"}</option>
              <option value="kana">五十音順</option>
              <option value="detailed">主要経穴を先に表示</option>
            </select>}

            {/* 表示モード（グリッド／テーブル） */}
            <div role="group" aria-label="検索結果の表示形式" className="tsubo-view-switch">
              <button
                type="button"
                onClick={() => updateFilters({ viewMode: "grid" })}
                aria-pressed={viewMode === "grid"}
              >
                <LayoutGrid size={15} aria-hidden="true" />カード
              </button>
              <button
                type="button"
                onClick={() => updateFilters({ viewMode: "table" })}
                aria-pressed={viewMode === "table"}
              >
                <List size={15} aria-hidden="true" />表
              </button>
            </div>
          </div>
        </div>

        {/* 経穴グリッド表示 */}
        {viewMode === "grid" ? (
          <div className="atlas-result-grid">
            {paginatedTsubos.map((point) => {
              const indexed = searchIndex.get(point.code);
              const matchReason = indexed && !classification && !exactCode ? getAcupointMatchReason(indexed, searchTopic) : null;
              const locationPreview = point.locationSimple.match(/^[^。]+。?/)?.[0] ?? point.locationSimple;
              return (
                <Link
                  key={point.id}
                  href={`/tsubo/${point.codeLower}#acupoint-location`}
                  prefetch={false}
                  id={`tsubo-card-${point.codeLower}`}
                  data-atlas-point={point.codeLower}
                  className="dictionary-result-card atlas-result-card"
                  data-selected={selectedTsubo?.id === point.id ? true : undefined}
                >
                  <ResultThumbnail code={point.codeLower} />
                  <div className="atlas-result-title">
                    <h3>{point.name} <span>{point.kana}</span></h3>
                    <span className="atlas-code">{point.code}</span>
                  </div>
                  <p className="atlas-result-location">{locationPreview}</p>
                  <div className="atlas-result-footer">
                    <p className="atlas-result-meta">
                      {[showRegionOnCard && point.bodyPart, showMeridianOnCard && point.meridian].filter(Boolean).join(" · ")}
                      {matchReason && <span className="atlas-result-match">{matchReason}</span>}
                    </p>
                    <ArrowRight aria-hidden="true" size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          /* テーブル表示 */
          <div className="overflow-x-auto rounded-2xl border border-linen  bg-white dark:bg-[#17212A]">
            <table className="tsubo-point-table w-full text-left text-sm" aria-label="経穴と位置の一覧">
              {paginatedTsubos.some(point => /\d寸/.test(point.locationSimple)) && (
                <caption className="px-3 py-2 text-left font-normal">
                  寸は、体の二つの目印の間を等分して表す長さです。{" "}
                  <Link prefetch={false} href="/tsubo/basics/bone-cun" className="atlas-source-link">寸の測り方</Link>
                </caption>
              )}
              <thead className="bg-paper  border-b border-linen  text-[var(--text-secondary)]">
                <tr>
                  <th scope="col" className="tsubo-table-wide p-3">コード</th>
                  <th scope="col" className="tsubo-table-identity p-3">経穴名</th>
                  {showMeridianOnCard && <th scope="col" className="tsubo-table-wide p-3">経絡</th>}
                  {showRegionOnCard && <th scope="col" className="tsubo-table-wide p-3">部位</th>}
                  <th scope="col" className="p-3">位置の目印</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE0] dark:divide-[#22303D]">
                {paginatedTsubos.map((point) => (
                  <tr key={point.id} className="hover:bg-[#FAF8F5] dark:hover:bg-[#15202B]">
                    <td className="tsubo-table-wide p-3 font-mono font-bold text-pine ">
                      {point.code}
                    </td>
                    <th scope="row" className="tsubo-table-identity p-3">
                      <Link id={`tsubo-card-${point.codeLower}`} data-atlas-point={point.codeLower}
                        href={`/tsubo/${point.codeLower}#acupoint-location`} prefetch={false} className="tsubo-table-point">
                        <span className="tsubo-table-code">{point.code}</span>
                        <span className="tsubo-table-name">{point.name}</span>
                        <span className="tsubo-table-reading">{point.kana}</span>
                      </Link>
                    </th>
                    {showMeridianOnCard && <td className="tsubo-table-wide p-3 text-[#59615D] dark:text-[#A0B0BC]">{point.meridian}</td>}
                    {showRegionOnCard && <td className="tsubo-table-wide p-3 text-[#59615D] dark:text-[#A0B0BC]">{point.bodyPart}</td>}
                    <td className="tsubo-table-location p-3">
                      {atlasLocationWithoutUnitNote(point.locationSimple)}
                      {(showRegionOnCard || showMeridianOnCard) && <small className="tsubo-table-context">
                        {[showRegionOnCard && point.bodyPart, showMeridianOnCard && point.meridianShort].filter(Boolean).join(" · ")}
                      </small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {similarCodeList}

        {/* ページネーション */}
        {totalPages > 1 && (
          <nav className="tsubo-pagination" aria-label="検索結果のページ">
            <button
              type="button"
              aria-label="前のページ"
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <select className="tsubo-page-select" aria-label="ページを選ぶ" value={currentPage}
              onChange={event => goToPage(Number(event.target.value))}>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
                <option value={page} key={page}>{page} / {totalPages} ページ</option>
              ))}
            </select>
            <div className="tsubo-page-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
                ) {
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      aria-label={`${pageNum}ページ目`}
                      aria-current={currentPage === pageNum ? "page" : undefined}
                      onClick={() => goToPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                  return <span key={pageNum} aria-hidden="true">…</span>;
                }
                return null;
              })}
            </div>

            <button
              type="button"
              aria-label="次のページ"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </nav>
        )}
      </section>
      </HashTargetDetails>}

      {!browsingWithoutFilters && <>
        {browseTools}
        {indexLinks}
      </>}
      {!browsingWithoutFilters && nearbyComparisons}
    </div>
  );
}
