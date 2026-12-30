import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { levelSteps, titles, nextGrowthTarget, finalDay, people } from "../public/clinical-simulation/campaign.mjs";
import { careerStore, careerSnapshot, focusProficiency, priorVisit } from "../public/clinical-simulation/career.mjs";
import { levelFor, storyFor } from "../public/clinical-simulation/engine.js";
import { readPlayPreferences, savePlayPreferences, clinicDisplayName } from "../public/clinical-simulation/play-preferences.mjs";
import { compareVisit, resultLabel } from "../public/clinical-simulation/visits.js";

const key = "haritaro-clinical-sim:v1";
const values = new Map();
let writes = 0;
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: name => values.get(name) ?? null,
  setItem: (name, content) => { writes++; values.set(name, content); },
  removeItem: name => values.delete(name),
} });

assert.deepEqual(levelSteps.slice(0, 18), [0,100,240,420,650,950,1310,1730,2210,2750,3350,4010,4730,5510,6350,7250,8210,9230]);
assert.equal(levelSteps[49], 26580);
assert.equal(levelSteps.length, 99);
for (let level = 1; level <= 99; level++) {
  assert.equal(levelFor(levelSteps[level - 1]), level);
  const next = nextGrowthTarget(level);
  if (next) {
    assert.ok(next.level > level);
    assert.equal(next.xp, levelSteps[next.level - 1]);
  } else assert.equal(level, 99);
}
assert.equal(titles[18], "上級門人");
assert.equal(titles[30], "流派入門");
assert.equal(nextGrowthTarget(19).level, 30);

assert.equal(clinicDisplayName({}, ""), "田中鍼灸院");
assert.equal(clinicDisplayName({}, "架空 太郎"), "架空鍼灸院");
assert.equal(clinicDisplayName({ clinicName: "架空の院" }, "別名"), "架空の院");
assert.deepEqual(readPlayPreferences(), { shortAnimation:false, selfJudge:false, clinicName:"" });
assert.equal(savePlayPreferences({shortAnimation:true, clinicName:"　架空の院　"}).persisted, true);
assert.deepEqual(savePlayPreferences({selfJudge:true}).value, {shortAnimation:true, selfJudge:true, clinicName:"架空の院"});
assert.equal(readPlayPreferences().clinicName, "架空の院");
values.set("sim:play-preferences:v1", "{broken");
assert.deepEqual(readPlayPreferences(), {shortAnimation:false, selfJudge:false, clinicName:""});

const newStory = () => ({ currentDay:1, pendingEvening:0, pendingPayday:0, calDay:1, calMonth:4,
  outcomes:"[]", monthResults:"[]", tutorialDone:1, career:careerSnapshot().career });
const newPlayer = () => ({ xp:1234, wallet:5678, reputation:12 });
const store = careerStore({ newStory, newPlayer, decode:JSON.parse, lookup:storyFor });
const makeGame = () => ({ nextResultId:1, caseResults:[], story:newStory(), player:newPlayer() });
const game = makeGame();
const original = JSON.stringify(game);
assert.equal(store.applyDayCompletion(game, { day:1, run:2, caseId:storyFor(1).caseId, result:"cleared", score:90 }), false);
assert.equal(JSON.stringify(game), original);
const before = writes;
assert.ok(store.applyDayCompletion(game, { day:1, run:1, caseId:storyFor(1).caseId, result:"cleared", score:80,
  clinicalOutcome:"discomfort", clinicalAction:"reassess", mission:true }));
assert.equal(writes, before);
assert.equal(JSON.parse(game.story.outcomes).at(-1).clinicalOutcome, "discomfort");
assert.equal(JSON.parse(game.story.outcomes).at(-1).clinicalAction, "reassess");
assert.equal(game.story.career.proficiency[storyFor(1).caseId],80);
assert.equal(store.applyDayCompletion(game, {day:1,run:1,caseId:storyFor(1).caseId,result:"cleared",score:100}),false);
assert.equal(JSON.parse(game.story.outcomes).length,1);
const legacy = { outcomes: JSON.stringify([{caseId:"case-X",result:"cleared",score:85}]), career: {run:3} };
assert.equal(careerSnapshot(legacy).career.proficiency["case-X"],85);
assert.deepEqual(focusProficiency([{caseId:"case-X",result:"gaveup",score:100},{caseId:"case-X",result:"cleared",score:65}], { "case-X":85 }), {"case-X":85});

const trialGame = makeGame();
trialGame.story.currentDay = finalDay + 1;
trialGame.story.outcomes = JSON.stringify([15,30,60,90].map(day => ({day,caseId:storyFor(day).caseId,result:"gaveup",score:0})));
const originalRows = trialGame.story.outcomes;
const wrong = {day:15,caseId:storyFor(15).caseId,score:80,passed:true,run:1};
assert.equal(store.applyTrialPractice(trialGame,{...wrong,run:2}),false);
assert.equal(store.applyTrialPractice(trialGame,{...wrong,caseId:"x"}),false);
assert.equal(store.applyTrialPractice(trialGame,{...wrong,score:74}),false);
assert.equal(store.applyTrialPractice(trialGame,{...wrong,passed:false}),false);
assert.equal(store.applyTrialPractice(trialGame,{...wrong,day:16}),false);
for(const day of [15,30,60,90]) {
  const answer = {...wrong,day,caseId:storyFor(day).caseId};
  assert.equal(store.applyTrialPractice(trialGame,answer),true);
  assert.equal(store.applyTrialPractice(trialGame,answer),false);
}
assert.deepEqual(trialGame.story.career.trials,[15,30,60,90]);
assert.equal(trialGame.story.outcomes,originalRows);
assert.deepEqual(trialGame.player,newPlayer());
values.set(key, JSON.stringify(game));
assert.equal(await store.advanceToNextDay({day:1,run:2}),false);
assert.equal((await store.advanceToNextDay({day:1,run:1})).currentDay,2);
const prior={day:1,focus:"W0",result:"cleared",score:100,listened:true};
assert.doesNotMatch(compareVisit(prior,"W0").line,/楽にな|落ち着い/);
assert.match(compareVisit({...prior, clinicalOutcome:"discomfort"},"W0").line,/違和感/);
assert.match(compareVisit({...prior, clinicalOutcome:"unchanged"},"W0").line,/変化を感じ/);
assert.match(compareVisit({...prior, clinicalOutcome:"improved"},"W0").line,/楽に/);
assert.match(compareVisit({...prior, clinicalOutcome:"deferred"},"W0").line,/様子/);

// Returning patients: distinguish documented reactions from a game score,
// and never let a current/future or unrelated patient's row enter a replay.
let comparisons = 0;
const results = ["cleared", "struggled", "interrupted", "gaveup"];
const reactions = [undefined, "improved", "unchanged", "discomfort", "deferred"];
const safetyDecisions = [undefined, "refer", "reassess"];
for (let day = 1; day <= 700; day++) {
  const visit = storyFor(day);
  const person = people[visit.patientId];
  const historical = Array.from({length: day - 1}, (_, i) => storyFor(i + 1))
    .filter(row => row.patientId === visit.patientId);
  const previous = historical.at(-1);
  const rows = historical.map(row => ({...row, result:"cleared", score:100}));
  const snapshot = {outcomes:[...rows, {...visit, result:"cleared", score:100},
    {...visit, day:day+1, result:"cleared", score:100}], career:{clients:{[visit.patientId]:visit}}};
  const chosen = priorVisit(snapshot, visit, []);
  assert.equal(chosen?.day, previous?.day);
  if (!previous) continue;
  for (const result of results) for (const clinicalOutcome of reactions)
    for (const safetyDecision of safetyDecisions) for (const listened of [false,true]) {
      const row = {...previous, result, score:100, clinicalOutcome, safetyDecision, listened};
      const expected = JSON.stringify(row);
      const comparison = compareVisit(row, visit.focus, person);
      assert.ok(comparison.concern && comparison.line && !comparison.line.includes("undefined"));
      assert.equal(comparison.bonus, result === "cleared" && listened ? 5 : 0);
      if (safetyDecision) {
        assert.equal(comparison.status, "安全対応後の確認");
        assert.match(comparison.line, /施術を?せず|施術を見送/);
        assert.match(resultLabel(row), /^安全対応/);
      } else {
        assert.equal(comparison.status, comparison.shift ? "別の訴え" : "経過を確認");
        if (clinicalOutcome === "improved") assert.match(comparison.line, /少し楽/);
        else {
          assert.doesNotMatch(comparison.line, /少し楽/);
          if (clinicalOutcome === "unchanged") assert.match(comparison.line, /変化を感じ/);
          if (clinicalOutcome === "discomfort") assert.match(comparison.line, /違和感/);
          if (clinicalOutcome === "deferred") assert.match(comparison.line, /施術を見送/);
        }
      }
      assert.equal(JSON.stringify(row), expected);
      comparisons++;
    }
}
console.log("Returning patient comparison: " + comparisons + " outcome/reaction/safety/listening combinations passed.");
const source = name => readFileSync(new URL("../public/clinical-simulation/" + name, import.meta.url), "utf8");
assert.match(source("app.js"), /storyMode = \{ \.\.\.next\.storyMode, run: story\.career\.run \}/);
assert.match(source("app.js"), /trialRun: story\.career\.run/);
assert.match(source("commands.js"), /paired && !game\.selfJudge && el\("span", "basis-marks"/);
assert.match(source("milestones.js"), /certified \? "修業修了証書" : "修業の記録"/);
assert.match(source("journey.js"), /この試験を追試/);
console.log("Progression regression passed: legacy XP, preferences, clinic name, atomic day, prior reaction, exam retry, stale run, self-judgment UI.");
