import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const root = new URL("../public/clinical-simulation/", import.meta.url);
const load = name => import(new URL(name,root));
const values = new Map();
const storage = {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:storage});
const lockTails=new Map();
Object.defineProperty(globalThis,"navigator",{configurable:true,value:{locks:{request:async (key,_options,action)=>{
  const before=lockTails.get(key)??Promise.resolve();let release;const next=new Promise(r=>release=r);
  lockTails.set(key,next);await before;
  try{return await action()}finally{release();if(lockTails.get(key)===next)lockTails.delete(key)}
}}}});
const [e,v,m,r,ep,cl,prefs,completion,adapter,checkpoint,spots] = await Promise.all([
  "engine.js","visits.js","mastery.mjs","reasoning.mjs","episodes.js","clinical-logic.mjs","play-preferences.mjs",
  "completion.mjs","checkpoint-adapter.mjs","checkpoint.mjs","exam-spots.mjs"].map(load));
const {storyCheckpointStore,storyCheckpointGuard,makeStoryCheckpoint}=adapter;
const key="haritaro-clinical-sim:v1";
const fixture={nextResultId:1,caseResults:[],story:{currentDay:1,pendingEvening:0,outcomes:"[]",eveningChoices:"[]",buff:null,
  calMonth:4,calDay:1,monthResults:"[]",pendingPayday:0,tutorialDone:1},
  player:{xp:9230,reputation:100,skills:JSON.stringify({levels:{monshin:3,myakushin:3,zetsushin:3,fukushin:3,shishin:3,keiraku:3},branches:{}}),
    respecOpen:1,wallet:10000,items:"[]"}};
values.set(key,JSON.stringify(fixture));
const source=readFileSync(new URL("consultation.js",root),"utf8").replace(/\r\n/g,"\n");
const hook=source.slice(source.indexOf("function useConsultation"),source.indexOf("function SafetyDecision"));
assert.ok(hook.includes("saveCheckpointAndExit"));
assert.match(readFileSync(new URL("app.js",root),"utf8"),/claim:true/);

function mount(props) {
  let index=0,dirty=true,slots=[],effects=[],pending=[],current,seq=0,mutations=[],errors=[],exits=0;
  const same=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>Object.is(x,b[i]));
  const useState=initial=>{let i=index++;if(!slots[i])slots[i]={v:typeof initial==="function"?initial():initial};const set=value=>{let next=typeof value==="function"?value(slots[i].v):value;if(!Object.is(slots[i].v,next)){slots[i].v=next;dirty=true}};return[slots[i].v,set]};
  const useRef=initial=>{let i=index++;if(!slots[i])slots[i]={v:{current:initial}};return slots[i].v};
  const useEffect=(cb,deps)=>{let i=index++;if(!slots[i]||!same(slots[i].deps,deps)){slots[i]={deps};effects.push(cb)}};
  const useMutation=cfg=>{let i=index++;if(!slots[i])slots[i]={v:{isSuccess:false,isError:false}};let obj=slots[i].v;
    obj.mutate=()=>{let job=Promise.resolve().then(cfg.mutationFn).then(async result=>{obj.isSuccess=true;await cfg.onSuccess?.(result);mutations.push(result)},err=>{obj.isError=true;cfg.onError?.(err);errors.push(String(err))}).finally(()=>cfg.onSettled?.());pending.push(job)};
    return obj};
  const no=()=>{};
  let deps={...e,...r,...m,...ep,...cl,...prefs,...completion,...adapter,...checkpoint,...spots,metObjective:v.metObjective,useState,useRef,useEffect,useMutation,
    useQueryClient:()=>({invalidateQueries:async()=>{}}),useDiscovery:()=>({}),window:{scrollTo:no},localStorage:storage,setTimeout:()=>0,clearTimeout:no,
    pageForPoint:()=>0,changeOrder:(names,name,offset)=>{const i=names.indexOf(name),to=i+offset;if(i<0||to<0||to>=names.length)return names;
      const copy=names.slice();copy.splice(i,1);copy.splice(to,0,name);return copy},messageId:()=>++seq};
  for (const name of ["playLow","vibrate","playMiss","playClue","playSelect","playBonus","playOpen","playCorrect","playBell","playInsight","animate"])deps[name]=no;
  const fn=new Function(...Object.keys(deps),hook+"\nreturn useConsultation;")(...Object.values(deps));
  const input={...props,onExit:()=>{exits++},onCheckpointChanged:no};
  async function render(){let passes=0;do{index=0;effects=[];dirty=false;current=fn(input);for(const task of effects.slice())task();
    if(pending.length){const work=pending.slice();pending=[];await Promise.all(work)}if(++passes>50)throw Error("render loop")}while(dirty);return current}
  async function act(action){await action(current);return render()}
  async function cut(){let count=0;while(current.cutIn){await act(game=>game.skipCutIn());if(++count>20)throw Error("cutin loop")}return current}
  return {render,act,cut,get g(){return current},get exits(){return exits},get errors(){return errors},get mutations(){return mutations}};
}
const story=await e.store.getStory({}),player=await e.store.getPlayer({}),level=e.levelFor(player.xp);
const day=e.storyFor(story.currentDay),storyMode={...day,run:story.career.run};
const active=v.visitCase(day,story,null);
// Verify every scheduled visit can construct a stable identity (including generated and safety cases), without mutating story data.
for (const n of Array.from({length:180},(_,i)=>i+1)) {
  const visit=e.storyFor(n), model={...story,currentDay:n};
  const caseDef=v.visitCase(visit,model,null);
  const checked=makeStoryCheckpoint({caseDef,player,level,storyMode:{...visit,run:model.career.run},encounterId:"fixture-day-"+n,preparation:null});
  assert.ok(checked,"checkpoint identity day "+n+" "+caseDef.id);
}
const encounterId="checkpoint-fixture";
const props={caseDef:active,player,startingPlayer:player,level,storyMode,calendar:story.calendar,sessionEncounterId:encounterId,preparation:null};
const context=makeStoryCheckpoint({caseDef:active,player,level,storyMode,encounterId,preparation:null});
assert.ok(context);
const checkpointRaw=()=>values.get(checkpoint.CHECKPOINT_KEY);
const compareFields=["phase","asked","followups","timed","examined","paid","observed","viewed","found","evidence","chosen","wrong","grades","partialExams","spotSeen",
  "methods","slots","accepted","patternScore","hypothesis","prediction","confirmation","cue","spirit","hearts","misses","shortages","confidence","confirmed"];
const snapshot=game=>Object.fromEntries(compareFields.filter(k=>game[k]!==undefined).map(k=>[k,game[k]]));
// First-save race: another tab can legitimately purchase while there is no
// stored draft. Test both request orders against the actual hook and store.
const firstSaveFixture=values.get(key), firstSaveStorage=new Map(values);
const resetFirstSave=()=>{values.clear();for(const [k,v] of firstSaveStorage)values.set(k,v)};
async function firstSaveRun(label, initialProps=props) {
  const tab=mount({...initialProps,sessionEncounterId:"first-save-"+label});
  await tab.render();await tab.act(game=>game.startInterview());await tab.cut();
  await tab.act(game=>game.ask(game.caseDef.questions[0]));await tab.cut();
  await tab.act(game=>game.leave());assert.equal(tab.g.confirmLeave,true);
  return tab;
}
// A native leave prompt can be dismissed safely, but its old callbacks cannot
// affect a later confirmation or interrupt a synchronous save in progress.
resetFirstSave();
{
  const tab=await firstSaveRun("leave-dialog"),old=tab.g;
  await tab.act(game=>game.cancelLeave());assert.equal(tab.g.confirmLeave,false);
  await tab.act(game=>game.leave());assert.equal(tab.g.confirmLeave,true);
  old.cancelLeave();old.exitWithoutSave();await old.saveFromLeavePrompt();
  assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);
  const current=tab.g;
  const attempt=current.saveFromLeavePrompt();
  current.cancelLeave();current.exitWithoutSave();
  await attempt;await tab.render();
  assert.equal(tab.exits,1);assert.equal(values.get(key),firstSaveFixture);
  assert.ok(checkpointRaw());
}
resetFirstSave();
// The expanded item in the record drawer is presentation-only state. Closing
// the drawer must permit a normal save without requiring another hidden click.
{
  const tab=await firstSaveRun("closed-record-detail");
  await tab.act(g=>g.cancelLeave());
  const before=snapshot(tab.g);
  const qid=tab.g.asked[0];
  await tab.act(g=>g.setRecordOpen(true));
  await tab.act(g=>g.setDetail(`q:${qid}`));
  assert.equal(tab.g.recordOpen,true);
  assert.equal(tab.g.detail,`q:${qid}`);
  await tab.act(g=>g.setRecordOpen(false));
  assert.equal(tab.g.recordOpen,false);
  await tab.act(g=>g.leave());
  assert.equal(tab.g.confirmLeave,true);
  await tab.act(g=>g.saveFromLeavePrompt());
  assert.equal(tab.exits,1,tab.g.checkpointNotice);
  assert.deepEqual(snapshot(tab.g),before);
  assert.equal(values.get(key),firstSaveFixture);
  const fresh=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
  const restored=await storyCheckpointStore.resume({context:fresh,guard:storyCheckpointGuard,claim:true});
  assert.equal(restored.status,"ready");
  const resumed=mount({...props,sessionEncounterId:fresh.identity.encounterId,restoredCheckpoint:restored});
  await resumed.render();assert.deepEqual(snapshot(resumed.g),before);
  assert.equal(resumed.g.detail,null);assert.equal(resumed.g.recordOpen,false);
  assert.equal((await storyCheckpointStore.clear({lease:restored.lease,confirmedDiscard:true})).status,"cleared");
}
resetFirstSave();
{
  const tab=await firstSaveRun("open-record-no-detail");
  await tab.act(g=>g.cancelLeave());
  await tab.act(g=>g.setRecordOpen(true));
  assert.equal(tab.g.detail,null);
  await tab.act(g=>g.saveCheckpointAndExit());
  assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);
  assert.equal(values.get(key),firstSaveFixture);
}
resetFirstSave();
console.log("Closing the record drawer permits saving, while the open drawer still blocks a checkpoint.");
// Opening a leave confirmation immediately locks background controls,
// including callbacks held by the just-rendered consultation and pending saves.
{
  const tab=await firstSaveRun("leave-background"),old=tab.g,before=snapshot(old);
  old.moveTo("exam");
  await tab.render();assert.deepEqual(snapshot(tab.g),before);
  const pending=tab.g.saveFromLeavePrompt();
  old.moveTo("exam");
  await pending;await tab.render();
  old.moveTo("exam");await tab.render();
  assert.deepEqual(snapshot(tab.g),before);assert.equal(tab.exits,1);assert.ok(checkpointRaw());
}
resetFirstSave();
{
  const tab=await firstSaveRun("leave-background-cancel");
  const old=tab.g,before=snapshot(old);
  old.moveTo("exam");await tab.render();assert.deepEqual(snapshot(tab.g),before);
  await tab.act(game=>game.cancelLeave());
  await tab.act(game=>game.moveTo("exam"));assert.equal(tab.g.phase,"exam");assert.equal(tab.exits,0);
}
resetFirstSave();
// A queued hypothesis/evidence callback must not edit the suspended draft,
// even when it bypasses moveTo or another guarded action.
{
  const tab=await firstSaveRun("leave-draft-controls");
  await tab.act(g=>g.cancelLeave());
  await tab.act(g=>g.moveTo("pattern"));
  const old=tab.g,before=snapshot(old);
  await tab.act(g=>g.leave());assert.equal(tab.g.confirmLeave,true);
  const change=game=>{
    const pattern=game.caseDef.correctPattern;
    game.setPrediction(pattern);game.setConfidence(3);
    game.setHypothesis({pattern,confidence:3});
    game.selectCandidate(pattern);game.setSlots({main:pattern,other:null,active:"main"});
    game.setEvidence(ids=>[...ids,"stale-evidence"]);game.setReviewPlan(true);
  };
  change(old);await tab.render();assert.deepEqual(snapshot(tab.g),before);assert.equal(tab.g.reviewPlan,false);
  const pending=tab.g.saveFromLeavePrompt();change(old);await pending;await tab.render();
  change(old);await tab.render();assert.deepEqual(snapshot(tab.g),before);assert.equal(tab.g.reviewPlan,false);
  assert.equal(tab.exits,1);assert.ok(checkpointRaw());assert.equal(values.get(key),firstSaveFixture);
}
resetFirstSave();
{
  const tab=await firstSaveRun("leave-draft-cancel");
  await tab.act(g=>g.cancelLeave());
  await tab.act(g=>g.moveTo("pattern"));
  await tab.act(g=>g.setPrediction(g.caseDef.correctPattern));
  assert.equal(tab.g.prediction,tab.g.caseDef.correctPattern);
}
resetFirstSave();
for (const order of ["purchase-first","save-first"]) {
  resetFirstSave();
  const tab=await firstSaveRun(order);
  const before=snapshot(tab.g);
  if(order==="purchase-first") {
    // Queue both while no checkpoint exists; the lock decides the ordering.
    const purchase=e.store.buyItem({itemId:"enpi"});
    const attempt=tab.act(game=>game.saveCheckpointAndExit());
    await purchase;await attempt;
    const after=values.get(key);
    assert.equal((await e.store.getPlayer({})).wallet,5500);
    assert.ok((await e.store.getPlayer({})).items.includes("enpi"));
    assert.equal(tab.exits,0);
    assert.match(tab.g.checkpointNotice,/今回は途中保存していません/);
    assert.deepEqual(snapshot(tab.g),before);
    assert.equal(tab.g.checkpointBusy,false);
    assert.equal(checkpointRaw(),undefined);
    await tab.act(game=>game.saveCheckpointAndExit());
    assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);assert.equal(values.get(key),after);
    // A rejected checkpoint must not trap the live consultation. Returning
    // to it and finishing via an ordinary decision keeps the purchase.
    await tab.act(game=>game.cancelLeave());
    await tab.act(game=>game.defer("reassess"));
    assert.equal(tab.g.phase,"result");assert.equal(tab.g.settlementStatus,"committed");
    assert.deepEqual(tab.errors,[]);assert.equal(checkpointRaw(),undefined);
    assert.ok((await e.store.getPlayer({})).items.includes("enpi"));
    assert.equal(JSON.parse(values.get(key)).player.wallet,5500);
  } else {
    const attempt=tab.act(game=>game.saveCheckpointAndExit());
    const purchase=assert.rejects(()=>e.store.buyItem({itemId:"enpi"}),/途中保存中/);
    await attempt;await purchase;
    assert.equal(tab.exits,1,tab.g.checkpointNotice);
    assert.equal(values.get(key),firstSaveFixture);
    const freshContext=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
    const restored=await storyCheckpointStore.resume({context:freshContext,guard:storyCheckpointGuard,claim:true});
    assert.equal(restored.status,"ready");
    const resumed=mount({...props,sessionEncounterId:freshContext.identity.encounterId,restoredCheckpoint:restored});
    await resumed.render();assert.deepEqual(snapshot(resumed.g),before);
    assert.equal((await storyCheckpointStore.clear({lease:restored.lease,confirmedDiscard:true})).status,"cleared");
  }
}
// Wallet-only updates do not change gameplay inputs or the prepared case.
resetFirstSave();
const walletTab=await firstSaveRun("wallet");
await completion.withGameSaveLock(()=>{const changed=JSON.parse(values.get(key));changed.player.wallet=9000;values.set(key,JSON.stringify(changed))});
const walletExpected=values.get(key),walletSnapshot=snapshot(walletTab.g);
await walletTab.act(game=>game.saveCheckpointAndExit());
assert.equal(walletTab.exits,1,walletTab.g.checkpointNotice);assert.equal(values.get(key),walletExpected);
const walletContext=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
const walletResume=await storyCheckpointStore.resume({context:walletContext,guard:storyCheckpointGuard,claim:true});
assert.equal(walletResume.status,"ready");
const walletResumed=mount({...props,sessionEncounterId:walletContext.identity.encounterId,restoredCheckpoint:walletResume});
await walletResumed.render();assert.deepEqual(snapshot(walletResumed.g),walletSnapshot);
assert.equal((await storyCheckpointStore.clear({lease:walletResume.lease,confirmedDiscard:true})).status,"cleared");
// Old first-save screens and prepared-case changes must fail closed without
// changing the new run. In addition to items, cover level and skill signature.
for (const [label, mutate] of [
  ["new-level",g=>{g.player.xp=26580}],
  ["skill",g=>{const skills=JSON.parse(g.player.skills);skills.levels.shishin=2;g.player.skills=JSON.stringify(skills)}],
  ["new-day",g=>{g.story.currentDay++}],
  ["new-run",g=>{g.story.career={run:2}}],
]) {
  resetFirstSave();const tab=await firstSaveRun(label);
  const oldState=snapshot(tab.g);
  await completion.withGameSaveLock(()=>{const changed=JSON.parse(values.get(key));mutate(changed);values.set(key,JSON.stringify(changed))});
  const changed=values.get(key);
  await tab.act(game=>game.saveCheckpointAndExit());
  assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);assert.equal(values.get(key),changed);assert.deepEqual(snapshot(tab.g),oldState);
  assert.match(tab.g.checkpointNotice,/新しい|途中保存していません|別の日|別の周回/);
}
resetFirstSave();
console.log("Actual first-save hook: both lock orders, repeated rejection, live completion, wallet-only resume, changed level/skill/day/run passed.");
// Independent clinic: only facilities affecting the prepared case and
// a new story run are guarded, not the income-only sign.
async function clinicFixture(label) {
  resetFirstSave();
  const g=JSON.parse(firstSaveFixture);
  g.story.currentDay=91;
  g.story.career={run:1,opened:true,rooms:[],best:8,proficiency:{W:80}};
  g.player.wallet=60000;
  values.set(key,JSON.stringify(g));
  const story=await e.store.getStory({}),player=await e.store.getPlayer({}),level=e.levelFor(player.xp);
  const day=e.storyFor(story.currentDay);
  return firstSaveRun(label,{caseDef:v.visitCase(day,story,null),player,startingPlayer:player,level,storyMode:{...day,run:story.career.run},calendar:story.calendar,preparation:null});
}
for(const id of ["desk","garden"]){
  for(const order of ["purchase-first","save-first"]){
    const tab=await clinicFixture(id+"-"+order),before=values.get(key);
    if(order==="purchase-first"){
      const purchase=e.store.buyRoom(id),save=tab.act(g=>g.saveCheckpointAndExit());
      assert.equal(await purchase,true);await save;
      assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);
      assert.match(tab.g.checkpointNotice,/今回は途中保存していません/);
      assert.equal(JSON.parse(values.get(key)).player.wallet,id==="desk"?44000:38000);
    } else {
      const save=tab.act(g=>g.saveCheckpointAndExit()),purchase=assert.rejects(()=>e.store.buyRoom(id),/途中保存中/);
      await save;await purchase;
      assert.equal(tab.exits,1);assert.equal(values.get(key),before);
      const fresh=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
      const resumed=await storyCheckpointStore.resume({context:fresh,guard:storyCheckpointGuard,claim:true});
      assert.equal(resumed.status,"ready");const original=checkpointRaw();
      await assert.rejects(()=>e.store.buyRoom(id),/途中保存中/);
      await assert.rejects(()=>e.store.resetStory({run:1,day:91}),/途中保存中/);
      assert.equal(checkpointRaw(),original);assert.equal(values.get(key),before);
      assert.equal((await storyCheckpointStore.clear({lease:resumed.lease,confirmedDiscard:true})).status,"cleared");
      assert.equal(await e.store.buyRoom(id),true);
      const result=JSON.parse(values.get(key));assert.equal(result.player.wallet,id==="desk"?44000:38000);
    }
  }
}
for(const order of ["purchase-first","save-first"]){
  const tab=await clinicFixture("sign-"+order);
  if(order==="purchase-first"){
    const purchase=e.store.buyRoom("sign"),save=tab.act(g=>g.saveCheckpointAndExit());
    assert.equal(await purchase,true);await save;
  }else{
    await tab.act(g=>g.saveCheckpointAndExit());
    const raw=checkpointRaw();assert.equal(await e.store.buyRoom("sign"),true);assert.equal(checkpointRaw(),raw);
  }
  assert.equal(tab.exits,1);
  assert.equal(JSON.parse(values.get(key)).player.wallet,26000);
  const fresh=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
  const resumed=await storyCheckpointStore.resume({context:fresh,guard:storyCheckpointGuard,claim:true});
  assert.equal(resumed.status,"ready");
  assert.equal((await storyCheckpointStore.clear({lease:resumed.lease,confirmedDiscard:true})).status,"cleared");
}
for(const order of ["reset-first","save-first"]){
  const tab=await clinicFixture(order);
  if(order==="reset-first"){
    const restart=e.store.resetStory({run:1,day:91}),save=tab.act(g=>g.saveCheckpointAndExit());
    assert.equal((await restart).currentDay,1);await save;
    assert.equal(tab.exits,0);assert.equal(checkpointRaw(),undefined);
  }else{
    const before=values.get(key),save=tab.act(g=>g.saveCheckpointAndExit()),restart=assert.rejects(()=>e.store.resetStory({run:1,day:91}),/新しい周回/);
    await save;await restart;assert.equal(values.get(key),before);assert.equal(tab.exits,1);
    const raw=checkpointRaw();
    await assert.rejects(()=>e.store.resetStory({run:1,day:91}),/新しい周回/);assert.equal(checkpointRaw(),raw);
    assert.equal((await storyCheckpointStore.clear({lease:storyCheckpointStore.inspect().lease,confirmedDiscard:true})).status,"cleared");
    await e.store.buyRoom("sign");const beforeReset=JSON.parse(values.get(key));
    assert.equal((await e.store.resetStory({run:1,day:91})).currentDay,1);
    const after=JSON.parse(values.get(key));
    assert.deepEqual(after.player,beforeReset.player);assert.equal(after.story.career.run,2);
    assert.deepEqual(after.story.career.rooms,["sign"]);assert.equal(after.story.career.best,8);
    assert.deepEqual(after.story.career.proficiency,{W:80});assert.equal(checkpointRaw(),undefined);
  }
}
for(const raw of ["broken",JSON.stringify({schema:999})]){
  await clinicFixture("unreadable");
  const before=values.get(key);values.set(checkpoint.CHECKPOINT_KEY,raw);
  for(const id of ["desk","garden"])await assert.rejects(()=>e.store.buyRoom(id),/途中保存中/);
  await assert.rejects(()=>e.store.resetStory({run:1,day:91}),/途中保存中/);
  assert.equal(checkpointRaw(),raw);assert.equal(values.get(key),before);
  assert.equal((await storyCheckpointStore.discardUnreadable({confirmedDiscard:true})).status,"cleared");
  assert.equal(await e.store.buyRoom("desk"),true);
}
await clinicFixture("duplicate-reset");
const expected={run:1,day:91};
const beforeDuplicate=JSON.parse(values.get(key));
const duplicateResults=await Promise.all([e.store.resetStory(expected),e.store.resetStory(expected)]);
assert.equal(duplicateResults.filter(Boolean).length,1);
const afterDuplicate=values.get(key);
assert.equal(JSON.parse(afterDuplicate).story.career.run,2);
assert.deepEqual(JSON.parse(afterDuplicate).player,beforeDuplicate.player);
assert.equal(await e.store.resetStory(expected),false);assert.equal(values.get(key),afterDuplicate);
assert.equal(await e.store.resetStory(),false);assert.equal(values.get(key),afterDuplicate);
await clinicFixture("changed-day");
const changedDay=JSON.parse(values.get(key));changedDay.story.currentDay=92;
values.set(key,JSON.stringify(changedDay));const beforeStale=values.get(key);
assert.equal(await e.store.resetStory(expected),false);assert.equal(values.get(key),beforeStale);
resetFirstSave();
console.log("Independent facilities and restart: both lock orders, active/suspended/unreadable drafts, sign-only purchase and explicit discard tested.");
let run=mount(props);await run.render();assert.equal(run.g.phase,"intro");
const act=async action=>{await run.act(action);await run.cut()};
await act(game=>game.startInterview());
const initialSpirit=run.g.spirit;
await act(game=>{game.ask(game.caseDef.questions[0]);game.ask(game.caseDef.questions[0])});
assert.equal(run.g.asked.length,1);
assert.equal(run.g.spirit,Math.max(0,initialSpirit-e.actionCost));
const q=run.g.caseDef.questions.find(item=>item.press&&!run.g.asked.includes(item.id)&&!item.requiresSkill);
if(q){await act(game=>game.ask(q));await act(game=>{game.probe(q);game.probe(q)});assert.equal(run.g.followups.filter(id=>id===q.id).length,1)}
const oldGame=values.get(key);
let checkpoints=0;
async function suspendResume(expectedPhase) {
  assert.equal(run.g.phase,expectedPhase);
  const recordBefore=snapshot(run.g);
  await act(game=>game.leave());
  assert.equal(run.g.confirmLeave,true);
  await act(game=>game.saveCheckpointAndExit());
  assert.equal(run.exits,1,run.g.checkpointNotice);
  assert.equal(values.get(key),oldGame);
  const saved=JSON.parse(checkpointRaw());
  assert.equal(saved.identity.encounterId,encounterId);
  assert.equal(saved.stateKind,"suspended");
  assert.equal(saved.state.phase,expectedPhase);
  for(const [name,value] of Object.entries(recordBefore)) assert.deepEqual(saved.state[name],value,"saved "+name);
  if (checkpoints === 0) {
    // Reproduce the old incompatibility on the actual saved state without
    // altering the save: the shop's newly owned item changes the fingerprint.
    const changed = makeStoryCheckpoint({caseDef:active,player:{...player,items:["enpi"]},level,storyMode,encounterId,preparation:null});
    assert.equal((await storyCheckpointStore.resume({context:changed,guard:storyCheckpointGuard,claim:true})).status,"incompatible");
    const originalDraft=checkpointRaw();
    // A stale shop, basic tree or academy in another tab must recheck under
    // the shared game lock; no money, earned skills or draft changes.
    const blocked = [
      ()=>e.store.buyItem({itemId:"enpi"}),
      ()=>e.store.setSkillLevel({skillId:"shishin",level:2}),
      ()=>e.store.setSkillBranch({skillId:"shishin",branch:"face"}),
      ()=>m.train("learn","probe"), ()=>m.train("reset"),()=>m.train("school","moon")
    ];
    for(const action of blocked) await assert.rejects(action,/途中保存中/);
    // A queued mutation cannot precede a checkpoint save holding the lock.
    let releaseHold, enteredHold;
    const entered=new Promise(r=>enteredHold=r);
    const held=completion.withGameSaveLock(async()=>{enteredHold();await new Promise(r=>releaseHold=r)});
    await entered;
    let finished=false;
    const pending=e.store.buyItem({itemId:"enpi"}).then(()=>{finished=true;throw Error("unexpected purchase")},error=>{finished=true;assert.match(error.message,/途中保存中/)});
    await Promise.resolve();assert.equal(finished,false);
    releaseHold();await held;await pending;
    assert.equal(values.get(key),oldGame);
    assert.equal(checkpointRaw(),originalDraft);
  }
  const contested=await Promise.all([storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true}),storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true})]);
  const restored=contested.find(item=>item.status==="ready");
  assert.ok(restored);assert.equal(contested.filter(item=>item.status==="ready").length,1);assert.ok(contested.some(item=>item.status==="active-visit"));
  assert.equal((await storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true})).status,"active-visit");
  if (checkpoints === 0) await assert.rejects(()=>e.store.buyItem({itemId:"enpi"}),/途中保存中/);
  run=mount({...props,restoredCheckpoint:restored});await run.render();
  assert.deepEqual(snapshot(run.g),recordBefore);
  assert.equal(run.g.entered,true);
  assert.equal(run.g.treating,false);
  assert.equal(run.g.adjustmentStep,"none");
  checkpoints++;
  console.log("actual hook checkpoint",expectedPhase,"spirit",run.g.spirit,"hearts",run.g.hearts,"asked",run.g.asked.length,"selected",run.g.chosen.length);
}
await suspendResume("interview");
await act(game=>game.moveTo("exam"));
await suspendResume("exam");
const exam=run.g.caseDef.exams.find(item=>e.examKind(item)==="tongue"||e.examKind(item)==="abdomen");
assert.ok(exam);
const beforeOpen=run.g.spirit, examCost=run.g.costOf(exam);
const otherExam=run.g.caseDef.exams.find(item=>item.id!==exam.id);
await run.act(game=>{game.examine(exam);game.examine(exam);game.examine(otherExam)});
assert.equal(run.g.spirit,beforeOpen-examCost);
assert.deepEqual(run.g.paid,[exam.id]);
assert.equal(run.g.exam.id,exam.id);
const staleCancel=run.g.cancelExam;
await act(game=>{game.cancelExam();game.cancelExam()});
assert.equal(run.g.spirit,beforeOpen);assert.deepEqual(run.g.paid,[]);
await act(game=>game.examine(exam));
await act(()=>staleCancel());
assert.equal(run.g.exam.id,exam.id);assert.equal(run.g.spirit,beforeOpen-examCost);
assert.ok(run.g.exam || run.g.inspection);
await run.act(game=>game.saveCheckpointAndExit());assert.equal(run.exits,0);assert.equal(storyCheckpointStore.inspect().stateKind,"active");
const zones=spots.spotZoneIds(e.examKind(exam),run.g.caseDef);
const beforePart=run.g.spirit;
if(run.g.exam)await act(game=>{game.finishExam(zones.slice(0,2));game.finishExam(zones);game.cancelExam()});
else await act(game=>game.finishInspection([]));
assert.ok(run.g.examined.includes(exam.id));
assert.equal(run.g.partialExams[exam.id],true);
assert.equal(run.g.completedExamCount,0);
assert.deepEqual(run.g.spotSeen[exam.id],zones.slice(0,2));
await suspendResume("exam");
await act(game=>game.examine(exam));
assert.equal(run.g.spirit,beforePart);
await act(game=>game.cancelExam());
assert.deepEqual(run.g.spotSeen[exam.id],zones.slice(0,2));
assert.equal(run.g.spirit,beforePart);
await act(game=>game.examine(exam));
await act(game=>game.finishExam([...zones.slice(2),"invalid"]));
assert.deepEqual(run.g.spotSeen[exam.id],zones);
assert.equal(run.g.partialExams[exam.id],false);
assert.equal(run.g.completedExamCount,run.g.findings.filter(f=>!f.locked).length);
await act(game=>game.examine(exam));
assert.ok(!run.g.examined.includes(exam.id));
assert.ok(run.g.paid.includes(exam.id));
await suspendResume("exam");
await act(game=>game.examine(exam));
assert.equal(run.g.spirit,beforePart);
await act(game=>game.finishExam(zones.slice(0,1)));
assert.equal(run.g.partialExams[exam.id],false);
assert.deepEqual(run.g.spotSeen[exam.id],zones);

await act(game=>game.setRecordOpen(true));
for(const chart of run.g.caseDef.chart.filter(item=>item.clueTitle)){
  const before=run.g.spirit;
  await act(game=>{game.readChart(chart);game.readChart(chart)});
  assert.equal(run.g.spirit,Math.max(0,before-e.actionCost));
  assert.equal(run.g.viewed.filter(id=>id===chart.id).length,1);
  assert.equal(run.g.found.filter(id=>id===chart.id).length,1);
}
await act(game=>game.setRecordOpen(false));
await act(game=>game.moveTo("pattern"));
await act(game=>game.selectCandidate(active.correctPattern));
const clues=run.g.clues.filter(item=>item.supports.includes(active.correctPattern));
assert.ok(clues.length>=2);
const spiritBeforeConfirm=run.g.spirit;
await act(game=>game.confirmProposal());
assert.equal(run.g.confirmed,false);
assert.equal(run.g.spirit,spiritBeforeConfirm);
assert.ok(clues.some(item=>item.id===exam.id),"fixture must confirm a completed examination");
const ids=[exam.id,...clues.filter(item=>item.id!==exam.id).slice(0,2).map(item=>item.id)];
await act(game=>game.setEvidence(ids.slice(0,1)));
await act(game=>game.confirmProposal());
assert.equal(run.g.confirmed,false);
assert.equal(run.g.spirit,spiritBeforeConfirm);
await act(game=>game.setEvidence(ids));
await act(game=>{game.confirmProposal();game.confirmProposal()});
assert.equal(run.g.confirmed,true);
assert.equal(run.g.confirmedScope,"current");
assert.ok(run.g.confirmation);
const after=run.g.spirit;
await act(game=>game.confirmProposal());
assert.equal(run.g.spirit,after);
await act(game=>game.setEvidence(ids.slice(0,1)));
assert.equal(run.g.confirmedScope,"historical");
await act(game=>game.setEvidence([...ids].reverse()));
assert.equal(run.g.confirmedScope,"current");

// Historical feedback survives an observation being removed, even across save.
await act(game=>game.moveTo("exam"));
const beforeRemove=run.g.spirit;
await act(game=>game.examine(exam));
assert.ok(!run.g.examined.includes(exam.id));
assert.ok(!run.g.evidence.includes(exam.id));
assert.ok(run.g.paid.includes(exam.id));
assert.equal(run.g.confirmedScope,"historical");
await suspendResume("exam");
assert.equal(run.g.confirmedScope,"historical");
assert.ok(run.g.confirmed);
await act(game=>game.examine(exam));
await act(game=>game.finishExam(zones.slice(0,1)));
assert.equal(run.g.spirit,beforeRemove);
assert.ok(run.g.examined.includes(exam.id));
await act(game=>game.moveTo("pattern"));
await act(game=>game.setEvidence(ids));
assert.equal(run.g.confirmedScope,"current");
await act(game=>game.setEvidence(ids.slice(1)));
assert.equal(run.g.confirmedScope,"historical");
await act(game=>game.setEvidence(ids));
const beforeReconfirm=run.g.spirit;
await act(game=>game.confirmProposal());
assert.equal(run.g.spirit,beforeReconfirm);
assert.equal(run.g.confirmedScope,"current");
console.log("Historical confirmation survived removing and freely restoring an observation across a save.");
await act(game=>game.setHypothesis({pattern:active.correctPattern,confidence:3}));
await suspendResume("pattern");
assert.equal(run.g.confirmedScope,"current");
assert.ok(run.g.confirmed);
await act(game=>game.setEvidence(ids.slice(0,1)));
assert.equal(run.g.confirmedScope,"historical");
await act(game=>game.setEvidence(ids));
assert.equal(run.g.confirmedScope,"current");
await act(game=>game.submit());
assert.equal(run.g.accepted,active.correctPattern);
await act(game=>game.moveTo("treatment"));
const points=run.g.caseDef.points.filter(item=>e.unlocked(item.name,level)&&item.effectiveness>0).slice(0,3);
for(const point of points){await act(game=>game.pickPoint(point));await act(game=>game.pickMethod(point.method==="either"?"hari":point.method))}
assert.equal(run.g.chosen.length,3);
await suspendResume("treatment");
assert.equal(checkpoints,7);
// A long but otherwise valid consultation must still be saved and resumed.
const reread = run.g.caseDef.chart.find(item=>run.g.viewed.includes(item.id));
assert.ok(reread);
const longBefore=snapshot(run.g), logLimit=checkpoint.CHECKPOINT_LOG_LIMIT;
for (const length of [149,150,153]) {
  await act(game=>game.setRecordOpen(true));
  while (run.g.log.length<length) {
    const prior=run.g.log.length;
    await act(game=>game.readChart(reread));
    assert.equal(run.g.log.length,prior+1);
  }
  await act(game=>game.setRecordOpen(false));
  const expected=run.g.log.slice(-logLimit).map(({who,text,highlight,angry})=>({who,text,...(highlight?{highlight}:{}),...(angry?{angry:true}:{})}));
  assert.deepEqual(snapshot(run.g),longBefore);
  await suspendResume("treatment");
  assert.equal(run.g.log.length,Math.min(length,logLimit));
  assert.deepEqual(JSON.parse(checkpointRaw()).state.log,expected);
  assert.deepEqual(run.g.log.map(({key,...row})=>row),expected);
  assert.deepEqual(snapshot(run.g),longBefore);
}
assert.equal(checkpoints,10);
console.log("Actual long-session checkpoint boundaries 149, 150 and 153 preserved recent dialogue, structured findings and plan.");
const oldDraft=checkpointRaw();
// An old active tab must not settle after the user explicitly discards it.
// This branch uses the actual consultation hook, not a manually supplied lease.
const activeLease=storyCheckpointStore.inspect().lease;
assert.equal((await storyCheckpointStore.clear({lease:activeLease,confirmedDiscard:true})).status,"cleared");
await act(game=>game.setReviewPlan(true));
await act(game=>game.treat(false));
await act(game=>{game.resolveTreatment();game.resolveTreatment()});
if(run.g.adjustmentStep==="choose")await act(game=>{game.adjust(null);game.adjust(null)});
await run.render();
assert.equal(run.g.phase,"result");
assert.equal(run.g.settlementStatus,"stale");
assert.equal(values.get(key),oldGame,"discarded tab must leave the game unchanged");
assert.equal(checkpointRaw(),undefined);
// Restore only the isolated test fixture to verify the valid active branch
// independently. Production code never reactivates a discarded checkpoint.
values.set(checkpoint.CHECKPOINT_KEY,oldDraft);
run=mount({...props,restoredCheckpoint:{state:JSON.parse(oldDraft).state,lease:activeLease}});
await run.render();

// A previous day/run cannot resume even if its active checkpoint remains in storage.
for(const mutate of [g=>{g.story.currentDay++},g=>{g.story.career={run:2}},g=>{g.story.pendingEvening=1}]) {
  const change=JSON.parse(oldGame);mutate(change);values.set(key,JSON.stringify(change));
  assert.equal((await storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true})).status,"stale-visit");
  values.set(key,oldGame);
}
await act(game=>game.setReviewPlan(true));
const beforeTreat=run.g.spirit;
await act(game=>{game.treat(false);game.treat(false)});
assert.equal(run.g.spirit,Math.max(0,beforeTreat-e.actionCost));
assert.equal(run.g.adjustmentStep,"show");
assert.equal((await storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true})).status,"active-visit");
await act(game=>{game.resolveTreatment();game.resolveTreatment()});
if(run.g.adjustmentStep==="choose")await act(game=>{game.adjust(null);game.adjust(null)});
assert.equal(run.g.phase,"result");
await run.render();
assert.deepEqual(run.errors,[]);
assert.equal(run.g.settlementStatus,"committed");
assert.equal(storyCheckpointStore.inspect().status,"empty");
const final=values.get(key);
assert.notEqual(final,oldGame);
values.set(checkpoint.CHECKPOINT_KEY,oldDraft);
assert.equal((await storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true})).status,"already-settled");
assert.equal(values.get(key),final);
assert.equal((await storyCheckpointStore.clear({lease:storyCheckpointStore.inspect().lease,guard:storyCheckpointGuard})).status,"cleared");
// Once the saved encounter has settled/cleared, actual store mutations are
// available again. Test on a synthetic copy and restore for subsequent cases.
const clearedFixture=JSON.parse(final);clearedFixture.player.wallet=10000;clearedFixture.player.respecOpen=1;
values.set(key,JSON.stringify(clearedFixture));
const bought=await e.store.buyItem({itemId:"enpi"});
assert.equal(bought.wallet,5500);assert.ok(bought.items.includes("enpi"));
await e.store.setSkillLevel({skillId:"shishin",level:2});
assert.equal((await e.store.getPlayer({})).skillLevels.shishin,2);
await e.store.setSkillBranch({skillId:"shishin",branch:"face"});
assert.equal((await e.store.getPlayer({})).skillBranches.shishin,"face");
values.set(key,final);
// At the same skill level, clicking every region does not make a locked finding readable.
const lowPlayer={...player,skillLevels:{...player.skillLevels,zetsushin:0,fukushin:3}};
const lockedRun=mount({...props,caseDef:e.cases[0],storyMode:null,player:lowPlayer,startingPlayer:lowPlayer,sessionEncounterId:"locked-practice"});
await lockedRun.render();
await lockedRun.act(game=>game.startInterview());await lockedRun.cut();
await lockedRun.act(game=>game.moveTo("exam"));await lockedRun.cut();
const lockedTongue=lockedRun.g.caseDef.exams.find(item=>e.examKind(item)==="tongue");
const readableBelly=lockedRun.g.caseDef.exams.find(item=>e.examKind(item)==="abdomen");
for(const item of [lockedTongue,readableBelly]){
  await lockedRun.act(game=>game.examine(item));
  await lockedRun.act(game=>game.finishExam(spots.spotZoneIds(e.examKind(item),game.caseDef)));
  await lockedRun.cut();
}
assert.equal(lockedRun.g.findings.find(f=>f.id===lockedTongue.id).locked,true);
assert.equal(lockedRun.g.findings.find(f=>f.id===readableBelly.id).locked,false);
assert.equal(lockedRun.g.examined.length,2);
assert.equal(lockedRun.g.completedExamCount,1);
assert.equal(v.metObjective({visit:{mission:{id:"exam"}}},{cleared:true,exams:lockedRun.g.completedExamCount}),false);
assert.equal(values.get(key),final,"practice observation never mutates settled progress");
// Different questions at the last slot cannot consume two slots in a batch.
const limitedCase={...e.cases[0],questionLimit:1};
const limitRun=mount({...props,caseDef:limitedCase,storyMode:null,restoredCheckpoint:{state:{phase:"interview",hearts:1}}});
await limitRun.render();
const questions=limitRun.g.caseDef.questions.filter(q=>limitRun.g.caseDef.hiddenIds.includes(q.id));
assert.ok(questions.length>=2);
const limit=limitRun.g.limit;
const priorIds=limitRun.g.caseDef.questions.filter(q=>!questions.includes(q)).slice(0,limit-1).map(q=>q.id);
for(const id of priorIds){await limitRun.act(game=>game.ask(game.caseDef.questions.find(q=>q.id===id)));await limitRun.cut()}
await limitRun.act(game=>{game.ask(questions[0]);game.ask(questions[1])});await limitRun.cut();
assert.equal(limitRun.g.diagnosticAsked,limit);
assert.ok(limitRun.g.asked.includes(questions[0].id));
assert.ok(!limitRun.g.asked.includes(questions[1].id));
assert.equal(limitRun.g.hearts,2);
const recoverRun=mount({...props,caseDef:e.cases[0],storyMode:null,restoredCheckpoint:{state:{phase:"interview",hearts:1}}});
await recoverRun.render();
const hidden=recoverRun.g.caseDef.questions.filter(q=>recoverRun.g.caseDef.hiddenIds.includes(q.id));
await recoverRun.act(game=>{game.ask(hidden[0]);game.ask(hidden[1])});
await recoverRun.cut();
assert.equal(recoverRun.g.hearts,2);
assert.equal(recoverRun.g.asked.length,1);
await recoverRun.act(game=>game.ask(hidden[1]));await recoverRun.cut();
assert.equal(recoverRun.g.asked.length,2);assert.equal(recoverRun.g.hearts,2);
// A retained arrival animation callback cannot reset the active encounter to interview.
const arrivalRun=mount({...props,caseDef:e.cases[0],storyMode:null,sessionEncounterId:"arrival-race",restoredCheckpoint:null});
await arrivalRun.render();
assert.equal(arrivalRun.g.phase,"intro");
const staleArrival=arrivalRun.g.startInterview;
await arrivalRun.act(game=>{game.startInterview();game.startInterview()});
await arrivalRun.cut();
assert.equal(arrivalRun.g.phase,"interview");
assert.equal(arrivalRun.g.entered,true);
await arrivalRun.act(game=>game.moveTo("exam"));await arrivalRun.cut();
const arrivalSpirit=arrivalRun.g.spirit;
await arrivalRun.act(()=>staleArrival());
assert.equal(arrivalRun.g.phase,"exam");
assert.equal(arrivalRun.g.spirit,arrivalSpirit);
await arrivalRun.act(game=>game.startInterview());
assert.equal(arrivalRun.g.phase,"exam");
assert.equal(values.get(key),final,"arrival callbacks must not mutate progress");
// Real handler insufficient spirit and tutorial floor; no progress writes.
const lowSpirit=mount({...props,caseDef:e.cases[0],storyMode:null,restoredCheckpoint:{state:{phase:"exam",spirit:0}}});
await lowSpirit.render();
const lowExam=lowSpirit.g.caseDef.exams.find(x=>e.examKind(x)==="tongue");
await lowSpirit.act(game=>{game.examine(lowExam);game.examine(lowExam)});
assert.equal(lowSpirit.g.exam,null);assert.equal(lowSpirit.g.spirit,0);assert.deepEqual(lowSpirit.g.paid,[]);
const floor=e.minimumSpirit;
const tutorialRun=mount({...props,caseDef:e.tutorialCase,tutorial:true,storyMode:null,restoredCheckpoint:{state:{phase:"exam",spirit:floor+1}}});
await tutorialRun.render();
const tutExam=tutorialRun.g.caseDef.exams.find(x=>e.examKind(x)==="tongue"||e.examKind(x)==="abdomen");
assert.ok(tutExam);
await tutorialRun.act(game=>{game.examine(tutExam);game.examine(tutExam)});
assert.equal(tutorialRun.g.spirit,floor);
assert.deepEqual(tutorialRun.g.paid,[tutExam.id]);
await tutorialRun.act(game=>{game.cancelExam();game.cancelExam()});
assert.equal(tutorialRun.g.spirit,floor+1);assert.deepEqual(tutorialRun.g.paid,[]);
assert.equal(values.get(key),final);
console.log("Actual consultation hook integration passed: ten save/resume cycles with partial examination, all four stable phases, no original save mutation, active treatment blocked and committed result checkpoint rejected.");
// Batched events from an unchanged render: one attempt and one terminal decision.
const raceCase=e.cases.find(c=>!c.companion&&!c.strictDecisive&&!c.safetyCue);
assert.ok(raceCase);
const wrongPattern=e.cases.find(c=>c.correctPattern!==raceCase.correctPattern).correctPattern;
const practiceProps={...props,caseDef:raceCase,storyMode:null,tutorial:false};
const guessRun=mount({...practiceProps,sessionEncounterId:"guess-race",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:wrongPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await guessRun.render();assert.equal(guessRun.g.canSubmit,true);
const staleSubmit=guessRun.g.submit, staleEvidenceEdit=guessRun.g.setEvidence;
await guessRun.act(game=>{game.submit();game.submit();staleEvidenceEdit([])});
assert.deepEqual(guessRun.g.evidence,["fixture-a","fixture-b"]);
assert.equal(guessRun.g.spirit,100-e.actionCost);
assert.equal(guessRun.g.hearts,2);assert.deepEqual(guessRun.g.wrong,[wrongPattern]);
await guessRun.act(g=>g.setEvidence([]));
assert.deepEqual(guessRun.g.evidence,["fixture-a","fixture-b"]);
await guessRun.cut();await guessRun.act(()=>staleSubmit());
assert.equal(guessRun.g.hearts,2);
await guessRun.act(g=>g.setEvidence(["fixture-a"]));
assert.deepEqual(guessRun.g.evidence,["fixture-a"]);
await guessRun.act(g=>g.setEvidence(["fixture-a","fixture-b"]));
await guessRun.act(game=>game.selectCandidate(wrongPattern));
await guessRun.act(game=>game.submit());await guessRun.cut();
assert.equal(guessRun.g.hearts,1);assert.equal(guessRun.g.wrong.length,2);
// A fatal cut-in is terminal even during the React commit gap when it closes.
await guessRun.act(g=>g.selectCandidate(wrongPattern));
const fatalChart=guessRun.g.caseDef.chart[0], fatalQuestion=guessRun.g.caseDef.questions[0];
assert.ok(fatalChart&&fatalQuestion);
const fatalRead=guessRun.g.readChart, fatalAsk=guessRun.g.ask, fatalMove=guessRun.g.moveTo;
await guessRun.act(g=>g.submit());
assert.equal(guessRun.g.hearts,0);assert.ok(guessRun.g.cutIn);
const fatalSpirit=guessRun.g.spirit, fatalViewed=guessRun.g.viewed.slice(), fatalAsked=guessRun.g.asked.slice();
await guessRun.act(g=>{g.skipCutIn();fatalRead(fatalChart);fatalAsk(fatalQuestion);fatalMove("exam");g.readChart(fatalChart)});
assert.equal(guessRun.g.phase,"result");assert.equal(guessRun.g.spirit,fatalSpirit);
assert.deepEqual(guessRun.g.viewed,fatalViewed);assert.deepEqual(guessRun.g.asked,fatalAsked);
console.log("Fatal cut-in dismissal cannot admit stale chart, interview or navigation callbacks.");

// A retained declaration button cannot revise a committed hypothesis or award
// a retrospective bonus after submitting the answer.
const hypothesisWrong=raceCase.patternOptions.find(p=>p!==raceCase.correctPattern);assert.ok(hypothesisWrong);
const hypothesisRun=mount({...practiceProps,sessionEncounterId:"hypothesis-race",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await hypothesisRun.render();
const declare=hypothesisRun.g.setHypothesis;
await hypothesisRun.act(g=>{g.setHypothesis({pattern:hypothesisWrong,confidence:1});declare({pattern:raceCase.correctPattern,confidence:3})});
assert.deepEqual(hypothesisRun.g.hypothesis,{pattern:hypothesisWrong,confidence:1});
await hypothesisRun.act(g=>g.submit());await hypothesisRun.cut();
await hypothesisRun.act(()=>declare({pattern:raceCase.correctPattern,confidence:3}));
assert.equal(hypothesisRun.g.hypothesisBonus,0);
assert.deepEqual(hypothesisRun.g.hypothesis,{pattern:hypothesisWrong,confidence:1});
const noPrediction=mount({...practiceProps,sessionEncounterId:"hypothesis-late",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await noPrediction.render();
const late=noPrediction.g.setHypothesis;
await noPrediction.act(g=>{g.submit();late({pattern:raceCase.correctPattern,confidence:3})});
await noPrediction.cut();
await noPrediction.act(()=>late({pattern:raceCase.correctPattern,confidence:3}));
assert.equal(noPrediction.g.hypothesis,null);assert.equal(noPrediction.g.hypothesisBonus,0);

const correctRun=mount({...practiceProps,sessionEncounterId:"correct-race",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await correctRun.render();assert.equal(correctRun.g.canSubmit,true);
await correctRun.act(game=>{game.submit();game.submit()});
assert.equal(correctRun.g.spirit,100-e.actionCost);assert.equal(correctRun.g.accepted,raceCase.correctPattern);
await correctRun.cut();assert.equal(correctRun.g.phase,"treatment");
// A queued candidate/evidence control must not rewrite the accepted proposal,
// including the gap between submit and the next render.
const frozenProposal=mount({...practiceProps,sessionEncounterId:"proposal-edit-race",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await frozenProposal.render();
const staleProposal=frozenProposal.g;
const staleProposalNavigation=frozenProposal.g.moveTo;
const rewriteProposal=g=>{g.selectCandidate(wrongPattern);g.setSlots({main:wrongPattern,other:null,active:"main"});g.setEvidence([])};
await frozenProposal.act(g=>{g.submit();rewriteProposal(staleProposal)});
assert.equal(frozenProposal.g.accepted,raceCase.correctPattern);
assert.equal(frozenProposal.g.candidate,raceCase.correctPattern);
assert.deepEqual(frozenProposal.g.evidence,["fixture-a","fixture-b"]);
await frozenProposal.cut();
await frozenProposal.act(()=>rewriteProposal(staleProposal));
assert.equal(frozenProposal.g.candidate,raceCase.correctPattern);
assert.deepEqual(frozenProposal.g.evidence,["fixture-a","fixture-b"]);
// The back navigation belongs to the pre-acceptance proposal. It must not
// reopen observations and alter the clinical record after diagnosis locks.
const acceptedSpirit=frozenProposal.g.spirit;
await frozenProposal.act(()=>staleProposalNavigation("exam"));
assert.equal(frozenProposal.g.phase,"treatment");
assert.equal(frozenProposal.g.spirit,acceptedSpirit);
// Retired observation/interview callbacks must not collect or delete findings
// after diagnosis acceptance, including from a retained control.
const lockedQuestion=frozenProposal.g.caseDef.questions.find(q=>!frozenProposal.g.asked.includes(q.id));
const lockedExam=frozenProposal.g.caseDef.exams.find(x=>e.examKind(x)==="tongue"||e.examKind(x)==="abdomen");
assert.ok(lockedQuestion&&lockedExam);
const lockedAsked=frozenProposal.g.asked.slice(),lockedExamined=frozenProposal.g.examined.slice();
await frozenProposal.act(()=>staleProposal.ask(lockedQuestion));
assert.deepEqual(frozenProposal.g.asked,lockedAsked);
assert.equal(frozenProposal.g.spirit,acceptedSpirit);
await frozenProposal.act(()=>staleProposal.examine(lockedExam));
assert.deepEqual(frozenProposal.g.examined,lockedExamined);
assert.equal(frozenProposal.g.exam,null);
assert.equal(frozenProposal.g.inspection,null);
assert.equal(frozenProposal.g.spirit,acceptedSpirit);
console.log("Accepted proposal rejects queued candidate and evidence edits.");
const names=raceCase.points.filter(p=>e.unlocked(p.name,level)).slice(0,5).map(p=>p.name);
assert.ok(names.length>=3);
const readyState={phase:"treatment",spirit:100,hearts:3,accepted:raceCase.correctPattern,chosen:names.slice(0,3),methods:Object.fromEntries(names.slice(0,3).map(n=>[n,"hari"]))};
for(const first of ["treat","defer"]){
 const race=mount({...practiceProps,sessionEncounterId:"treat-race-"+first,restoredCheckpoint:{state:readyState}});await race.render();
 await race.act(g=>g.setReviewPlan(true));assert.equal(race.g.reviewPlan,true);
 await race.act(g=>{if(first==="treat"){g.treat(false);g.defer("reassess")}else{g.defer("reassess");g.treat(false)}});
 assert.equal(race.g.gaveUp,first==="defer");assert.equal(race.g.treating,first==="treat");
 assert.equal(race.g.spirit,first==="treat"?100-e.actionCost:100);
 assert.equal(race.g.phase,first==="treat"?"treatment":"result");
}
console.log("Same-render proposal and mutually exclusive terminal decisions passed.");
// Cancel and reopen must retire the previous confirmation's callback.
const reviewRace=mount({...practiceProps,sessionEncounterId:"review-session-race",restoredCheckpoint:{state:readyState}});
await reviewRace.render();
const reviewPoint=reviewRace.g.caseDef.points.find(p=>p.name===names[0]);
await reviewRace.act(g=>{g.setReviewPlan(true);g.pickPoint(reviewPoint);g.moveTo("exam");g.leave()});
assert.equal(reviewRace.g.pendingPoint,null);
assert.equal(reviewRace.g.phase,"treatment");
assert.equal(reviewRace.g.confirmLeave,false);
assert.equal(reviewRace.g.spirit,100);
const oldTreat=reviewRace.g.treat, oldCancelReview=reviewRace.g.setReviewPlan;
await reviewRace.act(g=>{g.setReviewPlan(false);oldTreat(false)});
assert.equal(reviewRace.g.treating,false);
assert.equal(reviewRace.g.spirit,100);
assert.equal(reviewRace.g.reviewPlan,false);
await reviewRace.act(g=>g.setReviewPlan(true));
await reviewRace.act(()=>{oldCancelReview(false);oldTreat(false)});
assert.equal(reviewRace.g.reviewPlan,true);
assert.equal(reviewRace.g.treating,false);
assert.equal(reviewRace.g.spirit,100);
await reviewRace.act(g=>g.treat(false));
assert.equal(reviewRace.g.treating,true);
assert.equal(reviewRace.g.spirit,100-e.actionCost);
console.log("Canceled and reopened treatment confirmations reject obsolete callbacks.");

// A retained chart action must not act behind the treatment confirmation or
// point-method dialog. Both are intended to be exclusive modal sessions.
const chartRace=mount({...practiceProps,sessionEncounterId:"chart-treatment-modal",restoredCheckpoint:{state:readyState}});
await chartRace.render();
const chartEntry=chartRace.g.caseDef.chart.find(c=>!chartRace.g.viewed.includes(c.id));
assert.ok(chartEntry);
await chartRace.act(g=>g.setRecordOpen(true));
const oldChartAction=chartRace.g.readChart;
await chartRace.act(g=>g.setReviewPlan(true));
await chartRace.act(()=>oldChartAction(chartEntry));
assert.equal(chartRace.g.spirit,100);
assert.ok(!chartRace.g.viewed.includes(chartEntry.id));
assert.equal(chartRace.g.reviewPlan,true);
await chartRace.act(g=>g.setReviewPlan(false));
const chartPoint=chartRace.g.caseDef.points.find(p=>p.name===names[0]);
await chartRace.act(g=>g.pickPoint(chartPoint));
await chartRace.act(()=>oldChartAction(chartEntry));
assert.equal(chartRace.g.spirit,100);
assert.ok(!chartRace.g.viewed.includes(chartEntry.id));
assert.equal(chartRace.g.pendingPoint,chartPoint.name);
await chartRace.act(g=>g.cancelPoint());
await chartRace.act(g=>g.setRecordOpen(true));
await chartRace.act(g=>g.readChart(chartEntry));
assert.ok(chartRace.g.viewed.includes(chartEntry.id));
assert.equal(chartRace.g.spirit,100-e.actionCost);


// A previous explicitly deferred plan is only a draft, not a treatment record.
// Render actual component functions with a local useState stub; run the actual
// reuse callback via the hook fixture so the data/scoring path stays unchanged.
const journeySource=readFileSync(new URL("journey.js",root),"utf8");
const treatmentSource=readFileSync(new URL("treatment.js",root),"utf8");
const campaign=await load("campaign.mjs");
const extract=(source,name,next)=>source.slice(source.indexOf("export function "+name+"("),source.indexOf(next,source.indexOf("export function "+name+"("))).replace(/^export /,"");
const stubState=value=>[value,()=>{}];
const historyHelpers=journeySource.slice(journeySource.indexOf("const el ="),journeySource.indexOf("export function Mission"));
const hist=new Function("jsx","useState","storyFor","dayLabel","resultLabel","patientName","chief","replayFor","finalDay",historyHelpers+
  extract(journeySource,"VisitHistory","export function Week")+extract(journeySource,"RecordBook","export function Business")+"return {VisitHistory,RecordBook};")(e.jsx,stubState,e.storyFor,campaign.dayLabel,v.resultLabel,v.patientName,v.chief,v.replayFor,campaign.finalDay);
const treatmentHelpers=treatmentSource.slice(treatmentSource.indexOf("const el ="),treatmentSource.indexOf("// The map"));
const renderPlan=new Function("jsx","useState","unlocked","unlockLevel","playSelect",treatmentHelpers+
  extract(treatmentSource,"regionFor","export function PointPlan")+extract(treatmentSource,"PointPlan","// Newly opened confirmation")+"return PointPlan;")(e.jsx,stubState,e.unlocked,e.unlockLevel,()=>{});
const visible=node=>Array.isArray(node)?node.map(visible).join(""):typeof node==="string"||typeof node==="number"?String(node):node?.props?visible(node.props.children):"";
// Each practice mode keeps its own last selected symptom scenario while open.
{
  const {singleRounds,doubleRounds}=await load("rounds.mjs");
  const {profiles}=await load("patterns.mjs");
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  let tested=0;
  for(let single=0;single<singleRounds.length;single++)for(let dual=0;dual<doubleRounds.length;dual++){
    let cursor=0,slots=[],sounds=0,started=[];
    const state=init=>{let i=cursor++;if(!(i in slots))slots[i]=init;return [slots[i],v=>{slots[i]=typeof v==="function"?v(slots[i]):v}]};
    const component=new Function("jsx","useState","singleRounds","doubleRounds","profiles","playSelect","trainingCase",
      historyHelpers+extract(journeySource,"CasePractice","export function RecordBook")+"return CasePractice;")(
      e.jsx,state,singleRounds,doubleRounds,profiles,()=>sounds++,(focus,story)=>({focus,story}));
    const render=()=>{cursor=0;return component({story,start:x=>started.push(x)})};
    const select=n=>walk(n,x=>x.type==="select")[0];
    const modes=n=>walk(n,x=>x.type==="button"&&x.props["aria-pressed"]!==undefined);
    const start=n=>walk(n,x=>x.type==="button"&&x.props.className==="primary")[0].props.onClick();
    let tree=render();assert.deepEqual(modes(tree).map(n=>n.props["aria-pressed"]),[false,true]);
    select(tree).props.onChange({target:{value:String(dual)}});tree=render();
    assert.equal(select(tree).props.value,dual);modes(tree)[1].props.onClick();tree=render();
    assert.equal(select(tree).props.value,dual);assert.equal(sounds,0);
    modes(tree)[0].props.onClick();tree=render();assert.equal(select(tree).props.value,0);
    select(tree).props.onChange({target:{value:String(single)}});tree=render();
    for(const value of ["","-1","999","1.5","NaN"]){select(tree).props.onChange({target:{value}});tree=render();assert.equal(select(tree).props.value,single);}
    start(tree);assert.equal(started.at(-1).focus,singleRounds[single]);
    modes(tree)[1].props.onClick();tree=render();assert.equal(select(tree).props.value,dual);
    start(tree);assert.equal(started.at(-1).focus,doubleRounds[dual]);
    modes(tree)[0].props.onClick();tree=render();assert.equal(select(tree).props.value,single);
    assert.equal(sounds,3);assert.equal(started.length,2);tested++;
  }
  console.log("Separate practice mode selection:",tested,"paired/single combinations.");
}

// Patient filters must remain valid when old chart rows expire or a run is reset.
{
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  const patients=["架空A","架空B","架空C","架空D"];
  let tested=0;
  for(let initial=1;initial<16;initial++)for(let next=0;next<16;next++)for(let selected=0;selected<4;selected++){
    if(!(initial&(1<<selected)))continue;
    let state="",starts=[];
    const record=new Function("jsx","useState","storyFor","dayLabel","resultLabel","patientName","chief","replayFor","finalDay",historyHelpers+
      extract(journeySource,"RecordBook","export function Business")+"return RecordBook;")(
        e.jsx,()=>[state,v=>{state=v}],()=>({title:"検証"}),String,()=>"終了",row=>row.patient,()=>"架空の相談",row=>row,90);
    const makeRows=mask=>patients.flatMap((patient,i)=>mask&(1<<i)?[{day:i+1,patient},{day:i+5,patient}]:[]);
    const render=mask=>record({story:{...story,outcomes:makeRows(mask)},start:row=>starts.push(row)});
    const pick=tree=>walk(tree,x=>x.type==="select")[0];
    let tree=render(initial);
    pick(tree).props.onChange({target:{value:patients[selected]}});
    tree=render(initial);
    assert.equal(pick(tree).props.value,patients[selected]);
    assert.equal(walk(tree,x=>x.type==="details").length,2);
    pick(tree).props.onChange({target:{value:"not-a-patient"}});
    assert.equal(state,patients[selected]);
    tree=render(next);
    const kept=!!(next&(1<<selected));
    assert.equal(state,kept?patients[selected]:"");
    if(next){
      assert.equal(pick(tree).props.value,state);
      const rows=makeRows(next).reverse().filter(row=>!kept||row.patient===state);
      const buttons=walk(tree,x=>x.type==="button");
      assert.equal(buttons.length,rows.length);
      buttons.forEach(x=>x.props.onClick());
      assert.deepEqual(starts,rows);
    }else assert.equal(tree,null);
    tree=render(initial);
    assert.equal(pick(tree).props.value,kept?patients[selected]:"");
    tested++;
  }
  console.log("RecordBook retained history patient filter:",tested,"history transitions.");
}

// Render actual Business callbacks with the same JSX/state fixture.
{
  const priorStorage=new Map(values);
  const ui=await clinicFixture("business-ui");
  await ui.act(g=>g.saveCheckpointAndExit());
  let i=0,bells=0,refreshes=0;const state=[];
  const useState=initial=>{const n=i++;if(!(n in state))state[n]=initial;return[state[n],v=>{state[n]=v}]};
  const useRef=initial=>{const n=i++;if(!(n in state))state[n]={current:initial};return state[n]};
  const career=await load("career.mjs");
  const business=new Function("jsx","useState","useRef","useQueryClient","store","playBell","upgrades","finalDay","GraduationRecord","replayFor",
    historyHelpers+journeySource.slice(journeySource.indexOf("export function Business")).replace(/^export /,"")+"return Business;")(
      e.jsx,useState,useRef,()=>({invalidateQueries:async()=>{refreshes++}}),e.store,()=>{bells++},career.upgrades,campaign.finalDay,()=>null,v.replayFor);
  const render=async()=>{i=0;return business({story:await e.store.getStory({}),player:await e.store.getPlayer({}),clinicName:"架空",start:()=>{}})};
  const find=(n,p)=>Array.isArray(n)?n.map(x=>find(x,p)).find(Boolean):n?.props?(p(n)?n:find(n.props.children,p)):undefined;
  const click=async(text)=>{const n=find(await render(),n=>n.type==="button"&&visible(n).includes(text));assert.ok(n,text);await n.props.onClick()};
  await click("問診室");assert.equal(bells,0);
  assert.match(visible(find(await render(),n=>n.props.role==="alert")),/拠点で診察を再開/);
  await click("周回の確認へ");assert.equal(JSON.parse(values.get(key)).story.currentDay,91);
  await click("確認して1日目からやり直す");assert.equal(JSON.parse(values.get(key)).story.currentDay,91);
  assert.ok(find(await render(),n=>n.props.role==="alert"&&visible(n).includes("新しい周回")));
  await click("やめる");assert.ok(!find(await render(),n=>n.props.role==="alert"&&visible(n).includes("新しい周回")));
  await click("街角の看板");assert.equal(bells,1);assert.equal(JSON.parse(values.get(key)).player.wallet,26000);
  assert.ok(refreshes>=6);
  await storyCheckpointStore.clear({lease:storyCheckpointStore.inspect().lease,confirmedDiscard:true});
  await click("周回の確認へ");
  const retry=find(await render(),n=>n.type==="button"&&visible(n).includes("確認して1日目から"));
  const abandon=find(await render(),n=>n.type==="button"&&visible(n)==="やめる");
  await abandon.props.onClick();await retry.props.onClick();
  assert.equal((await e.store.getStory({})).career.run,1);
  await click("周回の確認へ");
  const submit=find(await render(),n=>n.type==="button"&&visible(n).includes("確認して1日目から"));
  const once=submit.props.onClick();
  const twice=submit.props.onClick();
  const during=find(await render(),n=>n.type==="button"&&visible(n)==="やめる");
  if(during)assert.equal(during.props.disabled,true);
  await Promise.all([once,twice]);
  assert.equal((await e.store.getStory({})).career.run,2);
  await submit.props.onClick();
  assert.equal((await e.store.getStory({})).career.run,2);
  values.clear();for(const [k,val] of priorStorage)values.set(k,val);
}
console.log("Business callback alerts, two-step restart confirmation and sign purchase passed.");
for(const [kind,selected] of [["deferred",names.slice(0,3).map(n=>n+"（鍼）")],["improved",names.slice(0,3).map(n=>n+"（鍼）")],[undefined,names.slice(0,3).map(n=>n+"（鍼）")],["deferred",[]]]){
  const previous={day:1,caseId:raceCase.id,complaint:"架空の症例",result:"gave-up",selected,clinicalOutcome:kind};
  const visit={previous,comparison:{status:"経過",concern:"確認"},subject:"今日の訴え"};
  const review=mount({...practiceProps,caseDef:{...raceCase,visit},sessionEncounterId:"previous-plan-"+String(kind)+selected.length,restoredCheckpoint:{state:{...readyState,chosen:[],methods:{}}}});
  await review.render();
  const chart=visible(hist.VisitHistory({visit}));
  const record=visible(hist.RecordBook({story:{...story,outcomes:[previous]},start:()=>{}}));
  const plan=visible(renderPlan({game:review.g}));
  const draft=kind==="deferred"&&selected.length>0;
  assert.equal(chart.includes("前回の案（未施術）"),draft);
  assert.equal(record.includes("配穴案（未施術）"),draft);
  assert.equal(plan.includes("前回の案（未施術）を仮置き"),draft);
  const unknown=!kind&&selected.length>0;
  assert.equal(plan.includes("前回の配穴を仮置き"),!draft&&!unknown&&selected.length>0);
  assert.equal(plan.includes("前回選んだツボを仮置き"),unknown);
  assert.equal(chart.includes("施術の有無は未確認"),unknown);
  assert.equal(record.includes("施術の有無は未確認"),unknown);
  assert.equal(review.g.priorPlan.length,selected.length);
  assert.equal(review.g.chosen.length,0);
  if(selected.length){
    await review.act(g=>g.restorePriorPlan());
    assert.deepEqual(review.g.chosen,names.slice(0,3));
    assert.equal(review.g.spirit,100);
    assert.equal(review.g.treating,false);
    assert.match(review.g.toast.text,draft?/前回の案（未施術）を仮置き/:unknown?/前回選んだツボを仮置き/:/前回の配穴を仮置き/);
  }
}
console.log("Deferred, performed, legacy and empty previous plans retain correct labels and explicit reuse.");
// Mixed ordering is not necessarily a completely reversed plan. Check the
// actual PointPlan labels against sequenceBonus for interleaved plans too.
{
  const review=mount({...practiceProps,caseDef:raceCase,sessionEncounterId:"sequence-hint",restoredCheckpoint:{state:{...readyState,chosen:[],methods:{}}}});
  await review.render();
  const [a,b,c,d]=names;
  const order={lead:[a,b],support:[c,d],note:"主証の要穴から兼証の要穴へつなぐと＋3点。"};
  for(const [chosen,expected,label] of [
    [[a,b,c,d],"match","流れに合っています"],
    [[a,c,b,d],"mixed","順番を見直しましょう"],
    [[c,d,a,b],"mixed","順番を見直しましょう"],
    [[a,b],"none",""]
  ]){
    const result=ep.sequenceBonus(order,chosen);
    assert.equal(result.state,expected);
    const text=visible(renderPlan({game:{...review.g,selfJudge:false,caseDef:{...raceCase,order},chosen,order:result,methods:Object.fromEntries(chosen.map(n=>[n,"hari"]))}}));
    assert.ok(text.includes(order.note));
    assert.equal(text.includes("流れに合っています"),expected==="match");
    assert.equal(text.includes("順番を見直しましょう"),expected==="mixed");
    assert.equal(text.includes("逆の順番です"),false);
    if(label)assert.ok(text.includes(label));
  }
}
console.log("Sequence feedback distinguishes matching, interleaved, reverse and incomplete plans without changing scoring.");
{
  const tab=mount({...practiceProps,caseDef:raceCase,sessionEncounterId:"keiraku-mode-label",restoredCheckpoint:{state:{...readyState,chosen:[],methods:{}}}});
  await tab.render();
  for(const selfJudge of [false,true])for(const keiraku of [0,1,2,3]){
    const game={...tab.g,selfJudge,skill:name=>name==="keiraku"?keiraku:tab.g.skill(name)};
    const text=visible(renderPlan({game}));
    assert.equal(text.includes("経絡 Lv."),keiraku>0);
    assert.equal(text.includes("図の経絡ライン補助"),keiraku>0&&!selfJudge);
    assert.equal(text.includes("自己判断モードでは補助表示なし"),keiraku>0&&selfJudge);
    assert.ok(!text.includes("図に経絡のラインを表示中"));
  }
}
console.log("Meridian skill status accurately describes self-judgment mode.");
// The role of a point is the main pattern (主証), not the chief complaint (主訴).
{
  const renderPicker=new Function("jsx","Modal","MethodIcon","useTapGuard",treatmentHelpers+
    extract(treatmentSource,"regionFor","export function PointPlan")+extract(treatmentSource,"MethodPicker","function PointEffect")+"return MethodPicker;")(e.jsx,()=>null,()=>null,()=>false);
  for(const selfJudge of [false,true])for(const role of ["main","support",null])for(const companion of ["架空兼証",null]){
    const point={name:"架空点",view:"front",role,code:"ZZ0",meridian:"架空経",x:100,y:100};
    const game={caseDef:{points:[point],order:{lead:["架空点"]},companion},accepted:"架空主証",chosen:[],pendingPoint:point.name,view:point.view,nearby:[],methods:{},selfJudge,cancelPoint:()=>{}};
    const text=visible(renderPicker({game}));
    assert.equal(text.includes("主証のカード　架空主証"),!selfJudge&&role==="main");
    assert.equal(text.includes("兼証のカード　架空兼証"),!selfJudge&&role==="support"&&!!companion);
    assert.equal(text.includes("補助のカード"),!selfJudge&&role==="support"&&!companion);
    assert.ok(!text.includes("主訴のカード"));
  }
}
console.log("Method picker distinguishes main pattern, accompanying pattern and supplementary point.");
// Confirmation should not reintroduce rule hints hidden by self-judgment mode.
// The explicitly available art remains selectable in both modes.
{
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  const render=(locked)=>new Function("jsx","Modal","useTapGuard",treatmentHelpers+
    extract(treatmentSource,"ConfirmPlan","export function MethodPicker")+"return ConfirmPlan;")(e.jsx,()=>null,()=>locked);
  let count=0;
  for(const selfJudge of [false,true]) for(const style of [null,"wind","sun","moon"])
  for(const ready of style?[false,true]:[false]) for(const locked of [false,true])
  for(const n of [3,4,5]) for(const methods of ["hari","kyu","mix"]) for(const companion of [null,"架空兼証"]){
    const school=style?{id:style,name:"架空流派",art:"架空奥義",rule:"架空ヒント"}:null;
    const chosen=Array.from({length:n},(_,i)=>"架空点"+i);
    const map=Object.fromEntries(chosen.map((name,i)=>[name,methods==="mix"?(i%2?"kyu":"hari"):methods]));
    const actions=[];
    const game={selfJudge,accepted:"架空主証",caseDef:companion?{patternLabel:"架空主証＋"+companion}:{},chosen,methods:map,techniqueResult:{school,ready,reward:{label:"架空加点"}},treat:x=>actions.push(x),setReviewPlan:x=>actions.push("review:"+x)};
    const node=render(locked)({game});const text=visible(node);
    assert.equal(text.includes("架空ヒント"),!!school&&!ready&&!selfJudge);
    assert.equal(text.includes("架空加点"),ready);
    assert.ok(text.includes(companion?"架空主証＋"+companion:"架空主証"));
    const rows=walk(node,x=>x.type==="li");assert.equal(rows.length,n);
    rows.forEach((row,i)=>{assert.ok(visible(row).includes(chosen[i]));assert.ok(visible(row).includes(map[chosen[i]]==="hari"?"鍼":"灸"));});
    const buttons=walk(node,x=>x.type==="button");assert.equal(buttons.length,ready?3:2);
    for(const b of buttons.slice(0,-1))assert.equal(b.props.disabled,locked);
    assert.ok(!buttons.at(-1).props.disabled);
    if(!locked){if(ready)buttons[0].props.onClick();buttons[ready?1:0].props.onClick();}
    buttons.at(-1).props.onClick();node.props.onCancel();
    assert.deepEqual(actions,[...(!locked?(ready?[true,false]:[false]):[]),"review:false","review:false"]);count++;
  }
  console.log("Confirmation mode and tap-guard render checks:",count,"states.");
}




// Short treatment presentation starts in a static, immediately legible state.
// Exercise actual render/effect callbacks and timer cleanup without browser or audio.
{
  const treatmentBody=extract(treatmentSource,"beatDuration","// The reveal")+extract(treatmentSource,"TreatmentShow","export function Adjustment");
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  let count=0;
  for(const n of [3,4,5])for(const reduced of [false,true])for(const shortAnimation of [false,true])
  for(const school of [null,{id:"wind",name:"架空流派",art:"架空奥義",color:"#fff",mark:"◇"}])
  for(const method of ["hari","kyu","mix"])for(const skipAt of [-1,0,1,n-1]){
    const points=Array.from({length:n},(_,i)=>({name:"架空点"+i,view:i%2?"back":"front",x:60,y:100+i}));
    const chosen=points.map(p=>p.name),methods=Object.fromEntries(chosen.map((p,i)=>[p,method==="mix"?(i%2?"kyu":"hari"):method]));
    let ptr=0,slots=[],effects=[],timers=new Map(),next=0,completed=0,played=[],vibrations=[];
    const useState=initial=>{const i=ptr++;if(!slots[i])slots[i]={v:typeof initial==="function"?initial():initial};return[slots[i].v,v=>{slots[i].v=typeof v==="function"?v(slots[i].v):v}]};
    const useRef=initial=>{const i=ptr++;if(!slots[i])slots[i]={v:{current:initial}};return slots[i].v};
    const useEffect=(fn,deps)=>{const i=ptr++,old=slots[i];if(!old||!deps.every((v,j)=>Object.is(v,old.deps[j]))){effects.push(()=>{old?.cleanup?.();slots[i]={deps,cleanup:fn()}})}};
    const fn=new Function("jsx","useState","useRef","useEffect","window","Modal","portraitPoint","playPoint","vibrate","setTimeout","clearTimeout","Crest","Character","PointEffect","MethodIcon",treatmentHelpers+treatmentBody+"return TreatmentShow;")(
      e.jsx,useState,useRef,useEffect,{matchMedia:()=>({matches:reduced})},()=>null,p=>p,(...args)=>played.push(args),v=>vibrations.push(v),(cb,ms)=>{const k=++next;timers.set(k,{cb,ms});return k},k=>timers.delete(k),()=>null,()=>null,()=>null,()=>null);
    const game={chosen,methods,caseDef:{points,figure:{}},techniqueResult:{active:!!school,school},shortAnimation,resolveTreatment:()=>completed++};
    const render=()=>{ptr=0;effects=[];const node=fn({game});effects.forEach(task=>task());return node};
    let node=render();
    for(let step=0;step<n&&completed===0;step++){
      assert.equal(node.props.className.includes("short-show"),shortAnimation);
      const active=walk(node,x=>x.props["aria-current"]==="step");assert.equal(active.length,1);assert.ok(visible(active[0]).includes(chosen[step]));
      const title=walk(node,x=>x.props.className==="point-title")[0];assert.ok(visible(title).includes(chosen[step]));assert.ok(visible(title).includes(methods[chosen[step]]==="hari"?"鍼":"灸"));
      assert.equal(timers.size,1);const [key,timer]=[...timers][0];assert.equal(timer.ms,shortAnimation?140:reduced?500:step===n-1?900:step===0?(school?960:810):720);
      if(step===skipAt){const button=walk(node,x=>x.type==="button"&&x.props.className==="skip")[0];button.props.onClick();node.props.onCancel();node=render();assert.equal(timers.size,1);assert.ok(!timers.has(key));break;}
      timers.delete(key);timer.cb();node=render();
    }
    assert.ok(node.props.className.includes("ending"));assert.equal(timers.size,1);const [key,timer]=[...timers][0];assert.equal(timer.ms,shortAnimation?0:220);timers.delete(key);timer.cb();assert.equal(completed,1);assert.equal(played.length,skipAt<0?n:skipAt+1);assert.equal(vibrations.length,played.length);slots.forEach(s=>s.cleanup?.());assert.equal(timers.size,0);count++;
  }
  const styles=readFileSync(new URL("commands.css",root),"utf8");assert.match(styles,/\.performance\.short-show \*[^{}]*\{\s*animation: none !important;\s*transition: none !important;/);
  assert.match(styles,/\.performance\.short-show :is\(\.orbit, \.point-spark, \.point-ring\) \{ display: none; \}/);
  console.log("Treatment short-mode and completion timing:",count,"states; static name and point marker, normal timing, skip cleanup.");
}

// Discomfort has one safety-first exit; the accessible button name matches
// the visible label for every adjustment, rather than calling stopping a fine adjustment.
{
  const body=treatmentSource.slice(treatmentSource.indexOf("export function Adjustment")).replace("export function Adjustment","function Adjustment");
  const render=new Function("jsx","Modal","Portrait",treatmentHelpers+body+"return Adjustment;")(e.jsx,()=>null,()=>null);
  const walk=(n,p)=>Array.isArray(n)?n.flatMap(x=>walk(x,p)):n?.props?[...(p(n)?[n]:[]),...walk(n.props.children,p)]:[];
  let states=0;
  for(const count of [3,4,5])for(const method of ["hari","kyu","mixed"])for(const state of ["discomfort","unchanged","improved"])for(const record of [false,true]){
    const points=Array.from({length:count+2},(_,i)=>({name:"架空点"+i,method:"either",effectiveness:2}));
    const methods=points.slice(0,count).map((p,i)=>({name:p.name,method:method==="mixed"?(i%2?"kyu":"hari"):method}));
    const base={points,figure:{},face:"",sex:""};
    const def=record?{...base,feel:{prompt:"架空経過記録",options:[{id:"record",label:"経過を記録する",best:true}]}}:base;
    const response={...cl.assessTreatment(def,methods),state,reaction:"架空の反応"};
    const plan=cl.assessmentAdjustment(def,response,points);
    const actions=[];
    const node=render({game:{adjustmentPlan:plan,treatmentResponse:response,caseDef:def,adjust:o=>actions.push(o)}});
    const buttons=walk(node,x=>x.type==="button");
    const dedup=plan.options.some(o=>o.id===plan.cancel.id);
    assert.equal(buttons.length,plan.options.length+(dedup?0:1));
    plan.options.forEach((option,i)=>{
      assert.equal(buttons[i].props["aria-label"],option.label);
      assert.ok(visible(buttons[i]).includes(option.label));
      assert.equal(buttons[i].props.children[0].props["aria-hidden"],true);
      buttons[i].props.onClick();
    });
    if(!dedup){assert.equal(buttons.at(-1).props["aria-label"],plan.cancel.label);buttons.at(-1).props.onClick();}
    node.props.onCancel();
    assert.deepEqual(actions,[...plan.options,...(dedup?[]:[null]),null]);
    if(state==="discomfort"){
      assert.equal(plan.cancel,plan.options[0]);
      assert.equal(plan.cancel.action,"reassess");assert.equal(plan.cancel.best,true);assert.equal(plan.cancel.point,undefined);
      assert.ok(visible(node).includes("追加せず"));
      assert.equal(buttons.length,1);
    }
    states++;
  }
  console.log("Adjustment labels and safety-first dismissal:",states,"states.");
}

// Render FinalReport with real helpers and a hook stub: provisional selections
// must not be represented as earned treatment or ordering points.
const reportSource=readFileSync(new URL("report.js",root),"utf8");
const reportHelpers=reportSource.slice(reportSource.indexOf("const el ="),reportSource.indexOf("// Replay"));
const reportBody=reportSource.slice(reportSource.indexOf("function FinalReport(props)"));
const [rewards,milestones,reflections,progress]=await Promise.all(["rewards.js","milestones.js","weekly-reflections.mjs","progress.mjs"].map(load));
const renderDeps={...e,...v,...r,...campaign,...rewards,...milestones,...reflections,...progress,useRef:initial=>({current:initial}),useEffect:()=>{}};
const renderFinal=new Function(...Object.keys(renderDeps),reportHelpers+reportBody+"return FinalReport;")(...Object.values(renderDeps));
const planNames=names.slice(0,3);
const reportFixture={caseDef:{...raceCase,points:raceCase.points.map(p=>p.name===planNames[0]?{...p,effectiveness:1}:p)},wrongPicks:[],evidence:[],askedQs:[],pickedExams:[],missingSkillNames:[],unlockedNames:names,
 decisiveCount:0,decisiveNeed:2,points:planNames,methods:Object.fromEntries(planNames.map(n=>[n,"hari"])),pScore:40,ptScore:35,bedBonus:0,hariBoostName:planNames[0],kyuBoostName:null,
 total:75,shortage:false,hearts:3,heartBonus:15,heartEvents:[],interrupted:false,xpBreakdown:{base:15,hidden:0,pattern:0,points:0,pulse:0,book:0,mission:0,advanced:0,total:15},repDelta:0,saved:true,
 orderResult:{state:"match",bonus:3,note:"順序の振り返り"},hypothesisResult:{pattern:"架空の仮説",bonus:3},settlementStatus:"committed"};
const unperformed=visible(renderFinal({...reportFixture,gaveUp:true,deferredDecision:"reassess"}));
assert.match(unperformed,/仮置きした未施術のツボ（3点）/);
assert.match(unperformed,/施術は実施していません/);
assert.match(unperformed,/仮置きした順番（未採点）/);
assert.match(unperformed,/仮説「架空の仮説」（未採点）/);
assert.match(unperformed,/振り返りと獲得した経験値/);
assert.doesNotMatch(unperformed,/道具の効果で評価が上がりました|選んだ順番 \+3点|仮説「架空の仮説」 \+3点/);
assert.match(unperformed,/配穴 0/);
const performed=visible(renderFinal({...reportFixture,gaveUp:false}));
assert.match(performed,/道具の効果で評価が上がりました/);
assert.match(performed,/選んだ順番 \+3点/);
assert.match(performed,/仮説「架空の仮説」 \+3点/);
assert.doesNotMatch(performed,/未施術|未採点/);
const legacyInterrupted=visible(renderFinal({...reportFixture,interrupted:true}));
assert.doesNotMatch(legacyInterrupted,/仮置きした未施術のツボ|未採点|道具の効果で評価が上がりました/);
assert.match(legacyInterrupted,/選んだツボ（施術の有無は未確認）/);
assert.match(legacyInterrupted,/施術の実施は確認できません/);
const interruptedAfterTreatment=visible(renderFinal({...reportFixture,interrupted:true,treatmentResponse:{state:"discomfort",reaction:"架空の不快感"}}));
assert.doesNotMatch(interruptedAfterTreatment,/施術の有無は未確認|施術の実施は確認できません/);
assert.match(interruptedAfterTreatment,/選んだツボを振り返る/);
console.log("Explicitly deferred report does not imply unearned tool, sequence or hypothesis scores.");
// A missing decisive observation must be suggested once, not repeated in
// the expanded tips. A deferral uses safety feedback as its main tip, so
// preserve the first learning suggestion in its separate details section.
{
  const question={id:"fictional-missing",label:"架空の確認項目",relevance:"key"};
  const fixture={...reportFixture,caseDef:{...reportFixture.caseDef,questions:[question],exams:[]},points:[],methods:{},
    askedQs:[],pickedExams:[],shortage:true,missingSkillNames:[],wrongPicks:[]};
  const shortage=visible(renderFinal({...fixture,gaveUp:false}));
  assert.match(shortage,/架空の確認項目.*確認すると、見立ての手がかり/);
  assert.doesNotMatch(shortage,/次は「架空の確認項目」/);
  assert.doesNotMatch(shortage,/ほかの改善点を見る/);
  const defer=visible(renderFinal({...fixture,gaveUp:true,deferredDecision:"reassess"}));
  assert.match(defer,/施術を見送ることもできます/);
  assert.match(defer,/ほかの改善点を見る.*架空の確認項目.*確認すると、見立ての手がかり/);
  const fallback=visible(renderFinal({...fixture,gaveUp:false,shortage:false}));
  assert.match(fallback,/次は「架空の確認項目」/);
  assert.doesNotMatch(fallback,/ほかの改善点を見る/);
}
console.log("Report suggestions avoid repeated missing observations and retain the first learning tip after voluntary deferral.");

const findPortraitMood=node=>Array.isArray(node)?node.map(findPortraitMood).find(v=>v!==undefined):node?.props?.className==="result-face"?node.props.mood:node?.props?findPortraitMood(node.props.children):undefined;
assert.equal(findPortraitMood(renderFinal({...reportFixture,gaveUp:true,deferredDecision:"reassess",total:98})),"neutral");
assert.equal(findPortraitMood(renderFinal({...reportFixture,gaveUp:true,total:98})),"neutral");
assert.equal(findPortraitMood(renderFinal({...reportFixture,interrupted:true,total:90})),"anxiety");
assert.equal(findPortraitMood(renderFinal({...reportFixture,gaveUp:false,total:75})),"joy");
assert.equal(findPortraitMood(renderFinal({...reportFixture,gaveUp:false,total:59})),"neutral");
console.log("Unperformed, interrupted and completed report portraits reflect outcomes instead of provisional scores.");


// The reversed pair remains free and the intended corrected attempt still works.
const pairedVisit=Array.from({length:100},(_,i)=>e.storyFor(i+1)).find(x=>x.companion&&!x.trial);
assert.ok(pairedVisit);
const pairedCase=v.visitCase(pairedVisit,{...story,currentDay:pairedVisit.day},null);
assert.ok(pairedCase.companion);
const pairedRun=mount({...practiceProps,caseDef:pairedCase,sessionEncounterId:"pair-race",restoredCheckpoint:{state:{phase:"pattern",hearts:3,spirit:100,slots:{main:pairedCase.companion,other:pairedCase.correctPattern,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await pairedRun.render();assert.equal(pairedRun.g.canSubmit,true);
await pairedRun.act(g=>{g.submit();g.submit()});
assert.equal(pairedRun.g.spirit,100);assert.equal(pairedRun.g.hearts,3);
assert.equal(pairedRun.g.cutIn.kind,"hidden");await pairedRun.cut();
await pairedRun.act(g=>g.setSlots({main:pairedCase.correctPattern,other:pairedCase.companion,active:"main"}));
await pairedRun.act(g=>g.submit());await pairedRun.cut();
assert.equal(pairedRun.g.accepted,pairedCase.correctPattern);
const strictCase={...raceCase,strictDecisive:true,decisiveNeed:2};
const strictRun=mount({...practiceProps,caseDef:strictCase,sessionEncounterId:"strict-race",restoredCheckpoint:{state:{phase:"pattern",hearts:3,spirit:100,slots:{main:strictCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await strictRun.render();assert.equal(strictRun.g.shortage,true);
await strictRun.act(g=>{g.submit();g.submit()});
assert.equal(strictRun.g.shortages,1);assert.equal(strictRun.g.hearts,2);assert.equal(strictRun.g.spirit,100-e.actionCost);await strictRun.cut();
await strictRun.act(g=>{g.endPattern();g.submit()});
assert.equal(strictRun.g.gaveUp,true);assert.equal(strictRun.g.spirit,100-e.actionCost);
const safeVisit=Array.from({length:180},(_,i)=>e.storyFor(i+1)).map(x=>v.visitCase(x,{...story,currentDay:x.day},null)).find(x=>cl.clinicalCase(x).safetyCue);
assert.ok(safeVisit);
const safeRun=mount({...practiceProps,caseDef:safeVisit,sessionEncounterId:"safety-race",restoredCheckpoint:{state:readyState}});
await safeRun.render();await safeRun.act(g=>g.setReviewPlan(true));
await safeRun.act(g=>{g.treat(false);g.defer("reassess");g.defer(g.caseDef.safetyCue.action);g.defer(g.caseDef.safetyCue.action)});
assert.equal(safeRun.g.gaveUp,true);assert.equal(safeRun.g.treating,false);assert.equal(safeRun.g.spirit,100);
assert.equal(safeRun.g.deferredDecision,safeRun.g.caseDef.safetyCue.action);
const pointsRun=mount({...practiceProps,sessionEncounterId:"point-race",restoredCheckpoint:{state:{...readyState,chosen:names.slice(0,4),methods:Object.fromEntries(names.slice(0,4).map(n=>[n,"hari"]))}}});
await pointsRun.render();
assert.ok(names.length===5);
const extra=pointsRun.g.caseDef.points.find(p=>e.unlocked(p.name,level)&&!names.includes(p.name));
const fifth=pointsRun.g.caseDef.points.find(p=>p.name===names[4]);
await pointsRun.act(g=>{g.pickPoint(fifth);if(extra)g.pickPoint(extra)});
assert.equal(pointsRun.g.pendingPoint,fifth.name);
const staleMethod=pointsRun.g.pickMethod,staleCancelPoint=pointsRun.g.cancelPoint;
await pointsRun.act(g=>{g.pickMethod("invalid");g.pickMethod("kyu");g.pickMethod("hari");g.removePoint()});
assert.equal(pointsRun.g.chosen.length,5);assert.equal(pointsRun.g.methods[fifth.name],"kyu");assert.equal(pointsRun.g.pendingPoint,null);
if(extra){await pointsRun.act(g=>g.pickPoint(extra));assert.equal(pointsRun.g.pendingPoint,null)}
const firstPoint=pointsRun.g.caseDef.points.find(p=>p.name===names[0]);
await pointsRun.act(g=>g.pickPoint(firstPoint));await pointsRun.act(()=>{staleMethod("hari");staleCancelPoint()});
assert.equal(pointsRun.g.pendingPoint,firstPoint.name);
await pointsRun.act(g=>{g.removePoint();g.pickMethod("kyu")});
assert.equal(pointsRun.g.chosen.length,4);assert.ok(!pointsRun.g.methods[firstPoint.name]);
if(extra){await pointsRun.act(g=>g.pickPoint(extra));await pointsRun.act(g=>g.pickMethod("hari"));assert.equal(pointsRun.g.chosen.length,5)}
console.log("Pair retry, strict shortage, safety deferral, and point selection session/capacity checks passed.");
// A modal opening must synchronously block stale background callbacks, including
// ones whose closures were created before React committed the modal.
const cross=mount({...practiceProps,sessionEncounterId:"exam-cross",restoredCheckpoint:{state:{phase:"exam",spirit:100,hearts:3}}});
await cross.render();
const crossExam=cross.g.caseDef.exams.find(x=>e.examKind(x)==="tongue"||e.examKind(x)==="abdomen");
const crossChart=cross.g.caseDef.chart[0],crossQuestion=cross.g.caseDef.questions[0];
assert.ok(crossExam&&crossChart&&crossQuestion);
const cost=cross.g.costOf(crossExam);
await cross.act(g=>g.setRecordOpen(true));
const staleChart=cross.g.readChart,staleMove=cross.g.moveTo,staleAsk=cross.g.ask;
await cross.act(g=>{g.examine(crossExam);g.readChart(crossChart);g.moveTo("pattern");g.ask(crossQuestion)});
assert.equal(cross.g.spirit,100-cost);assert.equal(cross.g.phase,"exam");
assert.deepEqual(cross.g.viewed,[]);assert.deepEqual(cross.g.asked,[]);
await cross.act(g=>{staleChart(crossChart);staleMove("pattern");staleAsk(crossQuestion);g.cancelExam();g.readChart(crossChart)});
assert.equal(cross.g.spirit,100);assert.deepEqual(cross.g.viewed,[]);assert.equal(cross.g.phase,"exam");
await cross.act(g=>g.setRecordOpen(true));
await cross.act(g=>g.readChart(crossChart));await cross.cut();
await cross.act(g=>g.setRecordOpen(false));
assert.equal(cross.g.spirit,100-e.actionCost);assert.deepEqual(cross.g.viewed,[crossChart.id]);
await cross.act(g=>g.moveTo("pattern"));await cross.cut();
assert.equal(cross.g.phase,"pattern");assert.equal(cross.g.spirit,100-2*e.actionCost);
console.log("Examination modal cross-handler admission and exact cancellation cost passed.");
// Defense in depth: independent accounting during the modal must not be
// refunded. Direct spend is a fixture-only invocation, not a UI action.
const debit=mount({...practiceProps,sessionEncounterId:"exact-debit",restoredCheckpoint:{state:{phase:"exam",spirit:100,hearts:3}}});
await debit.render();await debit.act(g=>g.examine(crossExam));
await debit.act(g=>{g.spend("fixture separate cost");g.cancelExam()});
assert.equal(debit.g.spirit,100-e.actionCost);assert.deepEqual(debit.g.paid,[]);
await debit.act(g=>g.setRecordOpen(true));
const visual=debit.g.caseDef.exams.find(x=>e.examKind(x)==="visual");
if(visual){const before=debit.g.spirit;
 await debit.act(g=>{g.examine(visual);g.moveTo("pattern");g.readChart(crossChart)});
 assert.equal(debit.g.phase,"exam");assert.deepEqual(debit.g.viewed,[]);
 await debit.act(g=>{g.cancelInspection();g.cancelInspection();g.readChart(crossChart)});
 assert.equal(debit.g.spirit,before);assert.deepEqual(debit.g.paid,[]);assert.deepEqual(debit.g.viewed,[]);
}

// Retained treatment entry navigation must not dismiss a method picker.
const pointNav=mount({...practiceProps,sessionEncounterId:"point-nav-modal",restoredCheckpoint:{state:{...readyState,chosen:names.slice(0,3),methods:Object.fromEntries(names.slice(0,3).map(n=>[n,"hari"]))}}});
await pointNav.render();
const oldEntry=pointNav.g.moveTo, navPoint=pointNav.g.caseDef.points.find(p=>p.name===names[3]);
assert.ok(navPoint);
await pointNav.act(g=>{g.pickPoint(navPoint);oldEntry("treatment")});
assert.equal(pointNav.g.pendingPoint,navPoint.name);
await pointNav.act(g=>{oldEntry("treatment")});
assert.equal(pointNav.g.pendingPoint,navPoint.name);
await pointNav.act(g=>g.pickMethod("kyu"));
assert.equal(pointNav.g.methods[navPoint.name],"kyu");
assert.equal(pointNav.g.pendingPoint,null);
console.log("Method picker rejects stale treatment navigation and preserves method selection.");

// A first practice question may be queued in the same render as leaving.
// The exit decision must use the already-recorded visit, not just old state.
const leaveRace=mount({...practiceProps,sessionEncounterId:"practice-first-question-exit",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await leaveRace.render();
const firstQuestion=leaveRace.g.caseDef.questions.find(q=>!leaveRace.g.caseDef.hiddenIds.includes(q.id)&&q.id!==leaveRace.g.caseDef.shakeEvent?.triggerQuestionId);
assert.ok(firstQuestion);
await leaveRace.act(g=>{g.ask(firstQuestion);g.leave()});
assert.deepEqual(leaveRace.g.asked,[firstQuestion.id]);
assert.equal(leaveRace.exits,0);
assert.equal(leaveRace.g.confirmLeave,true);
await leaveRace.act(g=>g.cancelLeave());
assert.equal(leaveRace.g.confirmLeave,false);
assert.deepEqual(leaveRace.g.asked,[firstQuestion.id]);
console.log("First practice question is retained by the leave confirmation.");
const chartLeaveRace=mount({...practiceProps,sessionEncounterId:"practice-first-chart-exit",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await chartLeaveRace.render();
const firstChart=chartLeaveRace.g.caseDef.chart.find(c=>!c.clueTitle);
assert.ok(firstChart);
await chartLeaveRace.act(g=>g.setRecordOpen(true));
await chartLeaveRace.act(g=>{g.readChart(firstChart);g.setRecordOpen(false);g.leave()});
assert.deepEqual(chartLeaveRace.g.viewed,[firstChart.id]);
assert.equal(chartLeaveRace.exits,0);
assert.equal(chartLeaveRace.g.confirmLeave,true);
await chartLeaveRace.act(g=>g.exitWithoutSave());
assert.equal(chartLeaveRace.exits,1);
const emptyLeave=mount({...practiceProps,sessionEncounterId:"practice-empty-exit",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await emptyLeave.render();await emptyLeave.act(g=>g.leave());
assert.equal(emptyLeave.exits,1);assert.equal(emptyLeave.g.confirmLeave,false);
console.log("First chart visit requires leave confirmation; untouched practice can exit directly.");

// A first observation can be recorded before the next render. A retained
// pre-modal exit callback must not discard it, and a retained observation
// callback must not exceed the now-full limit.
const firstObservation=mount({...practiceProps,sessionEncounterId:"practice-first-observation-exit",restoredCheckpoint:{state:{phase:"exam",spirit:100,hearts:3}}});
await firstObservation.render();
const observation=firstObservation.g.caseDef.exams.find(item=>
  ["tongue","abdomen"].includes(e.examKind(item)) && spots.spotZoneIds(e.examKind(item),firstObservation.g.caseDef).length>1);
assert.ok(observation);
const firstZone=spots.spotZoneIds(e.examKind(observation),firstObservation.g.caseDef).slice(0,1);
const staleLeaveBeforeObservation=firstObservation.g.leave;
await firstObservation.act(g=>g.examine(observation));
await firstObservation.act(g=>{g.finishExam(firstZone);staleLeaveBeforeObservation()});
assert.deepEqual(firstObservation.g.examined,[observation.id]);
assert.equal(firstObservation.exits,0);
assert.equal(firstObservation.g.confirmLeave,true);
await firstObservation.act(g=>g.cancelLeave());
assert.deepEqual(firstObservation.g.examined,[observation.id]);
assert.deepEqual(firstObservation.g.spotSeen[observation.id],firstZone);

const remainingExams=firstObservation.g.caseDef.exams.filter(item=>item.id!==observation.id);
const seededExams=remainingExams.slice(0,firstObservation.g.caseDef.examLimit-1).map(x=>x.id);
const beyondLimit=remainingExams.find(x=>!seededExams.includes(x.id));
assert.ok(beyondLimit);
const fullObservation=mount({...practiceProps,sessionEncounterId:"observation-limit-race",restoredCheckpoint:{state:{phase:"exam",spirit:100,hearts:3,examined:seededExams}}});
await fullObservation.render();
const staleExamine=fullObservation.g.examine;
await fullObservation.act(g=>g.examine(observation));
const afterCost=fullObservation.g.spirit;
await fullObservation.act(g=>{g.finishExam(firstZone);staleExamine(beyondLimit)});
assert.equal(fullObservation.g.examined.length,fullObservation.g.caseDef.examLimit);
assert.equal(fullObservation.g.spirit,afterCost);
assert.equal(fullObservation.g.exam,null);
assert.equal(fullObservation.g.inspection,null);
await fullObservation.act(g=>g.examine(observation));
assert.equal(fullObservation.g.exam.id,observation.id);
assert.equal(fullObservation.g.spirit,afterCost);
await fullObservation.act(g=>g.cancelExam());
assert.equal(fullObservation.g.spirit,afterCost);
console.log("Observation results synchronously protect unsaved progress and the examination limit.");

// Moving to another stage retires its old action controls immediately, even
// before React commits the newly selected stage.
const stageRace=mount({...practiceProps,sessionEncounterId:"navigation-stage-race",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await stageRace.render();
const oldQuestion=stageRace.g.ask;
await stageRace.act(g=>{g.moveTo("exam");oldQuestion(firstQuestion)});
assert.equal(stageRace.g.phase,"exam");
assert.deepEqual(stageRace.g.asked,[]);
assert.equal(stageRace.g.spirit,100-e.actionCost);
await stageRace.act(()=>oldQuestion(firstQuestion));
assert.deepEqual(stageRace.g.asked,[]);
const oldObservation=stageRace.g.examine;
await stageRace.act(g=>{g.moveTo("interview");oldObservation(observation)});
assert.equal(stageRace.g.phase,"interview");
assert.equal(stageRace.g.exam,null);
assert.equal(stageRace.g.spirit,100-e.actionCost);
await stageRace.act(g=>g.ask(firstQuestion));await stageRace.cut();
assert.deepEqual(stageRace.g.asked,[firstQuestion.id]);
console.log("Navigation retires obsolete interview and observation controls without charging spirit.");
const pressQuestion=raceCase.questions.find(q=>q.press&&!q.requiresSkill);
assert.ok(pressQuestion);
const probeRace=mount({...practiceProps,sessionEncounterId:"navigation-probe-race",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3,asked:[pressQuestion.id]}}});
await probeRace.render();
const oldProbe=probeRace.g.probe;
await probeRace.act(g=>{g.moveTo("exam");oldProbe(pressQuestion)});
assert.deepEqual(probeRace.g.followups,[]);
await probeRace.act(()=>oldProbe(pressQuestion));
assert.deepEqual(probeRace.g.followups,[]);
await probeRace.act(g=>g.moveTo("interview"));
await probeRace.act(g=>g.probe(pressQuestion));await probeRace.cut();
assert.deepEqual(probeRace.g.followups,[pressQuestion.id]);

// Returning from diagnosis to gather observations must retire the previous
// proposal actions immediately. A queued submit may otherwise accept a
// diagnosis and advance to treatment while the player is still observing.
const proposalNav=mount({...practiceProps,sessionEncounterId:"proposal-navigation-race",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await proposalNav.render();
assert.equal(proposalNav.g.canSubmit,true);
const oldProposal=proposalNav.g;
await proposalNav.act(g=>{g.moveTo("exam");oldProposal.submit()});
assert.equal(proposalNav.g.phase,"exam");
assert.equal(proposalNav.g.accepted,null);
assert.equal(proposalNav.g.spirit,100-e.actionCost);
await proposalNav.act(()=>{oldProposal.selectCandidate(wrongPattern);oldProposal.setEvidence([]);oldProposal.setHypothesis({pattern:hypothesisWrong,confidence:1});oldProposal.confirmProposal();oldProposal.submit()});
assert.equal(proposalNav.g.candidate,raceCase.correctPattern);
assert.deepEqual(proposalNav.g.evidence,["fixture-a","fixture-b"]);
assert.equal(proposalNav.g.hypothesis,null);
assert.equal(proposalNav.g.confirmed,false);
assert.equal(proposalNav.g.spirit,100-e.actionCost);
await proposalNav.act(g=>g.moveTo("pattern"));await proposalNav.cut();
await proposalNav.act(g=>g.setEvidence(["fixture-a","fixture-b"]));
await proposalNav.act(g=>g.submit());await proposalNav.cut();
assert.equal(proposalNav.g.accepted,raceCase.correctPattern);
assert.equal(proposalNav.g.phase,"treatment");
console.log("Navigation retires diagnosis submission, hypothesis and evidence edits until the player returns.");

// Navigation itself must retire with its source screen. A retained earlier
// stage button may otherwise jump backward or debit an unintended move.
const navigationRace=mount({...practiceProps,sessionEncounterId:"obsolete-navigation-button",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3,asked:[firstQuestion.id]}}});
await navigationRace.render();
const obsoleteNavigation=navigationRace.g.moveTo;
await navigationRace.act(g=>g.moveTo("exam"));
await navigationRace.act(g=>g.moveTo("pattern"));await navigationRace.cut();
const navigationSpirit=navigationRace.g.spirit;
await navigationRace.act(()=>obsoleteNavigation("exam"));
assert.equal(navigationRace.g.phase,"pattern");
assert.equal(navigationRace.g.spirit,navigationSpirit);
await navigationRace.act(g=>{g.moveTo("exam");g.moveTo("interview")});
assert.equal(navigationRace.g.phase,"exam");
await navigationRace.act(g=>g.moveTo("interview"));
assert.equal(navigationRace.g.phase,"interview");
console.log("Obsolete navigation controls do not change the current stage.");

// A changed candidate or evidence must invalidate a submission computed from
// the previous render, both in the commit gap and if the callback survives it.
const editRace=mount({...practiceProps,sessionEncounterId:"proposal-edit-before-submit",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await editRace.render();
const submitBeforeEdit=editRace.g.submit, confirmBeforeEdit=editRace.g.confirmProposal;
await editRace.act(g=>{g.selectCandidate(hypothesisWrong);submitBeforeEdit()});
assert.equal(editRace.g.accepted,null);
assert.equal(editRace.g.hearts,3);
assert.equal(editRace.g.spirit,100);
assert.equal(editRace.g.candidate,hypothesisWrong);
await editRace.act(()=>{confirmBeforeEdit();submitBeforeEdit()});
assert.equal(editRace.g.confirmed,false);
assert.equal(editRace.g.accepted,null);
await editRace.act(g=>g.selectCandidate(raceCase.correctPattern));
const submitBeforeEvidence=editRace.g.submit;
await editRace.act(g=>{g.setEvidence([]);submitBeforeEvidence()});
assert.equal(editRace.g.accepted,null);
assert.deepEqual(editRace.g.evidence,[]);
await editRace.act(g=>g.setEvidence(["fixture-a","fixture-b"]));
await editRace.act(g=>g.setConfidence(g.confidence)); // no-op selection must not block future submission
await editRace.act(g=>g.submit());await editRace.cut();
assert.equal(editRace.g.accepted,raceCase.correctPattern);
assert.equal(editRace.g.phase,"treatment");
console.log("Candidate and evidence changes invalidate obsolete proposal submission controls.");

// A closed drawer must not accept its queued chart action.
const drawerRace=mount({...practiceProps,sessionEncounterId:"closed-chart-drawer",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await drawerRace.render();
await drawerRace.act(g=>g.setRecordOpen(true));
const drawerChart=drawerRace.g.caseDef.chart.find(c=>!c.clueTitle);
assert.ok(drawerChart);
const oldDrawerRead=drawerRace.g.readChart;
await drawerRace.act(g=>{g.setRecordOpen(false);oldDrawerRead(drawerChart)});
assert.deepEqual(drawerRace.g.viewed,[]);
assert.equal(drawerRace.g.spirit,100);
await drawerRace.act(g=>g.setRecordOpen(true));
await drawerRace.act(()=>oldDrawerRead(drawerChart));
assert.deepEqual(drawerRace.g.viewed,[]);
const beforeTab=drawerRace.g.readChart;
await drawerRace.act(g=>{g.setRecordTab("log");beforeTab(drawerChart)});
assert.deepEqual(drawerRace.g.viewed,[]);
await drawerRace.act(g=>g.setRecordTab("chart"));
await drawerRace.act(()=>beforeTab(drawerChart));
assert.deepEqual(drawerRace.g.viewed,[]);
await drawerRace.act(g=>g.readChart(drawerChart));
assert.deepEqual(drawerRace.g.viewed,[drawerChart.id]);
assert.equal(drawerRace.g.spirit,100-e.actionCost);
console.log("Closed and reopened chart drawers reject obsolete chart callbacks.");

// The time-sensitive follow-up banner is retired as soon as another question
// is asked. A queued click must not consume a follow-up or award stale timing.
const cueCase=e.cases.find(c=>c.id==="case-1-kisho");
const cueQuestion=cueCase.questions.find(q=>q.id==="q6");
const nextQuestion=cueCase.questions.find(q=>q.id!=="q6"&&!q.requiresSkill&&!q.press);
assert.ok(cueQuestion?.press?.cue&&cueQuestion.press.bonusAnswer&&nextQuestion);
const cueProps={...practiceProps,caseDef:cueCase,sessionEncounterId:"followup-cue-race",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3,asked:[cueQuestion.id],cue:cueQuestion.id}}};
const cueRace=mount(cueProps);
await cueRace.render();
const obsoleteProbe=cueRace.g.probe;
await cueRace.act(g=>g.setRecordOpen(true));
await cueRace.act(g=>g.setRecordOpen(false));
await cueRace.act(g=>{g.ask(nextQuestion);obsoleteProbe(cueQuestion)});
await cueRace.cut();
assert.equal(cueRace.g.cue,null);
assert.deepEqual(cueRace.g.followups,[]);
assert.deepEqual(cueRace.g.timed,[]);
await cueRace.act(()=>obsoleteProbe(cueQuestion));
assert.deepEqual(cueRace.g.followups,[]);
await cueRace.act(g=>g.probe(cueQuestion));await cueRace.cut();
assert.deepEqual(cueRace.g.followups,[cueQuestion.id]);
assert.deepEqual(cueRace.g.timed,[]);
const liveCue=mount({...cueProps,sessionEncounterId:"followup-cue-live"});
await liveCue.render();
await liveCue.act(g=>g.probe(cueQuestion));await liveCue.cut();
assert.deepEqual(liveCue.g.followups,[cueQuestion.id]);
assert.deepEqual(liveCue.g.timed,[cueQuestion.id]);
console.log("Obsolete follow-up cue callbacks do not consume the current follow-up or earn timing bonuses.");

// A queued map selection from before a picker was opened must be retired
// after that picker closes, even though both renders have a null session.
const pickerRace=mount({...practiceProps,sessionEncounterId:"retired-map-selection",restoredCheckpoint:{state:{...readyState,chosen:names.slice(0,3),methods:Object.fromEntries(names.slice(0,3).map(n=>[n,"hari"]))}}});
await pickerRace.render();
const mapA=pickerRace.g.caseDef.points.find(p=>p.name===names[0]);
const mapB=pickerRace.g.caseDef.points.find(p=>p.name===names[1]);
const oldMapPick=pickerRace.g.pickPoint;
await pickerRace.act(g=>g.pickPoint(mapA));
await pickerRace.act(g=>g.cancelPoint());
assert.equal(pickerRace.g.pendingPoint,null);
await pickerRace.act(()=>oldMapPick(mapB));
assert.equal(pickerRace.g.pendingPoint,null);
assert.deepEqual(pickerRace.g.chosen,names.slice(0,3));
await pickerRace.act(g=>g.pickPoint(mapB));
assert.equal(pickerRace.g.pendingPoint,mapB.name);
await pickerRace.act(g=>g.pickMethod("kyu"));
assert.equal(pickerRace.g.methods[mapB.name],"kyu");
assert.equal(pickerRace.g.pendingPoint,null);
console.log("Cancelled point picker retires obsolete map selection while preserving a fresh selection.");

// A prior observation button must retire when the observation modal opens
// and closes, even if the recorded findings have not changed.
const cancelObservationRace=mount({...practiceProps,sessionEncounterId:"retired-observation-selection",restoredCheckpoint:{state:{phase:"exam",spirit:100,hearts:3}}});
await cancelObservationRace.render();
const obsoleteExamine=cancelObservationRace.g.examine;
await cancelObservationRace.act(g=>g.examine(observation));
assert.equal(cancelObservationRace.g.exam.id,observation.id);
await cancelObservationRace.act(g=>g.cancelExam());
assert.equal(cancelObservationRace.g.exam,null);
assert.equal(cancelObservationRace.g.spirit,100);
await cancelObservationRace.act(()=>obsoleteExamine(observation));
assert.equal(cancelObservationRace.g.exam,null);
assert.equal(cancelObservationRace.g.spirit,100);
await cancelObservationRace.act(g=>g.examine(observation));
assert.equal(cancelObservationRace.g.exam.id,observation.id);
assert.equal(cancelObservationRace.g.spirit,100-cancelObservationRace.g.costOf(observation));
await cancelObservationRace.act(g=>g.cancelExam());
assert.equal(cancelObservationRace.g.spirit,100);
console.log("Cancelled observation rejects obsolete buttons and allows a fresh observation.");
const visualObservation=cancelObservationRace.g.caseDef.exams.find(item=>e.examKind(item)==="visual");
assert.ok(visualObservation);
const obsoleteVisual=cancelObservationRace.g.examine;
await cancelObservationRace.act(g=>g.examine(visualObservation));
assert.equal(cancelObservationRace.g.inspection.id,visualObservation.id);
await cancelObservationRace.act(g=>g.cancelInspection());
assert.equal(cancelObservationRace.g.inspection,null);
await cancelObservationRace.act(()=>obsoleteVisual(observation));
assert.equal(cancelObservationRace.g.exam,null);
assert.equal(cancelObservationRace.g.inspection,null);
assert.equal(cancelObservationRace.g.spirit,100);
assert.deepEqual(cancelObservationRace.g.paid,[]);
await cancelObservationRace.act(g=>g.examine(visualObservation));
assert.equal(cancelObservationRace.g.inspection.id,visualObservation.id);
await cancelObservationRace.act(g=>g.cancelInspection());
assert.equal(cancelObservationRace.g.spirit,100);
console.log("Cancelled visual observation rejects obsolete list selection as well.");

// Cancelling a treatment confirmation retires its originating opener as well.
// A queued double tap must not reopen the dialog after the player dismisses it.
const reviewOpenRace=mount({...practiceProps,sessionEncounterId:"retired-review-opening",restoredCheckpoint:{state:readyState}});
await reviewOpenRace.render();
const oldReviewOpen=reviewOpenRace.g.setReviewPlan;
await reviewOpenRace.act(g=>g.setReviewPlan(true));
assert.equal(reviewOpenRace.g.reviewPlan,true);
await reviewOpenRace.act(g=>g.setReviewPlan(false));
assert.equal(reviewOpenRace.g.reviewPlan,false);
await reviewOpenRace.act(()=>oldReviewOpen(true));
assert.equal(reviewOpenRace.g.reviewPlan,false);
assert.equal(reviewOpenRace.g.spirit,100);
assert.equal(reviewOpenRace.g.treating,false);
await reviewOpenRace.act(g=>g.setReviewPlan(true));
assert.equal(reviewOpenRace.g.reviewPlan,true);
await reviewOpenRace.act(g=>g.setReviewPlan(false));
assert.equal(reviewOpenRace.g.reviewPlan,false);
console.log("Cancelled treatment review rejects obsolete opening controls and allows a fresh review.");

// A queued confirmation opener must retire when the player opens and closes
// a point picker, even when neither the selected names nor methods changed.
const pickerReviewRace=mount({...practiceProps,sessionEncounterId:"review-before-point-edit",restoredCheckpoint:{state:readyState}});
await pickerReviewRace.render();
const reviewBeforePicker=pickerReviewRace.g.setReviewPlan;
const pointBeforeReview=pickerReviewRace.g.caseDef.points.find(p=>p.name===names[0]);
await pickerReviewRace.act(g=>g.pickPoint(pointBeforeReview));
await pickerReviewRace.act(g=>g.cancelPoint());
await pickerReviewRace.act(()=>reviewBeforePicker(true));
assert.equal(pickerReviewRace.g.reviewPlan,false);
assert.equal(pickerReviewRace.g.spirit,100);
assert.deepEqual(pickerReviewRace.g.chosen,names.slice(0,3));
await pickerReviewRace.act(g=>g.setReviewPlan(true));
assert.equal(pickerReviewRace.g.reviewPlan,true);
await pickerReviewRace.act(g=>g.setReviewPlan(false));
assert.equal(pickerReviewRace.g.reviewPlan,false);
console.log("Point picker retires old treatment review controls without changing the treatment plan.");
// Conversely, a queued map action from before confirmation must not open
// a point picker after that confirmation has been dismissed.
const mapBeforeReview=pickerReviewRace.g.pickPoint;
await pickerReviewRace.act(g=>g.setReviewPlan(true));
await pickerReviewRace.act(g=>g.setReviewPlan(false));
await pickerReviewRace.act(()=>mapBeforeReview(pointBeforeReview));
assert.equal(pickerReviewRace.g.pendingPoint,null);
assert.equal(pickerReviewRace.g.spirit,100);
await pickerReviewRace.act(g=>g.pickPoint(pointBeforeReview));
assert.equal(pickerReviewRace.g.pendingPoint,pointBeforeReview.name);
await pickerReviewRace.act(g=>g.cancelPoint());
assert.equal(pickerReviewRace.g.pendingPoint,null);
console.log("Cancelled treatment review retires the old map controls and allows a fresh selection.");

// The previous-plan shortcut must not restore the previous selection after
// the player has entered and cancelled a point picker or removed a choice.
const priorRaceVisit={previous:{day:1,caseId:raceCase.id,complaint:"架空の症例",result:"gave-up",clinicalOutcome:"deferred",selected:names.slice(0,3).map(n=>n+"（鍼）")},comparison:{status:"経過",concern:"確認"},subject:"今日の訴え"};
const priorRestoreRace=mount({...practiceProps,caseDef:{...raceCase,visit:priorRaceVisit},sessionEncounterId:"retired-prior-plan",restoredCheckpoint:{state:{...readyState,chosen:[],methods:{}}}});
await priorRestoreRace.render();
const oldPriorRestore=priorRestoreRace.g.restorePriorPlan;
const priorRacePoint=priorRestoreRace.g.caseDef.points.find(p=>p.name===names[0]);
await priorRestoreRace.act(g=>g.pickPoint(priorRacePoint));
await priorRestoreRace.act(g=>g.cancelPoint());
await priorRestoreRace.act(()=>oldPriorRestore());
assert.deepEqual(priorRestoreRace.g.chosen,[]);
assert.deepEqual(priorRestoreRace.g.methods,{});
assert.equal(priorRestoreRace.g.spirit,100);
const priorBeforeEdit=priorRestoreRace.g.restorePriorPlan;
await priorRestoreRace.act(g=>g.pickPoint(priorRacePoint));
await priorRestoreRace.act(g=>g.pickMethod("kyu"));
await priorRestoreRace.act(g=>g.pickPoint(priorRacePoint));
await priorRestoreRace.act(g=>g.removePoint());
await priorRestoreRace.act(()=>priorBeforeEdit());
assert.deepEqual(priorRestoreRace.g.chosen,[]);
assert.deepEqual(priorRestoreRace.g.methods,{});
await priorRestoreRace.act(g=>g.restorePriorPlan());
assert.deepEqual(priorRestoreRace.g.chosen,names.slice(0,3));
assert.equal(priorRestoreRace.g.methods[names[0]],"hari");
assert.equal(priorRestoreRace.g.spirit,100);
assert.equal(priorRestoreRace.g.treating,false);
console.log("Previous plan shortcut rejects obsolete callbacks after point picker cancellation or removal; fresh explicit reuse remains available.");

// A queued treatment deferral must not end the encounter after the player
// has opened and cancelled a different modal or edited the selection.
const deferRace=mount({...practiceProps,sessionEncounterId:"defer-before-picker",restoredCheckpoint:{state:readyState}});
await deferRace.render();
const deferBeforePicker=deferRace.g.defer;
const deferRacePoint=deferRace.g.caseDef.points.find(p=>p.name===names[0]);
await deferRace.act(g=>g.pickPoint(deferRacePoint));
await deferRace.act(g=>g.cancelPoint());
await deferRace.act(()=>deferBeforePicker("reassess"));
assert.equal(deferRace.g.phase,"treatment");
assert.equal(deferRace.g.gaveUp,false);
assert.equal(deferRace.g.spirit,100);
assert.deepEqual(deferRace.g.chosen,names.slice(0,3));
const deferBeforeReview=deferRace.g.defer;
await deferRace.act(g=>g.setReviewPlan(true));
await deferRace.act(g=>g.setReviewPlan(false));
await deferRace.act(()=>deferBeforeReview("reassess"));
assert.equal(deferRace.g.phase,"treatment");
assert.equal(deferRace.g.gaveUp,false);
await deferRace.act(g=>g.defer("reassess"));
assert.equal(deferRace.g.phase,"result");
assert.equal(deferRace.g.gaveUp,true);
assert.equal(deferRace.g.deferredDecision,"reassess");
assert.equal(deferRace.g.spirit,100);
assert.equal(deferRace.g.treating,false);
console.log("Obsolete deferral callbacks cannot end a session after a cancelled picker or review.");

// After returning to the interview and collecting the missing evidence,
// an outdated "end diagnosis" control must not abandon the encounter.
const staleEndRun=mount({...practiceProps,caseDef:cueCase,sessionEncounterId:"end-before-new-evidence",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3}}});
await staleEndRun.render();
assert.ok(staleEndRun.g.clues.length<2);
const endBeforeEvidence=staleEndRun.g.endPattern;
await staleEndRun.act(g=>g.moveTo("interview"));
const newEvidenceQs=staleEndRun.g.caseDef.questions.filter(q=>!q.requiresSkill&&q.relevance!=="low").slice(0,2);
assert.equal(newEvidenceQs.length,2);
for(const q of newEvidenceQs){await staleEndRun.act(g=>g.ask(q));await staleEndRun.cut();}
await staleEndRun.act(g=>g.moveTo("pattern"));
assert.ok(staleEndRun.g.clues.length>=2);
assert.equal(staleEndRun.g.shortages,0);
const beforeOldEnd=staleEndRun.g.spirit;
await staleEndRun.act(()=>endBeforeEvidence());
assert.equal(staleEndRun.g.phase,"pattern");
assert.equal(staleEndRun.g.gaveUp,false);
assert.equal(staleEndRun.g.spirit,beforeOldEnd);
console.log("Returning with newly acquired evidence retires the previous diagnosis abandonment control.");
const freshEndRun=mount({...practiceProps,caseDef:cueCase,sessionEncounterId:"end-fresh-after-return",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3}}});
await freshEndRun.render();
const oldEndWithNoEvidence=freshEndRun.g.endPattern;
await freshEndRun.act(g=>g.moveTo("interview"));
await freshEndRun.act(g=>g.moveTo("pattern"));
assert.ok(freshEndRun.g.clues.length<2);
await freshEndRun.act(()=>oldEndWithNoEvidence());
assert.equal(freshEndRun.g.phase,"pattern");
assert.equal(freshEndRun.g.gaveUp,false);
await freshEndRun.act(g=>g.endPattern());
assert.equal(freshEndRun.g.phase,"result");
assert.equal(freshEndRun.g.gaveUp,true);
assert.equal(freshEndRun.g.treating,false);
console.log("A fresh diagnosis abandonment remains available when evidence is still missing.");

// Revisiting an interview, observation or diagnosis screen must not revive
// the callbacks from the previous visit to that same phase.
const revisitRun=mount({...practiceProps,sessionEncounterId:"revisited-stage-controls",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3,asked:[pressQuestion.id]}}});
await revisitRun.render();
const revisitFirstInterview=revisitRun.g;
const revisitNewQuestion=revisitRun.g.caseDef.questions.find(q=>q.id!==pressQuestion.id&&!q.requiresSkill);
assert.ok(revisitNewQuestion);
await revisitRun.act(g=>g.moveTo("exam"));
const revisitFirstObservation=revisitRun.g;
await revisitRun.act(g=>g.moveTo("interview"));
let revisitSpirit=revisitRun.g.spirit;
await revisitRun.act(()=>revisitFirstInterview.ask(revisitNewQuestion));
assert.deepEqual(revisitRun.g.asked,[pressQuestion.id]);
await revisitRun.act(()=>revisitFirstInterview.probe(pressQuestion));
assert.deepEqual(revisitRun.g.followups,[]);
await revisitRun.act(()=>revisitFirstInterview.moveTo("exam"));
assert.equal(revisitRun.g.phase,"interview");
assert.equal(revisitRun.g.spirit,revisitSpirit);
await revisitRun.act(g=>g.probe(pressQuestion));await revisitRun.cut();
assert.deepEqual(revisitRun.g.followups,[pressQuestion.id]);
await revisitRun.act(g=>g.ask(revisitNewQuestion));await revisitRun.cut();
assert.ok(revisitRun.g.asked.includes(revisitNewQuestion.id));
await revisitRun.act(g=>g.moveTo("exam"));
revisitSpirit=revisitRun.g.spirit;
await revisitRun.act(()=>revisitFirstObservation.examine(observation));
assert.equal(revisitRun.g.exam,null);
assert.equal(revisitRun.g.inspection,null);
assert.equal(revisitRun.g.spirit,revisitSpirit);
await revisitRun.act(g=>g.examine(observation));
assert.ok(revisitRun.g.exam||revisitRun.g.inspection);
await revisitRun.act(g=>g.exam?g.cancelExam():g.cancelInspection());
console.log("Revisited interview and observation screens reject controls from the earlier visit.");

const revisitProposal=mount({...practiceProps,sessionEncounterId:"revisited-proposal-controls",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:raceCase.correctPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await revisitProposal.render();
assert.equal(revisitProposal.g.canSubmit,true);
const revisitFirstProposal=revisitProposal.g;
await revisitProposal.act(g=>g.moveTo("exam"));
await revisitProposal.act(g=>g.moveTo("pattern"));
const proposalSpirit=revisitProposal.g.spirit;
await revisitProposal.act(()=>revisitFirstProposal.confirmProposal());
assert.equal(revisitProposal.g.confirmed,false);
await revisitProposal.act(()=>revisitFirstProposal.selectCandidate(wrongPattern));
await revisitProposal.act(()=>revisitFirstProposal.setEvidence([]));
await revisitProposal.act(()=>revisitFirstProposal.setHypothesis({pattern:hypothesisWrong,confidence:1}));
await revisitProposal.act(()=>revisitFirstProposal.submit());
assert.equal(revisitProposal.g.candidate,raceCase.correctPattern);
assert.deepEqual(revisitProposal.g.evidence,["fixture-a","fixture-b"]);
assert.equal(revisitProposal.g.hypothesis,null);
assert.equal(revisitProposal.g.accepted,null);
assert.equal(revisitProposal.g.spirit,proposalSpirit);
await revisitProposal.act(g=>g.submit());await revisitProposal.cut();
assert.equal(revisitProposal.g.accepted,raceCase.correctPattern);
assert.equal(revisitProposal.g.phase,"treatment");
console.log("Revisiting the proposal rejects earlier diagnosis edits and submission but allows a fresh submission.");

// Drawer controls belong to the current open drawer, not an earlier instance.
// A queued close or tab change must not dismiss or redirect a reopened chart.
const reopenedDrawer=mount({...practiceProps,sessionEncounterId:"reopened-drawer-controls",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await reopenedDrawer.render();
const obsoleteOpen=reopenedDrawer.g.setRecordOpen;
await reopenedDrawer.act(g=>g.setRecordOpen(true));
const obsoleteDrawer=reopenedDrawer.g;
await reopenedDrawer.act(g=>g.setRecordOpen(false));
await reopenedDrawer.act(g=>g.setRecordOpen(true));
await reopenedDrawer.act(()=>obsoleteDrawer.setRecordTab("log"));
assert.equal(reopenedDrawer.g.recordTab,"chart");
await reopenedDrawer.act(()=>obsoleteDrawer.setRecordOpen(false));
assert.equal(reopenedDrawer.g.recordOpen,true);
await reopenedDrawer.act(g=>g.setRecordTab("log"));
assert.equal(reopenedDrawer.g.recordTab,"log");
await reopenedDrawer.act(g=>g.setRecordOpen(false));
assert.equal(reopenedDrawer.g.recordOpen,false);
await reopenedDrawer.act(()=>obsoleteOpen(true));
assert.equal(reopenedDrawer.g.recordOpen,false,"obsolete closed drawer opener must not reopen it");
assert.equal(reopenedDrawer.g.spirit,100);
await reopenedDrawer.act(g=>g.setRecordOpen(true));
assert.equal(reopenedDrawer.g.recordOpen,true);
await reopenedDrawer.act(g=>g.setRecordOpen(false));
assert.equal(reopenedDrawer.g.recordOpen,false);
console.log("Reopened record drawers reject obsolete tab and close controls.");

// Queued result buttons must not replace the continuation selected by the
// first click while the level-up overlay is opening.
resetFirstSave();
const beforeLevelFixture=JSON.parse(values.get(key));
const levelThreshold=Array.from({length:5000},(_,i)=>i+1).find(x=>e.levelFor(x)>1);
assert.ok(levelThreshold);
beforeLevelFixture.player.xp=levelThreshold-1;
values.set(key,JSON.stringify(beforeLevelFixture));
const levelPlayer=await e.store.getPlayer({});
const resultNav=mount({...practiceProps,player:levelPlayer,startingPlayer:levelPlayer,level:e.levelFor(levelPlayer.xp),sessionEncounterId:"level-up-navigation",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3}}});
await resultNav.render();
await resultNav.act(g=>g.endPattern());
assert.equal(resultNav.g.phase,"result");
assert.equal(resultNav.g.settlementStatus,"committed");
assert.ok(resultNav.g.levelUp>resultNav.g.level);
const continuations=[];
const resultFirst=resultNav.g.withLevelUp(()=>continuations.push("first"));
const resultSecond=resultNav.g.withLevelUp(()=>continuations.push("second"));
await resultNav.act(()=>{resultFirst();resultSecond()});
assert.ok(resultNav.g.celebration);
assert.deepEqual(continuations,[]);
const closeCelebration=resultNav.g.closeLevelUp;
assert.equal(typeof closeCelebration,"function");
assert.match(source,/onClose: game\.closeLevelUp/);
await resultNav.act(()=>closeCelebration());
assert.deepEqual(continuations,["first"]);
await resultNav.act(()=>{closeCelebration();resultSecond()});
assert.deepEqual(continuations,["first"]);
assert.equal(resultNav.mutations.length,1);
console.log("Level-up continuation honors the first result action only; closing the overlay again or an obsolete button cannot repeat navigation.");
resetFirstSave();
const plainLevelPlayer=await e.store.getPlayer({});
const resultPlain=mount({...practiceProps,player:plainLevelPlayer,startingPlayer:plainLevelPlayer,level:e.levelFor(plainLevelPlayer.xp),sessionEncounterId:"ordinary-result-navigation",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3}}});
await resultPlain.render();
await resultPlain.act(g=>g.endPattern());
assert.equal(resultPlain.g.levelUp,null);
assert.equal(resultPlain.g.settlementStatus,"committed");
const plainActions=[];
const plainFirst=resultPlain.g.withLevelUp(()=>plainActions.push("first"));
const plainSecond=resultPlain.g.withLevelUp(()=>plainActions.push("second"));
await resultPlain.act(()=>{plainFirst();plainSecond();plainFirst()});
assert.deepEqual(plainActions,["first"]);
assert.equal(resultPlain.mutations.length,1);
console.log("Ordinary result navigation is likewise claimed once without extra settlement.");

// A practice learner can declare a hypothesis before collecting any evidence.
// That deliberate input must not be discarded silently by leaving the visit.
const earlyHypothesis=mount({...practiceProps,caseDef:raceCase,sessionEncounterId:"early-hypothesis-leave",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await earlyHypothesis.render();
await earlyHypothesis.act(g=>g.moveTo("pattern"));
assert.equal(earlyHypothesis.g.phase,"pattern");
assert.equal(earlyHypothesis.g.asked.length,0);
assert.equal(earlyHypothesis.g.examined.length,0);
assert.equal(earlyHypothesis.g.viewed.length,0);
await earlyHypothesis.act(g=>{g.setPrediction(raceCase.correctPattern);g.setConfidence(3)});
await earlyHypothesis.act(g=>{g.setHypothesis({pattern:g.prediction,confidence:g.confidence});g.leave()});
assert.ok(earlyHypothesis.g.hypothesis);
assert.equal(earlyHypothesis.exits,0);
assert.equal(earlyHypothesis.g.confirmLeave,true);
await earlyHypothesis.act(g=>g.cancelLeave());
assert.equal(earlyHypothesis.g.confirmLeave,false);
assert.equal(earlyHypothesis.g.hypothesis.pattern,raceCase.correctPattern);
await earlyHypothesis.act(g=>g.leave());
await earlyHypothesis.act(g=>g.exitWithoutSave());
assert.equal(earlyHypothesis.exits,1);
console.log("A deliberately declared early hypothesis is retained when the player cancels leaving an otherwise untouched practice visit.");

// A first draft selection, even before declaration, is also an intentional
// edit. A single rendered action plus a queued leave must retain it.
const earlyDraft=mount({...practiceProps,caseDef:raceCase,sessionEncounterId:"early-draft-leave",restoredCheckpoint:{state:{phase:"interview",spirit:100,hearts:3}}});
await earlyDraft.render();
await earlyDraft.act(g=>g.moveTo("pattern"));
await earlyDraft.act(g=>{g.selectCandidate(raceCase.correctPattern);g.leave()});
assert.equal(earlyDraft.exits,0);
assert.equal(earlyDraft.g.confirmLeave,true);
assert.equal(earlyDraft.g.candidate,raceCase.correctPattern);
await earlyDraft.act(g=>g.cancelLeave());
assert.equal(earlyDraft.g.candidate,raceCase.correctPattern);
assert.equal(earlyDraft.g.confirmLeave,false);
console.log("Early diagnosis draft edits preserve the confirmation before leaving, including in the same render.");

// The now-obsolete first leave dialog cannot interact with a reopened one.
await earlyDraft.act(g=>g.leave());
const staleLeave=earlyDraft.g;
await earlyDraft.act(g=>g.cancelLeave());
await earlyDraft.act(g=>g.leave());
assert.equal(earlyDraft.g.confirmLeave,true);
await earlyDraft.act(()=>{staleLeave.cancelLeave();staleLeave.exitWithoutSave();});
assert.equal(earlyDraft.exits,0);
assert.equal(earlyDraft.g.confirmLeave,true);
await earlyDraft.act(g=>g.cancelLeave());
assert.equal(earlyDraft.g.confirmLeave,false);
await earlyDraft.act(g=>g.leave());
await earlyDraft.act(g=>g.exitWithoutSave());
assert.equal(earlyDraft.exits,1);
console.log("An obsolete leave dialog cannot dismiss or exit a later leave confirmation.");


// One deliberate retry after a failed save must submit exactly once even if
// the same button event is queued twice; an old retry cannot affect a newer error.
resetFirstSave();
const realFinalize=e.store.finalizeVisit;
let retryCalls=0;
e.store.finalizeVisit=async input=>{
  retryCalls++;
  if(retryCalls<=2)throw Error("fictional transient write failure");
  return realFinalize(input);
};
try {
  const retryPlayer=await e.store.getPlayer({});
  const resultRetry=mount({...practiceProps,player:retryPlayer,startingPlayer:retryPlayer,level:e.levelFor(retryPlayer.xp),sessionEncounterId:"retry-double",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3}}});
  await resultRetry.render();
  await resultRetry.act(g=>g.endPattern());
  assert.equal(resultRetry.g.settlementStatus,"error");
  assert.equal(retryCalls,1);
  const oldRetry=resultRetry.g.retrySettlement;
  await resultRetry.act(()=>{oldRetry();oldRetry()});
  assert.equal(retryCalls,2,"one click generation may launch only one save");
  assert.equal(resultRetry.g.settlementStatus,"error");
  await resultRetry.act(()=>oldRetry());
  assert.equal(retryCalls,2,"stale retry must not act on the newer error");
  await resultRetry.act(g=>g.retrySettlement());
  assert.equal(retryCalls,3);
  assert.equal(resultRetry.g.settlementStatus,"committed");
  assert.equal(resultRetry.mutations.length,1);
} finally {e.store.finalizeVisit=realFinalize}
console.log("Result-save retry runs once per error generation; a fresh explicit retry still succeeds.");

// A pre-feedback handler retained from a different render of the same
// proposal must not apply that attempt again when the feedback closes.
const duplicateAfterFeedback=mount({...practiceProps,sessionEncounterId:"obsolete-feedback-proposal",restoredCheckpoint:{state:{phase:"pattern",spirit:100,hearts:3,slots:{main:wrongPattern,other:null,active:"main"},evidence:["fixture-a","fixture-b"]}}});
await duplicateAfterFeedback.render();
assert.equal(duplicateAfterFeedback.g.canSubmit,true);
const obsoleteProposalControls=duplicateAfterFeedback.g;
const obsoleteBeforeFeedback=obsoleteProposalControls.submit;
await duplicateAfterFeedback.act(g=>g.setFolded(true));
assert.notEqual(duplicateAfterFeedback.g.submit,obsoleteBeforeFeedback);
await duplicateAfterFeedback.act(g=>g.submit());await duplicateAfterFeedback.cut();
assert.equal(duplicateAfterFeedback.g.hearts,2);
assert.equal(duplicateAfterFeedback.g.candidate,null);
const spiritAfterFeedback=duplicateAfterFeedback.g.spirit;
await duplicateAfterFeedback.act(()=>obsoleteBeforeFeedback());
assert.equal(duplicateAfterFeedback.g.hearts,2,"pre-feedback proposal must not deduct a second heart");
assert.equal(duplicateAfterFeedback.g.spirit,spiritAfterFeedback);
assert.deepEqual(duplicateAfterFeedback.g.wrong,[wrongPattern]);
assert.equal(duplicateAfterFeedback.g.cutIn,null);
await duplicateAfterFeedback.act(g=>g.selectCandidate(raceCase.correctPattern));
await duplicateAfterFeedback.act(()=>obsoleteProposalControls.selectCandidate(wrongPattern));
assert.equal(duplicateAfterFeedback.g.candidate,raceCase.correctPattern,"pre-feedback edit must not overwrite a fresh corrected diagnosis");
await duplicateAfterFeedback.act(()=>obsoleteProposalControls.setEvidence([]));
assert.deepEqual(duplicateAfterFeedback.g.evidence,["fixture-a","fixture-b"],"old evidence controls must preserve the corrected proposal");
await duplicateAfterFeedback.act(()=>obsoleteProposalControls.setHypothesis({pattern:wrongPattern,confidence:3}));
assert.equal(duplicateAfterFeedback.g.hypothesis,null,"old hypothesis controls must not declare a hypothesis after feedback");
await duplicateAfterFeedback.act(g=>g.submit());await duplicateAfterFeedback.cut();
assert.equal(duplicateAfterFeedback.g.accepted,raceCase.correctPattern);
console.log("Obsolete proposal submission and edits from a separate render are retired by feedback, while a fresh corrected answer works.");

// A successful retrospective exam recognition was missing from the report
// because replay has no storyMode. Use the actual visit fixture, settlement
// and report tree; the same replay without a new seal must not claim one.
resetFirstSave();
{
  const old=JSON.parse(values.get(key)), trialDay=e.storyFor(15);
  const row={day:15,caseId:trialDay.caseId,result:"gaveup",score:0};
  old.story.currentDay=16;
  old.story.outcomes=JSON.stringify([row]);
  values.set(key,JSON.stringify(old));
  const savedStory=await e.store.getStory({}), retakePlayer=await e.store.getPlayer({});
  const replay=v.replayFor(row,savedStory);
  const retakeCase={...replay,visit:{...replay.visit,trialRun:savedStory.career.run}};
  const prepared=cl.clinicalCase(m.prepare(retakeCase,m.trainingFor(retakePlayer,e.levelFor(retakePlayer.xp))));
  const best=prepared.points.filter(p=>p.effectiveness===3&&e.unlocked(p.name,e.levelFor(retakePlayer.xp))).slice(0,5);
  assert.ok(best.length>=3);
  const state={phase:"treatment",spirit:100,hearts:3,accepted:prepared.correctPattern,patternScore:50,
    slots:{main:prepared.correctPattern,other:prepared.companion,active:"main"},
    asked:prepared.questions.map(q=>q.id),examined:prepared.exams.map(q=>q.id),
    found:prepared.chart.filter(q=>q.clueTitle).map(q=>q.id),
    chosen:best.map(p=>p.name),methods:Object.fromEntries(best.map(p=>[p.name,p.method==="kyu"?"kyu":"hari"]))};
  const handle=async (label,failOnce=false)=>{
    const run=mount({...practiceProps,caseDef:retakeCase,player:retakePlayer,startingPlayer:retakePlayer,
      level:e.levelFor(retakePlayer.xp),sessionEncounterId:label,restoredCheckpoint:{state}});
    await run.render();
    const main=run.g.clues.find(c=>c.supports.includes(prepared.correctPattern));
    const other=run.g.clues.find(c=>c.id!==main?.id&&c.supports.includes(prepared.companion??prepared.correctPattern));
    // Pick two distinct real clues supporting the available diagnoses. Put the
    // selections into the restored treatment fixture, which is already accepted.
    assert.ok(main&&other);
    const ready=mount({...practiceProps,caseDef:retakeCase,player:retakePlayer,startingPlayer:retakePlayer,
      level:e.levelFor(retakePlayer.xp),sessionEncounterId:label,restoredCheckpoint:{state:{...state,evidence:[main.id,other.id]}}});
    await ready.render();
    assert.ok(ready.g.decisiveCount>=prepared.decisiveNeed);
    assert.equal(ready.g.linked,true);
    await ready.act(g=>g.setReviewPlan(true));
    await ready.act(g=>g.treat(false));
    await ready.act(g=>g.resolveTreatment());await ready.cut();
    assert.equal(ready.g.adjustmentStep,"choose");
    const real=e.store.finalizeVisit;
    let calls=0;
    if(failOnce)e.store.finalizeVisit=async input=>{if(++calls===1) throw Error("fictional retake write failure");return real(input)};
    try {
      await ready.act(g=>g.adjust(null));await ready.cut();
      assert.equal(ready.g.phase,"result");
      assert.ok(ready.g.total>=75);
      assert.equal(ready.g.outcome,null,"this is a retake, not a new story day");
      if(failOnce){
        assert.equal(ready.g.settlementStatus,"error");
        assert.equal(ready.g.practiceTrialRecognized,false);
        assert.ok(!(await e.store.getStory({})).career.trials.includes(15));
        await ready.act(g=>g.retrySettlement());
      }
      assert.equal(ready.g.settlementStatus,"committed");
      return ready.g;
    } finally {e.store.finalizeVisit=real}
  };
  const first=await handle("retake-report-first",true);
  assert.equal(first.practiceTrialRecognized,true,"confirmed retake must reach report state");
  const saved=await e.store.getStory({});
  assert.ok(saved.career.trials.includes(15));
  assert.deepEqual(saved.calendar,savedStory.calendar);
  assert.deepEqual(saved.outcomes,savedStory.outcomes);
  const again=await handle("retake-report-again");
  assert.equal(again.practiceTrialRecognized,false);
  const reportProps={...reportFixture,caseDef:retakeCase,storyResult:null,mission:false,
    gaveUp:false,total:first.total,practiceTrialRecognized:first.practiceTrialRecognized};
  const awardNode=n=>Array.isArray(n)?n.map(awardNode).find(Boolean):n?.type===milestones.TrialAward?n:n?.props?awardNode(n.props.children):undefined;
  const fresh=awardNode(renderFinal({...reportProps,settlementStatus:"committed"}));
  assert.ok(fresh);assert.equal(fresh.props.retake,true);
  assert.match(visible(milestones.TrialAward(fresh.props)),/15日目の追試.*試験の認定を更新しました/);
  assert.ok(awardNode(renderFinal({...reportProps,settlementStatus:"duplicate"})));
  for(const status of ["pending","error","stale"])assert.equal(awardNode(renderFinal({...reportProps,settlementStatus:status})),undefined);
  for(const recognized of [false,undefined])assert.equal(awardNode(renderFinal({...reportProps,practiceTrialRecognized:recognized,settlementStatus:"committed"})),undefined);
  const storyAward=awardNode(renderFinal({...reportProps,storyResult:"cleared",mission:true,practiceTrialRecognized:false,settlementStatus:"committed"}));
  assert.ok(storyAward);assert.equal(storyAward.props.retake,false);
  assert.match(visible(milestones.TrialAward(storyAward.props)),/15日目　院長試験/);
  for(const status of ["pending","error","stale"]){
    const provisional=renderFinal({...reportProps,storyResult:"cleared",mission:true,practiceTrialRecognized:false,total:100,settlementStatus:status});
    assert.equal(awardNode(provisional),undefined,"a normal trial cannot show its seal before settlement: "+status);
    assert.doesNotMatch(visible(provisional),/満点達成|名医の腕前|＋45 XP/);
    assert.match(visible(provisional),/記録未確定/);
  }
  assert.match(visible(renderFinal({...reportProps,storyResult:"cleared",mission:true,total:100,settlementStatus:"committed"})),/満点達成/);
  // Execute the actual effect body with one persistent component ref.
  const sound=[], played={current:false};
  const effectDeps={...renderDeps,useRef:()=>played,useEffect:cb=>cb(),
    playReward:kind=>sound.push(kind),playResult:()=>sound.push("result"),vibrate:()=>{}};
  const renderEffect=new Function(...Object.keys(effectDeps),reportHelpers+reportBody+"return FinalReport;")(...Object.values(effectDeps));
  for(const status of ["pending","error","pending","stale"]){
    renderEffect({...reportProps,storyResult:"cleared",mission:true,total:100,settlementStatus:status});
    assert.deepEqual(sound,[],"unconfirmed settlement must not trigger celebration");
  }
  for(const status of ["committed","duplicate"])renderEffect({...reportProps,storyResult:"cleared",mission:true,total:100,settlementStatus:status});
  assert.deepEqual(sound,["trial"],"confirmed trial sound plays once after retry");


  assert.equal(awardNode(renderFinal({...reportProps,caseDef:{...retakeCase,visit:{...retakeCase.visit,independent:true}},settlementStatus:"committed"})),undefined);
}
resetFirstSave();
console.log("Retake and scheduled exam recognition, score celebrations and mission XP display wait for confirmed settlement; retry sound plays once.");

// An unconfirmed independent visit has no income receipt. A discomfort
// response also suppresses the case's normal follow-up-record choices.
{
  const latestStory=await e.store.getStory({});
  const followUp=Array.from({length:30},(_,i)=>v.visitCase(e.storyFor(campaign.finalDay+i+1),latestStory)).find(c=>c.feel?.prompt);
  assert.ok(followUp?.visit?.independent);
  const discomfortPlan=cl.assessmentAdjustment(followUp,{state:"discomfort",reaction:"架空の反応"},followUp.points);
  assert.equal(discomfortPlan.record,false);
  assert.equal(discomfortPlan.options[0].tracking,undefined);
  const safeReaction={...discomfortPlan.options[0],record:discomfortPlan.record,bonus:0};
  const fixture={...reportFixture,caseDef:followUp,storyResult:"struggled",mission:false,gaveUp:false,total:59,points:[],methods:{},feelResult:safeReaction};
  for(const status of ["pending","error","stale"]){
    const passage=status==="pending"?null:{[status]:true};
    const view=visible(renderFinal({...fixture,xpBreakdown:null,saved:false,settlementStatus:status,timePassage:passage}));
    assert.doesNotMatch(view,/本日の収入　0円|次回のカルテに記録|次回予約/);
    assert.match(view,/収入の記録は未確定/);
  }
  for(const status of ["committed","duplicate"]){
    const view=visible(renderFinal({...fixture,settlementStatus:status,timePassage:{income:2300,nextDay:campaign.finalDay+5,bonus:5}}));
    assert.match(view,/本日の収入　2,300円/);
    assert.match(view,/次回予約　開業 5日目.*次回の精神力 ＋5/);
    assert.doesNotMatch(view,/次回のカルテに記録/,"discomfort reassessment does not create a follow-up tracking entry");
    const actualZero=visible(renderFinal({...fixture,settlementStatus:status,timePassage:{income:0}}));
    assert.match(actualZero,/本日の収入　0円/);
    const missing=visible(renderFinal({...fixture,settlementStatus:status,timePassage:null}));
    assert.doesNotMatch(missing,/本日の収入　0円/);
    assert.match(missing,/収入の記録を確認できません/);
  }
  const trackingPlan=cl.assessmentAdjustment(followUp,{state:"improved",reaction:"架空の反応"},followUp.points);
  assert.equal(trackingPlan.record,true);
  const choice=trackingPlan.options.find(item=>item.best&&item.tracking);
  assert.ok(choice);
  const tracking={...choice,record:true,bonus:3};
  for(const status of ["pending","error","stale"]){
    assert.doesNotMatch(visible(renderFinal({...fixture,feelResult:tracking,settlementStatus:status,timePassage:null})),/次回のカルテに記録/);
  }
  for(const status of ["committed","duplicate"]){
    const display=visible(renderFinal({...fixture,feelResult:tracking,settlementStatus:status,timePassage:{income:2300}}));
    assert.ok(display.includes("次回のカルテに記録　"+choice.tracking));
  }
  assert.doesNotMatch(visible(renderFinal({...fixture,feelResult:{...tracking,tracking:undefined},settlementStatus:"committed",timePassage:{income:2300}})),/次回のカルテに記録/);
  const interrupted={...fixture,storyResult:"interrupted",interrupted:true,feelResult:null};
  for(const status of ["pending","error","stale"]){
    const view=visible(renderFinal({...interrupted,settlementStatus:status,timePassage:null}));
    assert.match(view,/経過の記録は未確定です/);
    assert.doesNotMatch(view,/経過を記録しました/);
  }
  assert.match(visible(renderFinal({...interrupted,settlementStatus:"committed",timePassage:{income:0}})),/経過を記録しました/);
  const safety={...fixture,caseDef:{...followUp,safetyCue:{action:"reassess"}},storyResult:"gaveup",gaveUp:true,deferredDecision:"reassess",feelResult:null};
  const safetyConfirmed=visible(renderFinal({...safety,settlementStatus:"committed",timePassage:{income:0,safetyDecision:"reassess"}}));
  assert.match(safetyConfirmed,/施術収入なし（施術未実施）/);
  assert.match(safetyConfirmed,/連続クリア数は増減せず維持します/);
  const safetyPending=visible(renderFinal({...safety,settlementStatus:"pending",timePassage:null}));
  assert.match(safetyPending,/収入の記録は未確定/);
  assert.doesNotMatch(safetyPending,/連続クリア数は増減せず維持します/);
}
console.log("Independent visit report confirms income and actual follow-up record instead of fabricated zero or a discomfort memo.");

// The actual settlement handlers provide {error:true} or {stale:true}, not a
// settled calendar date. The displayed route must agree with available actions.
{
  const visitCase=v.visitCase(e.storyFor(campaign.finalDay+1),await e.store.getStory({}));
  const fixture={...reportFixture,caseDef:visitCase,storyResult:"cleared",mission:false,gaveUp:false,timeEvent:"架空の翌日案内"};
  const stale=visible(renderFinal({...fixture,settlementStatus:"stale",timePassage:{stale:true}}));
  assert.doesNotMatch(stale,/undefined月|undefined日|架空の翌日案内|翌日へ進む/);
  assert.match(stale,/拠点へ戻り最新の記録を確認する/);
  const error=visible(renderFinal({...fixture,settlementStatus:"error",timePassage:{error:true}}));
  assert.match(error,/記録を再試行する/);
  assert.doesNotMatch(error,/本編の記録に失敗しました。拠点に戻って確認してください。|翌日へ進む|架空の翌日案内/);
  const pending=visible(renderFinal({...fixture,settlementStatus:"pending",timePassage:null}));
  assert.match(pending,/記録の完了を待っています/);
  assert.doesNotMatch(pending,/翌日へ進む|もう一度練習する|拠点へ戻る|架空の翌日案内/);
  for(const status of ["committed","duplicate"]){
    const settled=visible(renderFinal({...fixture,settlementStatus:status,timePassage:{month:2,day:3,income:0}}));
    assert.match(settled,/翌日　2月3日　架空の翌日案内/);
    assert.match(settled,/翌日へ進む/);
    const pay=visible(renderFinal({...fixture,settlementStatus:status,timePassage:{pendingPayday:true,income:0}}));
    assert.match(pay,/月末　.*給料日です/);
    const missingDate=visible(renderFinal({...fixture,settlementStatus:status,timePassage:{income:0}}));
    assert.doesNotMatch(missingDate,/undefined月|undefined日|架空の翌日案内/);
  }
  const promotion={...fixture,techniqueResult:{school:{name:"架空流派"},rows:[],bonus:0},timePassage:{month:2,day:3,income:0,mastery:{gain:2,promoted:true}}};
  for(const status of ["pending","error","stale"])assert.doesNotMatch(visible(renderFinal({...promotion,settlementStatus:status})),/昇段！|熟練度 ＋2印/);
  for(const status of ["committed","duplicate"])assert.match(visible(renderFinal({...promotion,settlementStatus:status})),/熟練度 ＋2印.*昇段！ ＋2,000円/);
}
console.log("Result calendar and available actions agree with the actual settlement state; stale results never invent a date.");

// The ordinary home reward event is visible on day 5. A saved visit's
// fingerprint includes reputation, so never allow that event to invalidate
// the draft or consume an event that the player could finish after it.
resetFirstSave();
{
  const eventSave = JSON.parse(firstSaveFixture);
  eventSave.story.currentDay = 5;
  eventSave.story.calDay = 5;
  values.set(key,JSON.stringify(eventSave));
  const eventStory = await e.store.getStory({});
  const eventPlayer = await e.store.getPlayer({});
  const eventVisit = e.storyFor(eventStory.currentDay);
  const eventCase = v.visitCase(eventVisit,eventStory,null);
  const eventProps={...props,caseDef:eventCase,player:eventPlayer,startingPlayer:eventPlayer,storyMode:{...eventVisit,run:eventStory.career.run},calendar:eventStory.calendar};
  const lobbySource=readFileSync(new URL("lobby.js",root),"utf8");
  const lobbyHelpers=lobbySource.slice(lobbySource.indexOf("const el ="),lobbySource.indexOf("function Today"));
  const eventSource=lobbySource.slice(lobbySource.indexOf("function readEvents"),lobbySource.indexOf("function RecordList"));
  let index=0,slots=[];
  const useState=initial=>{const i=index++;if(!slots[i])slots[i]={value:typeof initial==="function"?initial():initial};return[slots[i].value,next=>{slots[i].value=typeof next==="function"?next(slots[i].value):next}]};
  const useRef=initial=>{const i=index++;if(!slots[i])slots[i]={value:{current:initial}};return slots[i].value};
  const dep={...e,...completion,...progress,useState,useRef,useQueryClient:()=>({invalidateQueries:async()=>{}})};
  const renderEvent=new Function(...Object.keys(dep),lobbyHelpers+eventSource+"return ClinicEvent;")(...Object.values(dep));
  const render=blocked=>{index=0;return renderEvent({story:eventStory,day:eventVisit,checkpointBlocksStart:blocked,checkpointBusy:false})};
  const getButton=(node,label)=>Array.isArray(node)?node.map(x=>getButton(x,label)).find(Boolean):node?.type==="button"&&visible(node)===label?node:node?.props?getButton(node.props.children,label):undefined;
  const option=e.events[0].options[0];
  const stale=getButton(render(false),option.label);
  assert.ok(stale,"ordinary event is visible before saving");
  // A visible event from a prior calendar/day/run must not affect a newer
  // day or a new career, even when the player has not answered that event.
  for (const change of [
    s=>{s.currentDay=6;s.calDay=6},
    s=>{s.calMonth=5},
    s=>{s.calDay=6},
    s=>{s.career={run:2}},
    s=>{s.pendingEvening=1},
    s=>{s.pendingPayday=1},
  ]) {
    const advanced=JSON.parse(JSON.stringify(eventSave));
    change(advanced.story);
    values.set(key,JSON.stringify(advanced));
    const before=values.get(key);
    await stale.props.onClick();
    assert.equal(values.get(key),before,"old event callback must leave the newer story unchanged");
    assert.equal(values.get("sim:home-events-used"),undefined,"old event callback must not consume event");
    const errorView=render(false);
    assert.match(visible(errorView),/診察日が変わりました/);
    const close=getButton(errorView,"閉じる");
    if(close)close.props.onClick();
  }
  values.set(key,JSON.stringify(eventSave));
  console.log("Obsolete home-event day, calendar, career run, evening and payday callbacks leave the newer story unchanged.");
  const paused=await firstSaveRun("clinic-event-checkpoint",eventProps);
  await paused.act(g=>g.saveFromLeavePrompt());
  assert.equal(paused.exits,1,paused.g.checkpointNotice);
  const savedDraft=checkpointRaw(),savedGame=values.get(key);
  assert.ok(savedDraft);
  // Before any event callback runs, the as-rendered hub shows the restriction.
  const pausedView=render(true);
  assert.match(visible(pausedView),/途中保存中は拠点の出来事を選べません/);
  assert.equal(getButton(pausedView,option.label),undefined);
  assert.equal(getButton(pausedView,"見送る"),undefined);
  await stale.props.onClick();
  assert.equal(values.get(key),savedGame,"queued event callback must not change XP/reputation while a checkpoint is stored");
  assert.equal(checkpointRaw(),savedDraft,"the exact saved checkpoint must survive");
  assert.equal(values.get("sim:home-events-used"),undefined,"blocked event must not be consumed");
  const blockedView=render(true);
  assert.match(visible(blockedView),/途中保存/);
  const blocked=getButton(blockedView,option.label);
  assert.ok(!blocked||blocked.props.disabled,"event choice is unavailable while checkpoint is stored");
  const fresh=await storyCheckpointGuard.currentContext(storyCheckpointStore.inspect().identity);
  const resumed=await storyCheckpointStore.resume({context:fresh,guard:storyCheckpointGuard,claim:true});
  assert.equal(resumed.status,"ready","checkpoint still resumes successfully");
  assert.equal((await storyCheckpointStore.clear({lease:resumed.lease,confirmedDiscard:true})).status,"cleared");
  // After the checkpoint is gone, a fresh render must offer the very same
  // event, and apply the original reward amounts exactly once.
  const close=getButton(render(false),"閉じる");if(close)close.props.onClick();
  const allowed=getButton(render(false),option.label);
  assert.ok(allowed&&!allowed.props.disabled);
  // A browser may reject the game save while allowing the old marker key.
  // Both rewards and the acknowledgement must remain retryable.
  const saveBeforeMarkerFailure=values.get(key);
  const realSetItem=storage.setItem;
  storage.setItem=(k,value)=>{
    if(k===key)throw Error("fictional game write failure");
    return realSetItem(k,value);
  };
  try { await allowed.props.onClick(); } finally { storage.setItem=realSetItem; }
  assert.equal(values.get(key),saveBeforeMarkerFailure,"failed event marker must not award persistent rewards");
  assert.equal(values.get("sim:home-events-used"),undefined);
  const markerError=render(false);
  assert.match(visible(markerError),/保存できません/);
  getButton(markerError,"閉じる").props.onClick();
  assert.ok(getButton(render(false),option.label),"failed marker write must leave the event retryable");
  // A second independently mounted tab can render the same option before
  // either tab writes its acknowledgement. Keep an unrelated marker too.
  const firstTab=slots;slots=[];
  const otherTab=getButton(render(false),option.label);
  assert.ok(otherTab);
  slots=firstTab;
  values.set("sim:home-events-used",JSON.stringify(["chat:1:4:4"]));
  await Promise.all([allowed.props.onClick(),allowed.props.onClick(),otherTab.props.onClick()]);
  await allowed.props.onClick(); // a late queued callback is also inert
  const rewarded=await e.store.getPlayer({});
  assert.equal(rewarded.reputation,eventPlayer.reputation+option.rep);
  assert.equal(rewarded.xp,eventPlayer.xp+option.xp);
  assert.deepEqual(JSON.parse(values.get("sim:home-events-used")),["chat:1:4:4"],"legacy storage remains unmodified");
  assert.deepEqual(JSON.parse(values.get(key)).homeEventsUsed,["chat:1:4:4","event:1:4:0"]);
  assert.deepEqual(progress.readHomeEvents(),["chat:1:4:4","event:1:4:0"]);
  assert.deepEqual((await e.store.getStory({})).outcomes,eventStory.outcomes);
}
resetFirstSave();
console.log("Home event rewards cannot invalidate a checkpoint; afterward duplicate clicks and a second tab award only once.");

// A pre-migration acknowledgement remains authoritative and is not rewritten
// by a duplicate; unreadable, malformed and temporary saves remain untouched.
{
  const original = values.get(key);
  values.set("sim:home-events-used",JSON.stringify(["event:1:4:0"]));
  assert.deepEqual(progress.commitHomeEvent("event:1:4:0",3,15),{seen:["event:1:4:0"],committed:false});
  assert.equal(values.get(key),original);
  values.set("sim:home-events-used","invalid-json");
  assert.throws(()=>progress.commitHomeEvent("event:1:4:0",3,15));
  assert.equal(values.get(key),original);
  assert.equal(values.get("sim:home-events-used"),"invalid-json");
  values.delete("sim:home-events-used");
  const noPlayer=JSON.parse(original);noPlayer.player=null;
  values.set(key,JSON.stringify(noPlayer));
  assert.equal(progress.commitHomeEvent("event:1:4:0").committed,true);
  assert.equal(progress.readGame().player,null,"skipping an event must not initialize the player");
  const savedOldRun=progress.readGame();
  savedOldRun.story.career={run:2};
  progress.writeGame(savedOldRun);
  assert.equal(progress.commitHomeEvent("event:2:4:0",3,15).committed,true,"new career run has distinct original event ID");
  assert.deepEqual(progress.readHomeEvents(),["event:1:4:0","event:2:4:0"]);
  assert.deepEqual(progress.readGame().player,{xp:15,reputation:3,skills:"[]",respecOpen:0,wallet:0,items:"[]"});
  values.set("sim:home-events-used","invalid-json");
  const isolated=await import(new URL("progress.mjs?home-event-temporary-test",root));
  values.set(key,"invalid-save");
  isolated.readGame();
  assert.equal(isolated.isTemporary(),true);
  assert.throws(()=>isolated.commitHomeEvent("event:1:4:0",3,15),/保存できません/);
  assert.equal(values.get(key),"invalid-save");
  assert.equal(isolated.readGame().player,null);
  resetFirstSave();
}
console.log("Home-event acknowledgement and rewards share one durable save; existing and damaged legacy saves remain untouched.");

// The tool drawer focuses its close control on open. Closing must restore the
// corresponding menu control instead of leaving keyboard focus on a removed node.
{
  const source=readFileSync(new URL("lobby.js",root),"utf8");
  const body=source.slice(source.indexOf("function closeToolPanel("),source.indexOf("function Today("));
  const events=[];
  const doc={querySelector:selector=>{events.push(selector);return {focus:()=>events.push("focus")}}};
  const close=new Function("document",body+"return closeToolPanel;")(doc);
  for(const panel of ["chart","items","settings"]){
    events.length=0;
    close(panel,value=>events.push(value));
    assert.deepEqual(events,['.actions button[data-tool="'+panel+'"]',"focus",null]);
  }
  events.length=0;
  close("unrelated",value=>events.push(value));assert.deepEqual(events,[]);
  const noNode=new Function("document",body+"return closeToolPanel;")({querySelector:()=>null});
  noNode("chart",value=>events.push(value));assert.deepEqual(events,[null]);
  assert.match(source,/"data-tool": id/);
  assert.match(source,/close: \(\) => closeToolPanel\(panel, setPanel\)/);
}
console.log("Closing each lobby tool panel returns focus to its menu control.");

// The record drawer is a true modal; keyboard users enter its close control
// and can dismiss with Escape. The opener is retained for focus restoration.
{
  const source=readFileSync(new URL("consultation.js",root),"utf8");
  const body=source.slice(source.indexOf("function mountRecordDialog("),source.indexOf("export function Consultation("));
  const mount=new Function(body+"return mountRecordDialog;")();
  const events=[];
  const node={open:false,showModal(){this.open=true;events.push("modal")},close(){this.open=false;events.push("close")},querySelector(selector){assert.equal(selector,'button[aria-label="記録を閉じる"]');return {focus:options=>{assert.equal(options.preventScroll,true);events.push("focus")}}}};
  const cleanup=mount(node);assert.deepEqual(events,["modal","focus"]);cleanup();cleanup();assert.deepEqual(events,["modal","focus","close"]);
  assert.equal(mount(null),undefined);
  assert.match(source,/game\.recordOpen && jsx\("dialog",/);
  assert.match(source,/recordTrigger\.current = event\.currentTarget/);
  assert.match(source,/previousRecord\.current && game\.phase !== "result"\) recordTrigger\.current\?\.focus/);
  assert.match(source,/onCancel: event => \{ event\.preventDefault\(\); event\.stopPropagation\(\); game\.setRecordOpen\(false\); \}/);
}
console.log("Consultation record modal opens and closes with native focus containment.");

// Pay-day respec keeps specialty selection, but Lv0 grants no specialty effects.
{
const definitions = {shishin:["face","body"],zetsushin:["color","coat"],myakushin:["rhythm","depth"],fukushin:["pain","tension"],monshin:["words","face"],keiraku:["flow","point"]};
let checks=0, activeBelow=0, reactivated=0;
const getTab=async (label)=>{
 const story=await e.store.getStory({}),player=await e.store.getPlayer({}),level=e.levelFor(player.xp);
 const day=e.storyFor(story.currentDay),active=v.visitCase(day,story,null);
 const tab=mount({caseDef:active,player,startingPlayer:player,level,storyMode:{...day,run:story.career.run},calendar:story.calendar,sessionEncounterId:label,preparation:null});
 await tab.render();
 return {tab,player};
};
for (const [skill, branches] of Object.entries(definitions)) {
  for (const desired of branches) {
    for (const lower of [0,1]) {
      const isolated=structuredClone(fixture);
      values.clear();values.set(key,JSON.stringify(isolated));
      await e.store.setSkillBranch({skillId:skill,branch:desired});
      await e.store.setSkillLevel({skillId:skill,level:lower});
      const {tab,player}=await getTab("branch-audit-"+checks);
      assert.equal(tab.g.skill(skill),lower);
      assert.equal(player.skillBranches[skill],desired);
      assert.equal(tab.g.branch(skill),lower===0?null:desired);
      if(tab.g.branch(skill)===desired)activeBelow++;
      assert.equal(player.xp,isolated.player.xp);assert.equal(player.reputation,isolated.player.reputation);assert.equal(player.wallet,isolated.player.wallet);
      await e.store.setSkillLevel({skillId:skill,level:Math.max(1,lower+1)});
      const restored=await getTab("restored-branch-"+checks);
      assert.equal(restored.tab.g.branch(skill),desired);
      assert.equal(restored.player.skillBranches[skill],desired);
      reactivated++;
      checks++;
    }
  }
}
assert.equal(checks,24); assert.equal(activeBelow,12); assert.equal(reactivated,24);
const isolated=structuredClone(fixture);values.clear();values.set(key,JSON.stringify(isolated));
await e.store.setSkillBranch({skillId:"monshin",branch:"face"});
await e.store.setSkillLevel({skillId:"monshin",level:0});
const {tab}=await getTab("actual-face");
await tab.act(g=>g.startInterview());await tab.cut();
const q=tab.g.caseDef.questions.find(q=>q.relevance==="key"&&!q.requiresSkill&&!tab.g.caseDef.hiddenIds.includes(q.id));
assert.ok(q);
await tab.act(g=>g.ask(q));
const hint=JSON.stringify(tab.g.toast);
assert.doesNotMatch(hint,/表情の目/);
await e.store.setSkillLevel({skillId:"monshin",level:1});
const restored=await getTab("active-face");
await restored.tab.act(g=>g.startInterview());await restored.tab.cut();
await restored.tab.act(g=>g.ask(q));
assert.match(JSON.stringify(restored.tab.g.toast),/表情の目/);
console.log("All 12 specialty branches inactive at Lv0, active at Lv1, reactivated on relevel; actual face hint follows training level without losing prior selection.");

}

// The PointMap replaces the spotlight and Dialogue in treatment, so keep
// a single readable status outside the scrolling command choices.
{
  const start=source.indexOf('children: [game.phase === "treatment" && game.toast && jsx("p", {');
  const end=source.indexOf('), jsxs("div", {\n            ref: game.choiceListRef',start);
  assert.ok(start>=0&&end>start);
  const expression=source.slice(start+"children: [".length,end+1);
  const render=new Function("game","jsx","return "+expression);
  const fakeJsx=(type,props,key)=>({type,props,key});
  let tested=0;
  for (const phase of ["intro","interview","exam","pattern","treatment","result"]) {
    for(const toast of [null,{key:1,kind:"useful",text:"合成・仮置き通知"},{key:2,kind:"low",text:"合成・再確認通知"}]){
      const result=render({phase,toast},fakeJsx);
      if(phase==="treatment"&&toast){
        assert.equal(result.type,"p");assert.equal(result.props.role,"status");assert.equal(result.props.className,"treatment-cue");
        assert.equal(result.props.children,toast.text);assert.equal(result.key,toast.key);
      }else assert.ok(!result);
      tested++;
    }
  }
  assert.match(source,/game\.phase === "treatment" \? jsx\(PointMap/);
  assert.match(source,/game\.phase !== "treatment" && jsx\(Dialogue/);
  const stylesheet=readFileSync(new URL("commands.css",root),"utf8");
  assert.match(stylesheet,/\.treatment-cue \{[^}]*flex-shrink: 0[^}]*overflow-wrap: anywhere/);
  assert.doesNotMatch(stylesheet,/\.treatment-cue[^{}]*\{[^}]*display: none/);
  console.log("Treatment-only status outside the scrolling choices passed: "+tested+" render conditions; ordinary notifications unchanged.");
}
