import { useId } from "react";

type SurfaceProfile = "limb" | "trunk" | "head" | "hand" | "foot" | "body";
export type PenPlate = "hegu" | "shin-model" | "forearm-model" | "dorsal-foot" | "palm" | "dorsal-hand" | "face" | "profile" | "ear-model" | "chest" | "abdomen" | "back";

/** Local linework uses the coordinate system of its named anatomical template. */
export function AtlasPenDetail({ plate }: { plate: PenPlate }) {
  return <use href={`/illustrations/atlas-pen-plates.svg#${plate}`} aria-hidden="true" pointerEvents="none" opacity=".86" />;
}

// Each run describes a small bank of pen strokes in a 100 × 100 plate.
// The individual strokes taper at both ends and follow the direction of the form.
function strokes(x: number, y: number, spreadX: number, spreadY: number, reachX: number, reachY: number, bend: number, count: number) {
  const round = (n: number) => Math.round(n * 10) / 10;
  const paths = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const extent = .25 + .75 * Math.sin(t * Math.PI);
    const dx = round(reachX * extent);
    const dy = round(reachY * extent);
    const bow = round(bend * extent);
    paths.push(`M${round(x + spreadX * t)} ${round(y + spreadY * t)}q${round(dx / 2)} ${round(dy / 2 + bow)} ${dx} ${dy}q${round(-dx / 2)} ${round(-dy / 2 + bow + .48)} ${-dx} ${-dy}Z`);
  }
  return paths.join("");
}

const shading: Record<SurfaceProfile, string> = {
  head: strokes(10, 28, 6, 18, 11, 6, 3, 10) + strokes(85, 46, -4, 22, 14, -8, -2, 13) + strokes(46, 89, 21, -6, 9, 4, 2, 8),
  hand: strokes(22, 62, 9, 12, 9, -6, 3, 9) + strokes(69, 64, 7, 20, 13, -10, 3, 14) + strokes(44, 88, 12, 4, 8, -5, 2, 7),
  foot: strokes(19, 48, 8, 12, 12, -7, 2, 10) + strokes(71, 54, -6, 24, 13, -8, 3, 13) + strokes(46, 83, -7, 10, 8, 3, 2, 7),
  trunk: strokes(12, 32, 8, 14, 15, -6, 3, 10) + strokes(72, 28, 8, 14, 17, 5, -4, 11) + strokes(80, 63, -7, 18, 15, -6, 2, 13),
  limb: strokes(10, 26, 8, 17, 18, -5, 2, 12) + strokes(72, 37, -5, 24, 22, -8, 4, 14) + strokes(64, 77, -2, 12, 18, -4, 2, 8),
  body: strokes(35, 28, 4, 7, 9, 3, 1, 6) + strokes(62, 39, -3, 13, 13, -4, 2, 11) + strokes(56, 67, -2, 13, 6, -3, 1, 9),
};

interface PenSurfaceProps {
  d: string;
  profile?: SurfaceProfile;
  scale?: number;
  className?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  fillRule?: "evenodd" | "nonzero";
  transform?: string;
  overlayOnly?: boolean;
  detail?: PenPlate;
  relief?: string;
  "data-anatomy-outline"?: string;
}

/** Paint the plate underneath the existing atlas landmarks, using their exact silhouette. */
export function AtlasPenSurface({
  d, profile = "limb", scale = 1, className, fill = "#f5ecdb", stroke = "#79634d",
  strokeWidth = 1.35, fillRule = "nonzero", transform, overlayOnly = false, detail, relief, ...outlineAttributes
}: PenSurfaceProps) {
  const id = useId();
  const shape = id + "-shape";
  const plate = id + "-plate";
  const clip = id + "-clip";
  const rim = id + "-rim";
  const form = id + "-form";
  return (
    <g transform={transform} data-pen-surface={profile} pointerEvents={overlayOnly ? "none" : undefined}>
      <defs>
        <path id={shape} d={d} fillRule={fillRule} clipRule={fillRule} />
        <clipPath id={clip}><use href={`#${shape}`} clipRule={fillRule} /></clipPath>
        <linearGradient id={plate} x1="0" y1="0" x2="1" y2=".35" gradientUnits="objectBoundingBox">
          <stop stopColor="#92734d" stopOpacity=".22" />
          <stop offset=".25" stopColor="#fdf6e7" stopOpacity=".50" />
          <stop offset=".54" stopColor="#fff8e9" stopOpacity=".20" />
          <stop offset=".82" stopColor="#ad865d" stopOpacity=".21" />
          <stop offset="1" stopColor="#816348" stopOpacity=".32" />
        </linearGradient>
        <pattern id={rim} width="7" height="8" patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
          <path d="M-.4 5.4Q2.8 5.1 6.2.3Q3.3 5.9-.4 5.4ZM1.1 8.4Q3.6 7.7 7 3.5Q4 8.2 1.1 8.4Z" fill="#81603f" stroke="none" />
        </pattern>
        <pattern id={form} width="1" height="1" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={shading[profile]} fill="#856344" stroke="none" />
        </pattern>
      </defs>
      {!overlayOnly && <path {...outlineAttributes} d={d} fillRule={fillRule} fill={fill} stroke={stroke} strokeWidth={strokeWidth * scale} strokeLinejoin="round" className={className} />}
      <g aria-hidden="true" pointerEvents="none" clipPath={`url(#${clip})`} fillRule={fillRule}>
        {!overlayOnly && <use href={`#${shape}`} fill={`url(#${plate})`} stroke="none" />}
        <use href={`#${shape}`} fill={`url(#${form})`} fillOpacity=".63" stroke="none" />
        <use href={`#${shape}`} fill="none" stroke={`url(#${rim})`} strokeWidth={19 * scale} opacity=".47" />
        <use href={`#${shape}`} fill="none" stroke={`url(#${rim})`} strokeWidth={6 * scale} opacity=".55" />
        {relief && <path d={relief} transform={`translate(${scale * .9} ${scale * 2})`} fill="none"
          stroke={`url(#${rim})`} strokeWidth={6.5 * scale} strokeLinecap="round" strokeLinejoin="round" opacity=".7" />}
        {detail && <AtlasPenDetail plate={detail} />}
      </g>
    </g>
  );
}
