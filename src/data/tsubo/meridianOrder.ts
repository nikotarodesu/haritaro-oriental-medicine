import type { AcupointMaster } from "./types";

type MeridianPosition = Pick<AcupointMaster, "meridianId" | "meridianOrder">;

/**
 * 14経脈の標準巡行順マップ（肺経 -> 大腸経 -> ... -> 任脈）
 */
export const MERIDIAN_SEQUENCE_MAP: Record<string, number> = {
  "lung": 1,
  "large-intestine": 2,
  "stomach": 3,
  "spleen": 4,
  "heart": 5,
  "small-intestine": 6,
  "bladder": 7,
  "kidney": 8,
  "pericardium": 9,
  "triple-energizer": 10,
  "gallbladder": 11,
  "liver": 12,
  "governor-vessel": 13,
  "conception-vessel": 14,
};

/**
 * 14経脈の流注順（経絡巡行順 ＆ 経脈内番号順）で経穴を正しくソートする比較関数
 */
export function compareAcupointsByMeridianOrder(a: MeridianPosition, b: MeridianPosition): number {
  const aMeridian = MERIDIAN_SEQUENCE_MAP[a.meridianId] ?? 99;
  const bMeridian = MERIDIAN_SEQUENCE_MAP[b.meridianId] ?? 99;
  if (aMeridian !== bMeridian) {
    return aMeridian - bMeridian;
  }
  return a.meridianOrder - b.meridianOrder;
}
