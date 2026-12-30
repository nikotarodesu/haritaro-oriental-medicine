// Retain the original on-device format so existing players can keep their progress.
const key = "haritaro-clinical-sim:v1";
let temporary = null;
const empty = () => ({ caseResults: [], nextResultId: 1, story: null, player: null });

function keepInMemory(value, damaged = false) {
  temporary = value;
  const warning = typeof document !== "undefined" ? document.getElementById("storage-warning") : null;
  if (warning) {
    warning.hidden = false;
    if (damaged) warning.textContent = "既存の保存データを読み込めません。元のデータはそのまま残します。今回はページを閉じるまで遊べます。";
  }
}

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
const dateOK = value => (typeof value === "number" || typeof value === "string") && Number.isFinite(new Date(value).getTime());
// The book contains a bounded catalog, not an unbounded list of visits.
// A missing ledger is a valid older save; a malformed existing ledger is not
// recoverable from the capped history and must not silently replace it.
const ledgerPointLimit = 512;
const ledgerCaseLimit = 16;
const ledgerName = value => typeof value === "string" && value.length >= 1 && value.length <= 20;
const distinct = values => new Set(values).size === values.length;
function validPointLedger(value) {
  if (!(object(value) && value.version === 1 &&
    Array.isArray(value.points) && value.points.length <= ledgerPointLimit &&
    value.points.every(row => Array.isArray(row) && row.length === 3 && ledgerName(row[0]) &&
      nonnegative(row[1]) && row[1] > 0 && (row[2] === 1 || row[2] === 2)) &&
    distinct(value.points.map(row => row[0])) &&
    Array.isArray(value.cases) && value.cases.length <= ledgerCaseLimit &&
    value.cases.every(row => Array.isArray(row) && row.length === 2 && ledgerName(row[0]) &&
      Array.isArray(row[1]) && row[1].length <= ledgerPointLimit && row[1].length > 0 &&
      row[1].every(ledgerName) && distinct(row[1])) &&
    distinct(value.cases.map(row => row[0])))) return false;
  const names = new Set(value.points.map(row => row[0]));
  return value.cases.every(row => row[1].every(name => names.has(name)));
}

function recognized(game) {
  if (!object(game) || !Array.isArray(game.caseResults) || !nonnegative(game.nextResultId) || game.nextResultId < 1) return false;
  // Every persisted result has a bounded integer score. A missing or malformed
  // score poisons the reconstructed best (Math.max(..., undefined) => NaN),
  // which can make a later legitimate clear appear incomplete.
  if (game.caseResults.some(row => !object(row) || typeof row.caseId !== "string" || !dateOK(row.playedAt) ||
      !nonnegative(row.totalScore) || row.totalScore > 100)) return false;
  // This boundary distinguishes old history (kept forever) from new detail
  // rows (bounded). Invalid indices can make splice remove the newest result
  // or the wrong part of the history; do not rewrite such a save.
  if (game.legacyCount != null && (!nonnegative(game.legacyCount) || game.legacyCount > game.caseResults.length)) return false;
  // The v1 format permits omitted story/player and optional new fields. Only
  // values used by arithmetic and the current screen are checked, so an old
  // but valid save is never reset merely for a missing new field.
  if (game.player != null && (!object(game.player) ||
      ["xp", "reputation", "wallet"].some(field => game.player[field] !== undefined && !nonnegative(game.player[field])))) return false;
  // Advanced skills were added after v1. Missing fields remain valid, but
  // malformed values can crash the academy or make mastery arithmetic invalid.
  const training = game.player?.training;
  if (training != null && (!object(training) ||
      (training.skills != null && (!Array.isArray(training.skills) || training.skills.some(value => typeof value !== "string"))) ||
      (training.school != null && typeof training.school !== "string") ||
      (training.marks != null && (!object(training.marks) || Object.values(training.marks).some(value => !nonnegative(value)))))) return false;
  if (game.story != null && (!object(game.story) || !nonnegative(game.story.currentDay) || game.story.currentDay < 1)) return false;
  if (game.story?.outcomes != null) {
    let rows = game.story.outcomes;
    try { if (typeof rows === "string") rows = JSON.parse(rows); } catch { return false; }
    if (!Array.isArray(rows) || rows.some(row => !object(row) || !nonnegative(row.day) || row.day < 1)) return false;
  }
  const career = game.story?.career;
  if (career != null && !object(career)) return false;
  if (career?.rooms != null && (!Array.isArray(career.rooms) || career.rooms.some(room => typeof room !== "string"))) return false;
  if (career?.trials != null && (!Array.isArray(career.trials) || career.trials.some(day => !nonnegative(day) || day < 1))) return false;
  if (career?.clients != null && (!object(career.clients) || Object.values(career.clients).some(row =>
      !object(row) || !nonnegative(row.day) || row.day < 1))) return false;
  if (game.homeEventsUsed != null && (!Array.isArray(game.homeEventsUsed) || game.homeEventsUsed.some(id => typeof id !== "string"))) return false;
  // The retained details may omit old attempts. Never rebuild a damaged
  // lifetime aggregate from the truncated history or coerce invalid scores.
  if (game.basicStats != null && (!object(game.basicStats) || Object.values(game.basicStats).some(row =>
      !object(row) || !dateOK(row.lastPlayedAt) || !nonnegative(row.attempts) ||
      row.attempts >= Number.MAX_SAFE_INTEGER ||
      !(nonnegative(row.bestScore) && row.bestScore <= 100 || row.attempts === 0 && row.bestScore === null)))) return false;
  if (game.pointLedger != null && !validPointLedger(game.pointLedger)) return false;
  if (game.completions != null && (!Array.isArray(game.completions) || game.completions.some(row =>
      !object(row) || typeof row.id !== "string" || !nonnegative(row.earned) || !nonnegative(row.xp) || !Number.isSafeInteger(row.reputation)))) return false;
  return true;
}

export function readGame() {
  if (temporary) return temporary;
  let raw;
  try { raw = localStorage.getItem(key); }
  catch { keepInMemory(empty()); return temporary; }
  if (!raw) return empty();
  try {
    const game = JSON.parse(raw);
    if (!recognized(game)) {
      throw new Error("Unrecognized save format");
    }
    // Both array and encoded-string outcomes have been accepted by the
    // recognizer. The existing campaign store decodes strings, so normalize
    // the array form in this detached snapshot before any read or append.
    // A read alone does not rewrite the original data.
    if (Array.isArray(game.story?.outcomes)) game.story.outcomes = JSON.stringify(game.story.outcomes);
    // Older partial player records are accepted. Supply only omitted numeric
    // counters before the lobby displays them or a reward adds to them.
    // The original storage is left intact until an actual successful write.
    if (game.player) for (const field of ["xp", "reputation", "wallet"]) {
      if (game.player[field] === undefined) game.player[field] = 0;
    }
    return game;
  } catch {
    // Do not overwrite a damaged or unrecognized save.
    keepInMemory(empty(), true);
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

// Home event acknowledgement and both rewards share the original game-save
// record. Read the legacy marker only until the first successful transaction.
// Never write either record when durable storage is unavailable.
function homeEvents(game) {
  if (Array.isArray(game.homeEventsUsed)) return game.homeEventsUsed;
  const raw = localStorage.getItem("sim:home-events-used");
  if (raw === null) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.some(id => typeof id !== "string")) throw Error("出来事の保存データを確認できません。");
  return parsed;
}

export function readHomeEvents() {
  try { return homeEvents(readGame()); } catch { return []; }
}

export function commitHomeEvent(id, reputation = 0, xp = 0) {
  const notice = "出来事を保存できません。ブラウザの保存容量などを確認してから、もう一度お試しください。";
  const source = readGame();
  if (temporary) throw Error(notice);
  const seen = homeEvents(source);
  if (seen.includes(id)) return { seen, committed: false };
  if (typeof id !== "string" || !Number.isInteger(reputation) || reputation < -50 || reputation > 50 ||
      !Number.isInteger(xp) || xp < 0 || xp > 500) throw Error("出来事の報酬が不正です。");
  const game = JSON.parse(JSON.stringify(source));
  game.homeEventsUsed = [...seen, id].slice(-90);
  if (reputation || xp) {
    const player = game.player ??= { xp: 0, reputation: 0, skills: "[]", respecOpen: 0, wallet: 0, items: "[]" };
    const nextXp = (player.xp ?? 0) + xp;
    const nextReputation = Math.max(0, (player.reputation ?? 0) + reputation);
    if (!nonnegative(nextXp) || !nonnegative(nextReputation)) throw Error("保存された報酬が不正です。");
    player.xp = nextXp;
    player.reputation = nextReputation;
  }
  try { localStorage.setItem(key, JSON.stringify(game)); }
  catch { throw Error(notice); }
  return { seen: game.homeEventsUsed, committed: true };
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

// Only known catalog entries are counted. Preserve the established learning
// stages: the original case lists this point with effectiveness >= 2, or a
// completed report has at least 60 points. This is a game achievement, not a
// clinical endorsement. Legacy rows may lack a point list entirely.
function rowPointNames(row, rules) {
  let names = row.selectedPoints;
  if (typeof names === "string") {
    try { names = JSON.parse(names); } catch { return []; }
  }
  return Array.isArray(names) ? [...new Set(names.filter(name =>
    typeof name === "string" && rules.names.has(name)))] : [];
}
function pointLedgerFor(game, rules, added = null) {
  const saved = game.pointLedger;
  const points = new Map(saved?.points.map(([name, count, stage]) => [name, { count, stage }]) ?? []);
  const cases = new Map(saved?.cases ?? []);
  const rows = saved ? (added ? [added] : []) : (added ? [...game.caseResults, added] : game.caseResults);
  for (const row of rows) {
    const names = rowPointNames(row, rules);
    const base = rules.cases.get(row.caseId);
    for (const name of names) {
      const old = points.get(name);
      const stage = (base?.get(name) ?? 0) >= 2 || row.totalScore >= 60 ? 2 : 1;
      points.set(name, { count: Math.min(Number.MAX_SAFE_INTEGER, (old?.count ?? 0) + 1),
        stage: Math.max(old?.stage ?? 0, stage) });
    }
    // Only the five original case cards are displayed; do not accumulate
    // arbitrary new IDs. Newest-used points stay first, as in the old book.
    if (base && names.length) cases.set(row.caseId, [...new Set([...names, ...(cases.get(row.caseId) ?? [])])]);
  }
  const ledger = { version: 1, points: [...points].map(([name, {count, stage}]) => [name, count, stage]),
    cases: [...cases] };
  if (!validPointLedger(ledger)) throw Error("図鑑の保存データを確認できません。");
  return ledger;
}

export function appendResult(game, row, pointRules) {
  // Preserve every pre-campaign result. Bound only newly added detail rows.
  // Seed from all still-retained rows (including legacy ones) only once,
  // before compaction. Commit this aggregate with the new report itself.
  // Never infer missing visits from a case's total attempts or XP.
  if (pointRules) game.pointLedger = pointLedgerFor(game, pointRules, row);
  game.legacyCount ??= game.caseResults.length;
  game.basicStats = basicStats(game);
  addBasicResult(game.basicStats, row);
  game.caseResults.push(row);
  const excess = game.caseResults.length - game.legacyCount - 200;
  if (excess > 0) game.caseResults.splice(game.legacyCount, excess);
}

export function progressFor(game, ids, decode, pointRules) {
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
  // Reading a legacy save constructs a detached view and does not persist
  // the migration. The next actual successful result saves it atomically.
  return { summary, results, ...(pointRules ? { pointLedger: pointLedgerFor(game, pointRules) } : {}) };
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
