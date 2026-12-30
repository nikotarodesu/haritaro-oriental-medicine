import { readGame, writeGame } from "./progress.mjs";
import { withLoadoutChange } from "./completion.mjs";
import { levelSteps } from "./campaign.mjs";

export const paths = [
  ["問診", [
    ["probe","聞き上手","深掘り ＋1回"],
    ["memo","申し送り","再来院の精神力 ＋10"],
    ["talk","対話術","問診 ＋1回"],
    ["trust","信頼の輪","前回からの変化を聞いてクリアすると ＋12 XP"],
  ]],
  ["観察", [
    ["calm","静心","精神力 ＋10"],
    ["focus","集中","観察の消費を毎回3軽減"],
    ["exam","四診合参","観察 ＋1回"],
    ["insight","観察眼","観察を2つ記録してクリアすると ＋12 XP"],
  ]],
  ["施術", [
    ["form","手合わせ","3点以上すべてが加点候補なら ＋2点"],
    ["flow","連環","順番ボーナス成立でさらに ＋2点"],
    ["response","余韻","施術後の問いに正解でさらに ＋2点"],
    ["precision","一手入魂","加点候補だけを3点選んでクリアすると ＋15 XP"],
  ]],
];
export const schools = [
  { id:"wind", name:"疾風流", mark:"風", color:"#a8e4ff", specialty:"鍼を2点以上", art:"一閃", rule:"3点ちょうどで全て鍼", score:8, xp:0 },
  { id:"sun", name:"陽光流", mark:"陽", color:"#ffbd89", specialty:"灸を2点以上", art:"陽だまり", rule:"灸を3点以上含める", score:5, xp:18 },
  { id:"moon", name:"月影流", mark:"月", color:"#bcefd8", specialty:"鍼と灸を両方使う", art:"陰陽交響", rule:"4点以上で鍼と灸を交互に並べる", score:7, xp:10 },
];
export function artReward(school, level, rank) {
  if (!school) return null;
  const score = school.score + (level >= 45 ? 2 : 0);
  const xp = school.xp + (level >= 50 ? 15 : 0) + Math.min(5,rank)*3;
  return { score, xp, label:"奥義で ＋"+score+"点"+(xp ? "・＋"+xp+" XP" : "") };
}
export const schoolFor = id => schools.find(s => s.id === id);
export const masteryRank = marks => Math.floor(Math.max(0, marks || 0) / 10);
export const masteryTitle = rank => ["入門","初伝","中伝","奥伝","皆伝","宗匠"][Math.min(5,rank)];
export const budget = level => Math.max(0, Math.min(12, level - 18));
export function trainingFor(player, level) {
  const data = player?.training;
  const skills = [];
  for (const [, branch] of paths) {
    for (const [id] of branch) {
      if (!data?.skills?.includes(id) || skills.length >= budget(level)) break;
      skills.push(id);
    }
  }
  const school = level >= 31 ? schoolFor(data?.school) : undefined;
  const marks = school ? data?.marks?.[school.id] ?? 0 : 0;
  return { level, skills, remaining:budget(level)-skills.length, school, marks, rank:masteryRank(marks) };
}

// Apply one change to the latest local save. Switching never discards proficiency.
export function train(action, id) {
  return withLoadoutChange(() => {
  const game = readGame();
  const player = game.player;
  if (!player) return false;
  const level = levelSteps.filter(x => x <= player.xp).length;
  const { skills, remaining } = trainingFor(player, level);
  const data = player.training ??= {};
  if (action === "school" && level >= 31 && schoolFor(id)) data.school = id;
  else if (action === "reset" && skills.length) data.skills = [];
  else if (action === "learn" && remaining && paths.some(([,branch]) =>
    branch.find(([key]) => !skills.includes(key))?.[0] === id)) data.skills = [...skills,id];
  else return false;
  writeGame(game);
  return true;
  });
}

export function prepare(patient, training) {
  const has = id => Number(training.skills.includes(id));
  return { ...patient, questionLimit:patient.questionLimit + has("talk"),
    examLimit:Math.min(patient.exams.length, patient.examLimit + has("exam")),
    extraSpirit:(patient.extraSpirit ?? 0) + 10*has("calm") + (patient.visit?.previous ? 10*has("memo") : 0) };
}

export function technique(training, selections, points, order, best, activate) {
  const { level, school, skills, rank } = training;
  const fits = s => points.some(p => p.name === s.name && p.effectiveness > 0 && (p.method === "either" || p.method === s.method));
  const aligned = selections.length >= 3 && selections.every(fits);
  const valid = selections.filter(fits);
  const needles = valid.filter(x => x.method === "hari").length;
  const heat = valid.length - needles;
  const alternating = selections.every((s,i) => !i || selections[i-1].method !== s.method);
  const style = school?.id;
  const specialty = style === "wind" ? needles >= 2 : style === "sun" ? heat >= 2 : style === "moon" && needles > 0 && heat > 0;
  const ready = aligned && (style === "wind" ? needles === 3 && heat === 0 : style === "sun" ? heat >= 3 :
    style === "moon" && alternating && selections.length >= 4);
  const active = ready && activate;
  const rows = [];
  const award = (label,value) => { if (value) rows.push({label,value}); };
  if (aligned && skills.includes("form")) award("手合わせ",2);
  if (order.state === "match" && skills.includes("flow")) award("連環",2);
  if (best && skills.includes("response")) award("余韻",2);
  if (specialty) award(school.name,level >= 35 ? 4 : 2);
  const reward = artReward(school,level,rank);
  if (active) award("奥義・" + school.art,reward.score);
  const xp = (aligned && selections.length === 3 && skills.includes("precision") ? 15 : 0) +
    (specialty && level >= 40 ? 10 : 0) + (active ? reward.xp : 0);
  return { school, reward, ready, active, specialty, xp, rows, bonus:rows.reduce((n,r)=>n+r.value,0) };
}

// Called only by the single guarded completeDay transaction, never by practice.
export function rewardMastery(player, visit, input) {
  const data = player.training;
  if (!visit.independent || input.result !== "cleared" || !data || player.xp < levelSteps[30] ||
      !schoolFor(data.school) || input.school !== data.school || !input.specialty) return null;
  const marks = data.marks ??= {};
  const gain = 1 + Number(!!input.art) + Number(!!visit.trial && !!input.mission) + Number(player.xp >= levelSteps[50]);
  const old = marks[data.school] ?? 0;
  const total = marks[data.school] = old + gain;
  const promoted = masteryRank(total) > masteryRank(old);
  return { gain, total, promoted, prize:promoted ? 2000 : 0 };
}
