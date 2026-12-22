import type { ReactNode } from "react";
import type { AcupointMaster } from "@/data/tsubo/types";

import { AtlasLocationDiagram, AtlasLocationFigure, AtlasLocationSupplement, MeridianSequence } from "./atlas/AtlasLocationFigures";
import AtlasLandmarkGuide from "./atlas/AtlasLandmarkGuide";
import HeguHandDiagram from "./atlas/HeguHandDiagram";
import AtlasBodySilhouette from "./AtlasBodySilhouette";

export default function AcupointAtlasDiagrams({ point }: { point: AcupointMaster }) {
  if (point.codeLower !== "li4") return null;

  return (
    <AtlasLocationFigure code={point.codeLower}>
      <figure className="atlas-figure atlas-figure--labelled">
        <AtlasLandmarkGuide code="li4">
          <AtlasLocationDiagram pointName={point.name}>
            <HeguHandDiagram />
          </AtlasLocationDiagram>
        </AtlasLandmarkGuide>
        <figcaption>右手の甲</figcaption>
      </figure>
    </AtlasLocationFigure>
  );
}

export function AcupointAtlasLocationSupplement({ point, meridianPoints, children }: {
  point: AcupointMaster;
  meridianPoints: readonly AcupointMaster[];
  children?: ReactNode;
}) {
  if (point.codeLower !== "li4") return null;
  const nearby = meridianPoints.slice(0, 6);

  return (
    <AtlasLocationSupplement notes={children}>
      <figure className="atlas-figure atlas-figure--overview">
        <svg viewBox="0 0 200 272" role="img" aria-label="全身正面のシルエット。左右の手をオレンジで囲んでいます。" className="mx-auto block max-h-64 w-full">
          <AtlasBodySilhouette />
          <path d="M29 144l16 8-5 16-7 7-10-7 1-11zM155 152l16-8 5 13 1 11-10 7-7-7z" fill="#F1B78A" stroke="#9E4B20" strokeWidth="2" strokeLinejoin="round" />
          <path d="M21 156H8m171 0h13" stroke="#9E4B20" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <figcaption>全身正面 · 左右の手</figcaption>
      </figure>

      <MeridianSequence point={point} points={nearby} caption="人差し指から前腕まで" />
    </AtlasLocationSupplement>
  );
}
