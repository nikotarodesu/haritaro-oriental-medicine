import { getPublicLectureGroups, getPublicLectureSeries, type PublicLectureSeries } from "./index";
import { readingUnits } from "./readingUnitCatalog";

export { getReadingUnit, getReadingUnitForLecture, READING_LECTURES_REVISED_AT, readingLinkHref, readingPartAnchor, readingPartHref, readingUnits } from "./readingUnitCatalog";

const READING_STAGE_ORDER = [
  "intro", "yin-yang", "five-elements", "qi-blood-water", "zangfu",
  "vital-function", "meridians", "pathology", "diagnosis", "treatment", "practice",
] as const;

export function getLectureIndexGroups(series?: PublicLectureSeries) {
  const stageRank = (id: string) => {
    const rank = (READING_STAGE_ORDER as readonly string[]).indexOf(id);
    return rank === -1 ? READING_STAGE_ORDER.length : rank;
  };
  return getPublicLectureGroups(series)
    .slice()
    .sort((a, b) => stageRank(a.id) - stageRank(b.id))
    .map(group => ({
    id: group.id,
    label: group.label,
    entries: [
      ...(!series || series === "reading" ? readingUnits.filter(unit => unit.chapter === group.id)
        .map(unit => ({ id: unit.slug, href: unit.href, title: unit.title, description: unit.description, minutes: unit.minutes, partCount: unit.parts.length, number: readingUnits.indexOf(unit) + 1 })) : []),
      ...group.entries.filter(entry => getPublicLectureSeries(entry.id) !== "reading")
        .map(entry => ({ ...entry, href: `/curriculum/${entry.id}` })),
    ],
  }));
}
