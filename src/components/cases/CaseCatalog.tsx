"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import type { CasePatientProfile, ClinicalCase } from "@/types/clinicalCase";
import { CASE_CATALOG_FILTERS, CASE_DIFFICULTY_FILTERS, caseCatalogDifficulty, caseCatalogFilter, caseHrefWithFilters, filterCaseCatalog } from "@/utils/caseStudyNavigation";

type CatalogEntry = Pick<ClinicalCase, "id" | "caseNumber" | "title" | "difficulty">
  & Pick<CasePatientProfile, "age" | "gender" | "chiefComplaint">;

function CaseGrid({ entries, symptom = null, difficulty: level = null }: {
  entries: readonly CatalogEntry[];
  symptom?: string | null;
  difficulty?: string | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-7 md:grid-cols-2 lg:grid-cols-3">
      {entries.map(({ id, caseNumber, title, difficulty, age, gender, chiefComplaint }) => (
        <Link
          key={id}
          className="page-link-card page-link-card--stack clinical-case-catalog-card"
          href={caseHrefWithFilters(`/cases/${id}`, symptom, level)}
          aria-labelledby={`${id}-title`}
        >
          <div className="flex w-full items-start justify-between gap-2">
            <h3 id={`${id}-title`} className="text-lg font-bold leading-snug text-ink">{title}</h3>
            <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-accent" />
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="font-semibold">難易度 {difficulty}</span>
            <span className="whitespace-nowrap">症例 {String(caseNumber).padStart(2, "0")}</span>
            <span>{age}・{gender}</span>
          </p>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted">「{chiefComplaint}」</p>
        </Link>
      ))}
    </div>
  );
}

function FilteredCatalog({ entries }: { entries: readonly CatalogEntry[] }) {
  const searchParams = useSearchParams();
  const selectedFilter = caseCatalogFilter(searchParams.get("symptom"));
  const selectedDifficulty = caseCatalogDifficulty(searchParams.get("difficulty"));
  const visibleEntries = filterCaseCatalog(entries, selectedFilter, selectedDifficulty);
  const isFiltered = selectedFilter !== "all" || selectedDifficulty !== "all";

  function selectFilters(symptom: string, difficulty: string) {
    if (symptom === selectedFilter && difficulty === selectedDifficulty) return;
    const href = caseHrefWithFilters(window.location.href, symptom, difficulty);
    window.history.pushState(null, "", href);
  }

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2 print:hidden">
        <legend className="text-sm font-semibold text-ink">症状で絞り込む</legend>
        <div className="directory-filters">
          {CASE_CATALOG_FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={selectedFilter === id}
              onClick={() => selectFilters(id, selectedDifficulty)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-2 print:hidden">
        <legend className="text-sm font-semibold text-ink">難易度で絞り込む</legend>
        <div className="directory-filters">
          {CASE_DIFFICULTY_FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={selectedDifficulty === id}
              onClick={() => selectFilters(selectedFilter, id)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p role="status" className="text-sm text-muted">{visibleEntries.length}件の症例</p>
        {isFiltered && <button type="button" onClick={() => selectFilters("all", "all")} className="ui-text-link min-h-11 text-sm print:hidden">絞り込みを解除</button>}
      </div>
      {visibleEntries.length > 0
        ? <CaseGrid entries={visibleEntries} symptom={selectedFilter} difficulty={selectedDifficulty} />
        : <p className="text-sm text-muted">この症状・難易度に一致する症例がありません。条件を変更してください。</p>}
    </div>
  );
}

export default function CaseCatalog({ entries }: { entries: readonly CatalogEntry[] }) {
  return (
    <Suspense fallback={<CaseGrid entries={entries} />}>
      <FilteredCatalog entries={entries} />
    </Suspense>
  );
}
