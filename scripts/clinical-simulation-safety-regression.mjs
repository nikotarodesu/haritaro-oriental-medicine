import assert from "node:assert/strict";
import { clinicalCase, assessTreatment, assessmentAdjustment, methodContextFor, generatedPointMethod, limitClinicalScore, scoreScenarioPlan, clinicalScoreBreakdown, previousPlan } from "../public/clinical-simulation/clinical-logic.mjs";
import { assessEvidence } from "../public/clinical-simulation/reasoning.mjs";
const points=[
 {name:"A",effectiveness:3,method:"kyu"},{name:"B",effectiveness:2,method:"either"},
 {name:"C",effectiveness:3,method:"hari"},{name:"D",effectiveness:1,method:"either"},
 {name:"E",effectiveness:3,method:"kyu"},{name:"F",effectiveness:0,method:"either"},
];
const patient={points};
const selection=(...entries)=>entries.map(([name,method])=>({name,method}));
const plan=(def,...entries)=>{
 const response=assessTreatment(def,selection(...entries));
 return {response,adjustment:assessmentAdjustment(def,response,points)};
};
let {response,adjustment}=plan(patient,["A","kyu"],["B","kyu"],["D","kyu"]);
assert.equal(response.state,"unchanged");
assert.deepEqual(adjustment.options.filter(x=>x.action==="add").map(x=>[x.point,x.method]),[["E","kyu"]]);
assert.ok(adjustment.options.every(x=>!x.point||!response.history.some(y=>y.name===x.point)));
assert.equal(adjustment.cancel.best,true);
({response,adjustment}=plan(patient,["B","hari"],["C","hari"],["D","hari"]));
assert.ok(adjustment.options.every(x=>x.method!=="kyu"));
({response,adjustment}=plan(patient,["A","kyu"],["B","kyu"],["E","kyu"]));
assert.equal(response.state,"improved");
assert.ok(adjustment.options.every(x=>!x.point));
assert.equal(adjustment.cancel.best,true);
({response,adjustment}=plan(patient,["A","kyu"],["B","hari"],["F","kyu"]));
assert.equal(response.state,"discomfort");
assert.ok(adjustment.warning && adjustment.options.every(x=>!x.point));
assert.equal(adjustment.options[0].best,true);
assert.equal(adjustment.options.length,1);
assert.equal(adjustment.cancel,adjustment.options[0]);
assert.equal(adjustment.cancel.action,"reassess");
assert.equal(limitClinicalScore(98,response),59);
assert.equal(limitClinicalScore(98,{state:"improved"}),98);
({response,adjustment}=plan(patient,["A","hari"],["B","hari"],["D","hari"]));
assert.equal(response.incompatible.length,1);
assert.ok(adjustment.options.every(x=>!x.point));
({response,adjustment}=plan({...patient,methodContext:"heat-awareness"},["A","kyu"],["B","kyu"],["D","kyu"]));
assert.ok(adjustment.options.every(x=>x.method!=="kyu"));
const expanded = {...patient,feel:{prompt:"経過記録",options:[{id:"a",label:"記録",best:true}]}};
({response,adjustment}=plan(expanded,["A","kyu"],["B","kyu"],["E","kyu"]));
assert.equal(adjustment.record,true);
assert.equal(adjustment.options[0].action,"record");
({response,adjustment}=plan(expanded,["A","kyu"],["B","kyu"],["F","kyu"]));
assert.equal(adjustment.record,false);
assert.equal(generatedPointMethod(methodContextFor("腎陰虚"),"main","腎兪"),"either");
assert.equal(methodContextFor("脾陽虚","腎陰虚"),"heat-awareness");
assert.equal(generatedPointMethod(methodContextFor("脾陽虚"),"main","足三里"),"kyu");
assert.equal(generatedPointMethod(methodContextFor("脾陽虚"),null,"足三里"),"either");
assert.equal(clinicalCase({visit:{day:69,trial:false}}).safetyCue.action,"refer");
assert.equal(clinicalCase({visit:{day:92,trial:false}}).safetyCue.action,"reassess");
assert.ok(!clinicalCase({visit:{day:69,trial:true}}).safetyCue);
assert.ok(!clinicalCase({visit:{day:23,trial:false}}).safetyCue);
assert.deepEqual(previousPlan(["A（灸）","A（鍼）","C（鍼）","X（鍼）","E"],points),[{name:"A",method:"kyu"},{name:"C",method:"hari"}]);
assert.deepEqual(previousPlan(null,points),[]);
const candidates=["血虚","心血虚","肝血虚"];
const a={relevance:"key",supports:candidates,id:"a"},b={relevance:"key",supports:candidates,id:"b"},c={relevance:"key",supports:["血虚"],id:"c"},d={relevance:"key",supports:["心血虚"],id:"d"};
let evidence=assessEvidence([a,b],"血虚",null,candidates,[a,b,c]);
assert.equal(evidence.strength,1);
assert.equal(evidence.decisive,false);
assert.equal(evidence.canDiscriminate,true);
assert.equal(assessEvidence([a,c],"血虚",null,candidates,[a,b,c]).decisive,true);
evidence=assessEvidence([a,d],"血虚",null,candidates);
assert.equal(evidence.strength,.5);
assert.equal(evidence.irrelevant,1);
assert.equal(assessEvidence([c,d],"血虚","心血虚",candidates).linked,true);
assert.equal(assessEvidence([c],"血虚","心血虚",candidates).linked,false);
// Three well-chosen points can earn full plan credit; extra points are
// optional. Bonuses never erase a gap in the two assessed competencies.
assert.equal(scoreScenarioPlan(points,selection(["A","kyu"],["C","hari"],["E","kyu"])),50);
assert.equal(scoreScenarioPlan(points,selection(["A","kyu"],["C","hari"],["E","kyu"],["B","hari"],["D","kyu"])),50);
assert.equal(scoreScenarioPlan(points,selection(["A","hari"],["C","hari"],["E","kyu"])),44);
assert.equal(scoreScenarioPlan(points,selection(["A","hari"],["C","kyu"],["E","hari"])),33);
assert.ok(scoreScenarioPlan(points,selection(["A","kyu"],["A","kyu"],["C","hari"]))<50);
for (let base=50;base<100;base++) assert.ok(clinicalScoreBreakdown(50,base-50,100,{state:"improved"}).total<100);
assert.equal(clinicalScoreBreakdown(50,50,100,{state:"improved"}).total,100);
assert.equal(clinicalScoreBreakdown(50,44,30,{state:"unchanged"}).total,96);
assert.deepEqual(clinicalScoreBreakdown(50,50,15,{state:"discomfort"}),{base:100,bonusEarned:15,bonusApplied:0,beforeSafety:100,safetyDeduction:41,total:59});
console.log("clinical simulation safety and consistency regression passed");
