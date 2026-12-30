import assert from 'node:assert/strict';
import * as engine from '../public/clinical-simulation/engine.js';
import {visitCase} from '../public/clinical-simulation/visits.js';
import {clinicalCase,assessTreatment,scoreScenarioPlan,clinicalScoreBreakdown,assessmentAdjustment} from '../public/clinical-simulation/clinical-logic.mjs';
import {scoreSteps} from '../public/clinical-simulation/report.js';
const m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
const story=await engine.store.getStory({});
let tested=0,three=0,wrongPlan=0,allMoxa=0,discomfort=0,empty=0;
for(let day=1;day<=185;day++){
 const v=engine.storyFor(day),c=clinicalCase(visitCase(v,story,null));
 for(const lv of [1,5,18,31,50]){
  const available=c.points.filter(p=>engine.unlocked(p.name,lv)).sort((a,b)=>b.effectiveness-a.effectiveness);
  if(available.length<3){empty++;continue}
  const chosen=available.slice(0,3).map(p=>({name:p.name,method:p.method==='kyu'?'kyu':'hari'}));
  const s=scoreScenarioPlan(available,chosen);assert.equal(s,50);three++;
  const wrong=chosen.map(p=>{let pt=available.find(x=>x.name===p.name);return {...p,method:pt.method==='kyu'?'hari':pt.method==='hari'?'kyu':p.method}});
  if(wrong.some((p,i)=>p.method!==chosen[i].method)){const q=scoreScenarioPlan(available,wrong);assert.ok(q<50);assert.ok(clinicalScoreBreakdown(50,q,100,{state:'unchanged'}).total<100);wrongPlan++;}
  const moxa=chosen.map(p=>({...p,method:'kyu'}));const r=assessTreatment(c,moxa),adj=assessmentAdjustment(c,r,available);
  assert.equal(adj.options.filter(o=>o.method==='hari').length,0);allMoxa++;
  if(available.some(x=>x.effectiveness===0)){let p=available.find(x=>x.effectiveness===0);let d=assessTreatment(c,[...chosen.slice(0,2),{name:p.name,method:'hari'}]);assert.equal(d.state,'discomfort');assert.equal(clinicalScoreBreakdown(50,50,100,d).total,59);assert.equal(assessmentAdjustment(c,d,available).options.filter(o=>o.action==='add').length,0);discomfort++}
  tested++;
 }
}
const c=engine.tutorialCase, points=c.points.slice(0,3).map(x=>x.name), methods=Object.fromEntries(points.map(x=>[x,'hari']));
let tally=0;
for(let p=0;p<=50;p+=5)for(let q=0;q<=50;q+=5)for(let state of ['improved','discomfort']){
 let b=clinicalScoreBreakdown(p,q,25,{state});
 let rows=scoreSteps({caseDef:c,askedQs:[],pickedExams:[],chartFoundIds:[],pScore:p,ptScore:q,points,methods,hearts:3,heartBonus:15,bedBonus:0,total:b.total,scoreBreakdown:b});
 assert.equal(rows.at(-1).sum,b.total);assert.equal(rows.reduce((v,r)=>v+r.score,0),b.total);tally++;
}
assert.equal(empty,0);
assert.equal(tested,925);
assert.ok(wrongPlan>0 && discomfort>0);
console.log({tested,three,wrongPlan,allMoxa,discomfort,empty,tally});

// Exercise the actual tally with the varied point lists produced by the
// campaign. The visible running total and each signed adjustment must agree
// with the already settled score; a safety deduction must never be hidden.
let scenarioTallies=0;
for (let day=1;day<=365;day++) {
  const v=engine.storyFor(day),c=clinicalCase(visitCase(v,story,null));
  for (const lv of [1,5,18,31,50]) {
    const available=c.points.filter(p=>engine.unlocked(p.name,lv));
    const ordered=[...available].sort((a,b)=>b.effectiveness-a.effectiveness);
    for (const [count,reverse] of [[1,false],[3,false],[5,false],[3,true]]) {
      const picked=(reverse?[...ordered].reverse():ordered).slice(0,count);
      if(!picked.length) continue;
      for (const mode of ["fit","hari","kyu"]) {
        const plan=picked.map(p=>({name:p.name,method:mode==="fit"?(p.method==="kyu"?"kyu":"hari"):mode}));
        const ptScore=scoreScenarioPlan(available,plan);
        const response=assessTreatment(c,plan);
        for (const pScore of [0,25,50]) {
          const b=clinicalScoreBreakdown(pScore,ptScore,30,response);
          const rows=scoreSteps({caseDef:c,askedQs:c.questions.slice(0,2),pickedExams:c.exams.slice(0,1),
            chartFoundIds:c.chart.slice(0,1).map(x=>x.id),pScore,ptScore,points:plan.map(x=>x.name),
            methods:Object.fromEntries(plan.map(x=>[x.name,x.method])),hearts:3,heartBonus:15,
            bedBonus:5,total:b.total,scoreBreakdown:b});
          assert.equal(rows.at(-1).sum,b.total);
          assert.equal(rows.filter(x=>x.part==="配穴").length,plan.length);
          assert.equal(rows.filter(x=>x.part==="証立て").length,c.companion?2:1);
          let accumulated=0;
          for(const row of rows){
            assert.ok(Number.isInteger(row.score));
            accumulated+=row.score;
            assert.equal(row.sum,accumulated);
            assert.ok(row.sum>=0&&row.sum<=100);
            if(row.part!=="安全")assert.ok(row.score>=0);
          }
          assert.equal(rows.filter(x=>x.part==="安全").reduce((sum,x)=>sum+x.score,0)||0,-b.safetyDeduction||0);
          assert.equal(rows.filter(x=>x.part==="ボーナス").reduce((sum,x)=>sum+x.score,0),b.bonusApplied);
          scenarioTallies++;
        }
      }
    }
  }
}
console.log("Campaign tally matrix: "+scenarioTallies+" score presentations passed.");
