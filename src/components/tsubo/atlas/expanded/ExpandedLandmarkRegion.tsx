import type { AtlasCloseUpProps } from "@/data/tsubo/atlas/types";
import type { ExpandedView } from "@/data/tsubo/atlas/expanded/types";
import { wrapLandmarkName } from "../LandmarkCloseUp";
import { armViews } from "./armViews";
import { backViews } from "./backViews";
import { headViews } from "./headViews";
import { trunkViews } from "./trunkViews";
import type { Feature, View } from "./views";

export const expandedViews: Readonly<Record<ExpandedView, View>> = {
  ...headViews,
  ...armViews,
  ...trunkViews,
  ...backViews,
};

const supplementalFeatures = new Set([
  "philtrum", "chinFold", "upperTragusNotch", "carotid", "pisiform", "littleWeb", "shortThumbExtensor", "longThumbExtensor",
]);

function FeaturePath({ feature, active = false }: { feature: Feature; active?: boolean }) {
  const colors = {
    bone: active ? "#C26D3C" : "#CBC0AC",
    soft: active ? "#8D6654" : "#D5BAAB",
    guide: active ? "#76604A" : "#B9AD98",
  };

  return (
    <path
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

  return (
    <>
      <path data-anatomy-outline="" d={view.outline} fill="#F3E2D2" stroke="#AA8B74" strokeWidth="1.6" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {view.details.map((path) => <path key={path} d={path} stroke="#D4AB96" strokeWidth="1.5" />)}
        {Object.entries(view.features).filter(([id]) => !ids.includes(id) && !supplementalFeatures.has(id)).map(([id, feature]) => (
          <FeaturePath key={id} feature={feature} />
        ))}
        {picked.map((feature) => <FeaturePath key={feature.name} feature={feature} active />)}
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
            <g key={name} transform={`translate(213 ${106 + index * 64})`}>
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
