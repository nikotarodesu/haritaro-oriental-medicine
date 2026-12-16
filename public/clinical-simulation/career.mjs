import { readGame, writeGame } from "./progress.mjs";
import { finalDay, people, nextAppointment } from "./campaign.mjs";
import { rewardMastery } from "./mastery.mjs";

export const upgrades = [
  { id: "desk", name: "問診室", cost: 16000, effect: "毎回の質問 ＋1回" },
  { id: "garden", name: "坪庭", cost: 22000, effect: "毎朝の精神力 ＋10" },
  { id: "sign", name: "街角の看板", cost: 34000, effect: "来院ごとの収入 ＋400円" },
];

const blank = () => ({
  run: 1, stamps: 0, trials: [], opened: false, rooms: [], profit: 0, best: 0,
  streak: 0, visits: 0, clients: {}, badges: 0,
});

export function careerSnapshot(story) {
  return { career: { ...blank(), ...story?.career } };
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

export function followupBonus(record) {
  return record?.result === "cleared" && record.listened ? 5 : 0;
}

// Keep the v1 story layout for the existing skills, shop and salary screens.
// Commit the appointment, calendar and independent clinic income in one write.
export function careerStore({ newStory, newPlayer, decode, lookup }) {
  async function advance({ day } = {}) {
    const game = readGame();
    const story = game.story;
    if (!story?.pendingEvening || (day && story.currentDay !== day)) return false;
    story.currentDay++;
    story.pendingEvening = 0;
    story.buff = null;
    writeGame(game);
    return { currentDay: story.currentDay };
  }
  return {
    async completeDay(input) {
      const game = readGame();
      const story = game.story ??= newStory();
      const day = story.currentDay;
      if (story.pendingEvening || (input.day && input.day !== day)) return false;
      const visit = lookup(day);
      const { score, result } = input;
      if (!visit || visit.caseId !== input.caseId || !resultTypes.includes(result) ||
          !Number.isInteger(score) || score < 0 || score > 100) throw Error("診察結果を確認してください");
      const { career } = careerSnapshot(story);
      const mission = !!input.mission && result === "cleared";
      const income = visitIncome(visit, result, score, mission, career.rooms);
      const patient = people[visit.patientId];
      const summary = {
        day, caseId: visit.caseId, patientId: patient.id, encounter: visit.encounter,
        result, score, mission, income, pattern: input.pattern, complaint: input.complaint,
        selected: input.selected, listened: !!input.listened, focus: visit.focus,
        evidence: input.evidence, event: input.event, tracking: input.tracking,
        // The preceding encounter may fall outside the rolling six-week archive.
        // The projection from visitCase contains only one level of history.
        previous: visit.independent ? input.previous : undefined,
      };
      const rows = decode(story.outcomes);
      rows.push(summary);
      // Archive the entire apprenticeship, the latest six weeks of business,
      // and the last encounter of every returning patient, however long ago.
      story.outcomes = JSON.stringify(rows.filter(row => row.day <= finalDay || row.day > day - 42));
      story.pendingEvening = 1;
      career.clients[patient.id] = summary;
      if (mission) career.stamps++;
      if (visit.trial && mission) {
        if (visit.independent) career.badges++;
        else career.trials.push(day);
      }
      const player = game.player ??= newPlayer();
      const mastery = rewardMastery(player, visit, input);
      if (mastery) player.wallet += mastery.prize;
      player.respecOpen = 0;
      story.calDay++;
      if (visit.independent) {
        career.streak = result === "cleared" ? career.streak + 1 : 0;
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
        month.push(score);
        story.monthResults = JSON.stringify(month);
        if (story.calDay > 30) {
          story.pendingPayday = 1;
          player.respecOpen = 1;
        }
      }
      story.career = career;
      writeGame(game);
      return { currentDay: day, month: story.calMonth, day: story.calDay, days: 1,
        pendingPayday: !!story.pendingPayday, income, mastery,
        nextDay: nextAppointment(visit), bonus: followupBonus(summary) };
    },
    advanceToNextDay: advance,
    async openClinic() {
      const game = readGame();
      const story = game.story;
      if (!story || story.currentDay <= finalDay || story.pendingPayday) return false;
      const { career } = careerSnapshot(story);
      if (career.opened) return false;
      career.opened = true;
      story.career = career;
      writeGame(game);
      return true;
    },
    async buyRoom(id) {
      const game = readGame();
      const career = game.story?.career;
      const upgrade = upgrades.find(item => item.id === id);
      if (!upgrade || !career?.opened || career.rooms.includes(id) ||
          !game.player || game.player.wallet < upgrade.cost) return false;
      game.player.wallet -= upgrade.cost;
      career.rooms.push(id);
      writeGame(game);
      return true;
    },
    async resetStory() {
      const game = readGame();
      const old = game.story;
      const { career } = careerSnapshot(old);
      // A new run keeps skills, items, facilities and the historical best.
      game.story = { ...newStory(), tutorialDone: old?.tutorialDone ?? 0,
        career: { ...blank(), run: career.run + 1, rooms: career.rooms, best: career.best } };
      writeGame(game);
      return { currentDay: 1 };
    },
  };
}
