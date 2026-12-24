"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { caseCatalogDifficulty, caseCatalogFilter, caseHrefWithFilters, nextCaseInCatalog, type CaseCatalogPosition } from "@/utils/caseStudyNavigation";

type Props = { caseId: string; caseOrder: readonly CaseCatalogPosition[] };

function CatalogLinks({ caseId, caseOrder, filter, difficulty }: Props & { filter: string; difficulty: string }) {
  const next = nextCaseInCatalog(caseOrder, caseId, filter, difficulty);
  const nextLabel = filter !== "all" && difficulty !== "all"
    ? "同じ条件の次の症例へ"
    : filter !== "all" ? "同じ分類の次の症例へ"
      : difficulty !== "all" ? "同じ難易度の次の症例へ" : "次の症例へ";
  return (
    <>
      {next && (
        <Link href={caseHrefWithFilters(`/cases/${next.id}`, filter, difficulty)} className="page-primary-action group">
          <span>{nextLabel}（症例{next.caseNumber}）</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>
      )}
      <Link href={caseHrefWithFilters("/cases#case-catalog", filter, difficulty)} className="ui-text-link inline-flex min-h-11 items-center text-sm font-semibold">
        症例一覧に戻る
      </Link>
    </>
  );
}

function FilteredCatalogLinks(props: Props) {
  const searchParams = useSearchParams();
  const filter = caseCatalogFilter(searchParams.get("symptom"));
  const difficulty = caseCatalogDifficulty(searchParams.get("difficulty"));
  return <CatalogLinks {...props} filter={filter} difficulty={difficulty} />;
}

export default function CaseCatalogNavigation(props: Props) {
  return (
    <nav aria-label="ほかの症例へ" className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-divider pt-4">
      <Suspense fallback={<CatalogLinks {...props} filter="all" difficulty="all" />}>
        <FilteredCatalogLinks {...props} />
      </Suspense>
    </nav>
  );
}
