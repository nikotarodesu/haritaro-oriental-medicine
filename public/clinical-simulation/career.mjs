import { readGame, writeGame } from "./progress.mjs";
import { withGameSaveLock, requireNoCheckpoint } from "./completion.mjs";
import { exams, finalDay, people, nextAppointment } from "./campaign.mjs";
import { rewardMastery } from "./mastery.mjs";
import { clinicalCase } from "./clinical-logic.mjs";

export const upgrades = [
  { id: "desk", name: "問診室", cost: 16000, effect: "毎回の質問 ＋1回" },
  { id: "garden", name: "坪庭", cost: 22000, effect: "毎朝の精神力 ＋10" },
  { id: "sign", name: "街角の看板", cost: 34000, effect: "来院ごとの収入 ＋400円" },
];

const blank = () => ({
  run: 1, stamps: 0, trials: [], opened: false, rooms: [], profit: 0, best: 0,
  streak: 0, visits: 0, clients: {}, badges: 0, proficiency: {}, safetyDecisions: 0,
});

export function focusProficiency(rows, existing = {}) {
  const result = { ...existing };
  for (const row of rows) {
    if (row.result !== "cleared" || !Number.isInteger(row.score) || row.score < 75 || row.score > 100 || !row.caseId) continue;
    result[row.caseId] = Math.max(result[row.caseId] ?? 0, row.score);
  }
  return result;
}

export function careerSnapshot(story) {
  const career = { ...blank(), ...story?.career };
  // Nullable collections in a legacy snapshot mean the same as omitted ones.
  career.rooms ??= [];
  career.trials ??= [];
  career.clients ??= {};
  // Old saves may not have the new lifetime aggregate. Rebuild from retained
  // results without touching the original rows or inventing missing history.
  let rows = story?.outcomes ?? [];
  try { if (typeof rows === "string") rows = JSON.parse(rows); } catch { rows = []; }
  career.proficiency = focusProficiency(Array.isArray(rows) ? rows : [], career.proficiency);
  return { career };
}

export function priorVisit(story, visit, days) {
  if (!visit) return null;
  const saved = story.career?.clients?.[visit.patientId];
  if (saved && saved.day < visit.day) return saved;
  // The old five-day save has caseId, but no patient ID.
  return story.outcomes.findLast(row => row.day < visit.day &&
    (row.patientId ?? days[row.day - 1]?.patientId) === visit.patientId) ?? null;
}

export function visitIncome(visit, result, score, mission, rooms) {
  if (!visit.independent) return 0;
  const base = result === "cleared" ? 1500 + 10 * score : result === "struggled" ? 900 : 0;
  return base && base + (mission ? 600 : 0) + (rooms.includes("sign") ? 400 : 0);
}

const resultTypes = ["cleared", "struggled", "interrupted", "gaveup"];
const safetyMonthlyCredit = 75;

// A correct safety decision is an independent training outcome, not a high
// treatment score. Match the actual scripted visit and the action taken;
// ordinary voluntary deferrals and retrospective practice do not qualify.
export function validatedSafetyDecision(visit, input) {
  const cue = clinicalCase({ visit }).safetyCue;
  return cue && input.result === "gaveup" && input.clinicalOutcome === "deferred" &&
    input.clinicalAction === cue.action && (input.selected == null || (Array.isArray(input.selected) && !input.selected.length))
    ? cue.action : undefined;
}

export function followupBonus(record) {
  return record?.result === "cleared" && record.listened ? 5 : 0;
}

// Keep the v1 story layout for the existing skills, shop and salary screens.
// Commit the appointment, calendar and independent clinic income in one write.
export function careerStore({ newStory, newPlayer, decode, lookup }) {
  async function advance({ day, run } = {}) {
    const game = readGame();
    const story = game.story;
    if (!story?.pendingEvening || (day && story.currentDay !== day) ||
        (run != null && run !== careerSnapshot(story).career.run)) return false;
    story.currentDay++;
    story.pendingEvening = 0;
    story.buff = null;
    writeGame(game);
    return { currentDay: story.currentDay };
  }
  function applyDayCompletion(game, input) {
      const story = game.story ??= newStory();
      const day = story.currentDay;
      if (story.pendingEvening || (input.day && input.day !== day) ||
          (input.run != null && input.run !== careerSnapshot(story).career.run)) return false;
      const visit = lookup(day);
      const { score, result } = input;
      if (!visit || visit.caseId !== input.caseId || !resultTypes.includes(result) ||
          !Number.isInteger(score) || score < 0 || score > 100) throw Error("診察結果を確認してください");
      const { career } = careerSnapshot(story);
      const safetyDecision = validatedSafetyDecision(visit, input);
      const monthlySafetyCredit = safetyDecision && !visit.independent ? safetyMonthlyCredit : undefined;
      const mission = !!input.mission && result === "cleared";
      const income = visitIncome(visit, result, score, mission, career.rooms);
      const patient = people[visit.patientId];
      const summary = {
        day, caseId: visit.caseId, patientId: patient.id, encounter: visit.encounter,
        result, score, mission, income, pattern: input.pattern, complaint: input.complaint,
        safetyDecision, monthlySafetyCredit,
        selected: input.selected, listened: !!input.listened, focus: visit.focus,
        clinicalOutcome: ["improved", "unchanged", "discomfort", "deferred"].includes(input.clinicalOutcome) ? input.clinicalOutcome : undefined,
        clinicalAction: ["observe", "reassess", "add", "switch", "refer", "record"].includes(input.clinicalAction) ? input.clinicalAction : undefined,
        clinicalAdjustment: ["add", "switch"].includes(input.clinicalAction) && typeof input.clinicalAdjustment?.point === "string" &&
          input.clinicalAdjustment.point.length > 0 && input.clinicalAdjustment.point.length <= 24 && ["hari", "kyu"].includes(input.clinicalAdjustment.method)
          ? { point: input.clinicalAdjustment.point, method: input.clinicalAdjustment.method } : undefined,
        evidence: input.evidence, event: input.event, tracking: input.tracking,
        // The preceding encounter may fall outside the rolling six-week archive.
        // The projection from visitCase contains only one level of history.
        previous: visit.independent ? input.previous : undefined,
      };
      const rows = decode(story.outcomes);
      rows.push(summary);
      career.proficiency = focusProficiency([summary], career.proficiency);
      // Archive the entire apprenticeship, the latest six weeks of business,
      // and the last encounter of every returning patient, however long ago.
      story.outcomes = JSON.stringify(rows.filter(row => row.day <= finalDay || row.day > day - 42));
      story.pendingEvening = 1;
      career.clients[patient.id] = summary;
      if (mission) career.stamps++;
      if (safetyDecision) career.safetyDecisions = (career.safetyDecisions ?? 0) + 1;
      if (visit.trial && mission) {
        if (visit.independent) career.badges++;
        else if (!career.trials.includes(day)) career.trials.push(day);
      }
      const player = game.player ??= newPlayer();
      const mastery = rewardMastery(player, visit, input);
      if (mastery) player.wallet += mastery.prize;
      player.respecOpen = 0;
      story.calDay++;
      if (visit.independent) {
        // Appropriate no-treatment decisions neither increase nor break a
        // streak of actual completed treatments.
        if (!safetyDecision) career.streak = result === "cleared" ? career.streak + 1 : 0;
        career.best = Math.max(career.best, career.streak);
        career.visits++;
        career.profit += income;
        player.wallet += income;
        if (story.calDay > 30) {
          story.calDay = 1;
          story.calMonth = story.calMonth % 12 + 1;
          player.respecOpen = 1;
        }
      } else {
        const month = decode(story.monthResults).slice(-39);
        // Payroll recognizes a correct safety decision at the ordinary
        // passing threshold. Keep the actual clinical score in the summary.
        month.push(monthlySafetyCredit ?? score);
        story.monthResults = JSON.stringify(month);
        if (story.calDay > 30) {
          story.pendingPayday = 1;
          player.respecOpen = 1;
        }
      }
      story.career = career;
      return { currentDay: day, month: story.calMonth, day: story.calDay, days: 1,
        pendingPayday: !!story.pendingPayday, income, mastery, safetyDecision, monthlySafetyCredit,
        nextDay: nextAppointment(visit), bonus: followupBonus(summary) };
  }
  function applyTrialPractice(game, { day, caseId, score, passed, run } = {}) {
      const story = game.story;
      if (!story || !exams.has(day) || story.currentDay <= day ||
          passed !== true || !Number.isInteger(score) || score < 75 || score > 100) return false;
      const visit = lookup(day);
      const recorded = decode(story.outcomes).find(row => row.day === day);
      if (!recorded || recorded.caseId !== caseId ||
          (visit?.caseId !== caseId && visit?.original?.caseId !== caseId)) return false;
      const { career } = careerSnapshot(story);
      if ((run != null && run !== career.run) || career.trials.includes(day)) return false;
      career.trials = [...career.trials, day].sort((a, b) => a - b);
      story.career = career;
      return true;
  }
  return {
    applyDayCompletion,
    completeDay: input => withGameSaveLock(() => {
      const game = readGame();
      const result = applyDayCompletion(game, input);
      if (result) writeGame(game);
      return result;
    }),
    advanceToNextDay: input => withGameSaveLock(() => advance(input)),
    // A successful retrospective exam updates recognition only. It never
    // replaces the recorded first attempt, pays out, or advances a calendar.
    applyTrialPractice,
    passTrialPractice: input => withGameSaveLock(() => {
      const game = readGame();
      const result = applyTrialPractice(game, input);
      if (result) writeGame(game);
      return result;
    }),
    openClinic: () => withGameSaveLock(() => {
      const game = readGame();
      const story = game.story;
      if (!story || story.currentDay <= finalDay || story.pendingPayday) return false;
      const { career } = careerSnapshot(story);
      if (career.opened) return false;
      career.opened = true;
      story.career = career;
      writeGame(game);
      return true;
    }),
    buyRoom: id => withGameSaveLock(() => {
      const game = readGame();
      const career = game.story?.career;
      const upgrade = upgrades.find(item => item.id === id);
      // Like careerSnapshot, accept a legacy career with no facilities field.
      // Only initialize it after a successful purchase; denied actions do not save.
      const rooms = career?.rooms ?? [];
      if (!upgrade || !career?.opened || rooms.includes(id) ||
          !game.player || game.player.wallet < upgrade.cost) return false;
      // Only these two upgrades change prepared consultation conditions.
      // The sign affects income only and remains available with a saved visit.
      if (id === "desk" || id === "garden") requireNoCheckpoint("途中保存中は問診室・坪庭を設置できません。拠点で診察を再開して終えるか、途中保存を破棄してください。");
      game.player.wallet -= upgrade.cost;
      career.rooms = [...rooms, id];
      writeGame(game);
      return true;
    }),
    resetStory: expected => withGameSaveLock(() => {
      const game = readGame();
      const old = game.story;
      const { career } = careerSnapshot(old);
      // The confirmation is for one precise run and day, not whichever story
      // happens to exist once another tab or click has finished saving.
      if (!Number.isSafeInteger(expected?.run) || !Number.isSafeInteger(expected?.day) ||
          career.run !== expected.run || old?.currentDay !== expected.day) return false;
      requireNoCheckpoint("途中保存中は新しい周回を始められません。拠点で診察を再開して終えるか、途中保存を破棄してください。");
      // A new run keeps skills, items, facilities and the historical best.
      game.story = { ...newStory(), tutorialDone: old?.tutorialDone ?? 0,
        career: { ...blank(), run: career.run + 1, rooms: career.rooms, best: career.best, proficiency: career.proficiency } };
      writeGame(game);
      return { currentDay: 1 };
    }),
  };
}
