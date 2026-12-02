import type { AtlasCloseUpProps } from "@/data/tsubo/atlas/types";
import { AtlasPenSurface, type PenPlate } from "../../AtlasPenArt";
import type { ExpandedView } from "@/data/tsubo/atlas/expanded/types";
import { wrapLandmarkName } from "../LandmarkCloseUp";
import { landmarkChoice } from "../LandmarkInteraction";
import { armViews } from "./armViews";
import { backViews } from "./backViews";
import { headViews } from "./headViews";
import { trunkViews } from "./trunkViews";
import type { BodyArea, Feature, View } from "./views";

export const expandedViews: Readonly<Record<ExpandedView, View>> = {
  ...headViews,
  ...armViews,
  ...trunkViews,
  ...backViews,
};

const supplementalFeatures = new Set([
  "philtrum", "chinFold", "upperTragusNotch", "carotid", "pisiform", "littleWeb", "shortThumbExtensor", "longThumbExtensor",
]);

const surfaceProfiles = {
  head: "head", neck: "body", shoulder: "limb", upperArm: "limb", elbow: "limb",
  forearm: "limb", hand: "hand", chest: "trunk", abdomen: "trunk", flank: "trunk",
  pelvis: "trunk", back: "trunk", lumbar: "trunk", thigh: "limb",
} as const satisfies Record<BodyArea, string>;

const detailPlates: Partial<Record<ExpandedView, PenPlate>> = {
  face: "face", profile: "profile", chest: "chest", abdomen: "abdomen", back: "back",
  palm: "palm", handBack: "dorsal-hand",
};

function FeaturePath({ feature, id, active = false }: { feature: Feature; id: string; active?: boolean }) {
  const colors = {
    bone: active ? "#C26D3C" : "#CBC0AC",
    soft: active ? "#8D6654" : "#D5BAAB",
    guide: active ? "#76604A" : "#B9AD98",
  };

  return (
    <path
      data-landmark-structure={id}
      d={feature.path}
      stroke={colors[feature.kind]}
      strokeWidth={feature.kind === "bone" ? (active ? 3.7 : 2.4) : (active ? 2.2 : 1.3)}
      strokeDasharray={feature.kind === "guide" ? "4 4" : undefined}
    />
  );
}

export default function ExpandedLandmarkRegion({ marker, label, measured, labelled, landmarkIds }: AtlasCloseUpProps) {
  const point = marker.expanded;
  if (!point) return null;

  const view = expandedViews[point.view];
  const ids = landmarkIds ?? point.landmarks;
  const picked = ids.map((id) => view.features[id]);
  const visibleFeatures = Object.entries(view.features).filter(([id]) => !ids.includes(id) && !supplementalFeatures.has(id));
  // Tone follows the same anatomical curves used by this view's labels. A construction
  // line (for example a pupil line or measured offset) has no corresponding relief.
  const relief = [
    ...view.details,
    ...[...visibleFeatures.map(([, feature]) => feature), ...picked]
      .filter(feature => feature.kind !== "guide").map(feature => feature.path),
  ].join(" ");

  return (
    <>
      <AtlasPenSurface data-anatomy-outline="" d={view.outline} profile={surfaceProfiles[view.area]} detail={detailPlates[point.view]} relief={relief} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {view.details.map((path) => <path key={path} d={path} stroke="#9e8167" strokeWidth="1.1" />)}
        {visibleFeatures.map(([id, feature]) => (
          <FeaturePath key={id} id={id} feature={feature} />
        ))}
        {picked.map((feature, index) => <FeaturePath key={ids[index]} id={ids[index]} feature={feature} active />)}
        {!measured && point.measurement && (
          <path d={point.measurement} stroke="#8D6654" strokeWidth="1.4" strokeDasharray="3 3" />
        )}
      </g>

      {!labelled && <>
        <g fontSize="14" fontWeight="bold" textAnchor="middle">
          {picked.map(({ name, position }, index) => (
            <g key={name} transform={`translate(${position[0]} ${position[1]})`}>
              <circle r="8" fill="#8C4A2C" stroke="#F9F5ED" strokeWidth="1.2" />
              <text dominantBaseline="central" fill="white">{index + 1}</text>
            </g>
          ))}
        </g>

        <g fill="#3B3229" fontSize="15">
          {picked.map(({ name }, index) => (
            <g key={name} {...landmarkChoice(ids[index], `${String.fromCodePoint(0x2460 + index)} ${name.replaceAll("／", "")}`)} transform={`translate(213 ${106 + index * 64})`}>
              <rect x="-10" y="-12" width="135" height={name.includes("／") ? 50 : 27} fill="transparent" />
              <circle r="9" fill="#8C4A2C" />
              <text dominantBaseline="central" fill="white" fontWeight="bold" textAnchor="middle">{index + 1}</text>
              {name.split("／").flatMap(wrapLandmarkName)
                .map((line, row) => <text key={row} x="14" y={row * 23} dominantBaseline="central">{line}</text>)}
            </g>
          ))}
          <circle cx="213" cy="241" r="4.5" fill="#7F3520" />
          <text x="227" y="241" dominantBaseline="central" fontWeight="bold">{label}</text>
        </g>
      </>}
    </>
  );
}
