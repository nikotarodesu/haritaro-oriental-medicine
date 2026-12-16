// A finding, the mini-game it opens and its entry in the overlap map use
// the same data. Each exam is one clue even when it fits several patterns.
import { profiles } from "./patterns.mjs";

const tongues = {
  淡: ["#ebb7b0", "淡い", "薄白", 1],
  紫: ["#ae7889", "暗く紫がかる", "薄白", 1],
  紅: ["#cf5f62", "紅い", "ほとんどない", 0],
  少: ["#da7976", "やや紅い", "まばらで少ない", 1],
  歯: ["#e4afa1", "淡い", "白く薄い", 1, true, true],
  白: ["#e7b4ac", "淡い", "白く湿っている", 2, true, true],
  厚: ["#db9586", "淡紅", "白く厚くねばつく", 3, true],
  辺: ["#d8867a", "淡紅", "薄白", 1, false, false, true],
};

const pulses = {
  細: [68, .36, .58, .34, .21, "細い 力がやや弱い"],
  渋: [66, .49, .53, .63, .32, "なめらかさに欠ける 細く引っかかる"],
  細数: [92, .44, .46, .35, .21, "細い 速め"],
  弱: [62, .29, .78, .22, .45, "深め 弱い"],
  沈遅: [54, .34, .88, .25, .53, "沈む ゆっくり 弱い"],
  弦細: [72, .48, .5, .86, .23, "張りがある 細い"],
  弦: [78, .66, .42, .94, .44, "弦のように張る まっすぐ"],
  滑: [74, .6, .51, .18, .89, "丸みがある 滑らか"],
};

const faces = {
  淡: ["#f2d1b7", "#c38d86", "唇の色が淡い", "頬の赤みも控えめです。"],
  暗: ["#cfac99", "#966074", "唇が暗い色", "目の下にもくすみが見えます。"],
  赤: ["#efba9b", "#bc624f", "頬がほんのり紅い", "頬に赤みが集まっています。"],
  黄: ["#dfbd8b", "#ab7363", "顔色に黄み", "全体に少しつやが乏しいようです。"],
  張: ["#eabe9f", "#b56858", "緊張した表情", "話し始めに肩が上がります。"],
};

const belly = {
  平: ["目立つ張りはない", {}],
  冷: ["腹部がひんやりする", { lower: [2, "冷たい感じ"], epi: [1, "力が弱い"] }],
  腹: ["みぞおちに軽い張り", { epi: [1, "軽く張る感じ"] }],
  脇: ["左右の肋骨の下に張り", { ribL: [2, "つっぱる感じ"], ribR: [2, "つっぱる感じ"], epi: [1, "少し張る"] }],
};
const regions = [["ribL", "左の季肋部", 104, 118], ["ribR", "右の季肋部", 216, 118],
  ["epi", "心下", 160, 152], ["lower", "下腹", 160, 262]];

export function findingsFor(main, companion) {
  const [tongueKey, , faceKey, stomach] = profiles[main].exams;
  const background = profiles[companion ?? main].exams;
  const pulseKey = background[1];
  const abdomenKey = stomach === "平" ? background[3] : stomach;
  const [body, bodyLabel, coatingLabel, coatingLevel, swollen, teeth, redEdges] = tongues[tongueKey];
  const shapeLabel = teeth ? "大きめで歯の痕がある" : swollen ? "大きめ" : "ふつう";
  const tongue = { body, bodyLabel, coating: "#f3edde", coatingLabel, coatingLevel, shapeLabel, swollen, teeth, redEdges };
  const [rate, strength, depth, tension, width, feel] = pulses[pulseKey];
  const pulse = { rate, strength, depth, tension, width, labels: feel.split(" "), irregularity: pulseKey === "渋" ? .21 : .06 };
  const [skin, lip, label, detail] = faces[faceKey];
  const face = { skin, lip, label, detail, cheek: faceKey === "赤" ? "#d66550" : undefined, underEye: faceKey === "暗" };
  const [abdominal, areas] = belly[abdomenKey];
  const abdomen = regions.map(([id, label, x, y]) => {
    const [sev, reaction] = areas[id] ?? [0, "目立った所見なし"];
    return { id, label, x, y, sev, reaction, detail: label + "　" + reaction };
  });
  const visual = [
    { id: "face", strength: 3, y: 46, label, body: detail },
    { id: "neck", strength: 2, y: 110, label: faceKey === "張" ? "肩に力が入る" : "肩の高さ",
      body: faceKey === "張" ? "緊張する話の時に両肩をすくめます。" : "大きな左右差は見られません。" },
    { id: "middle", strength: 1, y: 176, label: "姿勢", body: "話をするときに少し前傾します。" },
    { id: "legs", strength: 1, y: 328, label: "立ち方", body: "両足で立っています。" },
  ];
  const names = Object.keys(profiles);
  const withSign = (index, key) => names.filter(name => profiles[name].exams[index] === key);
  const exams = [
    { id: "e1", label: "舌診", skillGate: "zetsushin", relevance: "key",
      finding: "舌は" + bodyLabel + "。形は" + shapeLabel + "。苔は" + coatingLabel + "。" + (redEdges ? "縁は紅い。" : ""),
      vagueFinding: "舌の形と色を、まだ一緒に読み取れない。", supports: withSign(0, tongueKey) },
    { id: "e2", label: "脈診", rhythm: true, skillGate: "myakushin", relevance: "key",
      finding: pulse.labels.join("、") + "。", vagueFinding: "脈の特徴をつかみきれなかった。", supports: withSign(1, pulseKey) },
    { id: "e3", label: "腹診", skillGate: "fukushin", relevance: abdomenKey === "平" ? "low" : "key",
      finding: abdominal + "。", vagueFinding: "お腹の反応がまだはっきりしない。", supports: withSign(3, abdomenKey) },
    { id: "e4", label: "望診（姿勢・表情）", finding: label + "。" + detail, relevance: "useful", supports: withSign(2, faceKey) },
  ];
  return { face, exams, observations: { tongue, pulse, abdomen, visual } };
}
