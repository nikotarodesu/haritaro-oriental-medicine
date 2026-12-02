import Link from "next/link";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { ResolvedReference } from "@/types/references";

interface ArticleReferencesProps {
  references: ResolvedReference[];
  title?: string;
  defaultExpanded?: boolean;
  scopeNote?: string;
}

const referenceTypes = {
  paper: "研究論文",
  classic: "古典・伝統資料",
  guideline: "公的資料・診療指針",
  book: "書籍",
  review: "レビュー論文",
};

function referenceStatus(ref: ResolvedReference) {
  if (ref.bibliographyStatus === "retracted") return "撤回された論文";
  if (ref.claimsStatus === "do-not-use") return "本文の根拠としては使用していません";
  if (ref.bibliographyStatus === "conflict") return "書誌情報に不一致あり";
  if (ref.bibliographyStatus === "unverified") return "書誌情報は未確認";
  if (ref.claimsStatus === "source-checked") return "参照箇所を確認";
  if (ref.bibliographyStatus === "matched") return "書誌情報を照合";
}

export default function ArticleReferences({
  references, title = "参考文献", defaultExpanded = true, scopeNote,
}: ArticleReferencesProps) {
  if (!references?.length) return null;
  const firstStatus = referenceStatus(references[0]);
  const firstDate = references[0].sourceCheckedAt;
  const commonStatus = references.length > 1 && (firstStatus === "参照箇所を確認" || firstStatus === "書誌情報を照合")
    && references.every(ref => referenceStatus(ref) === firstStatus) ? firstStatus : undefined;
  const commonDate = references.length > 1 && firstDate && references.every(ref => ref.sourceCheckedAt === firstDate)
    ? firstDate : undefined;

  return (
    <section id="article-references-section" className="scroll-mt-28 border-t border-frame pt-4" aria-labelledby="references-heading">
      <details className="group" open={defaultExpanded}>
        <summary className="cursor-pointer list-none text-accent focus-visible:outline-2">
          <h2 id="references-heading" className="flex min-h-11 items-center gap-2 py-2 font-serif text-lg font-bold text-ink">
            {title}<span className="font-sans text-sm font-normal tabular-nums text-muted">{references.length}件</span>
            <ChevronDown aria-hidden="true" size={18} className="ms-auto shrink-0 group-open:rotate-180" />
          </h2>
        </summary>
        {scopeNote && <p className="my-2 text-sm leading-relaxed text-muted" data-reference-scope>{scopeNote}</p>}
        {(commonStatus || commonDate) && <p className="my-2 flex flex-wrap gap-x-2 text-sm text-muted">
          <span>全{references.length}件</span>{commonStatus && <span>{commonStatus}</span>}
          {commonDate && <span>確認日 <time dateTime={commonDate}>{commonDate}</time></span>}
        </p>}
        <ol className="divide-y divide-frame">
          {references.map(ref => {
            const authors = Array.isArray(ref.authors)
              ? ref.authors.length > 3 ? ref.authors[0] + " et al." : ref.authors.join(", ")
              : ref.authors;
            const status = commonStatus ? undefined : referenceStatus(ref);
            const date = commonDate ? undefined : ref.sourceCheckedAt;
            return (
              <li id={ref.anchorId} key={ref.id} className="scroll-mt-28 space-y-2 py-4 [overflow-wrap:anywhere]">
                <div className="flex items-baseline gap-2">
                  <span className="shrink-0 font-mono text-sm tabular-nums text-muted">{ref.index}.</span>
                  <h3 className="min-w-0 font-serif text-base font-bold leading-relaxed text-ink">
                    {ref.url ? <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-1 underline-offset-4">
                      {ref.title}<ExternalLink aria-hidden="true" size={14} className="ms-1 inline" />
                    </a> : ref.title}
                  </h3>
                </div>
                {ref.originalTitle && ref.originalTitle !== ref.title && (
                  <p className="text-sm italic leading-relaxed text-muted">{ref.originalTitle}</p>
                )}
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm leading-relaxed text-muted">
                  {ref.type && <span>{referenceTypes[ref.type] ?? ref.type}</span>}
                  {ref.studyDesign && <span>{ref.studyDesign}</span>}
                  {ref.sampleSize != null && <span>n={ref.sampleSize.toLocaleString()}</span>}
                  {authors && <span>{authors}</span>}
                  {ref.source && ref.source !== ref.title && <span>{ref.source}</span>}
                  {ref.year && <span>{ref.year}{typeof ref.year === "number" ? "年" : ""}</span>}
                </div>
                {ref.note && <p className="border-s-2 border-frame ps-3 leading-relaxed text-ink">{ref.note}</p>}
                {(status || date) && <p className="flex flex-wrap gap-x-2 text-sm text-muted">
                  {status && <span>{status}</span>}{date && <span>確認日 <time dateTime={date}>{date}</time></span>}
                </p>}
                {(ref.pmid || ref.doi || ref.isbn) && <div className="flex flex-wrap gap-x-3 text-sm text-muted">
                  {ref.pmid && <span>PMID {ref.pmid}</span>}{ref.doi && <span>DOI {ref.doi}</span>}{ref.isbn && <span>ISBN {ref.isbn}</span>}
                </div>}
                {ref.libraryUrl && <Link href={ref.libraryUrl} className="ui-text-link min-h-11">古典ライブラリで該当箇所を読む</Link>}
              </li>
            );
          })}
        </ol>
      </details>
    </section>
  );
}
