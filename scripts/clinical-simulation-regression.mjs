import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizePlayerName, readPlayerName, savePlayerName } from "../public/clinical-simulation/player-name.mjs";
import { cases, days, store, storyFor, tutorialCase, unlocked, pointScore, pulseFor, pulseBand, visualClues } from "../public/clinical-simulation/engine.js";
import { samplePulse, depths, cameraStops } from "../public/clinical-simulation/exams.js";
import { scoreSteps } from "../public/clinical-simulation/report.js";
import { passedTrial, graduationMemories } from "../public/clinical-simulation/milestones.js";
import { learnedSkill, scoreAward } from "../public/clinical-simulation/rewards.js";
import { changeOrder, mapLayout, portraitPoint, regionFor, mapPages, pageForPoint, beatDuration } from "../public/clinical-simulation/treatment.js";
import { trainingFor, paths, train, prepare, technique, schools, rewardMastery } from "../public/clinical-simulation/mastery.mjs";
import "../public/clinical-simulation/academy.js";
import { points as catalog, unlockedCount, skillList } from "../public/clinical-simulation/engine.js";
import { additions } from "../public/clinical-simulation/point-deck.mjs";
import { notesAt, startScore, readMusic, saveMusic } from "../public/clinical-simulation/music.js";
import { completedCases, encounterFor, isTemporary } from "../public/clinical-simulation/progress.mjs";
import { compareVisit, visitCase, replayFor, metObjective, summaryFor } from "../public/clinical-simulation/visits.js";
import { chapters, eventFor, dayLabel, people, levelSteps, caseIds } from "../public/clinical-simulation/campaign.mjs";
import { levelFor, availableSkills } from "../public/clinical-simulation/engine.js";
import { tongueFor, abdomenFor, examKind } from "../public/clinical-simulation/engine.js";
import { singleRounds, doubleRounds } from "../public/clinical-simulation/rounds.mjs";
import { profiles } from "../public/clinical-simulation/patterns.mjs";
import { trainingCase } from "../public/clinical-simulation/journey.js";
import { sequenceBonus } from "../public/clinical-simulation/episodes.js";
import { checkPair, placeCard, coversBoth, labelFor, decisiveKeys } from "../public/clinical-simulation/reasoning.mjs";
import "../public/clinical-simulation/consultation.js";
import "../public/clinical-simulation/lobby.js";

const key = "haritaro-clinical-sim:v1";
const values = new Map([[key, JSON.stringify({ nextResultId: 6, caseResults: [], story: null, player: null })]]);
const storage = { getItem: name => values.get(name) ?? null, setItem: (name, value) => values.set(name, value), removeItem: name => values.delete(name) };
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
assert.equal(readPlayerName(), "");
assert.deepEqual(savePlayerName("  試験 太郎  "), { name: "試験 太郎", persisted: true });
assert.equal(readPlayerName(), "試験 太郎");
assert.equal([...normalizePlayerName("🌱".repeat(25))].length, 24);
assert.deepEqual(savePlayerName("　"), { name: "", persisted: true });
assert.equal(readPlayerName(), "");

const lookup = (mode, day) => encounterFor(mode, storyFor(day), cases, tutorialCase);
const firstLesson = lookup("tutorial", 1).active;
assert.equal(firstLesson.decisiveNeed, 1);
assert.ok(firstLesson.decisiveIds.includes(firstLesson.questions[0].id));
assert.equal(firstLesson.points.filter(p => p.effectiveness === 3 && unlocked(p.name, 1)).length, 3);

const plan = ["足三里", "気海", "脾兪"];
assert.deepEqual([89,90,99,100].map(total=>scoreAward({total})), [null,"high","high","perfect"]);
assert.equal(scoreAward({total:100,interrupted:true}),null);
assert.equal(scoreAward({total:100,gaveUp:true}),null);
const trainedEye = {skillLevels:{shishin:3}};
assert.ok(learnedSkill({},trainedEye).mastery);
assert.equal(learnedSkill(trainedEye,{}),null);
assert.equal(learnedSkill(trainedEye,trainedEye),null);
assert.equal(learnedSkill({}, {training:{skills:["probe"]}}).name,"聞き上手");
const clue = id => ({ id, relevance: "key" });
assert.deepEqual(decisiveKeys({ hiddenIds: ["a"], decisiveIds: ["b","c","d"] },
  [clue("a"), clue("b"), { ...clue("c"), locked: true }, { id: "d", relevance: "low" }],
  [{ id: "memo" }], [clue("press:a"), { id: "press:b", relevance: "useful" }]),
  ["b", "chart:memo", "press:a"]);
assert.deepEqual(decisiveKeys({ hiddenIds: ["a"] }, [clue("a")], [], []), ["a"]);
for (const count of [3, 4, 5]) {
  const duration = (art, reduced = false) => Array.from({ length: count }, (_, i) =>
    beatDuration(i, count, art, reduced)).reduce((sum, ms) => sum + ms, 220);
  assert.ok(duration(true) < 1080 * count + 260);
  assert.equal(duration(true) - duration(false), 150);
  assert.equal(duration(true, true), 500 * count + 220);
}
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
    caseId: patient.id, visitDay: patient.visit?.day, patternChosen: labelFor(patient), patternCorrect: true,
    patternScore: 40, pointScore: 25, totalScore: score, selectedPoints: selected.map(point => point.name), questionsAsked: 3,
  });
}
async function count() {
  return completedCases(cases, (await store.getProgress({})).summary);
}

assert.equal(days.length, 90);
assert.equal(new Set(days.map(d => d.title)).size, 90);
assert.equal(new Set(days.map(d => d.patientId)).size, 18);
assert.deepEqual(chapters.map(([start]) => start), [1, 6, 16, 31, 61, 91]);
assert.deepEqual(days.filter(d => d.trial).map(d => d.day), [15, 30, 60, 90]);
assert.ok(days.filter(d => eventFor(d.day)).length >= 12);
for (const { day } of days) {
  const event = eventFor(day);
  if (event) assert.ok(event.length === 4 && event[2] !== event[3]);
}
assert.equal(levelFor(950), 6);
assert.equal(levelFor(9230),18);
assert.equal(levelFor(levelSteps.at(-1)),99);
assert.equal(levelFor(999999),99);
levelSteps.forEach((xp,i)=>assert.equal(levelFor(xp),i+1));
assert.equal(availableSkills(99,{}),18);
const beforeAcademy = values.get(key);
const saveAt = async lv => {
  values.set(key, JSON.stringify({...JSON.parse(values.get(key)),player:{...JSON.parse(values.get(key)).player,
    xp:levelSteps[lv-1],skills:"[]",items:"[]",wallet:0}}));
  return store.getPlayer({});
};
await saveAt(18);
assert.equal(train("learn","probe"),false);
await saveAt(19);
assert.equal(train("learn","talk"),false);
assert.ok(train("learn","probe"));
assert.equal(train("learn","calm"),false);
assert.ok(train("reset"));
await saveAt(30);
assert.equal(train("school","moon"),false);
for (const [,branch] of paths) for (const [id] of branch) assert.ok(train("learn",id));
const trained = trainingFor(await store.getPlayer({}),30);
assert.equal(trained.skills.length,12);
assert.equal(trained.remaining,0);
const lesson = prepare(cases[0],trained);
assert.equal(lesson.questionLimit,cases[0].questionLimit+1);
assert.equal(lesson.examLimit,Math.min(cases[0].exams.length,cases[0].examLimit+1));
await saveAt(51);
const cards = ["a","b","c","d"].map(name=>({name,method:"either",effectiveness:2}));
for (const school of schools) {
  assert.ok(train("school",school.id));
  const player = await store.getPlayer({});
  const t = trainingFor(player,51);
  const sequence = {wind:"hhh",sun:"kkk",moon:"hkhk"}[school.id].split("").map((x,i)=>({name:cards[i].name,method:x==="h"?"hari":"kyu"}));
  for (const other of schools) assert.equal(technique({...t,school:other},sequence,cards,{},false,true).active,school===other);
  assert.equal(technique(t,sequence,cards,{},false,false).active,false);
  const art = technique(t,sequence,cards,{},false,true);
  assert.equal(art.reward.score,school.score+2);
  assert.equal(art.rows.at(-1).value,art.reward.score);
  assert.equal(art.reward.xp,school.xp+15);
  assert.equal(technique(t,sequence,cards.slice(1),{},false,true).active,false);
  const input = {school:school.id, specialty:true, art:true, result:"cleared"};
  assert.equal(rewardMastery(player,{},input),null);
  assert.equal(rewardMastery(player,{independent:true}, {...input,result:"struggled"}),null);
  for (let i=1;i<=4;i++) assert.equal(rewardMastery(player,{independent:true},input).prize,i===4?2000:0);
}
values.set(key,beforeAcademy);
assert.equal(availableSkills(18, {}), 18);
assert.equal(availableSkills(18, Object.fromEntries(skillList.map(s => [s.id, 3]))), 0);
assert.equal(new Set(catalog.map(item => item.name)).size, 60);
assert.equal(unlockedCount(4), 30);
assert.equal(unlockedCount(18), 60);
for (let level = 5; level <= 18; level++) assert.ok(unlockedCount(level) > unlockedCount(level - 1));
const lookupText = readFileSync(new URL("../src/data/acupointLookup.ts", import.meta.url), "utf8");
const reference = JSON.parse(lookupText.split(" = ")[1].split(" as const")[0]);
for (const card of additions) {
  const entry = reference.find(item => item.code === card.code);
  assert.equal(card.name, entry.name);
  assert.equal(card.meridian, entry.meridianShort);
  assert.equal(unlocked(card.name, card.unlockLevel - 1), false);
  assert.equal(unlocked(card.name, card.unlockLevel), true);
}
const plans = days.map(day => visitCase(day, { outcomes: [], career: { run: 1, rooms: [] } }));
for (const card of catalog) {
  assert.ok(plans.some(plan => plan.points.some(p => p.name === card.name && p.effectiveness > 0)), card.name);
}
assert.equal(cases.length, 4, "Keep the original practice cards");
assert.equal(singleRounds.length, 13);
assert.equal(doubleRounds.length, 29);
assert.equal(new Set(doubleRounds.map(key => key.split("+").sort().join("+"))).size, 23);
const practiceOptions = new Set();
for (const focus of [...singleRounds, ...doubleRounds]) {
  const lesson = trainingCase(focus, { career: { rooms: [], run: 1 }, outcomes: [] });
  for (const card of lesson.points) if (card.effectiveness >= 2) practiceOptions.add(card.name);
  assert.equal(lesson.visit.previous, null);
  assert.equal(lesson.strictDecisive, false);
  assert.ok(lesson.questionLimit >= 4);
  assert.equal(lesson.decisiveNeed, 3);
  for (const role of ["lead", "support"]) {
    assert.ok(lesson.order[role].some(name => unlocked(name, 1)), focus + " / " + role);
  }
}
assert.ok(additions.every(card => practiceOptions.has(card.name)), "Every new point has a practice case");
assert.deepEqual([days.slice(0, 29), days.slice(29, 30), days.slice(30, 60), days.slice(60)]
  .map(list => list.filter(day => day.companion).length), [0, 1, 10, 21]);
const exercises = days.filter(d => d.main).map(d => visitCase(d, { career: { rooms: [], run: 1 }, outcomes: [] }));
assert.equal(new Set(exercises.map(c => c.id)).size, 42);
assert.equal(new Set([tutorialCase, ...cases, ...exercises].map(c => c.correctPattern)).size, 18);
for (const caseDef of [tutorialCase, ...cases, ...plans]) {
  assert.ok(caseDef.points.every(pt => regionFor(pt) && catalog.some(c => c.name === pt.name)));
  for (const side of ["front", "back"]) {
    for (const level of [1, 99]) {
      const visible = caseDef.points.filter(p => p.view === side && unlocked(p.name, level))
        .map(p => portraitPoint(p, caseDef.figure));
      const pages = mapPages(visible);
      for (const point of visible) assert.ok(pages[pageForPoint({ caseDef, level }, point)].includes(point));
      assert.ok(pages.every(page=>page.length<=6));
      assert.deepEqual(new Set(pages.flat()),new Set(visible));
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
    assert.equal(steps.filter(item => item.part === "証立て").length, caseDef.companion ? 2 : 1);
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
const initialSave = values.get(key);
const former = { currentDay: 6, tutorialDone: 1, pendingEvening: 0, calMonth: 4, calDay: 17,
  pendingPayday: 0, monthResults: "[]", eveningChoices: "[]",
  outcomes: JSON.stringify(days.slice(0, 5).map(({ day, caseId, encounter }) => ({ day, caseId, encounter, score: 62, result: "cleared" }))) };
values.set(key, JSON.stringify({ ...JSON.parse(initialSave), story: former }));
const old = await store.getStory({});
assert.equal(old.currentDay, 6);
assert.equal(old.calendar.day, 17);
assert.equal(visitCase(storyFor(8), old).visit.previous.day, 1);
assert.equal(visitCase(storyFor(6), old).visit.encounter, 1);
assert.equal(await store.advanceToNextDay({}), false);
await record(trainingCase(doubleRounds[0], old));
assert.deepEqual(await store.getStory({}), old, "Practice must not alter the calendar or patient history");
values.set(key, initialSave);

const last = new Map();
function checkVisit(entry, story) {
  const patient = visitCase(entry, story);
  assert.equal(entry.day, story.currentDay);
  const legacy = entry.original ?? entry;
  assert.ok(people[entry.patientId].types.includes(legacy.focus[0]));
  assert.equal(legacy.caseId, caseIds[legacy.focus[0]]);
  assert.equal(patient.id, entry.caseId);
  if (entry.main) {
    assert.ok(profiles[entry.main]);
    assert.equal(patient.correctPattern, entry.main);
    assert.equal(patient.companion, entry.companion);
    assert.equal(labelFor(patient), entry.focus.replace("+", "＋"));
    assert.ok(labelFor(patient).length <= 20);
    assert.deepEqual(patient.exams.map(examKind), ["tongue", "pulse", "abdomen", "visual"]);
    assert.ok(patient.exams[0].finding.includes(tongueFor(patient).bodyLabel));
    assert.ok(patient.exams[1].finding.includes(pulseFor(patient).labels[0]));
    assert.equal(abdomenFor(patient).length, 4);
    assert.ok(patient.exams[3].finding.includes(visualClues(patient)[0].label));
    assert.equal(new Set(patient.points.map(pt => pt.name)).size, patient.points.length);
    assert.ok(patient.points.length >= 14 && patient.points.length <= 18);
    assert.equal(patient.feel.options.filter(item => item.best).length, 1);
    assert.equal(new Set(patient.questions.map(q => q.label)).size, patient.questions.length);
    assert.equal(patient.questions.filter(q => q.press?.relevance === "key").length, entry.companion ? 2 : 1);
    assert.ok(patient.feel.options.length >= 2);
    const { lead, support } = patient.order;
    assert.equal(sequenceBonus(patient.order, [...lead, ...support]).bonus, 3);
    assert.equal(sequenceBonus(patient.order, [...support, ...lead]).state, "mixed");
    assert.equal(sequenceBonus(patient.order, lead).state, "none");
    assert.ok(patient.points.every(pt => pt.view && pt.method && pt.name && pt.reason));
    if (entry.companion) {
      assert.ok(profiles[entry.companion]);
      const { main, companion } = entry;
      assert.notEqual(main, companion);
      assert.ok(patient.patternOptions.includes(companion));
      const other = patient.patternOptions.find(key => key !== main && key !== companion);
      const slots = placeCard(placeCard({ main: null, other: null, active: "main" }, main), companion);
      assert.ok(checkPair(patient, slots.main, slots.other).ok);
      assert.ok(checkPair(patient, companion, main).reversed);
      assert.equal(placeCard(slots, companion).other, null);
      assert.deepEqual(checkPair(patient, other, companion).retry, { main: null, other: companion, active: "main" });
      assert.deepEqual(checkPair(patient, companion, other).wrong, [other]);
      assert.equal(checkPair(patient, main, other).retry.main, main);
      const claims = patient.chart.filter(c => c.clueTitle);
      assert.ok(coversBoth(claims, main, companion));
      assert.ok(!coversBoth([{ id: "one", supports: [main, companion] }], main, companion));
      assert.ok(!coversBoth(patient.questions.filter(q => ["lead", "detail"].includes(q.id)), main, companion));
      assert.ok(!coversBoth(patient.questions.filter(q => ["second", "another"].includes(q.id)), main, companion));
    }
  }
  assert.equal(patient.name, people[entry.patientId].name);
  assert.equal(patient.visit.previous?.day, last.get(entry.patientId));
  assert.equal(patient.patternOptions.filter(p => p === patient.correctPattern).length, 1);
  assert.equal(new Set(patient.patternOptions).size, patient.patternOptions.length);
  assert.ok(Object.keys(patient.nearMiss).every(p => patient.patternOptions.includes(p)));
  if (entry.day >= 31) assert.equal(patient.patternOptions.length, 6);
  assert.ok(!patient.intro.includes("undefined"));
  if (patient.visit.mission.id === "focus") assert.ok(!patient.questions.find(q => q.id === patient.visit.question).requiresSkill);
  assert.ok(patient.questions.some(q => q.id === patient.visit.question));
  assert.ok(patient.questions.length >= patient.questionLimit);
  assert.equal(new Set(patient.questions.map(q => q.id)).size, patient.questions.length);
  assert.ok(patient.exams.length >= patient.examLimit);
  assert.ok(patient.points.filter(p => unlocked(p.name, 1)).length >= 3);
  if (entry.day > 4) {
    const keys = patient.questions.filter(q => q.relevance === "key" && !q.requiresSkill && patient.decisiveIds.includes(q.id));
    const notes = patient.chart.filter(item => item.clueTitle);
    assert.ok(Math.min(keys.length, patient.questionLimit) + notes.length >= patient.decisiveNeed, "Enough evidence without skill unlocks");
  }
  if (entry.trial) {
    assert.ok(metObjective(patient, { cleared: true, total: 75, decisive: patient.decisiveNeed, linked: true }));
    assert.ok(!metObjective(patient, { cleared: true, total: 75, decisive: patient.decisiveNeed - 1, linked: true }));
    if (patient.companion) assert.ok(!metObjective(patient, { cleared: true, total: 100, decisive: 8, linked: false }));
  }
  last.set(entry.patientId, entry.day);
  return patient;
}
for (const entry of days) {
  const { storyMode } = lookup("story", entry.day);
  assert.equal(storyMode, entry);
  const active = checkVisit(entry, await store.getStory({}));
  assert.equal(active.id, entry.caseId);
  if (entry.original) {
    const earlier = replayFor(entry.original, await store.getStory({}));
    assert.equal(earlier.id, entry.original.caseId);
    assert.equal(earlier.companion, undefined);
  }
  if (entry.day === 8) {
    assert.equal(active.visit.previous.day, 1);
    assert.equal(active.visit.comparison.shift, false);
    assert.notEqual(active.visit.comparison.line, compareVisit({ ...active.visit.previous, result: "gaveup" }, entry.focus).line);
  }
  if (entry.day === 17) assert.equal(active.visit.comparison.shift, true);
  if (entry.day === 51) {
    assert.equal(active.visit.previous.tracking, "夕方の見え方");
    assert.ok(active.questions.find(q => q.id === "course").answer.includes("夕方の見え方"));
  }
  if (entry.day === 74) assert.match(active.visit.notes.line, /今はいちばん/);
  if (entry.day === 89) {
    assert.deepEqual(active.visit.notes.dates, [dayLabel(30), dayLabel(51)]);
    assert.match(active.visit.notes.line, /夕方の見え方/);
  }
  await record(active);
  const passage = await store.completeDay({ ...entry, result: "cleared", score: 80, pattern: labelFor(active),
    complaint: active.chiefComplaint, tracking: active.memoTopic, mission: true, listened: entry.day === 1 });
  assert.equal(storyFor(passage.nextDay).patientId, entry.patientId);
  assert.ok(passage.nextDay > entry.day);
  if (entry.day === 1) {
    assert.equal(passage.nextDay, 8);
    assert.equal(passage.bonus, 5);
  }
  if (entry.day === 8) assert.equal(active.extraSpirit, 5);
  if (entry.day === 17) assert.equal(active.extraSpirit, 0);
  const evening = await store.getStory({});
  assert.equal(evening.pendingEvening, true);
  assert.equal(await store.completeDay({ ...entry, result: "cleared", score: 99 }), false);
  assert.equal(lookup(active.id, entry.day).storyMode, null);
  const replay = replayFor(evening.outcomes.at(-1), evening);
  assert.equal(evening.outcomes.at(-1).pattern, labelFor(active));
  assert.equal(replay.companion, active.companion);
  assert.equal(replay.chiefComplaint, active.chiefComplaint);
  assert.deepEqual(replay.visit.previous, active.visit.previous);
  await record(replay, 45);
  assert.deepEqual(await store.getStory({}), evening, "Retry leaves today's ending intact");
  await store.advanceToNextDay({});
  assert.equal(await store.advanceToNextDay({ day: entry.day }), false);
  assert.equal(evening.calendar.pendingPayday, entry.day % 30 === 0);
  if (evening.calendar.pendingPayday) await store.claimSalary({});
}
const final = await store.getStory({});
assert.equal(final.currentDay, 91);
assert.equal(final.outcomes.length, 90);
assert.equal(summaryFor(final).patients, 18);
assert.equal(final.career.trials.length, 4);
const examResult = { caseDef: { visit: storyFor(90) }, storyResult: "cleared", mission: true };
assert.ok(passedTrial(examResult));
assert.ok(!passedTrial({ ...examResult, mission: false }));
assert.ok(!passedTrial({ ...examResult, caseDef: { visit: storyFor(89) } }));
for (const storyResult of [null, "interrupted", "gaveup", "struggled"]) {
  assert.ok(!passedTrial({ ...examResult, storyResult }));
}
const memories = graduationMemories({ career: { trials: [15, 60] }, outcomes: [
  { day: 1, result: "cleared", score: 82 }, { day: 90, result: "gaveup", score: 99 },
  { day: 91, result: "cleared", score: 100 },
] });
assert.deepEqual(memories.seals.map(s => s.passed), [true, false, true, false]);
assert.equal(memories.best.day, 1);
assert.equal(memories.completed, 2);
assert.equal(graduationMemories(final).seals.filter(s => s.passed).length, 4);
assert.equal(dayLabel(91), "開業 1日目");
assert.equal(await store.openClinic(), true);
assert.equal(await store.openClinic(), false);
const untrainedClinic = values.get(key);
await saveAt(51);
assert.ok(train("school","moon"));
const played = {...storyFor(91), result:"cleared", score:90, specialty:true, school:"moon",art:true};
assert.equal((await store.completeDay(played)).mastery.gain,3);
assert.equal(await store.completeDay(played),false);
assert.ok(train("school","wind"));
assert.equal(trainingFor(await store.getPlayer({}),51).marks,0);
assert.ok(train("school","moon"));
assert.equal(trainingFor(await store.getPlayer({}),51).marks,3);
values.set(key,untrainedClinic);
const wallet = (await store.getPlayer({})).wallet;
const basic = (await store.getProgress({})).summary;
assert.equal(basic.find(row => row.caseId === caseIds.M).attempts, 2);
assert.equal(await store.buyRoom("desk"), true);
assert.equal(await store.buyRoom("desk"), false);
assert.equal((await store.getPlayer({})).wallet, wallet - 16000);
let totalIncome = 0;
const history = new Map();
let victories = 0;
for (let n = 91; n <= 455; n++) {
  const entry = storyFor(n);
  const visit = checkVisit(entry, await store.getStory({}));
  if (entry.trial) assert.ok(visit.companion);
  assert.notEqual(entry.patientId, storyFor(n - 1).patientId);
  assert.equal(visit.questionLimit, 4);
  const result = n % 31 === 0 ? "interrupted" : "cleared";
  const mission = n % 5 !== 0;
  if (entry.trial && mission && result === "cleared") victories++;
  history.set(n, visit.visit.previous);
  await record(visit);
  const passage = await store.completeDay({ ...entry, score: mission ? 88 : 65, result, mission,
    complaint: visit.chiefComplaint, previous: visit.visit.previous, listened: n % 2 === 0 });
  assert.equal(passage.income, result === "cleared" ? (mission ? 2980 : 2150) : 0);
  assert.equal(storyFor(passage.nextDay).patientId, entry.patientId);
  assert.ok(passage.nextDay > n && passage.nextDay <= n + 44);
  assert.equal(passage.bonus, result === "cleared" && n % 2 === 0 ? 5 : 0);
  totalIncome += passage.income;
  await store.advanceToNextDay({});
}
const year = await store.getStory({});
assert.equal(year.currentDay, 456);
assert.equal(year.career.visits, 365);
assert.equal(year.career.badges, victories);
assert.deepEqual((await store.getProgress({})).summary, basic);
assert.equal(JSON.parse(values.get(key)).caseResults.length, 200);
for (const row of year.outcomes.slice(90)) {
  const original = history.get(row.day);
  assert.deepEqual(replayFor(row, year).visit.previous, original);
}
assert.equal(year.outcomes.length, 132);
assert.equal(year.career.best, 30);
assert.equal(year.career.profit, totalIncome);
assert.equal((await store.getPlayer({})).wallet, wallet - 16000 + totalIncome);
assert.equal(Object.keys(year.career.clients).length, 22);
assert.ok(storyFor(100000).independent);
assert.ok(values.get(key).length < 200000);
assert.equal(await count(), 4, "Repeat visits count once");
await store.resetStory({});
assert.equal((await store.getStory({})).currentDay, 1);
assert.equal((await store.getStory({})).career.run, 2);
assert.equal((await store.getStory({})).career.best, 30);
assert.equal(visitCase(storyFor(8), await store.getStory({})).questionLimit, 4);
assert.equal((await store.getPlayer({})).xp, 55);
assert.equal(await count(), 4);
assert.equal(isTemporary(), false);

const lastGoodSave = values.get(key);
storage.setItem = () => { throw new Error("quota exceeded"); };
await store.awardXp({ amount: 10 });
await store.completeDay({ ...storyFor(1), score: 0, result: "gaveup" });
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
console.log("Simulation passed: 18 patterns, 29 paired lessons, partial retries, tally, legacy saves, 90 days, follow-ups, 4 trials, salaries, 365 days of independent practice, upgrades, replay, reset, storage failures and search entry.");
