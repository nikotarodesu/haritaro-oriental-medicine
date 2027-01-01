"use client";

import React, { useState, useMemo, useEffect, useRef, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { comparisonChoices } from "@/data/comparisonChoices.generated";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Plus,
  ArrowRight,
  Pencil,
  Printer,
} from "lucide-react";
import { normalizeSearchText } from "@/utils/search";
import { getAtlasLearningPair } from "@/data/tsubo/atlas/learningPairs";
import { atlasPairPracticeReview } from "@/data/tsubo/atlas/practiceReviews";
import AtlasLocationCheck from "@/components/tsubo/atlas/AtlasLocationCheck";
import type { Tsubo } from "@/types/oriental";
import { PRESET_TSUBO_COMPARISONS } from "./presets";
import { comparisonSelectionHref, type ComparisonPairOrigin } from "./selection";

export type ComparisonChoice = Pick<Tsubo, "id" | "code" | "name" | "kana" | "romaji" | "meridian" | "meridianShort">;
export type ComparisonPoint = ComparisonChoice & Pick<Tsubo, "bodyPart" | "locationSimple"> & {
  figureRegion?: string;
  category: readonly string[];
  traditional?: string;
  caution: string;
  symptomWarning?: string;
  hasResearch: boolean;
  locationFigure: React.ReactNode;
};

type SharedForearmNotices = { caution: string; symptomWarning: string; codes: readonly string[] };
const SEARCH_BATCH = 10;

type CompareProps = {
  choices?: readonly ComparisonChoice[];
  selectedTsubos: readonly ComparisonPoint[];
  showFacts?: boolean;
  origin?: ComparisonPairOrigin;
  unavailableCount?: number;
  sharedDiagram?: { figure: ReactNode; guideHref: string; guideLabel: string };
  sharedForearmNotices?: SharedForearmNotices;
};

const COMPARISON_FIELDS = [
  {
    label: "要穴の分類",
    content: (point: ComparisonPoint) => point.category.length > 0 ? (
      <ul className="tsubo-compare-tags">
        {point.category.map(category => <li key={category}>{category}</li>)}
      </ul>
    ) : "特記なし",
  },
  {
    label: "伝統的な使われ方・関連研究",
    content: (point: ComparisonPoint) => (
      <>
        {point.traditional && <p>伝統資料に記された症状：{point.traditional}</p>}
        {point.hasResearch && (
          <Link href={`/tsubo/${point.code.toLowerCase()}#acupoint-research`} className="tsubo-compare-detail-link" data-analytics-action="compare_atlas">研究の範囲と出典</Link>
        )}
        {!point.traditional && !point.hasResearch && "この図鑑で紹介している資料はありません。"}
      </>
    ),
  },
];

function groupNoticeText(points: readonly ComparisonPoint[], field: "caution" | "symptomWarning") {
  const groups = new Map<string, string[]>();
  for (const point of points) {
    const message = point[field];
    if (!message) continue;
    const names = groups.get(message) ?? [];
    names.push(point.name);
    groups.set(message, names);
  }
  return [...groups];
}

function renderNotices(points: readonly ComparisonPoint[], field: "caution" | "symptomWarning", shared?: SharedForearmNotices) {
  const groups = groupNoticeText(points, field);
  const sharedNames = shared && points.filter(point => shared.codes.includes(point.code)).map(point => point.name);
  return (
    <dl className="tsubo-compare-notice-list">
      {shared && sharedNames && (
        <div>
          <dt>{sharedNames.length === points.length ? `${points.length}穴に共通` : `${sharedNames.join("・")}に共通`}</dt>
          <dd>{shared[field]}</dd>
        </div>
      )}
      {groups.map(([message, names]) => (
        <div key={message}>
          <dt>{names.length === points.length && names.length > 1 ? `${names.length}穴に共通` : names.join("・")}</dt>
          <dd>{message}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function CompareClient({ choices = comparisonChoices, selectedTsubos, showFacts = false, origin, unavailableCount = 0, sharedDiagram, sharedForearmNotices }: CompareProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const focusAfterNavigation = useRef<"search" | "results" | null>(null);
  const picker = useRef<HTMLDetailsElement>(null);
  const swapDialog = useRef<HTMLDialogElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [resultLimit, setResultLimit] = useState(SEARCH_BATCH);
  const [pendingSwapTsubo, setPendingSwapTsubo] = useState<ComparisonChoice | null>(null);
  const [targetReplaceIndex, setTargetReplaceIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!showFacts || window.location.hash !== "#tsubo-compare-facts-title") return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("tsubo-compare-facts-title")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showFacts]);

  useEffect(() => {
    const dialog = swapDialog.current;
    if (!dialog) return;
    if (pendingSwapTsubo && !dialog.open) dialog.showModal();
    if (!pendingSwapTsubo && dialog.open) dialog.close();
  }, [pendingSwapTsubo]);

  useEffect(() => {
    const target = focusAfterNavigation.current;
    if (isPending || !target) return;
    focusAfterNavigation.current = null;
    if (picker.current) picker.current.open = target === "search";
    document.getElementById(target === "search" ? "compare-search-input" : "tsubo-compare-result-title")?.focus();
  }, [isPending, selectedTsubos]);

  const selectedCodes = selectedTsubos.map(point => point.code);
  const learningPair = getAtlasLearningPair(selectedCodes);
  const pickerLabel = selectedCodes.length === 0 ? "比べるツボを選ぶ"
    : selectedCodes.length < 3 ? "比べるツボを追加・変更"
    : "比べるツボを変更";
  const sharedMeridian = selectedTsubos.length > 1 && selectedTsubos.every(point => point.meridian === selectedTsubos[0].meridian);
  const fields = sharedMeridian ? COMPARISON_FIELDS : [
    { label: "所属経絡", content: (point: ComparisonPoint) => <strong>{point.meridian}</strong> },
    ...COMPARISON_FIELDS,
  ];

  // 検索ヒットツボ一覧
  const searchResults = useMemo(() => {
    const query = normalizeSearchText(searchQuery);
    if (!query) return [];
    return choices.filter(t =>
      [t.name, t.kana, t.romaji, t.code, t.meridian].some(field => normalizeSearchText(field).includes(query)),
    );
  }, [searchQuery, choices]);
  const visibleResults = searchResults.slice(0, resultLimit);
  const nextCount = Math.min(SEARCH_BATCH, searchResults.length - visibleResults.length);

  useEffect(() => {
    if (resultLimit <= SEARCH_BATCH) return;
    // Keep Tab on the new candidates when the final "more" button disappears.
    const buttons = picker.current?.querySelectorAll<HTMLButtonElement>(".tsubo-compare-suggestions button");
    const next = Array.from(buttons ?? []).slice(resultLimit - SEARCH_BATCH).find(button => !button.disabled);
    (next ?? document.getElementById("compare-search-count"))?.focus();
  }, [resultLimit]);

  function updateSearch(query: string) {
    setSearchQuery(query);
    setResultLimit(SEARCH_BATCH);
  }

  const changeSelection = (codes: readonly string[], focusResults = false) => {
    setTargetReplaceIndex(null);
    setPendingSwapTsubo(null);
    updateSearch("");
    focusAfterNavigation.current = focusResults ? "results" : "search";
    startTransition(() => router.replace(comparisonSelectionHref(codes, origin), { scroll: false }));
  };

  // ツボの追加・入れ替えハンドラー
  const handleSelectTsubo = (tsubo: ComparisonChoice, trigger: HTMLInputElement | HTMLButtonElement) => {
    if (selectedCodes.includes(tsubo.code)) return;

    // 特定の列の「変更」から指定された場合
    if (targetReplaceIndex !== null && targetReplaceIndex < selectedCodes.length) {
      const updated = [...selectedCodes];
      updated[targetReplaceIndex] = tsubo.code;
      changeSelection(updated, true);
      return;
    }

    if (selectedCodes.length >= 3) {
      trigger.focus({ preventScroll: true });
      setPendingSwapTsubo(tsubo);
      return;
    }

    // 空き枠がある場合はそのまま追加
    changeSelection([...selectedCodes, tsubo.code], selectedCodes.length > 0);
  };

  const handleSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isPending || event.nativeEvent.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!searchResults.length || (event.key !== "Enter" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    if (event.key === "Enter") {
      const query = normalizeSearchText(searchQuery);
      const matches = searchResults.length === 1 ? searchResults : searchResults.filter(point =>
        [point.code, point.name, point.kana, point.romaji].some(value => normalizeSearchText(value) === query),
      );
      if (matches.length === 1) {
        handleSelectTsubo(matches[0], event.currentTarget);
        return;
      }
    }
    picker.current?.querySelector<HTMLButtonElement>(".tsubo-compare-suggestions button:enabled")?.focus();
  };

  const beginReplacement = (index: number) => {
    setTargetReplaceIndex(index);
    updateSearch("");
    if (picker.current) picker.current.open = true;
    document.getElementById("compare-search-input")?.focus();
  };

  return (
    <>
      <div className="page-layout page-layout--continuation tsubo-compare-workspace">
        {unavailableCount > 0 && (
          <p className="tsubo-compare-empty" role="status">URLで指定されたツボのうち{unavailableCount}穴が見つかりませんでした。名前や経穴コードで探し直せます。</p>
        )}
        <section className="tsubo-compare-current print:hidden" aria-label="現在選んでいるツボ">
          <div className="tsubo-compare-picker-heading">
            <h2>比較するツボ</h2>
            <p role="status">{isPending ? "比較を更新しています。" : `${selectedTsubos.length} / 3穴`}</p>
          </div>
          {selectedTsubos.length > 0 && (
            <ul className="tsubo-compare-selection" aria-label="選んだツボ">
              {selectedTsubos.map((point, index) => (
                <li key={point.id} data-editing={targetReplaceIndex === index || undefined}>
                  <button type="button" disabled={isPending} onClick={() => beginReplacement(index)} aria-label={`${point.name}を変更`} title={`${point.name}を変更`}>
                    <strong>{point.name}</strong>
                    <span>{point.code}</span>
                    <Pencil aria-hidden="true" size={14} />
                  </button>
                  <button type="button" disabled={isPending} onClick={() => changeSelection(selectedCodes.filter(code => code !== point.code))} aria-label={`${point.name}を比較から外す`} title="比較から外す">
                    <X aria-hidden="true" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selectedTsubos.length === 1 && <p className="text-sm ui-muted">あと1穴選ぶと、2つの位置を見比べられます。</p>}
        </section>
        <details className="tsubo-compare-controls atlas-disclosure print:hidden" ref={picker} open={selectedTsubos.length < 2}>
          <summary>{pickerLabel}</summary>
          <section className="tsubo-compare-picker" aria-labelledby="tsubo-compare-picker-title">
            <div className="tsubo-compare-picker-heading">
              <h2 id="tsubo-compare-picker-title">名前・経穴コードで探す</h2>
            </div>

            {targetReplaceIndex !== null && selectedTsubos[targetReplaceIndex] && (
              <div className="tsubo-compare-replacement">
                <p id="tsubo-compare-replacement-hint">{selectedTsubos[targetReplaceIndex].name}と入れ替えるツボを検索してください。</p>
                <button type="button" onClick={() => {
                  setTargetReplaceIndex(null);
                  document.getElementById("compare-search-input")?.focus();
                }}>キャンセル</button>
              </div>
            )}

            <div className="tsubo-compare-search">
              <Search aria-hidden="true" size={18} />
              <input
                id="compare-search-input"
                style={{ scrollMarginTop: "8rem" }}
                type="search"
                autoComplete="off"
                aria-label="比較するツボを検索"
                aria-describedby={targetReplaceIndex === null ? "tsubo-compare-scope" : "tsubo-compare-replacement-hint tsubo-compare-scope"}
                value={searchQuery}
                onChange={e => updateSearch(e.target.value)}
                onKeyDown={handleSearchKey}
                placeholder="例：合谷、ごうこく、LI4"
              />
            </div>
            <p id="tsubo-compare-scope" className="text-sm ui-muted">
              比較の対象は標準{choices.length}経穴です。<Link href="/tsubo/extra-points" className="font-semibold underline underline-offset-4">奇穴の図鑑を見る</Link>
            </p>
            {searchQuery.trim() && searchResults.length === 0 && (
              <div className="text-sm">
                <p role="status">標準経穴に一致する候補がありません。名前・読み・経穴コードで探せます。</p>
                <a href={`/tsubo?q=${encodeURIComponent(searchQuery.trim())}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                  ツボ図鑑の検索で探す
                </a>
              </div>
            )}

            {visibleResults.length > 0 && (
              <>
                <p id="compare-search-count" role="status" tabIndex={-1} className="text-sm ui-muted">
                  候補{searchResults.length}件中{visibleResults.length}件を表示
                </p>
                <div id="compare-search-results" className="tsubo-compare-suggestions">
                  {visibleResults.map(t => {
                    const isAlreadySelected = selectedCodes.includes(t.code);
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={event => handleSelectTsubo(t, event.currentTarget)}
                        disabled={isPending || isAlreadySelected}
                      >
                        <span>
                          <strong>{t.name}</strong>
                          <span className="tsubo-compare-secondary">{t.code} / {t.meridianShort}</span>
                        </span>
                        {!isAlreadySelected && <Plus aria-hidden="true" size={16} />}
                      </button>
                    );
                  })}
                </div>
                {nextCount > 0 && (
                  <button type="button" className="atlas-text-action min-h-11 justify-self-start"
                    aria-controls="compare-search-results" onClick={() => setResultLimit(resultLimit + SEARCH_BATCH)}>
                    次の{nextCount}件を表示
                  </button>
                )}
              </>
            )}


          </section>

          <details className="tsubo-compare-presets atlas-disclosure">
            <summary>比較例から選ぶ</summary>
            <div className="tsubo-compare-preset-grid">
              {PRESET_TSUBO_COMPARISONS.map(preset => (
                <button type="button" key={preset.name} disabled={isPending} onClick={() => changeSelection(preset.tsuboCodes, true)}>
                  <strong>{preset.name}</strong>
                  <span>{preset.desc}</span>
                </button>
              ))}
            </div>
          </details>
        </details>

        {selectedTsubos.length === 0 ? (
          unavailableCount === 0 && <p className="tsubo-compare-empty">比較するツボが選ばれていません。検索欄や比較例から追加できます。</p>
        ) : (
          <section aria-labelledby="tsubo-compare-result-title" aria-busy={isPending}>
            <div className="tsubo-compare-result-heading">
              <h2 id="tsubo-compare-result-title" className="atlas-target" tabIndex={-1}>場所と目印</h2>
            </div>
            {!sharedDiagram && <p className="tsubo-compare-position-key">図の丸印がツボの位置です。</p>}
            {learningPair && <p className="tsubo-compare-position-key">{learningPair.comparisonPrompt}</p>}
            <div className="tsubo-compare-notices tsubo-compare-notices--primary">
              <section aria-labelledby="tsubo-compare-triage-title">
                <h3 id="tsubo-compare-triage-title">受診の目安</h3>
                {renderNotices(selectedTsubos, "symptomWarning", sharedForearmNotices)}
                <Link href="/safety" className="tsubo-compare-detail-link">受診の目安を詳しく読む</Link>
              </section>
            </div>
            {sharedDiagram?.figure}
            <ul className="tsubo-compare-position-grid" data-points={selectedTsubos.length}
              data-shared={sharedDiagram ? "" : undefined} role="list" aria-label="ツボの位置を見比べる">
              {selectedTsubos.map(point => (
                <li className="tsubo-compare-position" key={point.id}>
                  <Link
                    href={`/tsubo/${point.code.toLowerCase()}#acupoint-location`}
                    prefetch={false}
                    className="tsubo-compare-position-link"
                    aria-label={`${point.name}の場所を見る`}
                    data-analytics-action="compare_atlas"
                  >
                    <div className="tsubo-compare-position-title">
                      <h3>{point.name}</h3>
                      <span>{point.code}</span>
                      {!sharedDiagram && <small>{point.figureRegion ?? point.bodyPart}</small>}
                    </div>
                    {!sharedDiagram && point.locationFigure && <div className="tsubo-compare-location-figure">{point.locationFigure}</div>}
                    {!sharedDiagram && <p>{point.locationSimple}</p>}
                    {sharedDiagram ? <ArrowRight className="tsubo-compare-position-arrow" aria-hidden="true" size={15} />
                      : <span className="tsubo-compare-detail-link">詳しい位置図<ArrowRight aria-hidden="true" size={15} /></span>}
                  </Link>
                </li>
              ))}
            </ul>
            {sharedDiagram && <Link href={sharedDiagram.guideHref} className="tsubo-compare-guide-link atlas-text-action">{sharedDiagram.guideLabel}<ArrowRight aria-hidden="true" size={15} /></Link>}
            <nav aria-label="比較から学習へ" className="flex flex-wrap gap-x-4 text-sm print:hidden">
              {selectedTsubos.filter(point => point.hasResearch).map(point => (
                <Link key={point.id} prefetch={false} className="atlas-text-action inline-flex min-h-11 items-center"
                  href={`/tsubo/${point.code.toLowerCase()}#acupoint-research`} data-analytics-action="compare_atlas">{point.name}の研究と出典</Link>
              ))}
              <Link href="/learn/lectures/meridians-and-points" prefetch={false} className="atlas-text-action inline-flex min-h-11 items-center">経絡とツボの講義へ</Link>
            </nav>
            <details className="tsubo-compare-facts atlas-disclosure" open={showFacts}>
              <summary id="tsubo-compare-facts-title" className="atlas-target">ツボごとの注意・経絡・出典を比べる</summary>
              <div className="tsubo-compare-notices">
                <section aria-labelledby="tsubo-compare-caution-title">
                  <h3 id="tsubo-compare-caution-title">ツボごとの注意</h3>
                  {renderNotices(selectedTsubos, "caution", sharedForearmNotices)}
                  <ul className="tsubo-compare-notice-links" aria-label="ツボごとの詳しい注意">
                    {selectedTsubos.map(point => (
                      <li key={point.id}>
                        <Link href={`/tsubo/${point.code.toLowerCase()}#acupoint-cautions`} className="tsubo-compare-detail-link" data-analytics-action="compare_atlas">{point.name}の注意点</Link>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              {sharedMeridian && <p className="tsubo-compare-shared-meridian"><strong>{selectedTsubos.length}穴に共通する経絡</strong> {selectedTsubos[0].meridian}</p>}
              <div className="tsubo-compare-scroll" tabIndex={0} role="region" aria-label="経絡・要穴の分類・出典の比較">
                <table className="tsubo-compare-table" role="table" data-points={selectedTsubos.length}>
                  <caption className="sr-only">ツボごとの分類と出典</caption>
                  <thead role="rowgroup">
                    <tr role="row">
                      <th scope="col" role="columnheader">比較項目</th>
                      {selectedTsubos.map(point => (
                        <th scope="col" role="columnheader" key={point.id}>
                          <strong className="tsubo-compare-column-point">{point.name}</strong>
                          <span className="tsubo-compare-secondary">{point.code} · {point.kana}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {fields.map(field => (
                      <tr role="row" key={field.label}>
                        <th scope="row" role="rowheader">{field.label}</th>
                        {selectedTsubos.map(point => (
                          <td role="cell" key={point.id}>
                            <strong className="tsubo-compare-row-point" aria-hidden="true">{point.name}</strong>
                            <div>{field.content(point)}</div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
            {learningPair && (
              <div className="mt-4 print:hidden">
                <AtlasLocationCheck
                  key={learningPair.codes[0]}
                  question={learningPair.question}
                  reviewQuestion={atlasPairPracticeReview(learningPair)}
                  options={selectedTsubos}
                  placement="atlas_comparison"
                />
                <details className="tsubo-compare-case atlas-disclosure">
                  <summary>この組み合わせを模擬症例で学ぶ</summary>
                  <p>{learningPair.casePrompt}</p>
                  <Link href={`/cases/${learningPair.caseId}`} prefetch={false} className="tsubo-compare-detail-link" data-analytics-action="compare_case">
                    {learningPair.caseLabel}
                  </Link>
                </details>
              </div>
            )}
            <ComparePrintButton />
          </section>
        )}
      </div>

      <dialog ref={swapDialog} className="tsubo-compare-swap print:hidden" aria-labelledby="tsubo-compare-swap-title" aria-describedby="tsubo-compare-swap-point"
        onCancel={event => { event.preventDefault(); setPendingSwapTsubo(null); }}>
        {pendingSwapTsubo && (
          <div className="tsubo-compare-swap-content">
            <div className="tsubo-compare-swap-header">
              <h2 id="tsubo-compare-swap-title">どのツボと入れ替えますか？</h2>
              <button type="button" aria-label="入れ替えを閉じる" onClick={() => setPendingSwapTsubo(null)}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <p id="tsubo-compare-swap-point">追加するツボは<strong>{pendingSwapTsubo.name}（{pendingSwapTsubo.code}）</strong>です。</p>
            <ul className="tsubo-compare-swap-options" role="list">
              {selectedTsubos.map((current, idx) => (
                <li key={current.id}>
                  <button type="button" onClick={() => {
                    const updated = [...selectedCodes];
                    updated[idx] = pendingSwapTsubo.code;
                    changeSelection(updated, true);
                  }}>
                    {current.name}（{current.code}）と入れ替える<ArrowRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="tsubo-compare-swap-cancel" onClick={() => setPendingSwapTsubo(null)}>キャンセル</button>
          </div>
        )}
      </dialog>

    </>
  );
}

function ComparePrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="tsubo-compare-print print:hidden">
      <Printer aria-hidden="true" size={16} />
      比較表を印刷
    </button>
  );
}
