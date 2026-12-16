import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cases, days, store, storyFor, tutorialCase, unlocked, pointScore, pulseFor, pulseBand, visualClues } from "../public/clinical-simulation/engine.js";
import { samplePulse, depths, cameraStops } from "../public/clinical-simulation/exams.js";
import { scoreSteps } from "../public/clinical-simulation/report.js";
import { changeOrder, mapLayout, portraitPoint } from "../public/clinical-simulation/treatment.js";
import { notesAt, startScore, readMusic, saveMusic } from "../public/clinical-simulation/music.js";
import { completedCases, encounterFor, isTemporary } from "../public/clinical-simulation/progress.mjs";
import "../public/clinical-simulation/consultation.js";
import "../public/clinical-simulation/lobby.js";

const key = "haritaro-clinical-sim:v1";
const values = new Map([[key, JSON.stringify({ nextResultId: 6, caseResults: [], story: null, player: null })]]);
const storage = { getItem: name => values.get(name) ?? null, setItem: (name, value) => values.set(name, value) };
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
const lookup = (mode, day) => encounterFor(mode, storyFor(day), cases, tutorialCase);

const plan = ["足三里", "気海", "脾兪"];
assert.deepEqual(changeOrder(plan, "気海", -1), ["気海", "足三里", "脾兪"]);
assert.deepEqual(changeOrder(plan, "気海", 1), ["足三里", "脾兪", "気海"]);
assert.deepEqual(plan, ["足三里", "気海", "脾兪"]);
assert.equal(changeOrder(plan, "脾兪", 1), plan);
assert.equal(changeOrder(plan, "未選択", 1), plan);

assert.equal(readMusic(), true);
saveMusic(false);
assert.equal(readMusic(), false);
saveMusic(true);
assert.equal(readMusic(), true);
for (const phase of ["interview", "pattern", "treatment"]) {
  for (let beat = 0; beat < 128; beat++) {
    const chord = notesAt(beat, phase);
    assert.deepEqual(chord, notesAt(beat + 128, phase));
    for (const [note, duration, volume, , attack] of chord) {
      assert.ok(Number.isFinite(note) && attack > 0 && attack < duration && volume > 0 && volume < 1);
    }
  }
}
assert.notDeepEqual(notesAt(0, "interview"), notesAt(0, "pattern"));
assert.ok(notesAt(1, "treatment").length > notesAt(1, "interview").length);
const scheduled = [];
let faded = false;
const stopMusic = startScore({
  currentTime: 2, destination: {},
  createGain: () => ({
    gain: {
      setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
      setTargetAtTime(value) { faded = value === 0; },
    },
    connect() {}, disconnect() {},
  }),
  createOscillator: () => ({
    frequency: {}, connect(output) { return output; },
    start(time) { scheduled.push({ time, hz: this.frequency.value }); },
    stop() {},
  }),
}, () => "interview");
stopMusic();
assert.ok(scheduled.length && scheduled.every(({ time, hz }) => time >= 2 && hz > 0));
assert.ok(faded, "Turning off music fades its own bus");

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
for (const caseDef of [tutorialCase, ...cases]) {
  for (const side of ["front", "back"]) {
    for (const level of [1, 99]) {
      const visible = caseDef.points.filter(p => p.view === side && unlocked(p.name, level))
        .map(p => portraitPoint(p, caseDef.figure));
      for (const [width, height] of [[284, Math.max(154, 46 * Math.ceil(visible.length / 2) + 4)], [480, 610]]) {
        const { pins, pitch, labelWidth } = mapLayout(visible, width, height);
        assert.equal(pins.length, visible.length);
        assert.ok(pitch >= 46);
        for (const [i, pin] of pins.entries()) {
          assert.ok(pin.x > labelWidth + 6 && pin.x < width - labelWidth - 6);
          assert.ok(pin.y >= 0 && pin.y <= height);
          assert.ok(pin.endY >= pitch / 2 && pin.endY <= height - pitch / 2);
          const prior = pins[i - 1];
          if (prior?.side === pin.side) assert.ok(pin.endY - prior.endY >= pitch - .001, "Labels must not overlap");
        }
      }
    }
  }
  const profile = pulseFor(caseDef);
  const target = pulseBand(profile.depth);
  for (const level of [0, 1, 2, 3]) {
    let reading = { depth: 0, elapsed: 0, beats: 0, seen: [] };
    assert.equal(samplePulse(reading, profile, level, 3200, 50, 0, false), reading);
    for (let i = 0; i < 65; i++) reading = samplePulse(reading, profile, level, 3200, 50, depths[target], true);
    assert.equal(reading.elapsed, 3200, "All pulses are measurable with the depth buttons");
    assert.deepEqual(reading.seen, [target]);
    assert.deepEqual(samplePulse(reading, profile, level, 3200, 50, 0, false).seen, [target]);
  }
  for (const clue of visualClues(caseDef)) {
    assert.ok(cameraStops.some(([, y]) => Math.abs(y - clue.y) <= 30), "Visual clues are reachable without swiping");
  }
  const points = caseDef.points.filter(item => item.effectiveness >= 1).slice(0, 3);
  for (const bonus of [0, 5, 30]) {
    const total = Math.min(100, 90 + bonus);
    const steps = scoreSteps({
      caseDef, askedQs: caseDef.questions, pickedExams: caseDef.exams, chartFoundIds: [],
      points: points.map(item => item.name), methods: Object.fromEntries(points.map(item => [item.name, item.method])),
      pScore: 45, ptScore: 30, heartBonus: 15, hearts: 3, bedBonus: 0, hypothesisResult: { bonus }, total,
    });
    assert.equal(steps.filter(item => item.part === "配穴").length, points.length);
    let previous = 0;
    for (const step of steps) {
      assert.ok(Number.isInteger(step.score) && step.score >= 0);
      assert.equal(step.sum, previous + step.score);
      previous = step.sum;
    }
    assert.equal(previous, total, "Tally matches the recorded score even at the cap");
  }
}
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
console.log("Simulation passed: treatment order, point labels, BGM, pulse sampling, visual clues, score tally, tutorial, legacy saves, four cases, five days, replay, reset, storage failures and search entry.");
