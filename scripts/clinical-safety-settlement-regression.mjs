import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { store, storyFor } from "../public/clinical-simulation/engine.js";
import { validatedSafetyDecision } from "../public/clinical-simulation/career.mjs";
import { compareVisit, resultLabel, summaryFor, visitCase } from "../public/clinical-simulation/visits.js";
const key="haritaro-clinical-sim:v1";
const values=new Map();
Object.defineProperty(globalThis,"localStorage",{value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},configurable:true});
Object.defineProperty(globalThis,"navigator",{value:{},configurable:true});
await store.finishTutorial({});
const seed=(day,change=()=>{})=>{
  const g=JSON.parse(values.get(key));
  g.story.currentDay=day;g.story.pendingEvening=0;g.story.pendingPayday=0;
  change(g);values.set(key,JSON.stringify(g));
};
const action=(day,id,clinicalAction="refer")=>({
 id,xp:100,reputation:15,story:{...storyFor(day),run:1,result:"gaveup",score:5,mission:true,
 clinicalOutcome:"deferred",clinicalAction,selected:[]},
});
const read=()=>JSON.parse(values.get(key));
const safe=action(69,"safe-69");
assert.equal(validatedSafetyDecision(storyFor(69),safe.story),"refer");
assert.equal(validatedSafetyDecision(storyFor(68),safe.story),undefined);
assert.equal(validatedSafetyDecision(storyFor(69),{...safe.story,clinicalAction:"reassess"}),undefined);
assert.equal(validatedSafetyDecision(storyFor(69),{...safe.story,selected:["足三里（灸）"]}),undefined);
assert.equal(validatedSafetyDecision(storyFor(69),{...safe.story,result:"cleared"}),undefined);
seed(68,g=>{g.story.calDay=8;g.story.monthResults="[80]";});
let res=await store.finalizeVisit(action(68,"ordinary-defer"));
assert.equal(res.status,"committed");
assert.equal(res.passage.safetyDecision,undefined);
assert.deepEqual(JSON.parse(read().story.monthResults),[80,5]);
assert.ok(await store.advanceToNextDay({day:68,run:1}));
res=await store.finalizeVisit(safe);
assert.equal(res.status,"committed");
assert.equal(res.passage.safetyDecision,"refer");
assert.equal(res.passage.monthlySafetyCredit,75);
assert.equal(res.passage.income,0);
assert.deepEqual(JSON.parse(read().story.monthResults),[80,5,75]);
let st=await store.getStory({});
const row=st.outcomes.find(x=>x.day===69);
assert.deepEqual([row.result,row.score,row.mission,row.safetyDecision,row.monthlySafetyCredit],["gaveup",5,false,"refer",75]);
assert.equal(st.career.safetyDecisions,1);
assert.equal(st.career.stamps,0);
assert.deepEqual(st.career.proficiency,{});
assert.deepEqual(st.career.trials,[]);
assert.equal(resultLabel(row),"安全対応（救急優先）");
assert.equal(resultLabel(st.outcomes[0]),"見送り");
const prior=compareVisit(row,storyFor(70).focus,{sex:"female"});
assert.equal(prior.status,"安全対応後の確認");
assert.match(prior.line,/施術をせず/);
const ordinaryPrior = st.outcomes[0];
const focus = storyFor(70).focus;
assert.match(compareVisit(ordinaryPrior,focus,{sex:"female"}).line,/施術を見送った/);
assert.match(compareVisit({...ordinaryPrior,result:"interrupted",clinicalOutcome:"discomfort"},focus,{sex:"female"}).line,/違和感/);
assert.match(compareVisit({...ordinaryPrior,result:"gaveup",clinicalOutcome:"unchanged"},focus,{sex:"female"}).line,/まだ変化を感じません/);
assert.match(compareVisit({...ordinaryPrior,result:"gaveup",clinicalOutcome:undefined},focus,{sex:"female"}).line,/話しきれなかった/);

const next=visitCase(storyFor(res.passage.nextDay),st,null,row);
assert.equal(next.visit.previous.safetyDecision,"refer");
const summary=summaryFor(st);
assert.deepEqual([summary.completed,summary.assessed,summary.safety,summary.cleared,summary.average],[2,1,1,0,0]);
const snapshot=values.get(key);
assert.equal((await store.finalizeVisit(safe)).status,"duplicate");
assert.equal(values.get(key),snapshot);

seed(91,g=>{
  g.story.calDay=1;g.story.career={...g.story.career,opened:true,streak:4,best:6,visits:10};
  g.player.wallet=1000;
});
let normal=await store.finalizeVisit({id:"real-treatment-91",xp:160,reputation:15,
 story:{...storyFor(91),run:1,result:"cleared",score:80,mission:false}});
assert.equal(normal.status,"committed");
st=await store.getStory({});
assert.equal(st.career.streak,5);
assert.equal(st.career.best,6);
let wallet=(await store.getPlayer({})).wallet;
assert.ok(await store.advanceToNextDay({day:91,run:1}));
res=await store.finalizeVisit(action(92,"safe-92","reassess"));
assert.equal(res.passage.safetyDecision,"reassess");
assert.equal(res.passage.monthlySafetyCredit,undefined);
assert.equal(res.passage.income,0);
st=await store.getStory({});
assert.equal(st.career.streak,5);
assert.equal(st.career.best,6);
assert.equal(st.career.visits,12);
assert.equal(st.career.safetyDecisions,2);
assert.equal((await store.getPlayer({})).wallet,wallet);
assert.equal(resultLabel(st.outcomes.at(-1)),"安全対応（本人の希望）");
assert.ok(await store.advanceToNextDay({day:92,run:1}));
seed(115);
res=await store.finalizeVisit(action(115,"wrong-115","reassess"));
assert.equal(res.passage.safetyDecision,undefined);
assert.equal((await store.getStory({})).career.streak,0);
assert.equal((await store.getStory({})).career.safetyDecisions,2);
assert.equal((await store.getPlayer({})).wallet,wallet);

// The presentation must not show a fabricated successful treatment or imply
// a failed clinical mission when the scripted safe decision was appropriate.
const source=readFileSync(new URL("../public/clinical-simulation/report.js",import.meta.url),"utf8");
assert.match(source,/通常の診察目標・試験・施術成績とは分けて評価/);
assert.match(source,/勤務評価には安全対応の成功相当/);
assert.match(source,/連続クリア数は増減せず維持/);
assert.match(source,/施術収入なし（施術未実施）/);
assert.match(source,/!properSafety && el\("section", "reasoning"/);
console.log("Safety decisions separate from treatment score, trial, income and streak: passed.");
