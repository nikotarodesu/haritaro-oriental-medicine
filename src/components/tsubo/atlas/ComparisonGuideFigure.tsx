import { getAcupointByCode } from "@/data/tsubo";
import { comparisonDistance, comparisonSize, type ComparisonFigure } from "@/data/tsubo/atlas/nearbyComparisons";
import type { AtlasComparisonGuide } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import NearbyComparisonArtwork from "./NearbyComparisonArtwork";
import ComparisonPointPicker from "./ComparisonPointPicker";
import styles from "./ComparisonGuideFigure.module.css";

// These guides describe a point relative to a neighbour that may be absent from a selection.
const standaloneLandmarks: Readonly<Partial<Record<string, string>>> = {
  pc7: "手のひら側の手首のしわの上、二本のすじの間",
  te5: "手の甲側の手首のしわからひじへ2寸、前腕の二本の骨の間",
  te4: "手の甲側の手首のしわの上、指を伸ばすときに動くすじの小指側",
  li11: "ひじの外側に出ている骨と、力こぶの腱の親指側のくぼみとの中間",
};

export function ComparisonGuideFigure({ comparison, guide }: { comparison: ComparisonFigure; guide?: AtlasComparisonGuide }) {
  const points = comparison.points.flatMap(position => {
    const point = getAcupointByCode(position.code);
    if (!point) return [];
    const distance = comparisonDistance(comparison.id, position.code);
    let contrast = position.contrast;
    if (comparison.isSubset) {
      if (distance != null) {
        contrast = comparison.id === "forearm" ? `手首のしわからひじへ${distance}寸` : `犢鼻から足首へ${distance}寸`;
      } else {
        contrast = standaloneLandmarks[position.code] ?? guide?.pointNotes?.[position.code] ?? position.difference;
      }
    }
    return [{ ...position, name: point.name, distance, contrast }];
  });
  const caption = guide?.caption ?? comparison.figureLabel;
  const label = comparison.isSubset
    ? `${caption}。${points.map(point => `${point.name}：${point.contrast}`).join("　")}`
    : guide?.cardSummary ?? comparison.figureLabel;
  return (
    <figure className={styles.figure}>
      <ComparisonPointPicker key={points.map(point => point.code).join("-")} id={comparison.id} label={label}
        points={points} {...(comparison.size ?? comparisonSize)}>
        <NearbyComparisonArtwork id={comparison.id} showElbowBoneLabel />
      </ComparisonPointPicker>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
