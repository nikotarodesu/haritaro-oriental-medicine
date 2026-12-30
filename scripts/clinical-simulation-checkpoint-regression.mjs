import assert from "node:assert/strict";
import {
  CHECKPOINT_KEY, CHECKPOINT_RULESET, checkpointFingerprint, makeCheckpointContext,
  isStableCheckpoint, normalizeCheckpointState, createCheckpointStore
} from "../public/clinical-simulation/checkpoint.mjs";
import { createVisitFinalizer, withGameSaveLock } from "../public/clinical-simulation/completion.mjs";

const answers = { id:"fictional-case", questionLimit:4, examLimit:2, companion:"兼証",
  questions:[{id:"q1",press:{bonusAnswer:"架空の返答"}},{id:"q2"},{id:"q3",press:{answer:"架空"}}],
  exams:[{id:"e1"},{id:"e2"},{id:"e3"}], chart:[{id:"memo",clueTitle:"記録"},{id:"bio"}],
  patternOptions:["主証","兼証","別証"], points:[{name:"A"},{name:"B"},{name:"C"},{name:"D"}] };
const args = {
  mode:"story",encounterId:"fiction-session-001",run:1,day:15,visitDay:15,preparation:"talk",caseDef:answers,level:5,
  player:{skillLevels:{monshin:2},skillBranches:{monshin:"words"},items:["book"],reputation:20},
  training:{skills:[]},spiritLimit:100,followupLimit:2,pointNames:["A","B","C"],observedIds:["o1","o2"]
};
const context = makeCheckpointContext(args);
assert.ok(context);
assert.equal(context.identity.ruleset,CHECKPOINT_RULESET);
assert.equal(context.identity.preparation,"talk");
assert.equal(makeCheckpointContext({...args,visitDay:16}),null);
assert.equal(makeCheckpointContext({...args,preparation:"unsupported"}),null);
assert.equal(makeCheckpointContext({...args,pointNames:["X"]}),null);
assert.equal(makeCheckpointContext({...args,mode:"practice",source:"lesson",visitDay:15,preparation:null}),null);
assert.ok(makeCheckpointContext({...args,mode:"practice",source:"lesson",focus:"主証",visitDay:15,preparation:null}));
assert.ok(makeCheckpointContext({...args,mode:"practice",source:"replay",visitDay:15,preparation:null}));
assert.ok(makeCheckpointContext({...args,mode:"tutorial",source:"tutorial",visitDay:null,preparation:null,tutorialReplay:true}));
assert.equal(checkpointFingerprint({a:1,b:[2]}),checkpointFingerprint({b:[2],a:1}));
assert.notEqual(checkpointFingerprint({a:1}),checkpointFingerprint({a:2}));
assert.notEqual(context.identity.fingerprint,makeCheckpointContext({...args,level:6}).identity.fingerprint);
assert.notEqual(context.identity.fingerprint,makeCheckpointContext({...args,caseDef:{...answers,questionLimit:3}}).identity.fingerprint);

const base = {
  phase:"treatment",asked:["q1","q2"],followups:["q1"],timed:["q1"],examined:["e1"],paid:["e1"],observed:["o1"],
  viewed:["memo","bio"],found:["memo"],evidence:["press:q1","e1","chart:memo"],chosen:["A","B","C"],wrong:["別証"],
  evaded:[],visited:["interview","exam","pattern","treatment"],grades:{e1:"full"},partialExams:{e1:false},methods:{A:"kyu",B:"hari",C:"kyu"},
  slots:{main:"主証",other:"兼証",active:"main"},accepted:"主証",patternScore:40,hypothesis:{pattern:"主証",confidence:2},
  prediction:"主証",confirmation:"match",cue:null,spirit:40,hearts:2,recovered:false,shaken:true,misses:1,shortages:0,
  warnings:0,helped:false,referred:true,losses:[{key:1,reason:"架空の不正解"}],
  log:[{key:1,who:"patient",text:"架空の主訴",highlight:"主訴",angry:false}],confidence:2,confirmed:true
};
const stable = {phase:"treatment",entered:true,adjustmentStep:"none"};
const snapshot = normalizeCheckpointState({...base,unknownCallback:()=>{},xp:9999,settlementStatus:"done"},context);
assert.ok(snapshot);
assert.equal(snapshot.spirit,40);
assert.equal(snapshot.hearts,2);
assert.equal(snapshot.methods.A,"kyu");
assert.equal(snapshot.losses[0].key,undefined);
assert.equal(snapshot.log[0].key,undefined);
assert.equal(snapshot.xp,undefined);
assert.equal(snapshot.unknownCallback,undefined);
const checked={main:"主証",other:"兼証",evidence:["e1","press:q1"]};
assert.equal(snapshot.confirmedProposal,undefined);
for(const proposal of [checked,{...checked,evidence:[...checked.evidence].reverse()},{...checked,main:"別証"}]){
  const normalized=normalizeCheckpointState({...base,confirmedProposal:proposal},context);
  assert.deepEqual(normalized.confirmedProposal,{...proposal,evidence:[...proposal.evidence].sort()});
  assert.equal(normalized.patternScore,40);
}
for(const proposal of [{...checked,main:"未知"},{...checked,other:null},{...checked,evidence:["e1","e1"]},{...checked,evidence:["e1","未取得"]},{...checked,evidence:["e1"]}]){
  const normalized=normalizeCheckpointState({...base,confirmedProposal:proposal},context);
  assert.ok(normalized); assert.equal(normalized.confirmedProposal,undefined);
}

// Replacing a recorded examination leaves its spirit cost paid, not its evidence.
const spotContext=makeCheckpointContext({...args,spotZoneIdsByExam:{e1:["a","b","c","d"]}});
assert.equal(spotContext.identity.fingerprint,context.identity.fingerprint);
const excluded={...base,examined:["e2","e3"],paid:["e1","e2","e3"],evidence:["press:q1","chart:memo"],partialExams:{e1:true},spotSeen:{e1:["a","b"]}};
assert.deepEqual(normalizeCheckpointState(excluded,spotContext).spotSeen,{e1:["a","b"]});
assert.deepEqual(normalizeCheckpointState({...excluded,spotSeen:{e1:["a","invalid"]}},spotContext).spotSeen,{});
assert.deepEqual(normalizeCheckpointState({...excluded,spotSeen:{e1:["a","a"]}},spotContext).spotSeen,{});
assert.deepEqual(normalizeCheckpointState({...excluded,spotSeen:{e1:["a","b","c","d"]}},spotContext).spotSeen,{});
assert.deepEqual(normalizeCheckpointState({...excluded,spotSeen:undefined},spotContext).spotSeen,{});
assert.equal(normalizeCheckpointState({...excluded,evidence:["e1"]},spotContext),null);
const former={...base,examined:[],evidence:["press:q1","chart:memo"],confirmedProposal:checked};
assert.deepEqual(normalizeCheckpointState(former,context).confirmedProposal,checked);
assert.equal(normalizeCheckpointState(former,context).confirmed,true);
assert.equal(normalizeCheckpointState({...former,evidence:["e1"]},context),null);
assert.equal(normalizeCheckpointState({...former,paid:[],grades:{},partialExams:{}},context).confirmedProposal,undefined);
assert.equal(normalizeCheckpointState({...former,confirmedProposal:undefined},context).confirmedProposal,undefined);
assert.equal(normalizeCheckpointState({...former,confirmedProposal:{...checked,evidence:["e3","press:q1"]}},context).confirmedProposal,undefined);

assert.equal(normalizeCheckpointState({...excluded,paid:["e1","e2"]},spotContext),null);
assert.equal(normalizeCheckpointState({...excluded,examined:["e1","e2","e3"]},spotContext),null);

for(const phase of ["interview","exam","pattern","treatment"]) assert.equal(isStableCheckpoint({...stable,phase}),true);
for(const unstable of [
  {phase:"result"},{entered:false},{treating:true},{adjustmentStep:"choose"},{exam:{}},{inspection:{}},
  {cutIn:{}},{pendingPoint:"A"},{reviewPlan:true},{interrupted:true},{gaveUp:true},{settlementStatus:"pending"},
  {detail:{}},{clinicalDialog:true},{confirmLeave:true},{recoveryPending:true}
]) assert.equal(isStableCheckpoint({...stable,...unstable}),false);
for(const broken of [
  {asked:["q1","X"]},{followups:["q3"]},{timed:["q3"]},{examined:["X"]},{paid:["e2"]},{observed:["X"]},
  {found:["bio"]},{viewed:[]},{evidence:["chart:bio"]},{partialExams:{e2:true}},{partialExams:{e1:"yes"}},{chosen:["D"]},{methods:{A:"hari"}},{slots:{main:"主証",other:"主証",active:"main"}},
  {accepted:null},{patternScore:51},{spirit:101},{hearts:0},{warnings:99},{confirmed:"yes"},
  {cue:"q1"},{log:[{who:"not-a-character",text:"fixture"}]},{losses:[{reason:""}]}
]) assert.equal(normalizeCheckpointState({...base,...broken},context),null);

// Imported or malformed v1 snapshots must still respect the schema bound.
for(const size of [149,150,151]) {
  const log=Array.from({length:size},()=>({who:"patient",text:"架空の所見"}));
  const result=normalizeCheckpointState({...base,log},context);
  assert.equal(result?.log.length??0,size<=150?size:0);
}
assert.equal(normalizeCheckpointState({...base,log:[{who:"patient",text:""}]},context),null);
const values = new Map([["haritaro-clinical-sim:v1",JSON.stringify({player:{xp:88},results:[]})]]);
const progressBefore = values.get("haritaro-clinical-sim:v1");
const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
let lockCalls=0;
const locks={request:async (key,options,callback)=>{assert.equal(key,CHECKPOINT_KEY);assert.equal(options.mode,"exclusive");lockCalls++;return callback()}};
const store=createCheckpointStore({storage,locks,now:()=>100});
let story={run:1,day:15,pendingEvening:false,tutorialDone:true};
const receipts=new Set();
const guard={currentStory:()=>story,isSettled:id=>receipts.has(id)};
assert.equal(store.inspect().status,"empty");
assert.equal((await store.save({context,state:base,transients:stable})).status,"guard-required");
const saved=await store.save({context,state:base,transients:stable,guard});
assert.equal(saved.status,"saved");
assert.equal(saved.lease.revision,1);
assert.equal(store.inspect().state,undefined);
assert.equal(store.inspect().identity.encounterId,args.encounterId);
assert.equal((await store.save({context,state:base,transients:stable,guard})).status,"conflict");
assert.equal((await store.save({context,state:{...base,hearts:3},transients:{...stable,treating:true},lease:saved.lease,guard})).status,"unstable");
const restored=await store.resume({context,guard});
assert.equal(restored.status,"ready");
assert.deepEqual(restored.state,snapshot);
const updated=await store.save({context,state:{...base,spirit:30},transients:stable,lease:saved.lease,guard});
assert.equal(updated.status,"saved");
assert.equal(updated.lease.revision,2);
assert.equal((await store.save({context,state:base,transients:stable,lease:saved.lease,guard})).status,"conflict");
assert.equal((await store.clear({lease:saved.lease,confirmedDiscard:true})).status,"conflict");
assert.equal((await store.resume({context:makeCheckpointContext({...args,level:6}),guard})).status,"incompatible");
assert.equal((await store.resume({context:makeCheckpointContext({...args,preparation:null}),guard})).status,"incompatible");
assert.equal((await store.resume({context,guard:{...guard,isSettled:()=>undefined}})).status,"guard-required");
story={...story,run:2};
assert.equal((await store.resume({context,guard})).status,"stale-visit");
story={run:1,day:16,pendingEvening:false,tutorialDone:true};
assert.equal((await store.resume({context,guard})).status,"stale-visit");
story={run:1,day:15,pendingEvening:true,tutorialDone:true};
assert.equal((await store.resume({context,guard})).status,"stale-visit");
story={run:1,day:15,pendingEvening:false,tutorialDone:true};
assert.equal((await store.clear({lease:updated.lease,guard})).status,"guard-required");
receipts.add(args.encounterId);
assert.equal((await store.resume({context,guard})).status,"already-settled");
assert.equal((await store.save({context,state:base,transients:stable,lease:updated.lease,guard})).status,"already-settled");
assert.equal((await store.clear({lease:updated.lease,guard})).status,"cleared");
assert.equal(values.get("haritaro-clinical-sim:v1"),progressBefore);
assert.ok(lockCalls>=15);

// A stale tab cannot overwrite a newer draft after an asynchronous guard.
receipts.clear();
const firstClaim=await store.save({context,state:base,transients:stable,guard});
assert.equal(firstClaim.status,"saved");
const claim=await store.resume({context,guard,claim:true});
assert.equal(claim.status,"ready");
assert.equal(store.inspect().stateKind,"active");
assert.equal((await store.resume({context,guard,claim:true})).status,"active-visit");
assert.equal((await store.clear({lease:firstClaim.lease,confirmedDiscard:true})).status,"conflict");
const resuspend=await store.save({context,state:{...base,spirit:27,partialExams:{e1:true}},transients:stable,lease:claim.lease,guard});
assert.equal(resuspend.status,"saved");
assert.equal(store.inspect().stateKind,"suspended");
const reClaim=await store.resume({context,guard,claim:true});
assert.equal(reClaim.state.spirit,27);
assert.equal(reClaim.state.partialExams.e1,true);
assert.equal((await store.clear({lease:reClaim.lease,confirmedDiscard:true})).status,"cleared");
const unlockedStore=createCheckpointStore({storage,locks:null,now:()=>101});
const another=makeCheckpointContext({...args,encounterId:"fiction-session-002"});
const racingGuard={currentStory:()=>story,isSettled:async id=>{
  assert.equal(id,args.encounterId);
  const wins=await unlockedStore.save({context:another,state:base,transients:stable,guard});
  assert.equal(wins.status,"saved");
  return false;
}};
assert.equal((await unlockedStore.save({context,state:base,transients:stable,guard:racingGuard})).status,"conflict");
assert.equal(unlockedStore.inspect().identity.encounterId,"fiction-session-002");
assert.equal((await unlockedStore.clear({lease:unlockedStore.inspect().lease,confirmedDiscard:true})).status,"cleared");

// Incompatible or malformed records are not automatically replaced.
for (const [raw,status] of [["{bad","damaged"],[JSON.stringify({schema:99}),"unsupported-version"]]) {
  values.set(CHECKPOINT_KEY,raw);
  assert.equal(store.inspect().status,status);
  assert.equal((await store.save({context,state:base,transients:stable,guard})).status,status);
  assert.equal(values.get(CHECKPOINT_KEY),raw);
  assert.equal((await store.discardUnreadable()).status,"guard-required");
  assert.equal((await store.discardUnreadable({confirmedDiscard:true})).status,"cleared");
}
const denied=createCheckpointStore({storage:{getItem:()=>null,setItem:()=>{throw Error("quota")}},locks:null});
assert.equal((await denied.save({context,state:base,transients:stable,guard})).status,"storage-error");
assert.equal(values.get("haritaro-clinical-sim:v1"),progressBefore);
console.log("Checkpoint regression passed: four phases, validation, identity, legacy save, receipt guard, stale run/day, interrupted animation barrier, lease CAS, storage damage and quota.");

// Use the actual finalizer and simulated shared Web Locks/localStorage.
// Existing progress is independent; only the synthetic fixture is writable.
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:storage});
let tail = Promise.resolve();
Object.defineProperty(globalThis,"navigator",{configurable:true,value:{locks:{
  request(_key,_mode,action){const next=tail.then(action);tail=next.catch(()=>{});return next;}
}}});
const shared = createCheckpointStore({storage,locks:{request:(_key,_mode,action)=>withGameSaveLock(action)},now:()=>200});
let savedGame={player:{xp:20,reputation:5},story:{career:{run:1},currentDay:15,pendingEvening:null},completions:[]},writes=0;
const finish=createVisitFinalizer({
  readGame:()=>savedGame,writeGame:game=>{savedGame=game;writes++;},
  newStory:()=>({}),newPlayer:()=>({}),appendVisitResult:()=>{},
  applyDayCompletion:game=>{game.story.pendingEvening=1;return {ok:true};},
  applyTrialPractice:()=>{}
});
const payload=(id=args.encounterId,lease)=>({id,xp:10,reputation:1,story:{run:1,day:15,caseId:answers.id},checkpointLease:lease});
const initial=JSON.stringify(savedGame);
async function expectStale(result) {assert.equal((await result).status,"stale");assert.equal(JSON.stringify(savedGame),initial);assert.equal(writes,0);}
const suspended=await shared.save({context,state:base,transients:stable,guard});
assert.equal(suspended.status,"saved");
await expectStale(finish(payload("ordinary-other")));
await expectStale(finish(payload(args.encounterId,suspended.lease)));
const resumed=await shared.resume({context,guard,claim:true});
assert.equal(resumed.status,"ready");
await expectStale(finish(payload(args.encounterId,suspended.lease)));
await expectStale(finish(payload("ordinary-other")));
const removed=await shared.clear({lease:resumed.lease,confirmedDiscard:true});
assert.equal(removed.status,"cleared");
await expectStale(finish(payload(args.encounterId,resumed.lease)));
const latest=await shared.save({context:another,state:base,transients:stable,guard});
assert.equal(latest.status,"saved");
const renewed=await shared.resume({context:another,guard,claim:true});
assert.equal(renewed.status,"ready");
await expectStale(finish(payload(args.encounterId,resumed.lease)));
const race=await Promise.all([finish(payload("fiction-session-002",renewed.lease)),shared.clear({lease:renewed.lease,confirmedDiscard:true})]);
assert.equal(race[0].status,"committed");
assert.equal(race[1].status,"cleared");
assert.equal((await finish(payload("fiction-session-002",renewed.lease))).status,"duplicate");
assert.equal(writes,1);assert.equal(savedGame.player.xp,30);
savedGame=JSON.parse(initial);
const noSave=await finish(payload("normal-no-checkpoint"));assert.equal(noSave.status,"committed");
assert.equal(writes,2);assert.equal(savedGame.player.xp,30);
// A discard that acquires the shared lock first invalidates a queued settlement.
savedGame=JSON.parse(initial);
const last=await shared.save({context,state:base,transients:stable,guard});
assert.equal(last.status,"saved");
const finalClaim=await shared.resume({context,guard,claim:true});
const discardFirst=await Promise.all([shared.clear({lease:finalClaim.lease,confirmedDiscard:true}),finish(payload(args.encounterId,finalClaim.lease))]);
assert.equal(discardFirst[0].status,"cleared");assert.equal(discardFirst[1].status,"stale");
assert.equal(writes,2);assert.equal(JSON.stringify(savedGame),initial);
console.log("Checkpoint settlement guard passed: same-day arbitration, stale revisions, discarded lease, new owner, settle/discard lock ordering, duplicate receipt and ordinary gameplay.");
