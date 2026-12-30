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

// Distinct findings must support each chosen pattern; shared signs alone are
// not enough to distinguish neighbouring candidates. Only selected clues
// count here, not every other answer the player happened to obtain.
export function assessEvidence(clues, main, other, candidates, available = clues) {
  const targets = [main, other].filter(Boolean);
  const relevant = clues.filter(c => targets.some(t => c.supports?.includes(t)));
  const linked = other ? coversBoth(clues, main, other) : relevant.length === clues.length;
  const strength = clues.length ? relevant.reduce((sum, c) =>
    sum + (c.relevance === "key" ? 1 : c.relevance === "useful" ? .5 : 0), 0) / clues.length : 0;
  const discriminates = pool => targets.length > 0 && targets.every(target => {
    const matching = pool.filter(c => c.supports?.includes(target));
    if (!matching.length) return false;
    const alternatives = candidates.filter(candidate => candidate !== target);
    return alternatives.every(candidate => matching.some(c => !c.supports.includes(candidate)));
  });
  return { linked, strength, decisive:discriminates(relevant), canDiscriminate:discriminates(available), irrelevant:clues.length-relevant.length };
}

// Input completeness is separate from clinical correctness, and confirmation is one-use.
export function completeProposal({candidate,other,companion,evidence,accepted,safetyCue}) {
  return !!candidate && !accepted && !safetyCue && (!companion || !!other) && evidence.length >= 2;
}
export function proposalSnapshot(candidate, other, evidence) {
  return {main:candidate??null,other:other??null,evidence:[...evidence].sort()};
}
export function confirmationScope(snapshot,candidate,other,evidence) {
  return snapshot && JSON.stringify(proposalSnapshot(snapshot.main,snapshot.other,snapshot.evidence)) === JSON.stringify(proposalSnapshot(candidate,other,evidence)) ? "current" : "historical";
}
