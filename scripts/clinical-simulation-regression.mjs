import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cases, days, store, storyFor, tutorialCase, unlocked, pointScore } from "../public/clinical-simulation/engine.js";
import { completedCases, encounterFor, isTemporary } from "../public/clinical-simulation/progress.mjs";
import "../public/clinical-simulation/consultation.js";
import "../public/clinical-simulation/lobby.js";

const key = "haritaro-clinical-sim:v1";
const values = new Map([[key, JSON.stringify({ nextResultId: 6, caseResults: [], story: null, player: null })]]);
const storage = { getItem: name => values.get(name) ?? null, setItem: (name, value) => values.set(name, value) };
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
const lookup = (mode, day) => encounterFor(mode, storyFor(day), cases, tutorialCase);

async function record(patient, score = 80) {
  const points = patient.points.filter(point => unlocked(point.name, 1));
  const selected = points.slice(0, 3);
  assert.equal(selected.length, 3, "Every case has at least three available points");
  assert.ok(patient.patternOptions.includes(patient.correctPattern));
  assert.ok(pointScore({ ...patient, points }, selected) >= 0);
  return store.saveResult({
    caseId: patient.id, patternChosen: patient.correctPattern, patternCorrect: true,
    patternScore: 40, pointScore: 25, totalScore: score, selectedPoints: selected.map(point => point.name), questionsAsked: 3,
  });
}
async function count() {
  return completedCases(cases, (await store.getProgress({})).summary);
}

assert.equal(days.length, 5);
assert.equal(cases.length, 4);
assert.equal(lookup("tutorial", 1).storyMode, null);
assert.equal((await record(tutorialCase)).id, 6, "Uses existing v1 save IDs");
await store.finishTutorial({});
assert.equal((await store.getStory({})).tutorialDone, true);
assert.equal(await count(), 0, "Tutorial does not count towards the four cases");
await store.awardXp({ amount: 55 });
for (const entry of days) {
  const { active, storyMode } = lookup("story", entry.day);
  assert.equal(storyMode, entry);
  assert.equal(active.id, entry.caseId);
  await record(active);
  await store.completeDay({ ...entry, result: "cleared", score: 80 });
  const evening = await store.getStory({});
  assert.equal(evening.pendingEvening, true);
  const replay = lookup(active.id, entry.day);
  assert.equal(replay.storyMode, null);
  await record(replay.active, 45);
  assert.deepEqual(await store.getStory({}), evening, "Retry leaves today's ending intact");
  await store.advanceToNextDay({});
}
const final = await store.getStory({});
assert.equal(final.currentDay, 6);
assert.equal(final.outcomes.length, 5);
assert.equal(lookup("story", final.currentDay).active, undefined);
assert.equal(await count(), 4, "Repeat visits count once");
await store.resetStory({});
assert.equal((await store.getStory({})).currentDay, 1);
assert.equal((await store.getPlayer({})).xp, 55);
assert.equal(await count(), 4);
assert.equal(isTemporary(), false);

const lastGoodSave = values.get(key);
storage.setItem = () => { throw new Error("quota exceeded"); };
await store.awardXp({ amount: 10 });
await store.advanceToNextDay({});
assert.equal(isTemporary(), true);
assert.equal((await store.getPlayer({})).xp, 65);
assert.equal((await store.getStory({})).currentDay, 2);
assert.equal(values.get(key), lastGoodSave);

const fresh = await import("../public/clinical-simulation/progress.mjs?bad-data");
values.set(key, "{");
assert.deepEqual(fresh.readGame().caseResults, []);
assert.ok(fresh.isTemporary());
assert.equal(values.get(key), "{");
const html = readFileSync(new URL("../public/clinical-simulation/index.html", import.meta.url), "utf8");
assert.ok(html.includes('lang="ja"') && !html.includes("user-scalable=no"));
assert.match(readFileSync(new URL("../src/data/searchCatalog.ts", import.meta.url), "utf8"), /"url":"\/clinical\/simulation"/);
console.log("Simulation passed: tutorial, legacy saves, four cases, five days, replay, reset, storage failures and search entry.");
