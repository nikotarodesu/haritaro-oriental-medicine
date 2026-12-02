// These attributes are inert on static art, including cards and print-only diagrams.
export function landmarkChoice(key: string, name: string) {
  return { "data-landmark-choice": key, "data-landmark-choice-name": name };
}
