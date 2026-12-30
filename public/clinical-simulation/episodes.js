import { cases, tutorialCase, unlocked } from "./engine.js";
import { profiles } from "./patterns.mjs";
import { findingsFor } from "./findings.mjs";
import { methodContextFor, generatedPointMethod } from "./clinical-logic.mjs";

const original = [...cases, tutorialCase];
const markers = new Map();
for (const point of original.flatMap(item => item.points)) {
  if ((markers.get(point.name)?.effectiveness ?? -1) < point.effectiveness) markers.set(point.name, point);
}

// Keep the existing map coordinates and methods. Choose distinct lead and
// supporting cards even when the two profiles share a favourite point.
function plan(main, companion, seed, practice) {
  const first = profiles[main].cards;
  const second = companion ? profiles[companion].cards : first.slice(2);
  const pair = deck => {
    const picks = deck.slice(0, 2);
    if (practice && !picks.some(name => unlocked(name, 1))) {
      picks[1] = deck.find(name => unlocked(name, 1)) ?? picks[1];
    }
    return picks;
  };
  const lead = pair(first);
  const support = pair(second.filter(name => !lead.includes(name)));
  const related = new Set([...first, ...second]);
  const methodContext = methodContextFor(main, companion);
  const options = [...related];
  const others = [...markers.keys()].filter(name => !related.has(name));
  const offset = seed % others.length;
  options.push(...[...others.slice(offset), ...others.slice(0, offset)].slice(0, 14 - options.length));
  const points = options.map(name => {
    const anchor = markers.get(name);
    const role = lead.includes(name) ? "main" : support.includes(name) ? "support" : null;
    const effectiveness = role === "main" ? 3 : role ? (companion ? 3 : 2) : related.has(name) ? 1 : 0;
    const link = role === "support" && companion ? companion : main;
    const reason = role ? "今回の「" + link + "」の手がかりは、" + profiles[link].subject + "。「" + name + "」は" +
      (role === "main" ? "主訴" : companion ? "背景の訴え" : "補助") + "の枠で加点されます。"
      : effectiveness ? "今回の組み合わせでは補助点。要穴を優先すると配穴の評価が上がります。"
      : "今回の課題に対応するカードではありません。";
    const method = generatedPointMethod(methodContext, role, name);
    // The anchor supplies artwork only; never inherit its previous clinical method or reason.
    return {name, view:anchor.view, x:anchor.x, y:anchor.y, code:anchor.code,
      method, reason: reason + (method === 'either' ? ' 刺激方法は今回の設定で限定しません。' : ' 冷えのある架空症例の課題として灸を評価します。'), role, effectiveness };
  });
  return { points, methodContext, order: { lead, support,
    note: companion ? "主証の要穴から兼証の要穴へつなぐと＋3点。" : "主訴の要穴から補助のカードへつなぐと＋3点。" } };
}

export function sequenceBonus(order, chosen) {
  const positions = group => chosen.flatMap((name, index) => group.includes(name) ? [index] : []);
  const first = positions(order.lead);
  const second = positions(order.support);
  if (!first.length || !second.length) return { state: "none", bonus: 0 };
  return Math.max(...first) < Math.min(...second) ? { state: "match", bonus: 3 } : { state: "mixed", bonus: 0 };
}

function question(id, [label, text, follow], name, also) {
  return { id, label, answer: "「" + text + "」", relevance: "key", supports: [name, ...also],
    press: { answer: "「" + follow + "」", relevance: "useful", supports: [name] } };
}

// A second way into each story. Asking about a routine is ambiguous at
// first, but following up on the patient's answer turns it into evidence.
const everyday = {
  血虚: ["鏡を見たとき", "洗面所の明かりを替えようかと思いました。", "外で撮った写真でも、唇の色がずいぶん薄いんです。", "顔色を心配されました。夕方には本を読むのもおっくうです"],
  瘀血: ["寝返りのとき", "夜、寝返りを打つたびに気になるんです。", "決まって肩の後ろの一か所がチクッとします。", "夜になると、肩の後ろの同じところに針先みたいな痛みを感じます"],
  陰虚: ["寝具の使い方", "最近は薄い掛け物に替えました。", "それでも夜は手足が熱くて、寝間着の襟が汗で湿ります。", "寝床に入ると手足がほてって、夜中に寝間着を替えることもあります"],
  脾気虚: ["昼休みの過ごし方", "前は昼休みに買い物に行っていました。", "今は少し食べただけでくたびれて、席に座ったままです。", "お昼を残すことが増えました。食べるとぐったりするんです"],
  脾陽虚: ["飲み物の選び方", "水筒に入れるものを替えてみました。", "冷たいお茶の日は、お腹が冷えて便も緩くなるんです。", "お腹が冷えて食が進まず、つい膝掛けに手が伸びます"],
  肝血虚: ["細かい手作業の後", "手元の細かいものは、朝のうちに片付けます。", "夕方まで続けると目がかすんで、その晩は脚までつるんです。", "昼間は目がかすみ、夜はふくらはぎがつって目を覚まします"],
  肝気犯胃: ["予定が変わった日", "約束が延期になって、ふっと気が抜けました。", "さっきまで続いていたげっぷが、そのときは落ち着きました。", "大事な電話の前になると胃が張り、げっぷが止まらなくなります"],
  心血虚: ["起きた直後の記憶", "朝、手帳を開いて書くことが増えました。", "夢の内容を細かく覚えていて、眠った気がしません。", "寝つくまで鼓動が気になり、ようやく眠ると夢をいくつも見ます"],
  胃陰虚: ["献立の選び方", "献立を見ても、なかなか決まらないんです。", "空腹でも喉を通る気がしなくて、汁物ばかり選びます。", "お腹は鳴るのに、口が乾いて食べ始める気になれません"],
  肺気虚: ["長い電話の後", "電話が続くと休憩したくなります。", "座ったままでも汗ばんで、最後は小声で返事をしています。", "話している途中で声が小さくなって、何度も言い直します"],
  肺陰虚: ["夕方の電話", "夕方は電話をかける前に水を用意します。", "喉が乾いて、声がかすれて空咳が出るんです。", "夕方の電話で声がかすれます。喉が乾くと空咳も出ます"],
  腎陰虚: ["立ち仕事の後", "立って過ごした日の夜は、すぐに横になりたいです。", "腰がだるいうえに、寝る頃には足の裏が熱くなります。", "腰とひざがだるくて座り込みます。夜は足が熱く感じます"],
  痰湿: ["雨の朝の支度", "雨の朝はいつもより支度に時間がかかります。", "頭が重くて、歯を磨いた後も口がねばついています。", "雨の日は頭が重く、食後は胃がもたれて口もすっきりしません"],
  気虚: ["階段での休憩", "階段の途中でひと息つきます。", "少し上っただけで汗が出て、話すのもおっくうになります。", "いつもの用事なのに、何度も座って汗を拭いています"],
  気滞: ["締め切りの前後", "仕事の区切りで、やっとひと息つけました。", "その頃に首の張りがほどけました。昨日は肩だったんです。", "用事が重なるとため息が増えて、首や肩のあちこちが張ってきます"],
};

function extraQuestion(name) {
  const [label, text, follow] = everyday[name];
  return { id: "routine-" + name, label, answer: "「" + text + "」", relevance: "useful",
    supports: [name, profiles[name].near[0]],
    press: { answer: "「" + follow + "」", relevance: "key", supports: [name] } };
}

const dailyLife = [
  ["予定の立て方", "余裕をみて予定を組んでいます。"],
  ["休みの日の予定", "特に予定がなければ、家でのんびりしています。"],
  ["周りの人との会話", "気づいたことは、身近な人にも話すようにしています。"],
  ["通勤や外出", "いつもの道を、いつもと同じくらいの時間で歩いています。"],
  ["家での過ごし方", "帰ったら着替えて、ラジオをつけます。"],
  ["記録をつける時間", "忘れないうちに、手帳の余白に書き込みます。"],
  ["朝の支度", "前の晩に服を用意するのは、昔からの習慣です。"],
  ["気分転換の方法", "好きな音楽を聞いたり、窓の外を眺めたりします。"],
];

function reflection(primary, secondary, seed) {
  const topic = secondary ?? primary;
  const choices = [topic, ...topic.near.map(key => profiles[key]).filter(item => item && item !== primary)].slice(0, 3);
  const options = choices.map((item, i) => ({
    id: "check-" + i, label: "「" + item.other[0] + "」を振り返る", best: i === 0, tracking: item.other[0],
    resultLine: i === 0 ? "「はい、そのことも一緒に覚えていてほしかったんです」" : "「今日はもう少し別のことが気になります」",
    explain: "次回と比べたいのは「" + topic.other[0] + "」。" + topic.contrast,
  }));
  const start = seed % options.length;
  return { reaction: secondary ? "「いちばん困ることのほかに、もう一つ相談しましたね」"
    : "「次に来るとき、どの記録を持ってきましょう？」",
    prompt: secondary ? "兼証の経過を追うには？" : "今日の訴えと比べるなら？",
    options: [...options.slice(start), ...options.slice(0, start)] };
}

export function expandedTemplate(visit, person, seed) {
  const { main, companion, caseId } = visit;
  const a = profiles[main];
  const b = profiles[companion];
  const questions = [
    question("lead", a.first, main, []), question("detail", a.other, main, [a.near[0]]), extraQuestion(main),
    ...(b ? [question("second", b.first, companion, []), question("another", b.other, companion, [b.near[0]]), extraQuestion(companion)] : []),
  ];
  // Two interviews about the same complaint do not prove both roles, even
  // when the other pattern would normally be a plausible alternative.
  if (companion) {
    for (const q of questions) {
      q.supports = q.supports.filter((name, i) => !i || (name !== main && name !== companion));
    }
  }
  for (let i = 0; i < (b ? 3 : 4); i++) {
    const [label, body] = dailyLife[(seed + i) % dailyLife.length];
    questions.push({ id: "life-" + i, label, relevance: "low", answer: "「" + body + "」" });
  }
  const near = [...new Set([...a.near, ...b?.near ?? []])].filter(name => name !== main && name !== companion);
  const portrait = original.find(patient => patient.name === person.name)?.figure;
  const figure = { ...(portrait ?? tutorialCase.figure), hair: person.hair, top: person.top,
    hairColor: portrait?.hairColor ?? (person.age >= 60 ? "#aaa59e" : "#453132"),
    posture: a.exams[2] === "張" ? "hunch" : "slump", edemaLegs: false, prop: undefined };
  const support = b ?? a;
  return {
    id: caseId, name: person.name, figure, questions, no: visit.day, persona: person.job,
    ...findingsFor(main, companion), ...plan(main, companion, seed, visit.practice),
    correctPattern: main, companion, patternLabel: companion ? main + "＋" + companion : main,
    patternOptions: [main, ...(companion ? [companion] : []), ...near],
    nearMiss: Object.fromEntries(near.slice(0, 2).map(name => [name, 15])),
    hiddenIds: ["lead", b ? "second" : "detail", "e2"],
    patternWhy: a.contrast + (b ? " 背景の「" + companion + "」では、" + b.contrast : ""),
    notes: [a.note, b?.note ?? a.other[2]],
    theme: [a.subject, !visit.practice && seed % 2 ? everyday[main][3] : a.complaint, "lead", a.first[1]],
    patternRightLine: "そうです。気になっていたことがつながりました。",
    patternWrongLine: "もう一度、今日困っていることから聞いてもらえますか。",
    badPointLine: "そこは少し違う気がします。", treatLine: "今日の話を分かってもらえて、ほっとしました。",
    confirmLines: { match: "「そこが今日いちばん気になります」", near: "「少し近いですが、まだ何か違います」", off: "「今日はそこではないんです」" },
    thanksHigh: "「相談してよかったです。次も記録を持ってきます」", thanksMid: "「次回もよろしくお願いします」",
    thanksLow: "「またゆっくり話を聞いてください」",
    feel: reflection(a, b, seed), reviewLinks: cases[0].reviewLinks.slice(-1),
    comparisonTopics: [a, ...(b ? [b] : [])].map((item, i) => ({
      name: i ? companion : main, subject: item.subject, quote: item.other[1], why: item.contrast,
    })),
    memoTopic: support.other[0],
  };
}
