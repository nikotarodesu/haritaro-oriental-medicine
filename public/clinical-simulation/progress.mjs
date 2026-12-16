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

// The four basic practice cards have their own bests. A return appointment
// may use the same assessment set for a different person or complaint.
function addBasicResult(stats, row) {
  if (row.visitDay > 4) return;
  const item = stats[row.caseId] ??= { attempts: 0, bestScore: null };
  item.attempts++;
  item.bestScore = Math.max(item.bestScore ?? 0, row.totalScore);
  item.lastPlayedAt = row.playedAt;
}

function basicStats(game) {
  if (game.basicStats) return game.basicStats;
  const stats = {};
  for (const row of game.caseResults) addBasicResult(stats, row);
  return stats;
}

export function appendResult(game, row) {
  // Preserve every pre-campaign result. Bound only newly added detail rows.
  game.legacyCount ??= game.caseResults.length;
  game.basicStats = basicStats(game);
  addBasicResult(game.basicStats, row);
  game.caseResults.push(row);
  const excess = game.caseResults.length - game.legacyCount - 200;
  if (excess > 0) game.caseResults.splice(game.legacyCount, excess);
}

export function progressFor(game, ids, decode) {
  const stats = basicStats(game);
  const summary = ids.map(caseId => {
    const item = stats[caseId];
    return { caseId, attempts: item?.attempts ?? 0, bestScore: item?.bestScore ?? null,
      cleared: item?.bestScore >= 60, lastPlayedAt: item ? new Date(item.lastPlayedAt).toISOString() : null };
  });
  const results = game.caseResults.slice(-200).reverse().map(row => ({
    ...row, patternCorrect: row.patternCorrect === 1, selectedPoints: decode(row.selectedPoints),
    playedAt: new Date(row.playedAt).toISOString(),
  }));
  return { summary, results };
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
  // The first exercise teaches evidence, before hidden clues become a goal.
  const active = tutorial || id === tutorialCase.id ? {
    ...tutorialCase,
    decisiveIds: [...tutorialCase.questions, ...tutorialCase.exams]
      .filter(item => item.relevance === "key").map(item => item.id),
  } : cases.find(item => item.id === id);
  return { active, tutorial, storyMode };
}
