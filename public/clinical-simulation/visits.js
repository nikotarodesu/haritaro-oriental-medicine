import { cases, tutorialCase, days, storyFor, shortLabel } from "./engine.js";
import { caseIds, people, dayLabel, finalDay } from "./campaign.mjs";
import { priorVisit, followupBonus } from "./career.mjs";
import { expandedTemplate } from "./episodes.js";
import { extendPlan } from "./point-deck.mjs";
import { profiles as lessons } from "./patterns.mjs";

// Change the focus within a coherent set. The sprites, four exams, candidate
// explanations and point ratings always come from the same original case.
const themes = {
  W: [
    ["肩の張り","夕方になると肩が張って、頭も締めつけられます","q1","夕方に仕事が重なると、肩が張って頭を帯で巻いたようになります。"],
    ["忙しい日の変化","忙しくなると、首と肩がこわばるんです","q2","急かされるとイライラして、深いため息が出ます。休みの日とは違います。"],
    ["喉のつかえ","肩がこる日に、喉に何か残る感じもします","q5","話を切り出す前に喉が詰まった感じがして、飲み込んでもすっきりしません。"],
    ["移動する張り","肩が張るんですが、いつも同じ場所じゃなくて","q4","肩だったり首筋だったり、張る場所が日ごとに動くんです。"],
  ],
  K: [
    ["腰の重さ","じっとしていると腰の重だるさが気になってね","q1","刺す痛みじゃないんだ。夕方になると腰全体が重く、温かいと楽だね。"],
    ["夜中の目覚め","夜中に何度も起きるから朝がつらいよ","q2","夜はトイレで三度、昨夜は四度も起きた。毎晩のことになっているよ。"],
    ["足腰の頼りなさ","階段を前にすると、足腰がどうにも心もとない","q6","一段ずつならいいが、続くと膝が頼りなくなる。腰も重いよ。"],
    ["足腰の冷え","腰から下が冷えて、歩くと重だるくなるんだ","q3","上半身よりも、腰と足が冷える。腰のカイロが手放せなくてね。"],
  ],
  R: [
    ["雨の日の重さ","空が曇ると体が重くて、動き出せません","q1","雨が続くと体が重くて、胃もすっきりしません。晴れた日とは違います。"],
    ["夕方のむくみ","帰るころには足がむくんで、靴がきついです","q2","朝はまぶた、夕方は脚。靴下の跡がしばらく残っています。"],
    ["食後のもたれ","飲み物を口にすると、胃がもたれてしまって","q3","食べたあとに胃が重くて、水を飲むと中でチャプチャプ鳴る感じがします。"],
    ["全身のだるさ","体に重い毛布をかぶったみたいです","q4","頭から脚まで重くて、夕方になると靴下の跡も気になります。"],
  ],
  M: [
    ["胃から脇への張り","腹が張って食が進まん。店にいると特につらい","q1","忙しくなると胃のあたりだけでなく、脇腹まで突っ張ってくるんだ。"],
    ["食後の眠気","少し食べただけで眠い。腹も張るんだ","q3","量を減らしても張るし、食べたあとは仕事中でも眠気が出る。"],
    ["食欲の波","食べられる日と、箸が進まない日の差が大きいんだ","q12","気がかりがあると食欲が落ちる。食べたくなる日もあるのに、腹は張る。"],
    ["気分とお腹","心配事が続いて、胃も張るし体もだるい","q2","気を張る仕事が続くと、ため息が増える。腹の張りも強くなるんだ。"],
  ],
  E: [
    ["疲れやすさ","少し動くだけで、すぐ座りたくなります","tq1","朝の用事が終わるころには、横になりたくなるほど疲れます。"],
    ["食の細さ","食べられる量が少なくて、すぐに疲れます","tq2","食欲がわかないし、少し食べただけでお腹が張ってきます。"],
    ["汗と疲れ","動いていないのに汗ばんで、疲れが抜けません","tq3","静かに座っていても、じわっと汗がにじんでくるんです。"],
    ["声の弱り","話を続けるうちに声が小さくなってしまって","tq4","最初は普通に話せても、長く話すと息が切れて声に力が入らなくなります。"],
  ],
};
const profiles = [...cases, tutorialCase];
// The first practice encounter is narrated by 安田さん. Other people can
// share the same findings, but should keep their own voice on a later visit.
function adaptQuestion(item) {
  if (item.id === "tq1") return { ...item, press: { ...item.press,
    answer: "「椅子から立つと、ふっと力が抜けるんです。横になりたくなります」",
    bonusAnswer: "「立つときに壁に手をつくことが増えました」" } };
  if (item.id === "tq5") return { ...item, press: { ...item.press,
    answer: "「目覚ましより先に起きます。寝ても疲れが取れてない気がします」" } };
  if (item.id === "tq6") return { ...item, answer: "「冷えは特にないです。手足はいつも温かいほうです」" };
  return item;
}
const replies = {
  f1: "「下腹から温かさが広がって、体が軽いです」",
  f2: "「そこはちょっと疲れる感じがします…」",
  f3: "「うーん、なんだか落ち着きません…」",
};
const sharedDialogue = {
  confirmLines: {
    match: "「そうです。食事のことも汗のことも、同じ頃から気になっています」",
    near: "「近い気もしますが、少し違うような…」",
    off: "「うーん、私が感じているのとは違います」",
  },
  feel: { ...tutorialCase.feel, reaction: "「お腹の奥がじんわり温かいです。でも、まだ少しだるくて」",
    options: tutorialCase.feel.options.map(item => ({ ...item, resultLine: replies[item.id] })) },
};

function clinicNote(person, visit) {
  const routine = person.routine;
  if (person.sex === "male" && person.id !== "iwa") return [
    routine + "その日の夜のことも書いておいたよ。",
    "手帳に丸をつけた日はこれだ。" + routine,
    routine + "帰りに、いつもと違うところを思い出してみたよ。",
    "今度は何も予定のない日と比べてみたよ。" + routine,
    routine + "何時ごろ気になったかも覚えてきたよ。",
  ][(visit.encounter + visit.day) % 5];
  return [
    routine + "その日の夜に、気になったことを書きました。",
    "先週の手帳には丸をつけた日があります。" + routine,
    routine + "いつもと違ったところを、帰り道に思い出してみました。",
    "今度は予定のない日と比べてみたんです。" + routine,
    routine + "一日の中で、何時ごろ気になったかも覚えてきました。",
  ][(visit.encounter + visit.day) % 5];
}
const original = key => profiles.find(item => item.id === key);
export const patientName = row => people[row.patientId ?? days[row.day - 1]?.patientId]?.name ?? original(row.caseId)?.name;
export const chief = row => row.complaint ?? original(row.caseId)?.chiefComplaint;
export const resultLabel = row => row.safetyDecision === "refer" ? "安全対応（救急優先）"
  : row.safetyDecision === "reassess" ? "安全対応（本人の希望）"
  : ({ interrupted: "中断", gaveup: "見送り" })[row.result] ?? row.score + "点";

export function compareVisit(prior, focus, person) {
  if (!prior) return null;
  const was = prior.focus ?? days[prior.day - 1]?.focus;
  const concern = was ? lessons[was.split("+")[0]]?.subject ?? themes[was[0]]?.[Number(was[1])]?.[0] : "前の訴え";
  const family = key => original(caseIds[key[0]])?.correctPattern ?? key.split("+")[0];
  const shift = (was ? family(was) : original(prior.caseId)?.correctPattern) !== family(focus);
  const casual = person?.sex === "male" && person.id !== "iwa";
  // A game score or a successful interview is not a patient symptom outcome.
  // A legacy record without an explicit reaction remains unassessed.
  const reaction = prior.clinicalOutcome;
  let line;
  if (prior.safetyDecision === "refer") {
    line = casual ? "前回は施術せず、急な症状への対応を優先してもらったね。その後のことを話すよ。" : "前回は施術をせず、急な症状への対応が先でした。その後のことをお話しします。";
  } else if (prior.safetyDecision === "reassess") {
    line = casual ? "前回はわしの希望で施術を見送ってもらったね。今日は改めて話すよ。" : "前回は私の希望で施術を見送りました。今日は改めてお話しします。";
  } else if (reaction === "discomfort") {
    line = casual ? "前回の施術のあと、気になる違和感があったんだ。" : "前回の施術のあと、違和感が気になりました。";
  } else if (reaction === "unchanged") {
    line = casual ? "前に話した「" + concern + "」は、まだ変化を感じないよ。" : "前に話した「" + concern + "」は、まだ変化を感じません。";
  } else if (reaction === "deferred") {
    line = casual ? "前回は施術を見送ったから、その後の様子を話すよ。" : "前回は施術を見送ったので、その後の様子をお話しします。";
  } else if (reaction === "improved") {
    line = casual ? "前回は少し楽になったよ。その後のことも話すよ。" : "前回は少し楽に感じました。その後のこともお話しします。";
  } else if (prior.result === "interrupted") {
    line = casual ? "前にうまく話せなかったこと、もう一度いいかい。" : "前はうまく話せなかったので、今日はもう一度聞いてほしくて。";
  } else if (prior.result === "gaveup") {
    line = casual ? "話しそびれたことを、書いてきたよ。" : "前に話しきれなかったことをメモしてきました。";
  } else {
    line = casual ? "前のこと、その後の様子も伝えておくよ。" : "前に話したことが、その後どうだったかお話しします。";
  }
  if (shift) line += casual ? "今日は別のことも気になってね。" : "今日は別のことも気になっています。";
  return { concern, line, shift, bonus: followupBonus(prior),
    status: prior.safetyDecision ? "安全対応後の確認" : shift ? "別の訴え" : "経過を確認" };
}

// A symptom the player chose to track can resurface several visits later.
// Use only real, earlier notes for this patient, including during replays.
function followupNotes(visit, story) {
  if (!visit.main || visit.practice) return null;
  for (const name of [visit.main, visit.companion].filter(Boolean)) {
    const topic = lessons[name].other[0];
    const past = story.outcomes.filter(row => row.patientId === visit.patientId &&
      row.day < visit.day && row.tracking === topic).slice(-2);
    if (!past.length) continue;
    const wasSecondary = past.at(-1).focus?.split("+")[1] === name;
    const role = name !== visit.main ? "今日もあわせて相談したいです。"
      : wasSecondary ? "前は最後に少し話しただけでしたが、今はいちばん気になります。"
      : "今も気になるので、また記録してきました。";
    return { dates: past.map(row => dayLabel(row.day)), topic, line: "『" + topic + "』のこと、" + role };
  }
  return null;
}

const tasks = {
  listen: "「前回からの変化」を聞く", probe: "問診で一度深掘りする",
  clues: "根拠を3つ選ぶ", chart: "カルテから手がかりを見つける",
  order: "配穴の順番ボーナスを取る", first: "証を一度で当てる",
  forecast: "仮説を宣言して的中させる", exam: "観察を2つ記録する",
};

function objective(visit, previous, lead, target) {
  if (visit.trial) return { id: "trial", label: (visit.companion ? "両方の根拠を選び、" : "") + "決め手" + target + "件・75点以上", bonus: 45 };
  const menu = ["focus", "chart", "probe", "first", "exam", "clues"];
  if (visit.day >= 16) menu.push("order", "forecast");
  const id = previous && (visit.encounter === 2 || visit.day % 5 === 0) ? "listen" :
    menu[(visit.day + visit.encounter * 3) % menu.length];
  if (id === "focus" && visit.day <= 4 && lead.requiresSkill) return { id: "chart", label: tasks.chart, bonus: 15 };
  return { id, label: id === "focus" ? "「" + shortLabel(lead.label) + "」を聞く" : tasks[id], bonus: 15 };
}

export function metObjective(patient, stats) {
  const id = patient.visit?.mission.id;
  if (!id || !stats.cleared) return false;
  switch (id) {
    case "trial": return stats.total >= 75 && stats.decisive >= patient.decisiveNeed && (!patient.companion || stats.linked);
    case "listen": return stats.asked.includes("course");
    case "focus": return stats.asked.includes(patient.visit.question);
    case "probe": return stats.probed;
    case "exam": return stats.exams >= 2;
    case "clues": return stats.evidence === 3;
    case "order": return stats.order === "match";
    case "chart": return stats.chart;
    case "first": return stats.first;
    case "forecast": return stats.forecast;
    default: return false;
  }
}

function permute(items, seed) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function rulesFor(visit, run = 1) {
  const n = visit.day;
  const tier = (n < 8 ? 0 : n <= 15 ? 1 : n <= 30 ? 2 : n <= 60 ? 3 : 4);
  const level = Math.min(5, tier + (run > 1 && n > 5 ? 1 : 0) + Number(!!visit.independent && visit.trial));
  const need = Math.min(5, [2, 3, 3, 4, 4, 5][level] + Number(visit.trial));
  return { level, need, questions: [5, 5, 4, 4, 3, 3][level], blind: level >= 3 || visit.trial };
}

const patterns = [...new Set(profiles.flatMap(item => item.patternOptions))];
function candidates(base, rules, seed) {
  const fixed = [base.correctPattern, ...(base.companion ? [base.companion] : []), ...Object.keys(base.nearMiss)];
  const all = [...new Set([...patterns, ...Object.keys(lessons)])];
  const pool = permute(all.filter(name => !fixed.includes(name)), seed + 17);
  const choices = [...fixed, ...pool].slice(0, rules.level >= 3 || base.companion ? 6 : 5);
  return permute(choices, seed + 5);
}

// Keep each appointment stable on reload and while XP or calendar queries refresh.
export function visitCase(visit, story, event = null, prior = priorVisit(story, visit, days)) {
  const { day, patientId, focus } = visit;
  const person = people[patientId];
  const { run, rooms } = story.career;
  const seed = day * 139 + run * 577;
  const template = visit.main ? expandedTemplate(visit, person, seed) : original(visit.caseId);
  const base = day > 4 ? extendPlan(template, seed) : template;
  const previous = prior && {
    day: prior.day, caseId: prior.caseId, focus: prior.focus, listened: prior.listened,
    pattern: prior.pattern, complaint: chief(prior), result: prior.result,
    score: prior.score, selected: prior.selected, evidence: prior.evidence, tracking: prior.tracking,
    clinicalOutcome: prior.clinicalOutcome, clinicalAction: prior.clinicalAction, clinicalAdjustment: prior.clinicalAdjustment,
    safetyDecision: prior.safetyDecision, monthlySafetyCredit: prior.monthlySafetyCredit,
  };
  const comparison = compareVisit(prior, focus, person);
  const [subject, complaint, question, answer] = base.theme ?? themes[focus[0]][Number(focus[1])];
  const rules = rulesFor(visit, run);
  const lead = base.questions.find(q => q.id === question);
  const isReturn = !!previous;
  const newEpisode = day > 4;
  const title = visit.title;
  const mission = objective(visit, previous, lead, rules.need);
  const expanding = day >= 8;
  const detail = day === 5 ? "今度は、食後の仕事のことも話しておこうと思ってな。"
    : visit.independent ? clinicNote(person, visit) : visit.morningLine;
  const complaintNow = newEpisode ? complaint : base.chiefComplaint;
  const notes = previous && followupNotes(visit, story);
  const current = { ...visit, previous, comparison, mission, question, subject, rules, event, notes };
  const next = {
    ...base, visit: current,
    questionLimit: rules.questions + Number(event === "talk") + Number(!!visit.independent && rooms.includes("desk")),
    extraSpirit: (comparison?.bonus ?? 0) + (event === "look" ? 15 : 0) + (visit.independent && rooms.includes("garden") ? 10 : 0),
    decisiveNeed: rules.need, strictDecisive: visit.trial,
    shortageLine: "まだ話していないことがあります。カルテと今日の変化も見てください。",
    difficulty: Math.min(5, rules.level + 1),
  };
  if (!newEpisode) return next;
  const handoff = previous?.tracking ? "前に話した『" + previous.tracking + "』の記録も持ってきました。" : "";
  const opening = notes?.line ?? (handoff + (comparison?.line ?? ""));
  const secondary = lessons[base.companion]?.other;
  const course = opening + (opening && secondary ? "" : detail) +
    (secondary ? (notes?.topic === secondary[0] ? "" : "それと、") + secondary[1] : "");
  // A conversation about everyday life or a previous visit is important,
  // but cannot support a current pattern without a stated current symptom.
  // A compound encounter appends a real scripted secondary complaint above;
  // only that specific answer can supply decisive evidence for the background.
  const courseIsDecisive = typeof secondary?.[1] === "string" && !!secondary[1].trim();
  const background = {
    id: "course", label: isReturn ? "前回からの変化" : "最近の出来事",
    relevance: courseIsDecisive ? "key" : "low", answer: "「" + course + "」",
    keyword: courseIsDecisive ? subject : undefined,
    supports: courseIsDecisive ? [base.companion] : [],
    ...(!courseIsDecisive && mission.id === "listen" ? {freeContext:true} : {}),
    press: { answer: "「" + (base.notes?.[0] ?? complaint) + "」", relevance: "useful", supports: [base.correctPattern] },
  };
  const questions = base.questions.map(q => {
    const item = focus[0] === "E" && patientId !== "yasu" ? adaptQuestion(q) : q;
    if (item.id === question) return { ...item, answer: "「" + answer + "」", keyword: undefined,
      relevance: "key", requiresSkill: false, supports: [base.correctPattern] };
    if (item.requiresSkill && (day <= 15 || prior?.listened || item.id === "q1")) return { ...item, requiresSkill: false };
    return item;
  });
  if (focus[0] === "E") questions.push(
    { id: "work", label: "休憩中の様子", answer: "「用事の合間に、椅子を探すことが増えました」", relevance: "useful" },
    { id: "later", label: "夕方の過ごし方", answer: "「予定を詰めず、早めに切り上げています」", relevance: "useful" },
    { id: "habit", label: "手帳の使い方", answer: "「予定を書き込むだけで、振り返るのはたまにです」", relevance: "low" },
  );
  const chart = [
    { id: "schedule", label: isReturn ? "前回の記録" : "生活の記録",
      detail: isReturn ? dayLabel(prior.day) + "「" + chief(prior) + "」" : detail,
      clueTitle: isReturn ? "前回との比較" : "生活の変化", supports: [base.correctPattern],
      clueBody: (isReturn ? comparison.concern + " → " + subject + "。" : "") + (base.notes?.[0] ?? comparison?.line ?? detail) },
    { id: "memo", label: "持参したメモ", detail: base.notes?.[1] ?? answer,
      supports: [base.companion ?? base.correctPattern],
      clueTitle: "メモ・" + (base.memoTopic ?? subject), clueBody: base.notes?.[1] ?? answer },
    { id: "bio", label: "仕事と暮らし", detail: person.job + "。" + (isReturn ? detail : "今日は" + subject + "について相談したい。") },
  ];
  const exams = visit.main ? base.exams : base.exams.map(item => {
    // Look for a different corroborating observation on each return. Do not
    // change the medical wording or detach an exam from its matching artwork.
    const index = base.exams.indexOf(item);
    if (index === (Number(focus[1]) + visit.encounter) % 4) return { ...item, relevance: "key" };
    return item;
  });
  // At least three distinct questions + two chart entries remain available
  // even without skill unlocks. A shortage never blocks ordinary days.
  const decisiveIds = [...(courseIsDecisive ? [background.id] : []), ...questions.filter(q => q.relevance === "key").map(q => q.id),
    ...exams.filter(e => e.relevance === "key").map(e => e.id)];
  const hiddenIds = [question, ...base.hiddenIds.filter(id => id !== question && id !== "tq3").slice(0, 2)];
  const preserve = day === 5;
  const portrait = profiles.find(item => item.name === person.name)?.figure;
  const figure = { ...base.figure, top: person.top, hair: person.hair,
    hairColor: portrait?.hairColor ?? (person.age >= 60 ? "#aaa59e" : ["#553e35","#342c31","#2b303d"][person.age % 3]),
    build: portrait?.build ?? "normal", bottom: portrait?.bottom ?? "#454656" };
  const same = base.name === person.name;
  const prefix = isReturn ? comparison.line : "今日気になったことを、一緒に振り返りましょう。";
  const followup = (prior?.result === "cleared" && prior.listened) ? "前回の話を覚えてくれていて安心しました。" : "次も記録を持ってきます。";
  return {
    ...next, title, name: person.name, sex: person.sex, nameReading: person.reading,
    patient: person.age + "歳・" + (person.sex === "male" ? "男性" : "女性") + "・" + person.job,
    figure: same ? base.figure : figure, intro: detail, chiefComplaint: complaintNow,
    surfaceClues: [{ title: "今日の訴え", body: complaintNow }, { title: isReturn ? "前回から" : "生活", body: isReturn ? prefix : detail }],
    chart, exams, decisiveIds, hiddenIds,
    questions: [background, ...expanding ? permute(questions, seed) : questions],
    patternOptions: expanding ? candidates(base, rules, seed) : base.patternOptions,
    points: expanding ? permute(base.points, seed + 9) : base.points,
    examLimit: 2,
    hitLines: ["そういえば…", "それなら、覚えています。"], examHitLines: ["そこも分かるんですね。"],
    patternWhy: "今日は「" + subject + "」が中心です。" + base.patternWhy,
    reactionHigh: followup, reactionMid: "気になることをメモしておきます。", reactionLow: "次は、もう少し話を聞いてください。",
    ...(!same && focus[0] === "E" ? sharedDialogue : {}),
    ...(same || preserve ? {} : {
      thanksHigh: "「" + followup + "」", thanksMid: "「また相談させてください」", thanksLow: "「少し気になるところが残っています」",
      patternRightLine: "ああ、そういうことでしたか。話がつながりました。",
      patternWrongLine: "うーん、私の感じていることとは少し違うような…",
      badPointLine: "そこはちょっと気になります。", treatLine: "さっきと少し感じが違います。",
    }),
  };
}

export function replayFor(row, story) {
  const current = storyFor(row.day);
  const schedule = current.original?.caseId === row.caseId ? current.original : current;
  return visitCase(schedule, { ...story, currentDay: row.day }, row.event, row.previous);
}

export function summaryFor(story) {
  const rows = story.outcomes.filter(row => row.day <= finalDay);
  const safety = rows.filter(row => ["refer", "reassess"].includes(row.safetyDecision));
  const assessed = rows.filter(row => !["refer", "reassess"].includes(row.safetyDecision));
  const successes = assessed.filter(row => row.result === "cleared");
  return { completed: rows.length, cleared: successes.length, assessed: assessed.length, safety: safety.length,
    patients: new Set(rows.map(row => patientName(row))).size,
    average: assessed.length ? Math.round(assessed.reduce((sum, row) => sum +
      (row.result === "interrupted" || row.result === "gaveup" ? 0 : row.score), 0) / assessed.length) : 0 };
}
