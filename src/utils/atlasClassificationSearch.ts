import type { AcupointMaster } from "@/data/tsubo/types";
import { MERIDIANS } from "@/data/tsubo/meridiansData";
import { meridianReadings } from "@/data/tsubo/meridianReadings";
import { BODY_REGIONS } from "@/data/tsubo/regionsData";
import { normalizeSearchText } from "./search";

type AtlasClassification = { type: "region" | "meridian"; name: string };

const regionReadings: Record<string, string> = {
  "頭部・顔面": "とうぶがんめん",
  "首・肩": "くびかた",
  "胸・腹": "むねはら",
  "背中・腰": "せなかこし",
  "手・腕": "てうで",
  "足・脚": "あしあし",
};

const classifications = new Map<string, AtlasClassification>();

function classificationKey(term: string) {
  return normalizeSearchText(term).replace(/[・\s-]/gu, "");
}

for (const { name, id } of BODY_REGIONS) {
  const category = { type: "region", name } as const;
  for (const alias of [name, id, regionReadings[name]]) {
    classifications.set(classificationKey(alias), category);
  }
}

for (const { id, name, shortName, codePrefix, englishName } of MERIDIANS) {
  const reading = meridianReadings[id];
  const shortReading = reading.replace(/^(?:て|あし)の(?:たいいん|しょういん|けついん|ようめい|たいよう|しょうよう)/u, "");
  const category = { type: "meridian", name: shortName } as const;
  for (const alias of [shortName, name, name.replace("の", ""), reading, shortReading, codePrefix, id, englishName]) {
    classifications.set(classificationKey(alias), category);
  }
}

/** A complete directory label refers to membership. Other words use the atlas text search. */
export function getAtlasClassification(term: string) {
  return classifications.get(classificationKey(term));
}

export function belongsToAtlasClassification(point: AcupointMaster, category: AtlasClassification) {
  return category.type === "region" ? point.bodyPart === category.name : point.meridianShort === category.name;
}
