import { CURRICULUM_CHAPTERS_META } from "../curriculumOutline";
import { approvedIntro, approvedIntroId } from "./approvedIntro";
import { clinicalArticles } from "./clinical";
import { foundationArticles } from "./foundations";
import { functionAndPatternsArticles } from "./functionAndPatterns";
import type { PublicLectureArticle } from "./types";

const articles: Record<string, PublicLectureArticle> = {
  [approvedIntroId]: approvedIntro,
  ...foundationArticles,
  ...functionAndPatternsArticles,
  ...clinicalArticles,
};

export type PublicLectureSeries = "dictionary" | "reading" | "practice";

const dictionaryIds = new Set(["lecture-meridians-2", "lecture-meridians-3"]);
const practiceIds = new Set([
  "lecture-meridians-4",
  "lecture-diagnosis-10", "lecture-diagnosis-11", "lecture-diagnosis-12",
  "lecture-treatment-8", "lecture-treatment-9", "lecture-treatment-11", "lecture-treatment-12",
]);

const chapterLabels: Record<string, string> = {
  intro: "入り口 — 東洋医学の全体像",
  "yin-yang": "第1段・原理 — 陰陽",
  "five-elements": "第2段・構造 — 五行",
  "qi-blood-water": "第3段・実体 — 気・血・津液",
  zangfu: "第4段・仕組み — 五臓・六腑",
  "vital-function": "第4段・仕組み — 気の巡りと季節",
  meridians: "第5段・伝達 — 経絡とツボ",
  pathology: "第6段・進み方 — 不調はどう進むか",
  diagnosis: "第7段・読み方 — 所見と見立て",
  treatment: "第8段・方向 — 施術の方針",
  practice: "実践 — 架空症例の演習",
};

export function getPublicLectureSeries(id: string): PublicLectureSeries {
  if (dictionaryIds.has(id)) return "dictionary";
  if (id.startsWith("lecture-practice-") || practiceIds.has(id)) return "practice";
  return "reading";
}

export function getPublicLectureArticle(id: string): PublicLectureArticle | undefined {
  return Object.hasOwn(articles, id) ? articles[id] : undefined;
}

export function publicLectureText(article: PublicLectureArticle): string {
  return [
    article.title, article.description, article.lead,
    ...article.sections.flatMap(section => [section.heading, ...section.paragraphs]),
  ].join(" ");
}

export function getPublicLectureGroups(series?: PublicLectureSeries) {
  return CURRICULUM_CHAPTERS_META.flatMap(chapter => {
    const entries = chapter.lectureIds.flatMap(id => {
      const article = getPublicLectureArticle(id);
      if (!article || (series && getPublicLectureSeries(id) !== series)) return [];
      return [{ id, title: article.title, description: article.description }];
    });
    return entries.length ? [{ id: chapter.id, label: chapterLabels[chapter.id] ?? chapter.shortTitle, entries }] : [];
  });
}
