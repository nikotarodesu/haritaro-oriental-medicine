import Link from "next/link";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import { getCaseStudyUsingAcupoint } from "@/data/cases/caseStudyCatalog";
import { getDiagnosisStudyLinks } from "@/utils/diagnosisStudyLinks";
import { getAcupointGuideLinks } from "@/utils/symptomGuides";
import type { AcupointAtlasArticle } from "@/data/tsubo/atlas/types";
import type { AcupointMaster } from "@/data/tsubo/types";
import { getAcupointKeyPointTypes, KEY_POINT_TYPES, FIVE_TRANSPORT_STAGES, KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import AcupointKeyPointChips from "@/components/tsubo/AcupointKeyPointChips";
import { ATLAS_LEARNING_PAIRS, atlasLearningPairHref } from "@/data/tsubo/atlas/learningPairs";
import { readingPartHref } from "@/data/publicLectures/readingUnitCatalog";
import { ATLAS_STUDY_ROUTES, atlasStudyExercise } from "@/data/tsubo/atlas/studyRoutes";
import { caseQuestionAnchor } from "@/utils/caseStudyNavigation";

const linkClass = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";
const diagnosisPointPaths = new Set(
  Object.values(getDiagnosisStudyLinks()).flatMap(({ points }) => points.map(point => point.href)),
);

function getStudyLinks(code: string) {
  const standardCode = code.toUpperCase();
  const route = ATLAS_STUDY_ROUTES.find(({ codes }) => codes.includes(standardCode));
  const pointType = getAcupointKeyPointTypes(code.toLowerCase())[0];
  const lecture = route
    ? { href: route.readingHref, label: route.readingLabel }
    : pointType
      ? { href: `${KEY_POINT_TYPES_GUIDE}#${pointType.id}`, label: `${pointType.label}を読む` }
      : { href: readingPartHref("lecture-meridians-1"), label: "経絡とツボの講義を読む" };
  const pair = ATLAS_LEARNING_PAIRS.find(({ codes }) => codes.includes(standardCode));
  const relatedCase = getCaseStudyUsingAcupoint(code);
  const caseId = pair?.caseId ?? relatedCase?.id;
  const mentionsPoint = (text: string) => text.match(/\b[A-Z]{2}\d{1,2}\b/g)?.includes(standardCode);
  const relatedStep = relatedCase && relatedCase.id === caseId ? relatedCase.reasoningSteps.find(step =>
    mentionsPoint(step.question) || step.options.some(option => option.isCorrect && mentionsPoint(option.label)),
  ) : undefined;
  const exercise = (route && atlasStudyExercise(route)) ?? {
    href: caseId ? `/cases/${caseId}${relatedStep ? `#${caseQuestionAnchor(relatedStep.stepNumber)}` : ""}` : "/cases",
    label: relatedStep ? "このツボが出る設問を解く" : pair?.caseLabel ?? (caseId ? "このツボが出る模擬症例を解く" : "模擬症例を探す"),
  };

  return [lecture, exercise];
}

export function AcupointComparisonLink({ code }: { code: string }) {
  const pair = ATLAS_LEARNING_PAIRS.find(({ codes }) => codes[0] === code);
  if (!pair) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-frame bg-panel p-3 print:hidden">
      <p className="min-w-0 flex-1 basis-48 text-sm leading-relaxed">{pair.comparisonPrompt}</p>
      <a
        href={atlasLearningPairHref(pair.codes)}
        className="page-secondary-action"
        data-analytics-action="atlas_compare"
      >
        {pair.comparisonLabel}
      </a>
    </div>
  );
}

export function AcupointClassificationLinks({ point }: { point: AcupointMaster }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1" role="group" aria-label="経絡と要穴分類">
      <p className="atlas-point-meta">
        <a href={`/tsubo#atlas-meridian-${point.codeLower}`} className="atlas-source-link inline-flex min-h-11 items-center">{point.meridian}のツボ一覧</a> <span aria-hidden="true">·</span> {point.bodyPart}
      </p>
      <AcupointKeyPointLinks code={point.codeLower} />
    </div>
  );
}

export function AcupointKeyPointLinks({ code }: { code: string }) {
  const types = getAcupointKeyPointTypes(code);
  if (!types.length) return null;

  return (
    <div id="acupoint-classifications" className="atlas-target flex min-w-0 max-w-full flex-wrap items-center gap-x-2">
      <span id="acupoint-classifications-label" className="text-xs ui-muted">要穴分類</span>
      <AcupointKeyPointChips
        types={types.map(({ id, label }) => {
          const full = KEY_POINT_TYPES.find(type => type.id === id);
          if (full) return { id, label, reading: full.reading, description: full.description };
          const stage = FIVE_TRANSPORT_STAGES.find(candidate => candidate.id === id);
          if (stage) {
            return {
              id, label, reading: stage.reading,
              description: `五輸穴（井・滎・兪・経・合）の一つで、${stage.image}にたとえられます。`,
            };
          }
          return { id, label, reading: "", description: "" };
        })}
      />
    </div>
  );
}

export function AcupointReadingLinks({ code, editorialLinks }: {
  code: string;
  editorialLinks?: AcupointAtlasArticle["symptomLinks"];
}) {
  const links = new Map<string, string>();
  for (const { href, label } of [...getStudyLinks(code), ...getAcupointGuideLinks(code, editorialLinks)]) {
    if (!links.has(href)) links.set(href, label);
  }
  if (diagnosisPointPaths.has(`/tsubo/${code.toLowerCase()}`)) links.set("/diagnosis", "気血水の体質チェックで学ぶ");

  return (
    <HashTargetDetails id="acupoint-related-reading" className="atlas-disclosure atlas-reference-row atlas-target" summary="講義・模擬症例・症状ガイド">
      <div className="atlas-reference-content">
        <ul className="text-sm">
          {Array.from(links, ([href, label]) => <li key={href}><Link href={href} className={linkClass} prefetch={false}
            data-analytics-action={href.startsWith("/learn/") ? "atlas_lesson" : undefined}>{label}</Link></li>)}
        </ul>
      </div>
    </HashTargetDetails>
  );
}
