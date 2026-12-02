import { ALL_ACUPOINTS, BODY_REGIONS, type BodyPart } from "@/data/tsubo";
import { ATLAS_ARTICLES } from "@/data/tsubo/atlas/articles";
import { ATLAS_POINT_MARKERS } from "@/data/tsubo/atlas/markers";
import { PointAtlasThumbnail } from "@/components/tsubo/atlas/PointAtlasDiagrams";
import PointPenPortrait, { hasPointPenPortrait } from "@/components/tsubo/PointPenPortrait";
import type { BodyMapChoice } from "@/components/tsubo/BodyMapSvg";

const exampleCodes: Record<BodyPart, readonly [string, string]> = {
  "頭部・顔面": ["gv20", "li20"],
  "首・肩": ["gb21", "gv14"],
  "胸・腹": ["cv17", "cv12"],
  "背中・腰": ["bl23", "gv4"],
  "手・腕": ["li4", "pc6"],
  "足・脚": ["st36", "lr3"],
};

// Render only the twelve example illustrations at build time. The picker receives
// the finished thumbnails, without importing the anatomical drawing templates.
export const bodyMapChoices: BodyMapChoice[] = BODY_REGIONS.map(({ id, name }) => {
  const points = ALL_ACUPOINTS.filter(point => point.bodyPart === name);
  const examples = exampleCodes[name].map(slug => {
    const point = points.find(item => item.codeLower === slug);
    if (!point) throw new Error(`Unknown example ${slug} in atlas region ${name}`);
    const illustration = ATLAS_ARTICLES[slug]?.illustration;
    const marker = ATLAS_POINT_MARKERS[slug];
    const art = hasPointPenPortrait(slug)
      ? <PointPenPortrait key={slug} code={slug} sizes="50px" />
      : illustration && marker && <PointAtlasThumbnail key={slug} point={point} illustration={illustration} marker={marker} />;
    if (!art) throw new Error(`Missing atlas artwork for ${slug}`);
    return { slug, name: point.name, kana: point.kana, code: point.code, art };
  });
  return { id, name, count: points.length, examples };
});
