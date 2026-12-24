import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { getAcupointByCode } from "@/data/tsubo";
import { ATLAS_ARTICLES } from "@/data/tsubo/atlas/articles";
import { ACUPOINT_PAIRS_PATH, FEATURED_ACUPOINT_PAIRS_ANCHOR, featuredPairAnchor, featuredPairPreview, getFeaturedPairs, type FeaturedPair } from "@/data/tsubo/atlas/featuredPairs";
import { ATLAS_POINT_MARKERS } from "@/data/tsubo/atlas/markers";
import type { AcupointMaster } from "@/data/tsubo/types";
import { normalizeSearchText } from "@/utils/search";
import AcupointPairDirectory from "./AcupointPairDirectory";
import PairCardClient, { type PairCardData, type PairCardPointData } from "./PairCardClient";
import PointPenPortrait, { hasPointPenPortrait } from "./PointPenPortrait";
import { PointAtlasThumbnail } from "./atlas/PointAtlasDiagrams";
import styles from "./FeaturedAcupointPairs.module.css";

const evidenceGroups = [
  { id: "clinical-studies", label: "臨床試験で使われた組み合わせ", shortLabel: "臨床試験", countUnit: "組", kind: "research" },
  { id: "practice-records", label: "診療録で確認できた組み合わせ", shortLabel: "診療録", countUnit: "組", kind: "observational" },
  { id: "classical-texts", label: "古典に出てくる組み合わせ", shortLabel: "古典", countUnit: "組", kind: "classic" },
  { id: "similar-names", label: "名前が似ているツボ（配穴ではなく名称の比較）", shortLabel: "名称比較", countUnit: "件", kind: "name" },
] as const;
function pairPointData(point: AcupointMaster, withFigure = true): PairCardPointData {
  const marker = ATLAS_POINT_MARKERS[point.codeLower];
  const illustration = ATLAS_ARTICLES[point.codeLower]?.illustration;

  return {
    codeLower: point.codeLower,
    name: point.name,
    code: point.code,
    figure: !withFigure ? null : hasPointPenPortrait(point.codeLower) ? <PointPenPortrait code={point.codeLower} sizes="88px" /> : marker && illustration ? (
      <PointAtlasThumbnail point={point} illustration={illustration} marker={marker} />
    ) : null,
  };
}

// Server-side wrapper: resolves the pair's acupoint records and point figures
// into the serializable PairCardData view model, then lets PairCardClient
// render the card. This keeps the card's element tree out of the RSC payload
// (only its data and the small figure nodes are serialized).
export function PairCard({ pair, compact = false, initiallyOpen, withFigure = true, children }: {
  pair: FeaturedPair;
  compact?: boolean;
  initiallyOpen?: boolean;
  withFigure?: boolean;
  children?: ReactNode;
}) {
  const [firstId, secondId] = pair.pointIds;
  const first = getAcupointByCode(firstId);
  const second = getAcupointByCode(secondId);
  if (!first || !second) return null;
  const data: PairCardData = {
    id: pair.id,
    anchor: featuredPairAnchor(pair.id),
    name: pair.name,
    kind: pair.kind,
    pointIds: pair.pointIds,
    points: [pairPointData(first, withFigure), pairPointData(second, withFigure)],
    summary: pair.summary,
    evidenceSummary: pair.evidenceSummary,
    limits: pair.limits,
    evidenceHighlights: pair.evidenceHighlights,
    details: pair.details,
  };
  return (
    <PairCardClient data={data} compact={compact} initiallyOpen={initiallyOpen}>
      {children}
    </PairCardClient>
  );
}

export default function FeaturedAcupointPairs({ directory = false }: {
  directory?: boolean;
}) {
  const pairs = directory ? getFeaturedPairs() : featuredPairPreview;
  if (!pairs.length) return null;

  if (directory) {
    const sections = evidenceGroups.map(({ id, label, shortLabel, countUnit, kind }) => ({
      id,
      label,
      shortLabel,
      countUnit,
      entries: pairs.filter(pair => pair.kind === kind).map(pair => ({
        anchor: featuredPairAnchor(pair.id),
        name: pair.name,
        codes: pair.pointIds,
        searchText: normalizeSearchText([
          pair.name, pair.summary, pair.evidenceSummary, pair.limits, ...(pair.evidenceHighlights ?? []).map(({ text }) => text),
          ...pair.pointIds.map(code => getAcupointByCode(code)?.kana),
        ].join(" ")),
        card: <PairCard pair={pair} withFigure={false} />,
      })),
    }));
    return (
      <div id={FEATURED_ACUPOINT_PAIRS_ANCHOR} className={`${styles.groups} ${styles.directoryPage} atlas-target`}>
        <AcupointPairDirectory sections={sections} />
      </div>
    );
  }

  const sections = [
    { id: `${FEATURED_ACUPOINT_PAIRS_ANCHOR}-combinations`, label: "ツボの組み合わせ", pairs: pairs.filter(pair => pair.kind !== "name") },
    { id: `${FEATURED_ACUPOINT_PAIRS_ANCHOR}-names`, label: "名前が似ているツボ", pairs: pairs.filter(pair => pair.kind === "name") },
  ].filter(section => section.pairs.length > 0);
  return (
    <div id={FEATURED_ACUPOINT_PAIRS_ANCHOR} className="atlas-target">
      <div className={styles.groups}>
        {sections.map(({ id, label, pairs }, index) => (
          <section key={id} id={id} className="atlas-target" aria-label={label}>
            <div className={styles.previewHeading}>
              <h2 className="atlas-section-title">{label}</h2>
              {index === 0 && <a href={ACUPOINT_PAIRS_PATH} className="atlas-text-action" aria-label="ツボの組み合わせ一覧を開く">
                全{getFeaturedPairs().length}件の一覧へ<ArrowRight size={16} aria-hidden="true" />
              </a>}
            </div>
            <div className={styles.cards}>
              {pairs.map(pair => <PairCard key={pair.id} pair={pair} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
