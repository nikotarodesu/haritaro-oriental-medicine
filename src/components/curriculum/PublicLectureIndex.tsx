import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { PublicLectureSeries } from "@/data/publicLectures";
import { getLectureIndexGroups } from "@/data/publicLectures/readingUnits";

type LectureEntry = ReturnType<typeof getLectureIndexGroups>[number]["entries"][number];

function renderLectureLink(entry: LectureEntry, chapterLabel?: string) {
  const meta = entry as { minutes?: number; partCount?: number; number?: number };
  return (
    <Link
      href={entry.href}
      prefetch={false}
      className={`lecture-index-link flex min-h-11 items-center justify-between gap-3 py-2.5 text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${chapterLabel ? "reader-contents px-3" : "border-t border-divider"}`}
    >
      <span className="min-w-0">
        {meta.number != null
          ? <span className="mb-0.5 block text-sm text-muted">第{meta.number}講{chapterLabel ? ` — ${chapterLabel}` : ""}</span>
          : chapterLabel && <span className="mb-0.5 block text-sm text-muted">{chapterLabel}</span>}
        <strong className="block font-semibold underline underline-offset-4">{entry.title}</strong>
        {meta.minutes != null && (
          <span className="mt-0.5 block text-[.8125rem] font-medium text-muted">約{meta.minutes}分{meta.partCount ? `・全${meta.partCount}節` : ""}</span>
        )}
        <span className="lecture-index-description mt-1 block text-sm leading-[1.75] text-muted">{entry.description}</span>
      </span>
      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
    </Link>
  );
}

export default function PublicLectureIndex({ series, openFirstChapter = false, linkSingleLectures = false, expandAll = false, excludeHrefs = [], separateChapterAnchors = false }: {
  series?: PublicLectureSeries;
  openFirstChapter?: boolean;
  linkSingleLectures?: boolean;
  expandAll?: boolean;
  excludeHrefs?: readonly string[];
  separateChapterAnchors?: boolean;
}) {
  const excluded = new Set(excludeHrefs);
  const groups = getLectureIndexGroups(series).map(group => ({
    ...group,
    anchor: `${separateChapterAnchors && group.entries.some(entry => excluded.has(entry.href)) ? "exercise-" : ""}chapter-${group.id}`,
    entries: group.entries.filter(entry => !excluded.has(entry.href)),
  })).filter(group => group.entries.length > 0);
  if (groups.length === 0) return null;

  return (
    <div className="grid gap-2.5">
      {groups.map((group, index) => (
        <section key={group.id} id={group.anchor}>
          {linkSingleLectures && group.entries.length === 1 ? renderLectureLink(group.entries[0], group.label) : expandAll ? (
            <div className="reader-contents">
              <h3 className="reader-contents-heading"><span>{group.label}</span></h3>
              <ul className="px-3 pb-2">
                {group.entries.map(entry => <li key={entry.id}>{renderLectureLink(entry)}</li>)}
              </ul>
            </div>
          ) : (
            <details className="reader-contents" open={openFirstChapter && index === 0 ? true : undefined}>
              <summary><span>{group.label}</span><ChevronDown aria-hidden="true" /></summary>
              <ul className="px-3 pb-2">
                {group.entries.map(entry => <li key={entry.id}>{renderLectureLink(entry)}</li>)}
              </ul>
            </details>
          )}
        </section>
      ))}
    </div>
  );
}
