import { ACUPOINT_LOOKUP } from "../acupointLookup";
import { directoryNotes, directoryRows } from "./directoryRows";
import type { AcupointMaster } from "./types";

export type DirectoryRow = [
  kana: string, romaji: string, aliases: string[], meridianId: string, meridian: string,
  meridianOrder: number, bodyPart: AcupointMaster["bodyPart"], locationDetail: string,
  indications: string[], note: number, status: AcupointMaster["status"], hasDetailedAnatomy: boolean,
];

export type AtlasSearchPoint = Pick<AcupointMaster,
  "code" | "codeLower" | "id" | "legacyId" | "name" | "kana" | "romaji" | "aliases" |
  "meridian" | "meridianShort" | "meridianOrder" | "meridianId" | "bodyPart" |
  "locationDetail" | "locationSimple" | "indications" | "clinicalNote" | "status" | "hasDetailedAnatomy"
>;

export const ATLAS_SEARCH_POINTS: AtlasSearchPoint[] = ACUPOINT_LOOKUP.map(({ id: legacyId, code, ...info }, i) => {
  const [kana, romaji, aliases, meridianId, meridian, meridianOrder, bodyPart, locationDetail,
    indications, note, status, hasDetailedAnatomy] = directoryRows[i];
  const codeLower = code.toLowerCase();
  return {
    ...info, id: codeLower, code, codeLower, legacyId, kana, romaji, aliases, meridianId,
    meridian, meridianOrder, bodyPart, locationDetail, indications, clinicalNote: directoryNotes[note],
    status, hasDetailedAnatomy,
  };
});
