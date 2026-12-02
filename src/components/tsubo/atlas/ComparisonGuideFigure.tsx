import { getAcupointByCode } from "@/data/tsubo";
import { ATLAS_POINT_MARKERS } from "@/data/tsubo/atlas/markers";
import { comparisonSize, type NearbyComparison } from "@/data/tsubo/atlas/nearbyComparisons";
import type { AtlasComparisonGuide } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import NearbyComparisonArtwork from "./NearbyComparisonArtwork";
import styles from "./ComparisonGuideFigure.module.css";

export function ComparisonGuideFigure({ comparison, guide }: { comparison: NearbyComparison; guide?: AtlasComparisonGuide }) {
  const showDistances = comparison.id === "forearm" || comparison.id === "shin";
  const points = comparison.points.flatMap(position => {
    const point = getAcupointByCode(position.code);
    return point ? [{ ...position, name: point.name, distance: showDistances ? ATLAS_POINT_MARKERS[position.code]?.boneCun : undefined }] : [];
  });
  const { width, height } = comparison.size ?? comparisonSize;

  return (
    <figure className={styles.figure}>
      <div className="atlas-comparison-figure">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={guide?.cardSummary ?? `${comparison.region}のツボの位置図`} data-atlas-comparison-figure={comparison.id}>
          <NearbyComparisonArtwork id={comparison.id} showElbowBoneLabel />
          {points.map(({ code, position: [x, y], leader: [endX], button: [labelX, labelY], name, distance }) => {
            const hasDistance = distance != null;
            const labelWidth = hasDistance ? 92 : 66;
            const labelHeight = 28;
            const center = labelX + labelWidth / 2;
            const connectorX = endX < x ? labelX + labelWidth : labelX;

            return (
              <g key={code} className="atlas-comparison-marker" data-selected="true" data-comparison-point={code}>
                <path d={`M${x} ${y}L${connectorX} ${labelY}`} />
                <circle cx={x} cy={y} r="4.5" />
                <rect className={styles.labelBox} x={labelX} y={labelY - labelHeight / 2} width={labelWidth} height={labelHeight} rx="6" />
                <text className={styles.label} x={center} y={labelY + 5} textAnchor="middle">
                  <tspan>{name}</tspan>
                  {hasDistance && <tspan dx="5" className={styles.distance}>{`${distance}寸`}</tspan>}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>{guide?.caption ?? comparison.figureLabel}</figcaption>
    </figure>
  );
}
