// Retain the original on-device format so existing players can keep their progress.
const key = "haritaro-clinical-sim:v1";
let temporary = null;
const empty = () => ({ caseResults: [], nextResultId: 1, story: null, player: null });

function keepInMemory(value) {
  temporary = value;
  if (typeof document !== "undefined") document.getElementById("storage-warning").hidden = false;
}

export function readGame() {
  if (temporary) return temporary;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return empty();
    const game = JSON.parse(raw);
    if (!game || !Array.isArray(game.caseResults) || !Number.isInteger(game.nextResultId)) {
      throw new Error("Unrecognized save format");
    }
    return game;
  } catch {
    // Do not overwrite a damaged or unrecognized save.
    keepInMemory(empty());
    return temporary;
  }
}

export function writeGame(game) {
  if (temporary) {
    temporary = game;
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(game));
  } catch {
    // Preserve all subsequent changes in memory, including story and XP updates.
    keepInMemory(game);
  }
}

export function isTemporary() {
  return temporary !== null;
}

export function completedCases(cases, summary = []) {
  const cleared = new Set(summary.filter(item => item.cleared).map(item => item.caseId));
  return cases.filter(item => cleared.has(item.id)).length;
}

// Only a scheduled visit may write the day's ending, even if a practice case has the same ID.
export function encounterFor(mode, day, cases, tutorialCase) {
  const tutorial = mode === "tutorial";
  const storyMode = mode === "story" ? day : null;
  const id = storyMode?.caseId ?? mode;
  const active = tutorial ? tutorialCase : cases.find(item => item.id === id);
  return { active, tutorial, storyMode };
}
