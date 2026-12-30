import assert from "node:assert/strict";
import { storyFor } from "../public/clinical-simulation/engine.js";
import { visitCase, metObjective, rulesFor } from "../public/clinical-simulation/visits.js";
import { makeCheckpointContext, normalizeCheckpointState } from "../public/clinical-simulation/checkpoint.mjs";

// Exhaustively pick available questions within their diagnostic budget, plus
// the actual free context slot, up to 2 key probes, chart, and ungated exams.
// This is a conservative source-level reachability test (no skills/equipment).
function maxDecisive(patient, mandatory) {
  const eligible = new Set(patient.decisiveIds ?? patient.hiddenIds);
  const chart = patient.chart.filter(x=>x.clueTitle).length;
  const exam = Math.min(patient.examLimit, patient.exams.filter(x=>x.relevance==="key"&&eligible.has(x.id)&&!x.skillGate).length);
  const items = patient.questions.filter(q=>!q.requiresSkill).map(q=>({
    id:q.id, direct:Number(q.relevance==="key"&&eligible.has(q.id)),
    press:Number(q.press?.relevance==="key"), cost:q.freeContext?0:1
  }));
  let best = -1;
  function choose(start,picked,spent,direct,press) {
    if(!mandatory||picked.includes(mandatory)) best=Math.max(best,direct+Math.min(2,press)+chart+exam);
    for(let i=start;i<items.length;i++) {
      const item=items[i];
      if(spent+item.cost>patient.questionLimit)continue;
      choose(i+1,[...picked,item.id],spent+item.cost,direct+item.direct,press+item.press);
    }
  }
  choose(0,[],0,0,0);
  return best;
}
let cases=0,trials=0,listen=0,freeContexts=0,single=0,compound=0;
for(const run of [1,2]) {
  const outcomes=[];
  for(let day=1;day<=700;day++) {
    const visit=storyFor(day);
    const prior=outcomes.findLast(row=>row.patientId===visit.patientId)??null;
    const patient=visitCase(visit,{career:{run,rooms:[]},outcomes},null,prior);
    const mission=patient.visit.mission.id;
    const mandatory=mission==="listen"?"course":mission==="focus"?patient.visit.question:null;
    const course=patient.questions.find(question=>question.id==="course");
    const rules=rulesFor(visit,run);
    assert.equal(patient.questionLimit,rules.questions);
    assert.equal(patient.decisiveNeed,rules.need);
    assert.ok(maxDecisive(patient,mandatory)>=patient.decisiveNeed,`run ${run}, day ${day}, ${mission}`);
    if(course) {
      if(patient.companion) {
        compound++;
        assert.equal(course.relevance,"key");
        assert.deepEqual(course.supports,[patient.companion]);
        assert.equal(Boolean(course.freeContext),false);
      } else {
        single++;
        assert.equal(course.relevance,"low");
        assert.deepEqual(course.supports,[]);
        assert.ok(!patient.decisiveIds.includes("course"));
        assert.equal(Boolean(course.freeContext),mission==="listen");
      }
      if(course.freeContext) {
        assert.equal(mission,"listen");
        assert.equal(metObjective(patient,{cleared:true,asked:["course"]}),true);
        freeContexts++;
      }
    }
    if(patient.strictDecisive)trials++;
    if(mission==="listen") {
      listen++;
      assert.equal(metObjective(patient,{cleared:true,asked:["course"]}),true);
    }
    outcomes.push({day,caseId:visit.caseId,patientId:visit.patientId,focus:visit.focus,result:"cleared",
      score:90,listened:true,clinicalOutcome:"improved",clinicalAction:"record",tracking:patient.memoTopic??null,complaint:patient.chiefComplaint});
    cases++;
  }
}
assert.equal(cases,1400);
assert.ok(trials>0&&listen>0&&freeContexts>0&&single>0&&compound>0);
const newPatient=visitCase(storyFor(91),{career:{run:1,rooms:[]},outcomes:[]},null,null);
assert.equal(newPatient.questions.find(q=>q.id==="course").relevance,"low");
assert.deepEqual(newPatient.questions.find(q=>q.id==="course").supports,[]);

// Goals must be attainable and not awarded by an unrelated successful
// encounter. Include multiple career loops with prior fictional visits,
// without changing era, scores, salary, rewards or patient outcomes.
const goals=new Map();
let goalChecks=0;
for(let run=1;run<=6;run++){
  const outcomes=[];
  for(let day=1;day<=700;day++){
    const visit=storyFor(day);
    const prior=outcomes.findLast(row=>row.patientId===visit.patientId)??null;
    const patient=visitCase(visit,{career:{run,rooms:[]},outcomes},null,prior);
    const id=patient.visit.mission.id;
    goals.set(id,(goals.get(id)??0)+1);
    const achieved={cleared:true,total:80,decisive:patient.decisiveNeed,linked:!!patient.companion,
      asked:["course",patient.visit.question],probed:true,exams:2,evidence:3,order:"match",
      chart:true,first:true,forecast:true};
    const missing={trial:{total:74},listen:{asked:[patient.visit.question]},focus:{asked:[]},
      probe:{probed:false},exam:{exams:1},clues:{evidence:2},order:{order:"partial"},
      chart:{chart:false},first:{first:false},forecast:{forecast:false}}[id];
    assert.ok(missing,id);
    assert.equal(metObjective(patient,achieved),true);
    assert.equal(metObjective(patient,{...achieved,cleared:false}),false);
    assert.equal(metObjective(patient,{...achieved,...missing}),false);
    assert.equal(patient.points.length,new Set(patient.points.map(point=>point.name)).size);
    assert.ok(patient.points.length<=18);
    assert.ok(!patient.order?.lead||[...patient.order.lead,...patient.order.support].every(name=>patient.points.some(point=>point.name===name)));
    assert.ok(id!=="focus"||patient.questions.some(question=>question.id===patient.visit.question));
    assert.ok(id!=="listen"||patient.questions.some(question=>question.id==="course"));
    goalChecks+=9;
    if(id==="trial"){
      assert.equal(metObjective(patient,{...achieved,decisive:patient.decisiveNeed-1}),false);
      if(patient.companion)assert.equal(metObjective(patient,{...achieved,linked:false}),false);
      goalChecks+=patient.companion?2:1;
    }
    outcomes.push({day,caseId:visit.caseId,patientId:visit.patientId,focus:visit.focus,
      result:"cleared",score:90,listened:true,clinicalOutcome:"improved",
      tracking:patient.memoTopic??null,complaint:patient.chiefComplaint});
  }
}
assert.equal(goals.size,10);
assert.equal([...goals.values()].reduce((sum,n)=>sum+n,0),4200);
console.log("Objective and candidate integrity across six career loops",Object.fromEntries(goals),goalChecks);

// A free context question may be resumed, but cannot enlarge diagnostic slots.
const caseDef={id:"fictional-case",questionLimit:2,examLimit:2,companion:"兼証",
  questions:[{id:"q1",press:{bonusAnswer:"架空"}},{id:"q2"},{id:"q3",press:{answer:"架空"}},{id:"course",freeContext:true}],
  exams:[{id:"e1"},{id:"e2"},{id:"e3"}],chart:[{id:"memo",clueTitle:"記録"},{id:"bio"}],
  patternOptions:["主証","兼証","別証"],points:[{name:"A"},{name:"B"},{name:"C"},{name:"D"}]};
const ctxArgs={mode:"story",encounterId:"fiction-course",run:1,day:15,visitDay:15,preparation:null,caseDef,level:5,
  player:{skillLevels:{monshin:2},skillBranches:{monshin:"words"},items:["book"],reputation:20},
  training:{skills:[]},spiritLimit:100,followupLimit:2,pointNames:["A","B","C"],observedIds:["o1","o2"]};
const context=makeCheckpointContext(ctxArgs);
const base={phase:"treatment",asked:["q1","q2"],followups:["q1"],timed:["q1"],examined:["e1"],paid:["e1"],observed:["o1"],
  viewed:["memo","bio"],found:["memo"],evidence:["press:q1","e1","chart:memo"],chosen:["A","B","C"],wrong:["別証"],
  evaded:[],visited:["interview","exam","pattern","treatment"],grades:{e1:"full"},partialExams:{e1:false},methods:{A:"kyu",B:"hari",C:"kyu"},
  slots:{main:"主証",other:"兼証",active:"main"},accepted:"主証",patternScore:40,hypothesis:{pattern:"主証",confidence:2},
  prediction:"主証",confirmation:"match",cue:null,spirit:40,hearts:2,recovered:false,shaken:true,misses:1,shortages:0,
  warnings:0,helped:false,referred:true,losses:[{key:1,reason:"架空の不正解"}],
  log:[{key:1,who:"patient",text:"架空の主訴",highlight:"主訴",angry:false}],confidence:2,confirmed:true};
assert.ok(normalizeCheckpointState({...base,asked:["q1","q2","course"]},context));
assert.equal(normalizeCheckpointState({...base,asked:["q1","q2","q3"]},context),null);
assert.equal(normalizeCheckpointState({...base,asked:["q1","q2","q3","course"]},context),null);
assert.equal(normalizeCheckpointState({...base,asked:["q1","course","course"]},context),null);
assert.ok(normalizeCheckpointState({...base,asked:["q1","course"]},context));
const legacy=makeCheckpointContext({...ctxArgs,caseDef:{...caseDef,questions:caseDef.questions.slice(0,-1)}});
assert.ok(normalizeCheckpointState(base,legacy));
console.log("course context regression passed",{cases,trials,listen,freeContexts,single,compound});
