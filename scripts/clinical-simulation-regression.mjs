import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizePlayerName, readPlayerName, savePlayerName } from "../public/clinical-simulation/player-name.mjs";
import { cases, days, store, storyFor, tutorialCase, unlocked, pointScore, pulseFor, pulseBand, visualClues } from "../public/clinical-simulation/engine.js";
import { samplePulse, depths, cameraStops, watchPulseRelease } from "../public/clinical-simulation/exams.js";
import { scoreSteps } from "../public/clinical-simulation/report.js";
import { passedTrial, graduationMemories } from "../public/clinical-simulation/milestones.js";
import { learnedSkill, scoreAward } from "../public/clinical-simulation/rewards.js";
import { changeOrder, mapLayout, portraitPoint, regionFor, mapPages, pageForPoint, beatDuration } from "../public/clinical-simulation/treatment.js";
import { trainingFor, paths, train, prepare, technique, schools, rewardMastery } from "../public/clinical-simulation/mastery.mjs";
import "../public/clinical-simulation/academy.js";
import { points as catalog, unlockedCount, skillList } from "../public/clinical-simulation/engine.js";
import { additions } from "../public/clinical-simulation/point-deck.mjs";
import { MusicSwitch, notesAt, startScore, readMusic, saveMusic } from "../public/clinical-simulation/music.js";
import { completedCases, encounterFor, isTemporary } from "../public/clinical-simulation/progress.mjs";
import { compareVisit, visitCase, replayFor, metObjective, summaryFor } from "../public/clinical-simulation/visits.js";
import { chapters, eventFor, dayLabel, people, levelSteps, caseIds } from "../public/clinical-simulation/campaign.mjs";
import { levelFor, availableSkills } from "../public/clinical-simulation/engine.js";
import { tongueFor, abdomenFor, examKind } from "../public/clinical-simulation/engine.js";
import { singleRounds, doubleRounds } from "../public/clinical-simulation/rounds.mjs";
import { profiles } from "../public/clinical-simulation/patterns.mjs";
import { findingsFor } from "../public/clinical-simulation/findings.mjs";
import { spotZoneIds } from "../public/clinical-simulation/exam-spots.mjs";
import { trainingCase, Week, JourneyMap } from "../public/clinical-simulation/journey.js";
import { weeklyReflection, resultReflection } from "../public/clinical-simulation/weekly-reflections.mjs";
import { sequenceBonus } from "../public/clinical-simulation/episodes.js";
import { checkPair, placeCard, coversBoth, labelFor, decisiveKeys, completeProposal, proposalSnapshot, confirmationScope } from "../public/clinical-simulation/reasoning.mjs";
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

// A muted global audio switch makes this a combined enable action, not a
// BGM-only toggle. Expose the same action to touch and screen-reader users.
let audioSwitchCalls = 0;
for (const muted of [false, true]) {
  for (const music of [false, true]) {
    const control = MusicSwitch({ muted, music, onToggleMusic: () => { audioSwitchCalls++; } });
    assert.equal(control.type, "button");
    assert.equal(control.props["aria-pressed"], muted ? undefined : music);
    assert.equal(control.props["data-master-muted"], muted ? "true" : undefined);
    assert.equal(control.props.children[1], muted ? "音+BGM" : "BGM");
    assert.equal(control.props["aria-label"], muted ? "ゲーム音全体をオンにしてBGMを再生" : "BGMのオン・オフ");
    assert.equal(control.props.children[0].props["aria-hidden"], true);
    control.props.onClick();
  }
}
assert.equal(audioSwitchCalls, 4);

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
assert.equal(await train("learn","probe"),false);
await saveAt(19);
assert.equal(await train("learn","talk"),false);
assert.ok(await train("learn","probe"));
assert.equal(await train("learn","calm"),false);
assert.ok(await train("reset"));
await saveAt(30);
assert.equal(await train("school","moon"),false);
for (const [,branch] of paths) for (const [id] of branch) assert.ok(await train("learn",id));
const trained = trainingFor(await store.getPlayer({}),30);
assert.equal(trained.skills.length,12);
assert.equal(trained.remaining,0);
const lesson = prepare(cases[0],trained);
assert.equal(lesson.questionLimit,cases[0].questionLimit+1);
assert.equal(lesson.examLimit,Math.min(cases[0].exams.length,cases[0].examLimit+1));
await saveAt(51);
const cards = ["a","b","c","d"].map(name=>({name,method:"either",effectiveness:2}));
for (const school of schools) {
  assert.ok(await train("school",school.id));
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
// Every fictional observation template must use the same features in its
// close-up, readout, evidence map and persisted region IDs. Test all distinct
// main/companion combinations even if a pair is not used in the campaign.
let findingContexts=0,findingChecks=0;
const profileNames=Object.keys(profiles);
const verifyFinding=(condition,message)=>{findingChecks++;assert.ok(condition,message)};
for(const main of profileNames)for(const companion of [undefined,...profileNames.filter(name=>name!==main)]){
  findingContexts++;
  const patient=findingsFor(main,companion),[tongueKey,,faceKey,bellyKey]=profiles[main].exams,
    secondary=profiles[companion??main].exams,
    featureKeys=[tongueKey,secondary[1],bellyKey==="平"?secondary[3]:bellyKey,faceKey],
    featureIndices=[0,1,3,2];
  const [tongue,pulse,abdomen,visual]=patient.exams;
  verifyFinding(patient.exams.map(examKind).join(",")==="tongue,pulse,abdomen,visual","exam kind");
  for(const [index,exam] of patient.exams.entries()){
    const expected=profileNames.filter(name=>profiles[name].exams[featureIndices[index]]===featureKeys[index]);
    verifyFinding(JSON.stringify(exam.supports)===JSON.stringify(expected),"matching shared game signs only");
    verifyFinding(typeof exam.finding==="string"&&!exam.finding.includes("undefined"),"valid readout");
  }
  const t=tongueFor(patient),p=pulseFor(patient),a=abdomenFor(patient),v=visualClues(patient);
  verifyFinding([t.bodyLabel,t.shapeLabel,t.coatingLabel].every(label=>tongue.finding.includes(label)),"tongue labels");
  verifyFinding(Boolean(t.redEdges)===tongue.finding.includes("縁は紅い"),"tongue edge");
  verifyFinding(p.labels.every(label=>pulse.finding.includes(label)),"pulse labels");
  verifyFinding(a.length===4&&new Set(a.map(zone=>zone.id)).size===4,"abdomen regions");
  verifyFinding(JSON.stringify(spotZoneIds("abdomen",patient))===JSON.stringify(a.map(zone=>zone.id)),"checkpoint region IDs");
  verifyFinding(spotZoneIds("tongue",patient).join(",")==="shape,coat,edge,tip","tongue region IDs");
  verifyFinding(spotZoneIds("pulse",patient).length===0&&spotZoneIds("visual",patient).length===0,"nonspot modes");
  verifyFinding(a.every(zone=>zone.detail.includes(zone.label)&&zone.detail.includes(zone.reaction)),"abdomen reaction labels");
  verifyFinding((featureKeys[2]==="平")===(abdomen.relevance==="low"),"neutral abdomen relevance");
  verifyFinding(v.every(clue=>cameraStops.some(([,y])=>Math.abs(y-clue.y)<=30)),"reachable visual signs");
  verifyFinding(visual.finding.includes(v[0].label)&&visual.finding.includes(v[0].body),"visual readout");
  const target=pulseBand(p.depth);
  for(const level of [0,1,2,3]){
    let reading={depth:0,elapsed:0,beats:0,seen:[]};
    for(let i=0;i<65;i++)reading=samplePulse(reading,p,level,3200,50,depths[target],true);
    verifyFinding(reading.elapsed===3200&&reading.seen.includes(target),"measurable pulse");
    const released=samplePulse(reading,p,level,3200,50,0,false);
    verifyFinding(released.elapsed===reading.elapsed,"no sample after release");
  }
}
assert.equal(findingContexts,225);
console.log("Observation source/readout/region integrity",findingContexts,findingChecks);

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
// The tally advances through both positive and negative rows before showing the report.
{
  const source = readFileSync(new URL("../public/clinical-simulation/report.js", import.meta.url), "utf8");
  const tally = source.slice(source.indexOf("function Tally(props)"), source.indexOf("function FinalReport(props)"));
  const rows = [{part:"証立て", title:"所見", score:50, sum:50}, {part:"安全", title:"安全上限", score:-10, sum:40}];
  const jsx = (tag, props) => ({tag, ...props});
  const el = (tag, className, ...children) => jsx(tag, {className, children});
  for (let count = 0; count <= rows.length; count++) {
    let stateIndex = 0;
    const useState = () => [stateIndex++ === 0 ? rows : count, () => {}];
    const render = new Function("useState", "useEffect", "el", "jsx", "button", tally + ";return Tally({})");
    const tree = render(useState, () => {}, el, jsx, () => ({}));
    const board = tree.children.find(item => item.className === "tally-board");
    assert.equal(board["aria-label"], count === rows.length ? "診察結果を表示" : "次の集計項目を表示");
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
assert.ok(await train("school","moon"));
const played = {...storyFor(91), result:"cleared", score:90, specialty:true, school:"moon",art:true};
assert.equal((await store.completeDay(played)).mastery.gain,3);
assert.equal(await store.completeDay(played),false);
assert.ok(await train("school","wind"));
assert.equal(trainingFor(await store.getPlayer({}),51).marks,0);
assert.ok(await train("school","moon"));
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
assert.equal((await store.resetStory({run:year.career.run,day:year.currentDay})).currentDay,1);
assert.equal((await store.getStory({})).currentDay, 1);
assert.equal((await store.getStory({})).career.run, 2);
assert.equal((await store.getStory({})).career.best, 30);
assert.equal(visitCase(storyFor(8), await store.getStory({})).questionLimit, 4);
assert.equal((await store.getPlayer({})).xp, 55);
assert.equal(await count(), 4);
assert.equal(isTemporary(), false);

// An older opened clinic can omit rooms. The visible career snapshot already
// supplies an empty list; the purchase action must accept that same legacy shape.
const originalCareerSave = values.get(key);
const legacyClinic = {caseResults:[],nextResultId:1,
  story:{currentDay:91,outcomes:"[]",career:{opened:true,best:9}},
  player:{xp:42,reputation:1,wallet:20000}};
const clinicRaw = JSON.stringify(legacyClinic);
values.set(key,clinicRaw);
assert.deepEqual((await store.getStory({})).career.rooms,[]);
assert.equal(await store.buyRoom("unknown"),false);
assert.equal(await store.buyRoom("garden"),false);
assert.equal(values.get(key),clinicRaw,"denied purchases preserve the legacy save");
assert.equal(await store.buyRoom("desk"),true);
const clinicSaved = JSON.parse(values.get(key));
assert.deepEqual(clinicSaved.story.career,{opened:true,best:9,rooms:["desk"]});
assert.deepEqual(clinicSaved.player,{xp:42,reputation:1,wallet:4000});
assert.equal(await store.buyRoom("desk"),false);
assert.equal(values.get(key),JSON.stringify(clinicSaved),"duplicate purchase preserves save");
// Explicit nullable collections were accepted by the v1 recognizer, but
// the clinic view and settlement previously tried to use null as an array.
const nullableClinic = {...legacyClinic,story:{...legacyClinic.story,calMonth:1,calDay:1,
  career:{opened:true,best:9,rooms:null,trials:null,clients:null}}};
const nullableRaw = JSON.stringify(nullableClinic);
values.set(key,nullableRaw);
const nullableStory = await store.getStory({});
assert.deepEqual(nullableStory.career.rooms,[]);
assert.deepEqual(nullableStory.career.trials,[]);
assert.deepEqual(nullableStory.career.clients,{});
assert.equal(values.get(key),nullableRaw,"read-only legacy repair");
const nullableResult = await store.completeDay({...storyFor(91),score:80,result:"cleared"});
assert.equal(nullableResult.income,2300);
const repaired = JSON.parse(values.get(key));
assert.deepEqual(repaired.story.career.rooms,[]);
assert.deepEqual(repaired.story.career.trials,[]);
assert.equal(Object.keys(repaired.story.career.clients).length,1);
assert.equal(repaired.story.career.best,9);
assert.deepEqual(repaired.player,{xp:42,reputation:1,wallet:22300,respecOpen:0});
// The recognizer accepts a legacy outcomes array as well as encoded JSON.
// It must remain visible and survive appending the next appointment.
const firstOutcome = {...storyFor(1),score:79,result:"cleared"};
for(const outcomes of [[firstOutcome],JSON.stringify([firstOutcome])]){
  const legacyOutcomes = JSON.stringify({caseResults:[],nextResultId:1,
    story:{currentDay:2,outcomes,calDay:2,calMonth:4,monthResults:"[79]"},
    player:{xp:42,reputation:1,wallet:20000}});
  values.set(key,legacyOutcomes);
  assert.deepEqual((await store.getStory({})).outcomes,[firstOutcome]);
  assert.equal(values.get(key),legacyOutcomes,"reading legacy outcomes does not write");
  assert.ok(await store.completeDay({...storyFor(2),score:80,result:"cleared"}));
  const settled = JSON.parse(values.get(key));
  const history = JSON.parse(settled.story.outcomes);
  assert.equal(history.length,2);
  assert.deepEqual(history[0],firstOutcome);
  assert.equal(history[1].day,2);
  assert.deepEqual(JSON.parse(settled.story.monthResults),[79,80]);
  assert.deepEqual(settled.player,{xp:42,reputation:1,wallet:20000,respecOpen:0});
}
// A partial v1 player is valid; missing numeric counters must not crash
// wallet formatting or poison subsequent XP/reputation arithmetic.
for (const [index,partial] of [{xp:42,reputation:1},{wallet:20000},{xp:0,wallet:0},{}].entries()) {
  const raw = JSON.stringify({caseResults:[],nextResultId:1,story:null,player:partial});
  values.set(key,raw);
  const isolated = await import("../public/clinical-simulation/progress.mjs?partial-player-"+index);
  const expected = {xp:0,reputation:0,wallet:0,...partial};
  assert.deepEqual(isolated.readGame().player,expected);
  assert.equal(isolated.isTemporary(),false);
  const player = await store.getPlayer({});
  for(const key of ["xp","reputation","wallet"]) assert.equal(player[key],expected[key]);
  assert.doesNotThrow(()=>player.wallet.toLocaleString());
  assert.equal(values.get(key),raw,"reading a partial player does not rewrite storage");
  await store.awardXp({amount:3});
  await store.awardReputation({delta:2});
  const after = await store.getPlayer({});
  assert.equal(after.xp,expected.xp+3);
  assert.equal(after.reputation,expected.reputation+2);
  assert.equal(after.wallet,expected.wallet);
}

values.set(key,originalCareerSave);

// The displayed book is cumulative even when its source report is no longer
// in the recent 200 details. Older on-device saves seed only retained rows,
// including the pre-campaign section; reading never writes the migration.
const beforePointLedgerTests=values.get(key);
const pointReport = (caseId, names, totalScore=80) => ({
  caseId, patternChosen:"気滞", patternCorrect:true, patternScore:40, pointScore:25,
  totalScore, selectedPoints:names, questionsAsked:3,
});
const pointRow = (id,caseId,names,totalScore=80) => ({
  ...pointReport(caseId,names,totalScore), id, playedAt:id,
  selectedPoints:JSON.stringify(names), patternCorrect:1,
});
const firstPoints=["太衝","百会","膈兪"], laterPoints=["腎兪","命門","太渓"];
const firstCase="case-1-kisho", laterCase="case-2-jinkyo";
const rowA=pointRow(1,firstCase,firstPoints,45);
const more=Array.from({length:199},(_,i)=>pointRow(i+2,laterCase,laterPoints));
const frozenPlayer={xp:42,reputation:1,wallet:20000,skills:"[]",items:"[]"};
let pointRaw=JSON.stringify({caseResults:[rowA,...more],nextResultId:201,legacyCount:0,
  story:null,player:frozenPlayer});
values.set(key,pointRaw);
const ledgerView=async()=>{
  const p=await store.getProgress({});
  return {p, points:new Map(p.pointLedger.points.map(([name,count,stage])=>[name,{count,stage}])),
    used:new Map(p.pointLedger.cases)};
};
let view=await ledgerView();
assert.equal(values.get(key),pointRaw,"legacy read does not rewrite data");
assert.deepEqual(view.points.get("太衝"),{count:1,stage:2});
assert.deepEqual(view.points.get("百会"),{count:1,stage:1});
assert.deepEqual(view.used.get(firstCase),firstPoints);
const settlement={id:"point-ledger-regression-201",xp:0,reputation:0,report:pointReport(laterCase,laterPoints)};
assert.equal((await store.finalizeVisit(settlement)).status,"committed");
view=await ledgerView();
assert.equal(view.p.results.length,200);
assert.ok(!view.p.results.some(row=>row.id===1));
assert.deepEqual(view.points.get("太衝"),{count:1,stage:2},"old point stays mastered");
assert.deepEqual(view.points.get("百会"),{count:1,stage:1});
assert.deepEqual(view.used.get(firstCase),firstPoints,"case chips stay visible");
assert.deepEqual(view.points.get("腎兪"),{count:200,stage:2});
const saved201=values.get(key);
assert.equal((await store.finalizeVisit(settlement)).status,"duplicate");
assert.equal(values.get(key),saved201,"retry does not count twice");
assert.deepEqual(JSON.parse(saved201).player,frozenPlayer);
assert.equal(JSON.parse(saved201).caseResults.length,200);
assert.equal(JSON.parse(saved201).legacyCount,0);
for(let i=0;i<800;i++)await store.saveResult(pointReport(laterCase,laterPoints));
view=await ledgerView();
assert.equal(view.p.results.length,200);
assert.deepEqual(view.points.get("腎兪"),{count:1000,stage:2});
assert.deepEqual(view.points.get("太衝"),{count:1,stage:2});
assert.deepEqual(view.used.get(firstCase),firstPoints);
assert.deepEqual(JSON.parse(values.get(key)).player,frozenPlayer);
assert.equal(JSON.parse(values.get(key)).caseResults.length,200);
assert.equal(view.p.pointLedger.points.length,6);
assert.equal(view.p.pointLedger.cases.length,2);
await store.saveResult(pointReport(firstCase,["百会","太衝","肩井"],80));
view=await ledgerView();
assert.deepEqual(view.points.get("百会"),{count:2,stage:2});
assert.deepEqual(view.used.get(firstCase),["百会","太衝","肩井","膈兪"]);
await store.saveResult(pointReport(firstCase,firstPoints,10));
view=await ledgerView();
assert.deepEqual(view.points.get("百会"),{count:3,stage:2},"stage never regresses");
assert.equal(view.points.get("太衝").count,3);
assert.deepEqual(JSON.parse(values.get(key)).player,frozenPlayer);
// A failed report can't alter a previously durable ledger.
const beforeInvalid=values.get(key);
await assert.rejects(store.finalizeVisit({id:"bad-ledger",xp:0,reputation:0,report:pointReport(firstCase,["太衝","百会","not-a-point"])}));
assert.equal(values.get(key),beforeInvalid);
// Pre-campaign history outside the most recent 200 still seeds achievements.
// Duplicate/unknown/missing names in old rows cannot inflate or create them.
const legacyRows=[{...rowA,selectedPoints:JSON.stringify(["太衝","太衝","謎","百会","膈兪"])},
  pointRow(2,firstCase,[],60), ...Array.from({length:240},(_,i)=>pointRow(i+3,laterCase,laterPoints))];
pointRaw=JSON.stringify({caseResults:legacyRows,nextResultId:243,legacyCount:42,
  story:null,player:frozenPlayer,basicStats:{[firstCase]:{attempts:999,bestScore:90,lastPlayedAt:2}}});
values.set(key,pointRaw);
view=await ledgerView();
assert.equal(values.get(key),pointRaw);
assert.equal(view.p.results.length,200);
assert.deepEqual(view.points.get("太衝"),{count:1,stage:2},"do not infer from historical attempt total");
assert.ok(!view.points.has("謎"));
assert.equal(view.points.get("腎兪").count,240);
await store.saveResult(pointReport(laterCase,laterPoints));
view=await ledgerView();
assert.equal(view.points.get("腎兪").count,241);
assert.equal(view.points.get("太衝").count,1);
assert.equal(JSON.parse(values.get(key)).caseResults.length,242);
assert.deepEqual(JSON.parse(values.get(key)).caseResults.slice(0,42),legacyRows.slice(0,42));
assert.deepEqual(JSON.parse(values.get(key)).player,frozenPlayer);
// Once written, a malformed aggregate must never be silently rebuilt from
// fewer details or overwrite the original. Use fresh module instances to
// exercise the recognizer without touching the actual browser save.
// The exact view's aggregation reads the saved ledger rather than the recent
// rows, while an old cached result still uses the original fallback.
const bundledBook=readFileSync(new URL("../public/clinical-simulation/engine.js",import.meta.url),"utf8");
const viewStart=bundledBook.indexOf("function Ok({player:e,progress:t,onClose:a})");
const viewEnd=bundledBook.indexOf(";return s(",viewStart);
assert.ok(viewStart>=0&&viewEnd>viewStart);
const bookView=new Function("t","q1",`const e={xp:0}, E=x=>[x,()=>{}], Ni=()=>1, ga=fn=>fn(), as={}, Sa=[];
  ${bundledBook.slice(bundledBook.indexOf('{let',viewStart)+1,viewEnd)}
  return {r,d};`);
const oldOnly={caseId:laterCase,selectedPoints:laterPoints,totalScore:80};
const mapped=bookView({pointLedger:{version:1,points:[["太衝",1,2]],cases:[[firstCase,["太衝"]]]},results:[oldOnly]},()=>{throw Error("recent-only fallback must not run");});
assert.deepEqual(mapped.r.get("太衝"),{count:1,stage:2});
assert.deepEqual(mapped.d.get(firstCase),["太衝"]);
assert.ok(!mapped.d.has(laterCase));
const fallback=bookView({results:[oldOnly]},rows=>new Map([[rows[0].selectedPoints[0],{count:1,stage:2}]]));
assert.deepEqual(fallback.r.get("腎兪"),{count:1,stage:2});
assert.deepEqual(fallback.d.get(laterCase),laterPoints);
// Safe integer saturation avoids replacing an earned stage or corrupting the
// aggregate even for an impossible-in-practice lifetime counter.
const maxLedger={version:1,points:[["太衝",Number.MAX_SAFE_INTEGER,2]],cases:[[firstCase,["太衝"]]]};
values.set(key,JSON.stringify({caseResults:[],nextResultId:1,story:null,player:frozenPlayer,pointLedger:maxLedger}));
await store.saveResult(pointReport(firstCase,firstPoints,10));
view=await ledgerView();
assert.deepEqual(view.points.get("太衝"),{count:Number.MAX_SAFE_INTEGER,stage:2});
assert.deepEqual(JSON.parse(values.get(key)).player,frozenPlayer);
const goodLedger={version:1,points:[["太衝",1,2]],cases:[[firstCase,["太衝"]]]};
const badLedgers=[
  {}, {...goodLedger,version:2}, {...goodLedger,points:[["太衝",-1,2]]},
  {...goodLedger,points:[["太衝",1,0]]}, {...goodLedger,points:[["太衝",1,3]]},
  {...goodLedger,points:[["太衝",0,2]]}, {...goodLedger,points:[["太衝","1",2]]},
  {...goodLedger,points:[["太衝",1,2],["太衝",1,1]]},
  {...goodLedger,cases:[[firstCase,["太衝","太衝"]]]},
  {...goodLedger,cases:[[firstCase,["太衝"]],[firstCase,["太衝"]]]},
  {...goodLedger,cases:[[firstCase,["合谷"]]]},
];
for(const [index,pointLedger] of badLedgers.entries()){
  const raw=JSON.stringify({caseResults:[],nextResultId:201,legacyCount:0,pointLedger,
    story:null,player:frozenPlayer});
  values.set(key,raw);
  const isolated=await import("../public/clinical-simulation/progress.mjs?point-ledger-shape-"+index);
  const game=isolated.readGame();
  assert.equal(isolated.isTemporary(),true,JSON.stringify(pointLedger));
  isolated.writeGame({...game,player:{xp:500}});
  assert.equal(values.get(key),raw,"damaged ledger bytes stay untouched");
}

values.set(key,beforePointLedgerTests);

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
// A malformed optional advanced-training field used to pass recognition
// and throw in trainingFor, or corrupt the subsequent mastery arithmetic.
const trainingFixtures = [
  ["missing", undefined, true], ["null", null, true], ["empty", {}, true],
  ["legacy partial", {skills:["probe"]}, true],
  ["complete", {skills:["probe"],school:"wind",marks:{wind:0,moon:13}}, true],
  ["null optional", {skills:null,marks:null,school:null}, true],
  ["object skills", {skills:{probe:true}}, false],
  ["number skills", {skills:[1]}, false], ["string skills", {skills:"probe"}, false],
  ["primitive training", 1, false], ["array training", [], false],
  ["string marks", {marks:{wind:"2"}}, false], ["negative marks", {marks:{moon:-1}}, false],
  ["array marks", {marks:[1]}, false], ["invalid school", {school:{}}, false],
];
// Restore working storage so the original preservation assertion cannot
// pass merely because the previous simulated quota failure still blocks writes.
let trainingWrites = 0;
storage.setItem = (name,value) => { trainingWrites++; values.set(name,value); };
for(const [index,[label,training,valid]] of trainingFixtures.entries()){
  const fixture = {caseResults:[],nextResultId:1,story:null,player:{xp:30000,wallet:5000,reputation:0,training}};
  const raw = JSON.stringify(fixture);
  values.set(key,raw);
  const isolated = await import("../public/clinical-simulation/progress.mjs?training-shape-"+index);
  const game = isolated.readGame();
  assert.equal(isolated.isTemporary(),!valid,label);
  if(valid){
    assert.equal(game.player.xp,fixture.player.xp,label);
    assert.doesNotThrow(()=>trainingFor(game.player,31),label);
  }else{
    assert.equal(game.player,null,label);
    isolated.writeGame({...game,player:{xp:10}});
  }
  assert.equal(values.get(key),raw,label+" untouched original");
}
// Non-null malformed collections cannot be interpreted safely.
const careerFixtures = [
  ["object rooms",{rooms:{} }], ["text rooms",{rooms:"desk"}],
  ["numeric room",{rooms:[7]}], ["object trials",{trials:{}}],
  ["text trials",{trials:"30"}], ["invalid day",{trials:[0]}],
];
for(const [index,[label,career]] of careerFixtures.entries()){
  const raw = JSON.stringify({...legacyClinic,story:{...legacyClinic.story,career}});
  values.set(key,raw);
  const isolated = await import("../public/clinical-simulation/progress.mjs?career-shape-"+index);
  const game = isolated.readGame();
  assert.equal(isolated.isTemporary(),true,label);
  assert.equal(game.story,null,label);
  isolated.writeGame({...game,player:{xp:10}});
  assert.equal(values.get(key),raw,label+" untouched original");
}
// The history boundary must be a real index inside the existing save.
// In the old code -1 passed recognition; appending result #251 then
// spliced that same result out, despite updating its basic best.
const oldRows = Array.from({length:250},(_,i)=>({
  id:i+1,caseId:"case-x",playedAt:0,totalScore:80,
}));
const historyFixtures = [
  [undefined,true,250], [null,true,250], [0,true,0], [250,true,250], [50,true,50],
  [-1,false], [1.5,false], ["50",false], [251,false], [{},false], [true,false],
];
for(const [index,[legacyCount,valid,boundary]] of historyFixtures.entries()){
  const raw = JSON.stringify({caseResults:oldRows,nextResultId:251,legacyCount,story:null,player:{xp:42,wallet:20000,reputation:1}});
  values.set(key,raw);
  const isolated = await import("../public/clinical-simulation/progress.mjs?history-boundary-"+index);
  const game = isolated.readGame();
  assert.equal(isolated.isTemporary(),!valid,String(legacyCount));
  if(valid){
    isolated.appendResult(game,{id:251,caseId:"case-x",playedAt:0,totalScore:90});
    assert.equal(game.legacyCount,boundary);
    assert.equal(game.caseResults.length,Math.min(251,boundary+200));
    assert.equal(game.caseResults.at(-1).id,251);
    assert.deepEqual(game.caseResults.slice(0,boundary),oldRows.slice(0,boundary));
    assert.equal(game.basicStats["case-x"].bestScore,90);
    assert.deepEqual(game.player,{xp:42,wallet:20000,reputation:1});
  }else{
    isolated.appendResult(game,{id:1,caseId:"case-x",playedAt:0,totalScore:90});
    isolated.writeGame(game);
  }
  assert.equal(values.get(key),raw,"original history is untouched");
}
// A partial lifetime aggregate formerly passed recognition. Adding a new
// successful result then serialized NaN attempts and best score as null,
// and marked the case uncleared. The compacted history cannot recover
// those lifetime statistics: preserve the original bytes in temporary mode.
const aggregateFixtures = [
  ["missing", undefined, true, 1, 90],
  ["null", null, true, 1, 90],
  ["empty", {}, true, 1, 90],
  ["valid", {"case-x":{attempts:7,bestScore:80,lastPlayedAt:0}}, true, 8, 90],
  ["best retained", {"case-x":{attempts:7,bestScore:100,lastPlayedAt:0}}, true, 8, 100],
  ["zero", {"case-x":{attempts:0,bestScore:null,lastPlayedAt:0}}, true, 1, 90],
  ["partial", {"case-x":{bestScore:"unknown",lastPlayedAt:0}}, false],
  ["missing count", {"case-x":{bestScore:80,lastPlayedAt:0}}, false],
  ["missing best", {"case-x":{attempts:7,lastPlayedAt:0}}, false],
  ["negative count", {"case-x":{attempts:-1,bestScore:80,lastPlayedAt:0}}, false],
  ["text count", {"case-x":{attempts:"7",bestScore:80,lastPlayedAt:0}}, false],
  ["overflow", {"case-x":{attempts:Number.MAX_SAFE_INTEGER,bestScore:80,lastPlayedAt:0}}, false],
  ["text score", {"case-x":{attempts:7,bestScore:"80",lastPlayedAt:0}}, false],
  ["invalid score", {"case-x":{attempts:7,bestScore:101,lastPlayedAt:0}}, false],
  ["missing score with attempts", {"case-x":{attempts:7,bestScore:null,lastPlayedAt:0}}, false],
];
for(const [index,[label,basicStats,valid,attempts,bestScore]] of aggregateFixtures.entries()){
  const raw = JSON.stringify({caseResults:[],nextResultId:2,basicStats,story:null,player:{xp:42,wallet:20000,reputation:1}});
  values.set(key,raw);
  const isolated = await import("../public/clinical-simulation/progress.mjs?aggregate-shape-"+index);
  const game = isolated.readGame();
  assert.equal(isolated.isTemporary(),!valid,label);
  isolated.appendResult(game,{id:2,caseId:"case-x",playedAt:0,totalScore:90});
  if(valid){
    const summary=isolated.progressFor(game,["case-x"],()=>[]).summary[0];
    assert.equal(summary.attempts,attempts,label);
    assert.equal(summary.bestScore,bestScore,label);
    assert.equal(summary.cleared,true,label);
    assert.deepEqual(game.player,{xp:42,wallet:20000,reputation:1});
  }else isolated.writeGame(game);
  assert.equal(values.get(key),raw,label+" untouched original");
}
// A malformed individual detail poisons the reconstructed lifetime best even
// when the aggregate is absent. The original validation admits these rows.
const savedScoreFixtures = [
  [0,true], [59,true], [60,true], [100,true],
  [undefined,false], [null,false], ["80",false], ["unknown",false],
  [-1,false], [101,false], [0.5,false], [true,false], [{},false],
];
for(const [index,[score,valid]] of savedScoreFixtures.entries()){
  const row={id:1,caseId:"case-x",playedAt:0,totalScore:score};
  const raw=JSON.stringify({caseResults:[row],nextResultId:2,story:null,player:{xp:42,wallet:20000,reputation:1}});
  values.set(key,raw);
  const isolated=await import("../public/clinical-simulation/progress.mjs?saved-score-"+index);
  const game=isolated.readGame();
  assert.equal(isolated.isTemporary(),!valid,String(score));
  isolated.appendResult(game,{id:2,caseId:"case-x",playedAt:1,totalScore:90});
  const summary=isolated.progressFor(game,["case-x"],()=>[]).summary[0];
  assert.equal(summary.bestScore,valid?Math.max(score,90):90);
  assert.equal(summary.attempts,valid?2:1);
  assert.equal(summary.cleared,true);
  if(valid)assert.deepEqual(game.player,{xp:42,wallet:20000,reputation:1});
  else isolated.writeGame(game);
  assert.equal(values.get(key),raw,"saved detail remains untouched");
}
assert.equal(trainingWrites,0,"damaged saves remain entirely unwritten");
const html = readFileSync(new URL("../public/clinical-simulation/index.html", import.meta.url), "utf8");
assert.ok(html.includes('lang="ja"') && !html.includes("user-scalable=no"));
assert.match(readFileSync(new URL("../src/data/searchCatalog.ts", import.meta.url), "utf8"), /"url":"\/clinical\/simulation"/);
// Completeness (including paired candidates) is not a correctness check.
for(const candidate of [null,"A"]) for(const other of [null,"B"]) for(const companion of [false,true])
for(const evidence of [[],["a"],["a","b"],["a","b","c"]]) for(const accepted of [null,"A"]) for(const safetyCue of [null,{}]){
  assert.equal(completeProposal({candidate,other,companion,evidence,accepted,safetyCue}),
    !!candidate && !accepted && !safetyCue && (!companion || !!other) && evidence.length>=2);
}
const checkedProposal=proposalSnapshot("A","B",["b","a"]);
assert.equal(confirmationScope(checkedProposal,"A","B",["a","b"]),"current");
assert.equal(confirmationScope(checkedProposal,"A","B",["a","c"]),"historical");
assert.equal(confirmationScope(checkedProposal,"B","A",["a","b"]),"historical");
assert.equal(confirmationScope(null,"A","B",["a","b"]),"historical");
assert.equal(confirmationScope(checkedProposal,"A","B",["b","a"]),"current");
// Optional independent-clinic reflection: same calendar, no score or state writes.
// The roadmap respects the resolved clinic name and identifies the current
// chapter programmatically without changing the story or its calendar.
{
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  const text=n=>Array.isArray(n)?n.map(text).join(""):n?.props?text(n.props.children):typeof n==="string"||typeof n==="number"?String(n):"";
  const ranges=[1,6,16,31,61,91];
  for(let currentDay=1;currentDay<=455;currentDay++)for(const clinicName of ["架空鍼灸院","わたしの院","田中鍼灸院",""]){
    const story=Object.freeze({currentDay,career:Object.freeze({run:1,stamps:2,trials:Object.freeze([])}),outcomes:Object.freeze([])});
    const tree=JourneyMap({story,clinicName});
    const rows=walk(tree,n=>n.type==="li");
    assert.equal(rows.length,6);
    const active=ranges.findLastIndex(d=>d<=currentDay);
    for(let i=0;i<6;i++){
      assert.equal(rows[i].props.className,i<active?"passed":i===active?"here":"");
      assert.equal(rows[i].props["aria-current"],i===active?"step":undefined);
      if(i===5)assert.ok(text(rows[i]).includes(clinicName||"自分の鍼灸院"));
    }
    assert.doesNotMatch(text(tree),/NaN|Infinity/);
  }
  assert.match(readFileSync(new URL("../public/clinical-simulation/lobby.js",import.meta.url),"utf8"),/jsx\(JourneyMap, \{ story, clinicName: props.clinicName \}\)/);
  console.log("Journey roadmap passed: 1,820 conditions; current chapter and resolved clinic name.");
}

const themesByWeek = new Set();
const mockWeekStory = Object.freeze({ career: Object.freeze({ stamps: 2 }), outcomes: Object.freeze([]), pendingEvening: false });
for (let d = 1; d <= 455; d++) {
  const visit = Object.freeze(storyFor(d));
  const theme = weeklyReflection(visit);
  const week = Week({day: visit, story: mockWeekStory});
  assert.equal(week.props.children[1].props.children.length, d > 90 ? 7 : Math.min(7, 91 - (d - (d - 1) % 7)));
  if (d <= 90) assert.equal(theme, null);
  else {
    const weekStart = 91 + Math.floor((d - 91) / 7) * 7;
    assert.equal(theme.label, weeklyReflection(storyFor(weekStart)).label);
    themesByWeek.add(theme.label);
    assert.match(week.props.children[2].props.children[0].props.children.join(""), /任意・得点なし/);
    assert.equal(Week({day: visit, story: {...mockWeekStory, pendingEvening: true}}).props.children[2], false);
  }
  for (const settlementStatus of ["pending","error","stale","committed","duplicate"]) {
    const opts = Object.freeze({visit, companion: false, storyResult:"cleared", settlementStatus});
    const visible = d > 90 && ["committed","duplicate"].includes(settlementStatus);
    assert.equal(!!resultReflection(opts), visible);
    for (const delta of [{storyResult:null},{interrupted:true},{gaveUp:true},{deferredDecision:"refer"}]) {
      assert.equal(resultReflection({...opts,...delta}), null);
    }
    if (visible) {
      const reflection = resultReflection(opts);
      assert.equal(reflection.label, theme.label);
      assert.ok(reflection.prompt.length > 0);
    }
  }
}
assert.equal(themesByWeek.size, 4);
assert.equal(resultReflection({visit:{day:91,independent:true,previous:null},storyResult:"cleared",settlementStatus:"committed"}).prompt, "次回と比べたい今日の所見を一つ振り返ろう。");
assert.match(resultReflection({visit:{day:91,independent:true,previous:{}},storyResult:"cleared",settlementStatus:"committed"}).prompt,/前回と今回/);
assert.match(resultReflection({visit:{day:98,independent:true},companion:true,storyResult:"cleared",settlementStatus:"committed"}).prompt,/主証と兼証/);
assert.match(resultReflection({visit:{day:98,independent:true},companion:false,storyResult:"cleared",settlementStatus:"committed"}).prompt,/決め手/);
assert.equal(weeklyReflection({day:NaN,independent:true}), null);
console.log("Weekly reflection passed: 455 days, four rotating themes, 11,375 result conditions, no safety/practice/stale display.");
console.log("Simulation passed: 18 patterns, 29 paired lessons, partial retries, tally, legacy saves, 90 days, follow-ups, 4 trials, salaries, 365 days of independent practice, upgrades, replay, reset, storage failures and search entry.");

// A long press must not continue automatically after the document is hidden
// or the window loses focus. Existing measurements survive, and choosing a
// depth explicitly still works after returning.
{
  const doc = new EventTarget(), win = new EventTarget();
  doc.hidden = false;
  let held = true, releases = 0;
  const stop = watchPulseRelease(doc, win, () => { held = false; releases++; });
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(held, true);
  doc.hidden = true; doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(held, false);
  doc.hidden = false; doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(releases, 1);
  const profile = pulseFor(tutorialCase);
  const sample = { depth: profile.depth, elapsed: 900, beats: 1, seen: [pulseBand(profile.depth)], strength: 0.5 };
  assert.equal(samplePulse(sample, profile, 1, 3200, 50, profile.depth, held).elapsed, 900);
  held = true; win.dispatchEvent(new Event("blur"));
  assert.equal(held, false);
  assert.equal(releases, 2);
  assert.equal(samplePulse(sample, profile, 1, 3200, 50, profile.depth, true).elapsed, 950);
  stop(); held = true;
  win.dispatchEvent(new Event("blur")); doc.hidden = true; doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(held, true);
  assert.equal(releases, 2);
}
console.log("Interrupted pulse contact stops on hidden document or blur; previous sampling and explicit presets remain intact.");
