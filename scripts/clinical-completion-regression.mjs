import assert from "node:assert/strict";
import { store, storyFor } from "../public/clinical-simulation/engine.js";
import { isTemporary } from "../public/clinical-simulation/progress.mjs";
const key = "haritaro-clinical-sim:v1";
const values = new Map([[key, JSON.stringify({ nextResultId: 6, caseResults: [], story: null, player: null })]]);
const storage = { getItem: name => values.get(name) ?? null, setItem: (name, value) => values.set(name, value) };
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
const read = () => JSON.parse(values.get(key));
const report = (caseId = "case-1-kisho", visitDay = 1, points = ["太衝", "合谷", "肩井"]) => ({
  caseId, visitDay, patternChosen: "気滞", patternCorrect: true, patternScore: 45, pointScore: 35,
  totalScore: 80, selectedPoints: points, questionsAsked: 3,
});
const scheduled = (id, day = 1, run = 1) => ({
  id, xp: 100, reputation: 15,
  story: { ...storyFor(day), run, score: 80, result: "cleared", mission: true },
  report: report(storyFor(day).caseId, day),
});

const tutorial = { id:"tutorial", xp: 60, reputation: 15,
  report: report("case-0-tutorial", undefined, ["足三里","気海","脾兪"]), tutorialCompleted:true };
// No scheduled day is attached to a tutorial record.
delete tutorial.report.visitDay;
assert.equal((await store.finalizeVisit(tutorial)).status, "committed");
assert.equal((await store.getStory({})).tutorialDone, true);
assert.equal(read().caseResults[0].id, 6, "Preserve v1 result numbering");
assert.equal((await store.getPlayer({})).xp, 60);
let snapshot = values.get(key);
assert.equal((await store.finalizeVisit(tutorial)).status, "duplicate");
assert.equal(values.get(key), snapshot);
assert.equal((await store.finalizeVisit({...tutorial,id:"second-first-tutorial"})).status,"stale");
assert.equal(values.get(key),snapshot,"A separately opened first tutorial cannot award XP twice");
const replay = {...tutorial,id:"intentional-tutorial-replay",tutorialCompleted:false};
assert.equal((await store.finalizeVisit(replay)).status,"committed");
assert.equal((await store.getPlayer({})).xp,120);
// Return to the identical fixture to keep the existing day accounting assertions.
values.set(key,snapshot);

const first = await store.finalizeVisit(scheduled("day-1"));
assert.equal(first.status, "committed");
assert.equal(first.passage.currentDay, 1);
assert.equal(first.earned, 100);
assert.equal((await store.getPlayer({})).xp, 160);
assert.equal((await store.getStory({})).outcomes.length, 1);
assert.equal(read().caseResults.length, 2);
snapshot = values.get(key);
assert.equal((await store.finalizeVisit(scheduled("day-1"))).status, "duplicate");
assert.equal((await store.finalizeVisit(scheduled("stale-second-tab"))).status, "stale");
assert.equal(values.get(key), snapshot, "Same day stale/retry cannot add reward or records");

assert.ok(await store.advanceToNextDay({ day: 1, run: 1 }));
snapshot = values.get(key);
assert.equal((await store.finalizeVisit(scheduled("old-screen"))).status, "stale");
assert.equal(values.get(key), snapshot);

// Simulate two active tabs requesting the same day at once. Where available,
// Web Locks are tested separately in a browser; the fallback transaction has
// no async gap between read and write.
const navigatorDescriptor=Object.getOwnPropertyDescriptor(globalThis,"navigator");
let queued=Promise.resolve(),lockCalls=0;
Object.defineProperty(globalThis, "navigator", { configurable:true, value:{locks:{request(name,options,job){
  assert.equal(name,"haritaro-clinical-simulation:completion");
  assert.equal(options.mode,"exclusive");
  lockCalls++;
  const task=queued.then(job);
  queued=task.catch(()=>{});
  return task;
}}}});
const race = await Promise.all([store.finalizeVisit(scheduled("day2-a",2)), store.finalizeVisit(scheduled("day2-b",2))]);
if(navigatorDescriptor)Object.defineProperty(globalThis,"navigator",navigatorDescriptor);
else delete globalThis.navigator;
assert.equal(lockCalls,2);
assert.deepEqual(race.map(item => item.status).sort(), ["committed","stale"]);
assert.equal(read().caseResults.length, 3);
assert.equal((await store.getPlayer({})).xp, 260);
assert.equal((await store.getStory({})).outcomes.length, 2);
assert.ok(await store.advanceToNextDay({ day: 2, run: 1 }));

// The day can fail without a valid completed report. It still advances and
// earns the defined incomplete-visit reward exactly once.
const interrupted = { id:"interruption", xp:15, reputation:0, story:{...storyFor(3),run:1,score:0,result:"interrupted"} };
assert.equal((await store.finalizeVisit(interrupted)).status,"committed");
assert.equal(read().caseResults.length,3);
assert.equal((await store.getStory({})).outcomes.at(-1).result,"interrupted");
snapshot=values.get(key);
assert.equal((await store.finalizeVisit({...interrupted,id:"stale-interruption"})).status,"stale");
assert.equal(values.get(key),snapshot);
assert.ok(await store.advanceToNextDay({day:3,run:1}));

// Invalid report data must not advance the day or grant XP, even if the
// career calculation ran against the working copy before validation fails.
snapshot=values.get(key);
const invalid=scheduled("invalid-plan",4);
invalid.report.selectedPoints=["太衝","太衝","太衝"];
await assert.rejects(() => store.finalizeVisit(invalid));
assert.equal(values.get(key),snapshot);
await assert.rejects(() => store.finalizeVisit({...scheduled("invalid-xp",4),xp:501}));
assert.equal(values.get(key),snapshot);
const wrongCase=scheduled("invalid-case",4);
wrongCase.report.caseId="case-1-kisho";
await assert.rejects(() => store.finalizeVisit(wrongCase));
assert.equal(values.get(key),snapshot);
assert.equal((await store.getStory({})).currentDay,4);

assert.equal((await store.resetStory({run:1,day:4})).currentDay,1);
assert.equal((await store.getStory({})).career.run,2);
snapshot=values.get(key);
assert.equal((await store.finalizeVisit(scheduled("old-run",1,1))).status,"stale");
assert.equal((await store.finalizeVisit(scheduled("day-1",1,1))).status,"stale");
assert.equal(values.get(key),snapshot);
assert.equal(await store.advanceToNextDay({day:1,run:1}),false);
assert.equal((await store.finalizeVisit(scheduled("new-run",1,2))).status,"committed");
assert.equal(await store.advanceToNextDay({day:1,run:1}),false, "An old result screen cannot advance another run");
assert.ok(await store.advanceToNextDay({day:1,run:2}));

// Deliberate practice replays are separate encounters, not story duplicates.
const practice={id:"practice1",xp:40,reputation:5,report:report("case-1-kisho")};
delete practice.report.visitDay;
assert.equal((await store.finalizeVisit(practice)).status,"committed");
assert.equal((await store.finalizeVisit({...practice,id:"practice2"})).status,"committed");
snapshot=values.get(key);
assert.equal((await store.finalizeVisit(practice)).status,"duplicate");
assert.equal(values.get(key),snapshot);
assert.equal((await store.getStory({})).currentDay,2);
assert.equal((await store.getStory({})).outcomes.length,1);

// In a separate fixture branch, a missed apprenticeship exam can later be
// recognized on practice. Its original result, date and pay remain unchanged.
for(let day=2;day<=15;day++){
  const visit=storyFor(day);
  assert.ok(await store.completeDay({...visit,run:2,result:"gaveup",score:0}));
  assert.ok(await store.advanceToNextDay({day,run:2}));
}
const trialCase=storyFor(15).caseId;
const trialPractice={id:"trial-practice",xp:50,reputation:10,report:report(trialCase,15),
 practiceTrial:{run:2,day:15,caseId:trialCase,score:80,passed:true}};
let beforeTrial=values.get(key);
await assert.rejects(()=>store.finalizeVisit({...trialPractice,id:"wrong-trial",practiceTrial:{...trialPractice.practiceTrial,score:90}}));
assert.equal(values.get(key),beforeTrial);
const recognizedTrial=await store.finalizeVisit(trialPractice);
assert.equal(recognizedTrial.status,"committed");
assert.equal(recognizedTrial.practiceTrialRecognized,true,"the result receipt must report newly recognized retake");
let trialStory=await store.getStory({});
assert.ok(trialStory.career.trials.includes(15));
assert.equal(trialStory.outcomes.find(row=>row.day===15).score,0);
assert.equal(trialStory.outcomes.find(row=>row.day===15).result,"gaveup");
assert.equal(trialStory.currentDay,16);
let settled=values.get(key);
const duplicateTrial=await store.finalizeVisit(trialPractice);
assert.equal(duplicateTrial.status,"duplicate");
assert.equal(duplicateTrial.practiceTrialRecognized,true,"retry keeps the original confirmed receipt");
assert.equal(values.get(key),settled);
assert.equal((await store.finalizeVisit({...trialPractice,id:"stale-trial",practiceTrial:{...trialPractice.practiceTrial,run:1}})).status,"stale");
assert.equal(values.get(key),settled);
// A fresh replay after recognition may retain the ordinary practice reward,
// but must not claim a newly earned seal. Dates, income and the original
// exam score must remain unchanged.
const alreadyRecognized=await store.finalizeVisit({...trialPractice,id:"already-recognized-practice"});
assert.equal(alreadyRecognized.status,"committed");
assert.equal(alreadyRecognized.practiceTrialRecognized,false);
assert.deepEqual((await store.getStory({})).career.trials,trialStory.career.trials);
assert.deepEqual((await store.getStory({})).calendar,trialStory.calendar);
assert.deepEqual((await store.getStory({})).outcomes,trialStory.outcomes);
// Old receipts have no such field: accept them, never rewrite on duplicate.
const oldReceipt=JSON.parse(settled);
delete oldReceipt.completions.find(row=>row.id===trialPractice.id).practiceTrialRecognized;
values.set(key,JSON.stringify(oldReceipt));
const oldRaw=values.get(key), oldDuplicate=await store.finalizeVisit(trialPractice);
assert.equal(oldDuplicate.status,"duplicate");
assert.equal(oldDuplicate.practiceTrialRecognized,undefined);
assert.equal(values.get(key),oldRaw);
// A future/missing scheduled exam cannot claim recognition.
const unrecordedTrial=await store.finalizeVisit({...trialPractice,id:"unrecorded-practice",report:report(storyFor(30).caseId,30),practiceTrial:{...trialPractice.practiceTrial,day:30,caseId:storyFor(30).caseId}});
assert.equal(unrecordedTrial.status,"committed");
assert.equal(unrecordedTrial.practiceTrialRecognized,false);
assert.deepEqual((await store.getStory({})).career.trials,trialStory.career.trials);
values.set(key,snapshot);

for (const [index,raw] of [
 "{",
 JSON.stringify({nextResultId:-1,caseResults:[]}),
 JSON.stringify({nextResultId:2,caseResults:[{id:1,caseId:"case-1-kisho",playedAt:"invalid"}]}),
 JSON.stringify({nextResultId:1,caseResults:[],player:{xp:"100"}}),
 JSON.stringify({nextResultId:1,caseResults:[],story:{currentDay:0}}),
 JSON.stringify({nextResultId:1,caseResults:[],story:{currentDay:1,outcomes:"[null]"}}),
 JSON.stringify({nextResultId:1,caseResults:[],story:{currentDay:1,career:{clients:{bad:null}}}}),
].entries()) {
  values.set(key,raw);
  const fresh=await import("../public/clinical-simulation/progress.mjs?damaged="+index);
  assert.deepEqual(fresh.readGame().caseResults,[]);
  assert.equal(fresh.isTemporary(),true);
  fresh.writeGame({...fresh.readGame(),nextResultId:7});
  assert.equal(values.get(key),raw,"Keep damaged original intact");
}
values.set(key,snapshot);
assert.equal(isTemporary(),false,"Valid v1 progress remains persistent");

// The cumulative point book is part of the same locked transaction.
// Concurrent distinct practice visits must both be counted, but retrying
// one ID must not inflate the count. Keep the original fixture untouched.
const priorLedger=structuredClone(read().pointLedger);
const ledgerCounts=ledger=>new Map(ledger.points.map(([name,count,stage])=>[name,{count,stage}]));
const ledgerBefore=ledgerCounts(priorLedger);
queued=Promise.resolve();
Object.defineProperty(globalThis,"navigator",{configurable:true,value:{locks:{request(name,options,job){
  assert.equal(name,"haritaro-clinical-simulation:completion");
  assert.equal(options.mode,"exclusive");
  const task=queued.then(job); queued=task.catch(()=>{}); return task;
}}}});
const ledgerA={id:"book-race-a",xp:0,reputation:0,report:report("case-1-kisho",undefined,["太衝","合谷","肩井"])};
const ledgerB={id:"book-race-b",xp:0,reputation:0,report:report("case-1-kisho",undefined,["太衝","百会","膈兪"])};
try {
  const both=await Promise.all([store.finalizeVisit(ledgerA),store.finalizeVisit(ledgerB),store.finalizeVisit(ledgerA)]);
  assert.deepEqual(both.map(x=>x.status),["committed","committed","duplicate"]);
  const after=ledgerCounts(read().pointLedger);
  for(const [name,amount] of [["太衝",2],["合谷",1],["肩井",1],["百会",1],["膈兪",1]]) {
    assert.equal(after.get(name).count,(ledgerBefore.get(name)?.count??0)+amount);
    assert.equal(after.get(name).stage,2);
  }
  for(const [name,old] of ledgerBefore)if(!["太衝","合谷","肩井","百会","膈兪"].includes(name))assert.deepEqual(after.get(name),old);
  assert.deepEqual(read().player,JSON.parse(snapshot).player);
  assert.deepEqual(read().story,JSON.parse(snapshot).story);
  const durable=values.get(key);
  assert.equal((await store.finalizeVisit(ledgerB)).status,"duplicate");
  assert.equal(values.get(key),durable);
} finally {
  if(navigatorDescriptor)Object.defineProperty(globalThis,"navigator",navigatorDescriptor);
  else delete globalThis.navigator;
  values.set(key,snapshot);
}

// A quota failure falls back to memory: the original persistent save stays
// unchanged, the complete in-memory transaction remains visible, and retries
// still deduplicate within that session.
storage.setItem=()=>{throw Error("quota");};
const oldPlayer=await store.getPlayer({});
const oldBook=ledgerCounts((await store.getProgress({})).pointLedger);
assert.equal((await store.finalizeVisit(scheduled("quota-day",2,2))).status,"committed");
assert.equal(isTemporary(),true);
assert.equal((await store.getPlayer({})).xp,oldPlayer.xp+100);
assert.equal((await store.getStory({})).outcomes.length,2);
const temporaryBook=(await store.getProgress({})).pointLedger;
for(const name of scheduled("quota-day",2,2).report.selectedPoints)
  assert.equal(ledgerCounts(temporaryBook).get(name).count,(oldBook.get(name)?.count??0)+1);
assert.equal((await store.finalizeVisit(scheduled("quota-day",2,2))).status,"duplicate");
assert.equal((await store.finalizeVisit(scheduled("quota-stale",2,2))).status,"stale");
assert.deepEqual((await store.getProgress({})).pointLedger,temporaryBook);
assert.deepEqual(read().pointLedger,priorLedger);
assert.equal(values.get(key),snapshot);
console.log("Atomic consultation settlement: stale day/run, duplicate retry, simultaneous requests, incomplete visit, invalid rollback, practice replay, malformed saves and quota fallback passed.");
