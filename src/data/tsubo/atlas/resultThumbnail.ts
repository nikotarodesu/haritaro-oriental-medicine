import { headViews } from "@/components/tsubo/atlas/expanded/headViews";
import { armViews } from "@/components/tsubo/atlas/expanded/armViews";
import { backViews } from "@/components/tsubo/atlas/expanded/backViews";
import { trunkViews } from "@/components/tsubo/atlas/expanded/trunkViews";
import type { View } from "@/components/tsubo/atlas/expanded/views";
import { ATLAS_ARTICLES } from "./articles";
import { getAnnotatedCloseUp } from "./closeUpMeasurements";
import { digitContour } from "./digits";
import type { ExpandedView } from "./expanded/types";
import { achillesSideOutline, footLandmarks, footSideOutline } from "./footLandmarks";
import { legLandmarks } from "./legLandmarks";
import { ATLAS_POINT_MARKERS } from "./markers";
import { regionalOutlines } from "./regionalOutlines";
import type { AtlasMarker, AtlasRegion } from "./types";

const views: Record<ExpandedView, View> = { ...headViews, ...armViews, ...backViews, ...trunkViews };
type Plate = { outline: string; details: readonly string[]; viewBox: string };

const limbPlates = {
  knee: { outline: regionalOutlines.knee, details: ["M115 132Q136 118 153 132Q157 146 137 157Q125 153 115 132Z"], viewBox: "60 18 150 262" },
  medial: { outline: regionalOutlines.sideLeg, details: [], viewBox: "63 12 149 273" },
  lateral: { outline: regionalOutlines.sideLeg, details: [], viewBox: "63 12 149 273" },
  posterior: { outline: regionalOutlines.posteriorLeg, details: ["M78 55Q122 65 164 55", "M86 76Q115 99 121 145Q128 104 151 74"], viewBox: "59 8 125 276" },
  sole: { outline: regionalOutlines.sole, details: [], viewBox: "32 4 177 280" },
  shinFront: { outline: regionalOutlines.frontShin, details: ["M110 60Q133 52 156 60M118 85Q121 156 125 242"], viewBox: "73 19 109 276" },
  forearm: { outline: regionalOutlines.volarForearm, details: ["M92 220Q120 226 149 220M108 41c-4 49 4 124 1 173m35-173c-6 69-7 126-8 173"], viewBox: "50 9 132 285" },
  dorsalFoot: { outline: regionalOutlines.dorsalFoot, details: [], viewBox: "22 2 236 295" },
  sideFoot: { outline: footSideOutline, details: [achillesSideOutline], viewBox: "42 34 282 203" },
} satisfies Record<string, Plate>;

function getPlate(marker: AtlasMarker, region: AtlasRegion): Plate {
  if (marker.expanded) {
    const view = views[marker.expanded.view];
    const landmarks = marker.expanded.landmarks.map(id => view.features[id]).filter(feature => feature.kind !== "guide");
    return { outline: view.outline, details: [...view.details, ...landmarks.map(feature => feature.path)], viewBox: "-4 8 220 279" };
  }
  if (marker.digit) {
    const { outline, nail } = digitContour(marker.digit);
    return { outline, details: [nail], viewBox: "99 45 116 180" };
  }
  if (marker.footCode) return footLandmarks[marker.footCode].view === "dorsal" ? limbPlates.dorsalFoot : limbPlates.sideFoot;
  if (marker.legCode) return limbPlates[legLandmarks[marker.legCode].view];
  if (region === "anterolateralLowerLeg") return limbPlates.shinFront;
  if (region === "volarForearm" || region === "volarWrist") return limbPlates.forearm;
  throw new Error(`Missing thumbnail outline for atlas region ${region}`);
}

export function resultThumbnail(code: string) {
  const marker = ATLAS_POINT_MARKERS[code];
  const illustration = ATLAS_ARTICLES[code]?.illustration;
  if (!marker || !illustration) return undefined;
  const { marker: registered } = getAnnotatedCloseUp(code, marker, illustration.region);
  const plate = getPlate(registered, illustration.region);
  return { ...plate, x: registered.x, y: registered.y };
}
