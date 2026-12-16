import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import PreviousExercise from "./PreviousExercise";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import type { PublicLectureSeries } from "@/data/publicLectures";
import { getLectureIndexGroups, readingUnits } from "@/data/publicLectures/readingUnits";

const stages = [
  { title: "基礎を知る", topics: "東洋医学の見方、陰陽、五行", chapters: ["intro", "yin-yang", "five-elements"] },
  { title: "体の働きを学ぶ", topics: "気・血・津液、五臓六腑、経絡", chapters: ["qi-blood-water", "zangfu", "vital-function", "meridians"] },
  { title: "不調の経過を考える", topics: "病因・病機、不足と滞り", chapters: ["pathology"] },
  { title: "問診と施術方針", topics: "四診、弁証、治法", chapters: ["diagnosis", "treatment"] },
];

function ReadingChapters({ showTopics }: { showTopics: boolean }) {
  const groups = getLectureIndexGroups("reading");
  return (
    <div className="reading-chapters">
      {stages.map(({ title, chapters, topics }) => {
        const sections = groups.filter(group => chapters.includes(group.id));
        const units = readingUnits.filter(unit => chapters.includes(unit.chapter));
        if (!units.length) return null;
        const start = readingUnits.indexOf(units[0]) + 1;
        return (
          <HashTargetDetails key={title} className="reader-contents" summary={<>
            <span>{title}{showTopics && <span className="chapter-topics">{topics}</span>}</span>
            <small>第{start}〜{start + units.length - 1}講</small>
            <ChevronDown aria-hidden="true" />
          </>}>
            {sections.map(group => (
              <section key={group.id} id={`chapter-${group.id}`}>
                <h3 className="sr-only">{group.label}</h3>
                <ul>
                  {units.filter(unit => unit.chapter === group.id).map(entry => (
                    <li key={entry.slug}>
                      <Link href={entry.href} prefetch={false} className="lecture-index-link">
                        <small>第{readingUnits.indexOf(entry) + 1}講</small>
                        <span>{entry.title}</span>
                        <small>約{entry.minutes}分</small>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </HashTargetDetails>
        );
      })}
    </div>
  );
}

export default function PublicLectureIndex({ series, showTopics = false, excludeHrefs = [], separateChapterAnchors = false }: {
  series?: PublicLectureSeries;
  showTopics?: boolean;
  excludeHrefs?: readonly string[];
  separateChapterAnchors?: boolean;
}) {
  if (series === "reading") return <ReadingChapters showTopics={showTopics} />;
  const excluded = new Set(excludeHrefs);
  const groups = getLectureIndexGroups(series).map(group => ({
    ...group,
    anchor: `${separateChapterAnchors && group.entries.some(entry => excluded.has(entry.href)) ? "exercise-" : ""}chapter-${group.id}`,
    entries: group.entries.filter(entry => !excluded.has(entry.href)),
  })).filter(group => group.entries.length > 0);
  if (groups.length === 0) return null;

  return (
    <div className="grid gap-2.5">
      {separateChapterAnchors && <PreviousExercise entries={groups.flatMap(group =>
        group.entries.map(({ id, href, title }) => ({ id, href, title }))
      )} />}
      {groups.map(group => (
        <section key={group.id} id={group.anchor}>
          <HashTargetDetails className="reader-contents" triggerScopeId={group.anchor}
            summary={<><span>{group.label}</span><small>{group.entries.length}件</small><ChevronDown aria-hidden="true" /></>}>
            <ul className="px-3 pb-2">
              {group.entries.map(entry => (
                <li key={entry.id}>
                  <Link href={entry.href} prefetch={false} className="lecture-index-link justify-between gap-3">
                    <span className="min-w-0">
                      <strong className="block font-semibold underline underline-offset-4">{entry.title}</strong>
                      <span className="lecture-index-description mt-1 block text-sm leading-[1.75] text-muted">{entry.description}</span>
                    </span>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </HashTargetDetails>
        </section>
      ))}
    </div>
  );
}
