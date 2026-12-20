// The lead is the complaint stated on arrival. The second slot explains
// a different part of the history. A card cannot occupy both slots.
export function placeCard(slots, name) {
  const { main, other, active } = slots;
  if (name === main || name === other) {
    const slot = name === main ? "main" : "other";
    return { ...slots, [slot]: null, active: slot };
  }
  return { ...slots, [active]: name, active: active === "main" ? "other" : "main" };
}

export function checkPair(patient, main, other) {
  const first = patient.correctPattern;
  const second = patient.companion;
  const picked = [main, other].filter(Boolean);
  const kept = { main: picked.includes(first) ? first : null, other: picked.includes(second) ? second : null };
  return {
    ok: main === first && other === second,
    reversed: main === second && other === first,
    wrong: picked.filter(name => name !== first && name !== second),
    retry: { ...kept, active: kept.main ? "other" : "main" },
  };
}

export function coversBoth(clues, main, other) {
  if (!main || !other || main === other) return false;
  return clues.some(a => a.supports.includes(main) &&
    clues.some(b => b.id !== a.id && b.supports.includes(other)));
}

export const labelFor = patient => patient.patternLabel ?? patient.correctPattern;

// Use the same findings for both the score and the discovery cue.
export function decisiveKeys(patient, collected, chart, followups) {
  const eligible = patient.decisiveIds ?? patient.hiddenIds;
  return [
    ...collected.filter(c => !c.locked && c.relevance === "key" && eligible.includes(c.id)).map(c => c.id),
    ...chart.map(c => "chart:" + c.id),
    ...followups.filter(c => c.relevance === "key").map(c => c.id),
  ];
}
