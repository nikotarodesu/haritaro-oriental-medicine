import { ALL_ACUPOINTS, BODY_REGIONS, MERIDIANS, type AcupointMaster } from "@/data/tsubo";
import { meridianSections, regionSections } from "./directorySections";
import AtlasPointIndexesClient, {
  type AtlasIndexGroup,
  type AtlasMeridianIndex,
  type AtlasRegionIndex,
} from "./AtlasPointIndexesClient";

const pointByCode = new Map(ALL_ACUPOINTS.map(point => [point.codeLower, point]));

function toIndexGroup(kind: "region" | "meridian", label: string, points: AcupointMaster[]): AtlasIndexGroup {
  return {
    label,
    sectionId: `atlas-${kind}-section-${points[0].codeLower}`,
    range: `${points[0].code}–${points[points.length - 1].meridianOrder}`,
    points: points.map(point => [point.codeLower, point.name, point.code] as const),
  };
}

const regionIndex: AtlasRegionIndex[] = BODY_REGIONS.map(region => {
  const groups = regionSections[region.id].map(([label, codes]) => toIndexGroup("region", label,
    codes.split(" ").map(code => {
      const point = pointByCode.get(code);
      if (!point || point.bodyPart !== region.name) throw new Error(`Invalid point ${code} in ${region.id}`);
      return point;
    }),
  ));
  return {
    id: region.id,
    name: region.name,
    groups,
    count: groups.reduce((total, group) => total + group.points.length, 0),
  };
});

const meridianIndex: AtlasMeridianIndex[] = MERIDIANS.map(meridian => {
  const points = ALL_ACUPOINTS.filter(point => point.meridianId === meridian.id)
    .sort((a, b) => a.meridianOrder - b.meridianOrder);
  const bands = meridianSections[meridian.codePrefix];
  const groups = bands?.map(([end, label], index) => toIndexGroup("meridian", label,
    points.slice(index ? bands[index - 1][0] : 0, end),
  )) ?? [toIndexGroup("meridian", "", points)];
  return {
    id: meridian.id,
    name: meridian.name,
    shortName: meridian.shortName,
    codePrefix: meridian.codePrefix,
    groups,
    count: points.length,
  };
});

export default function AtlasPointIndexes() {
  return <AtlasPointIndexesClient regions={regionIndex} meridians={meridianIndex} />;
}
