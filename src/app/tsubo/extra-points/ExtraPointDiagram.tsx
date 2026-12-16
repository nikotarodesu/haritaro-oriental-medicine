import { headViews, profileBrowOutline } from "@/components/tsubo/atlas/expanded/headViews";
import { landmarkChoice } from "@/components/tsubo/atlas/LandmarkInteraction";
import { AtlasPenSurface } from "@/components/tsubo/AtlasPenArt";
import { faceLandmarks } from "@/data/tsubo/atlas/expanded/head";
import { getExtraPointFigure, type ExtraPoint } from "@/data/tsubo/extraPoints";
import styles from "./extra-points.module.css";
import ExtraPointFigureGuide from "./ExtraPointFigureGuide";
import { ExtraPointLandmarkLegend, getExtraPointLandmarks, LandmarkKeys, LandmarkLeaders } from "./ExtraPointLandmarkLabels";

type Position = readonly [number, number];

const browEnds = [[91, 82], faceLandmarks.innerBrow] as const;
const browMidpoint = [
  (browEnds[0][0] + browEnds[1][0]) / 2,
  (browEnds[0][1] + browEnds[1][1]) / 2,
] as const;
const templeLandmarks = [[101, 115], [99, 129]] as const;
const templePoint = [120, 122] as const;

function LocationMarks({ landmarks, point, frontal }: { landmarks: readonly Position[]; point: Position; frontal?: boolean }) {
  return (
    <>
      {landmarks.map(([x, y], index) => (
        <circle key={`${x}-${y}`} data-extra-point-landmark="" data-landmark-structure={frontal || index === 0 ? "brow" : "eye"} className={styles.landmarkMark} cx={x} cy={y} r="2.8" />
      ))}
      <circle className={styles.pointHalo} cx={point[0]} cy={point[1]} r="7.7" />
      <circle data-extra-point-marker="" className={styles.pointMark} cx={point[0]} cy={point[1]} r="4.2" />
    </>
  );
}

export default function ExtraPointDiagram({ point, decorative = false, annotated = false }: {
  point: ExtraPoint;
  decorative?: boolean;
  annotated?: boolean;
}) {
  const figure = getExtraPointFigure(point.code);
  if (figure) {
    const dense = figure.marks.length > 12;
    const cues = annotated && !decorative ? getExtraPointLandmarks(point.code) : undefined;
    const legend = cues && <ExtraPointLandmarkLegend cues={cues} />;
    const plate = (
      <svg className={styles.diagram} viewBox="0 0 292 242" role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : point.figureDescription} aria-hidden={decorative || undefined} focusable="false">
        <path className={styles.faceOutline} d={figure.outline} />
        <path className={styles.faceDetails} d={figure.details} />
        {cues && <LandmarkLeaders cues={cues} />}
        {figure.anchors?.map(([x, y]) => <circle key={`anchor-${x}-${y}`} className={styles.landmarkMark} cx={x} cy={y} r="3" />)}
        {figure.marks.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle className={styles.pointHalo} cx={x} cy={y} r={dense ? 3.8 : 7.7} />
            <circle data-extra-point-marker="" className={styles.pointMark} cx={x} cy={y} r={dense ? 2.5 : 4.2} />
          </g>
        ))}
        {cues && <LandmarkKeys cues={cues} />}
        {annotated && <g className={styles.labels}><text x="146" y="234" textAnchor="middle">{point.name}</text></g>}
      </svg>
    );
    const code = point.code;
    if (annotated && !decorative && (code === "EX-HN1" || code === "EX-B2" || code === "EX-LE5")) {
      return <ExtraPointFigureGuide code={code} legend={legend}>{plate}</ExtraPointFigureGuide>;
    }
    return <>{plate}{legend}</>;
  }
  if (point.slug !== "yintang" && point.slug !== "taiyang") return null;
  const frontal = point.slug === "yintang";
  const view = frontal ? headViews.face : headViews.profile;
  return (
    <svg
      className={styles.diagram}
      viewBox={annotated ? "-44 13 292 242" : "16 15 180 242"}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : point.figureDescription}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      <AtlasPenSurface d={view.outline} profile="head" detail={frontal ? "face" : "profile"} className={styles.faceOutline} />
      <g className={styles.faceDetails}>
        {view.details.map(path => <path key={path} d={path} data-landmark-structure={path === profileBrowOutline ? "brow" : undefined} />)}
        {frontal ? (
          <>
            <path data-landmark-structure="brow" d={headViews.face.features.brow.path} />
            <path d={headViews.face.features.innerEye.path} />
            <path d="M74 96v5m64-5v5" />
          </>
        ) : (
          <>
            <path data-landmark-structure="eye" d="M68 129Q84 121 99 129Q85 136 68 129Z" />
            <path d="M79 126v5" />
          </>
        )}
      </g>
      {frontal ? (
        <>
          <path className={styles.guideLine} d="M91 82L115 83" />
          <LocationMarks landmarks={browEnds} point={browMidpoint} frontal />
        </>
      ) : (
        <>
          <path className={styles.guideLine} d="M101 115L99 129M100 122H120" />
          <LocationMarks landmarks={templeLandmarks} point={templePoint} />
        </>
      )}
      {annotated && <g className={styles.labels}>
        {frontal ? (
          <>
            <path d="M87 81L57 58H-30" />
            <text {...landmarkChoice("brow", "眉頭")} x="-36" y="52">眉頭</text>
            <path d={`M${browMidpoint[0] + 6} ${browMidpoint[1] - 2}L162 58H191`} />
            <text x="196" y="64">{point.name}</text>
          </>
        ) : (
          <>
            <path d="M97 114L55 93H-30" />
            <text {...landmarkChoice("brow", "眉尻")} x="-36" y="87">眉尻</text>
            <path d="M95 130L49 149H-30" />
            <text {...landmarkChoice("eye", "目尻")} x="-36" y="170">目尻</text>
            <path d={`M${templePoint[0] + 6} ${templePoint[1] - 2}L168 91H191`} />
            <text x="196" y="97">{point.name}</text>
          </>
        )}
      </g>}
    </svg>
  );
}
