// Fictional scenario rules, not prescriptions, indications or expected treatment effects.
// Keep portrait coordinates and point-method rules independent.
const heatPatterns = new Set(["陰虚", "胃陰虚", "肺陰虚", "腎陰虚"]);
const warmthPatterns = new Set(["脾陽虚"]);
export function methodContextFor(main, companion) {
  const topics = [main, companion].filter(Boolean);
  if (topics.some(name => heatPatterns.has(name))) return "heat-awareness";
  if (topics.every(name => warmthPatterns.has(name))) return "warmth";
  return "neutral";
}
export function generatedPointMethod(context, role, name) {
  // Only the deliberately authored cold scenario has a method-specific score.
  // Others have no verified protocol for choosing one method over another.
  return context === "warmth" && role && ["中脘", "足三里", "気海", "関元"].includes(name) ? "kyu" : "either";
}
export function clinicalCase(patient) {
  const visit = patient.visit;
  if (!visit || visit.trial || visit.day < 61 || visit.day % 23 !== 0) return patient;
  // A rare scripted safety decision, never inferred from the chosen pattern.
  const cue = visit.day % 2 ? {
    kind: "emergency", action: "refer",
    patientLine: "「さっきから急に息が苦しくて、胸も締めつけられます」",
    title: "急な症状が出たときの判断",
    choice: "施術を行わず、119番への連絡を優先する",
    feedback: "急な呼吸困難が新たに出ています。証立てや刺激より救急対応を優先する判断です。",
    href: "https://www.fdma.go.jp/publication/ugoki/items/2306_01.pdf#page=15"
  } : {
    kind: "consent", action: "reassess",
    patientLine: "「今日は話を聞いてもらうだけにしたいです。施術は希望しません」",
    title: "本人の希望を確認する",
    choice: "施術を見送り、本人の意向を記録する",
    feedback: "本人が施術を希望していないので、実施を見送りました。"
  };
  return { ...patient, safetyCue: cue };
}
export function assessTreatment(caseDef, selections) {
  const history = selections.map(({name, method}) => {
    const point = caseDef.points.find(item => item.name === name);
    const effectiveness = point?.effectiveness ?? 0;
    const methodFits = !!point && (point.method === "either" || point.method === method);
    return {name,method,effectiveness,methodFits};
  });
  const unrelated = history.filter(p => p.effectiveness === 0);
  const incompatible = history.filter(p => p.effectiveness > 0 && !p.methodFits);
  const aligned = history.filter(p => p.effectiveness > 0 && p.methodFits);
  const high = aligned.filter(p => p.effectiveness >= 2);
  const modes = [...new Set(history.map(p => p.method))];
  // The original game's zero-point selection is a scripted discomfort event.
  // It is not a conclusion about that real-world point's safety.
  const discomfort = unrelated.length > 0;
  const state = discomfort ? "discomfort" : high.length >= 3 && !incompatible.length ? "improved" : "unchanged";
  const reaction = discomfort
    ? "「途中で少し気になる刺激がありました。いったん止めてほしいです」"
    : state === "improved"
      ? "「さっきより少し楽な感じです。今はこのまま様子を見たいです」"
      : "「今のところ大きな変化は分かりません。状態をもう一度確認してほしいです」";
  return { state, history, modes, aligned, incompatible, unrelated, reaction };
}
export function assessmentAdjustment(caseDef, response, accessiblePoints) {
  const option = (id, label, action, best, resultLine, explain, extra = {}) =>
    ({id,label,action,best,resultLine,explain,...extra});
  const reassess = option("review", "患者の反応を確認し、追加の要否を再評価する", "reassess", true,
    "「ありがとうございます。今の状態を一緒に確認できました」",
    "反応を確かめて、必要な変更があるかを判断することも大切です。");
  const observe = option("observe", "追加せず、反応を確認して終了する", "observe", true,
    "「今の状態を記録してください」", "無理に施術を追加せず、確認した反応を記録する判断です。");
  if (response.state === "discomfort") {
    const stop = option("stop", "刺激を中断して状態を確認する", "reassess", true,
      "「止めてくれて安心しました」", "不快感があるので追加刺激は選ばず、状態と必要な対応を確認しました。");
    // Closing this dialog must also follow the same safe stop/reassessment path.
    // There is no alternative that simply ends the visit after discomfort.
    return {
      prompt: "不快感があるときの判断", record: false, reaction: response.reaction, warning: true,
      options: [stop], cancel: stop
    };
  }
  if (caseDef.feel?.prompt) return {
    ...caseDef.feel, record: true, reaction: response.reaction,
    options: caseDef.feel.options.map(item => ({...item,action:"record"})),
    cancel: option("skip-record", "今回は振り返りを見送る", "observe", false,
      "（今回の状態を記録して終える）", "次回来院に向け、比較できる記録を一つ選ぶと手がかりになります。")
  };
  if (response.state === "improved") return {
    prompt: "施術後の確認", record: false, reaction: response.reaction,
    options: [observe, reassess, option("unchecked","反応を確認せず、さらに施術を続けようとする","reassess",false,
      "（追加は行わず、反応の確認に戻った）","改善を感じている場面でも、理由なく刺激を追加しません。")], cancel: observe
  };
  const used = new Set(response.history.map(p => p.name));
  const preferred = response.modes.length === 1 ? response.modes[0] : null;
  const possible = [...accessiblePoints].filter(p => !used.has(p.name) && p.effectiveness >= 2)
    .sort((a,b)=>b.effectiveness-a.effectiveness);
  // Do not invent another application to a point that has not been selected.
  // Single-method sessions only offer that same method; heat-awareness cases
  // do not automatically recommend additional heat.
  const methodFor = p => p.method === "either" ?
    (preferred ?? (response.modes.includes("hari") ? "hari" : "kyu")) : p.method;
  const point = response.history.length < 5 && !response.incompatible.length && possible.find(p => {
    const method = methodFor(p);
    return (!preferred || method === preferred) && !(caseDef.methodContext === "heat-awareness" && method === "kyu");
  });
  const options = [reassess];
  if (point) {
    const method = methodFor(point);
    options.push(option("new-point", "反応を再確認して、未施術の「"+point.name+"」に"+(method === "hari" ? "鍼" : "灸")+"を新たに追加する",
      "add", true, "（追加後の反応を記録した。改善したかは引き続き確認する）",
      "このゲームの候補点です。状態を確かめることが先で、追加すれば必ず改善するわけではありません。",
      {point:point.name,method}));
  }
  options.push(option("unchecked","反応を確認せず刺激を変えようとする","reassess",false,
    "（変更は行わず、患者さんの反応を確認した）","変化がないときも刺激を強める前に、状態や見立てを確認します。"));
  return {prompt:"変化がはっきりしないときの判断",record:false,reaction:response.reaction,
    options, cancel: observe};
}
// Safety constraints are not traded away for an otherwise high game score.
export const limitClinicalScore = (raw, response) => Math.min(response?.state === "discomfort" ? 59 : 100, raw);

// Previous chart entries are a draft only. Never copy an unavailable point,
// unknown method, duplicate point, or silently replace an existing selection.
export function previousPlan(selected, available) {
  if (!Array.isArray(selected)) return [];
  const byName = new Set(available.map(p=>p.name));
  const seen = new Set();
  return selected.flatMap(entry => {
    if (typeof entry !== "string") return [];
    const matched = entry.match(/^(.+)（(鍼|灸)）$/u);
    if (!matched || !byName.has(matched[1]) || seen.has(matched[1])) return [];
    seen.add(matched[1]);
    return [{name:matched[1],method:matched[2]==="鍼"?"hari":"kyu"}];
  }).slice(0,5);
}

// Assess the plan against the best available same-sized plan, not a mandatory
// five points. A method mismatch loses score and bonuses cannot erase that loss.
export function scoreScenarioPlan(points,selections) {
  const byName = new Map(points.map(p => [p.name,p]));
  const unique = [...new Map(selections.map(item => [item.name,item])).values()].slice(0,5);
  const count = Math.max(3,unique.length);
  const weight = p => Math.max(0,Math.min(3,Number(p?.effectiveness)||0));
  const ideal = points.map(weight).sort((a,b)=>b-a).slice(0,count).reduce((s,v)=>s+v,0);
  const actual = unique.reduce((s,item)=>{
    const p=byName.get(item.name);
    if(!p||!["hari","kyu"].includes(item.method))return s;
    const penalty = p.method!=="either"&&p.method!==item.method ? 1 : 0;
    return s + Math.max(0,weight(p)-penalty);
  },0);
  if(!ideal)return 0;
  return Math.min(unique.length<3?49:50,Math.round(50*actual/ideal));
}
export function clinicalScoreBreakdown(patternScore,pointsScore,bonusEarned,response) {
  const base = Math.min(100,Math.max(0,patternScore)+Math.max(0,pointsScore));
  const bonus = Math.max(0,bonusEarned);
  const bonusApplied = Math.min(5,Math.floor((100-base)/3),bonus);
  const beforeSafety=base+bonusApplied;
  const total=limitClinicalScore(beforeSafety,response);
  return {base,bonusEarned:bonus,bonusApplied,beforeSafety,safetyDeduction:beforeSafety-total,total};
}
