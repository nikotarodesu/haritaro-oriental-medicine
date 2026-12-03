// For points featured on the homepage, the first label is the displayed landmark.
export const POINT_LOCATION_LABELS = {
  li4: ["親指と人差し指の骨の間", "手の甲"],
  st36: ["ひざの下"],
  pc6: ["手首の近く", "手首"],
  lr3: ["足の甲"],
  ki1: ["足裏"],
} as const;

export function getPointLocationLabels(code: string): readonly string[] {
  return Object.hasOwn(POINT_LOCATION_LABELS, code)
    ? POINT_LOCATION_LABELS[code as keyof typeof POINT_LOCATION_LABELS] : [];
}
