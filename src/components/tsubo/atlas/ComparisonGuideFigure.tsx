import { getAcupointByCode } from "@/data/tsubo";
import { comparisonDistance, comparisonSize, type NearbyComparison } from "@/data/tsubo/atlas/nearbyComparisons";
import type { AtlasComparisonGuide } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import NearbyComparisonArtwork from "./NearbyComparisonArtwork";
import ComparisonPointPicker from "./ComparisonPointPicker";
import styles from "./ComparisonGuideFigure.module.css";

export function ComparisonGuideFigure({ comparison, guide }: { comparison: NearbyComparison; guide?: AtlasComparisonGuide }) {
  const points = comparison.points.flatMap(position => {
    const point = getAcupointByCode(position.code);
    return point ? [{ ...position, name: point.name, distance: comparisonDistance(comparison.id, position.code) }] : [];
  });
  return (
    <figure className={styles.figure}>
      <ComparisonPointPicker key={comparison.id} id={comparison.id} label={guide?.cardSummary ?? comparison.figureLabel}
        points={points} {...(comparison.size ?? comparisonSize)}>
        <NearbyComparisonArtwork id={comparison.id} showElbowBoneLabel />
      </ComparisonPointPicker>
      <figcaption>{guide?.caption ?? comparison.figureLabel}</figcaption>
    </figure>
  );
}
