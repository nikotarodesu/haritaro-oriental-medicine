// Sprite coordinates only. Associations and weights are rules of this game.
// Entries are ordered by unlock level so the book and next reward agree.
const cards = [
  // level, name, catalog code, meridian, x, y, side, scenario tags
  [5, "血海", "SP10", "脾経", 91, 258, "front", "血虚 瘀血"],
  [5, "公孫", "SP4", "脾経", 111, 358, "front", "脾気虚 肝気犯胃"],
  [5, "肺兪", "BL13", "膀胱経", 114, 101, "back", "肺気虚 気虚"],
  [6, "神門", "HT7", "心経", 51, 202, "front", "心血虚"],
  [6, "照海", "KI6", "腎経", 90, 352, "front", "陰虚 腎陰虚"],
  [6, "胃兪", "BL21", "膀胱経", 114, 161, "back", "脾陽虚 胃陰虚"],
  [7, "列缺", "LU7", "肺経", 161, 190, "front", "肺陰虚 肺気虚"],
  [7, "天枢", "ST25", "胃経", 120, 182, "front", "痰湿 脾気虚 肝鬱脾虚"],
  [8, "曲泉", "LR8", "肝経", 108, 279, "front", "肝血虚 血虚"],
  [8, "外関", "TE5", "三焦経", 44, 188, "back", "気滞"],
  [9, "地機", "SP8", "脾経", 91, 304, "front", "瘀血"],
  [9, "上脘", "CV13", "任脈", 100, 153, "front", "肝気犯胃 胃陰虚"],
  [10, "復溜", "KI7", "腎経", 109, 334, "front", "腎陰虚 腎虚 水滞"],
  [10, "太淵", "LU9", "肺経", 163, 201, "front", "肺気虚 肺陰虚"],
  [11, "心兪", "BL15", "膀胱経", 86, 113, "back", "心血虚 血虚"],
  [11, "下脘", "CV10", "任脈", 100, 171, "front", "脾気虚 痰湿"],
  [12, "胆兪", "BL19", "膀胱経", 114, 144, "back", "気滞 肝気犯胃 肝鬱脾虚"],
  [12, "然谷", "KI2", "腎経", 90, 360, "front", "陰虚 腎陰虚"],
  [13, "建里", "CV11", "任脈", 100, 166, "front", "胃陰虚 脾陽虚"],
  [13, "膏肓", "BL43", "膀胱経", 72, 107, "back", "気虚 肺陰虚"],
  [14, "郄門", "PC4", "心包経", 155, 174, "front", "心血虚 瘀血"],
  [14, "大腸兪", "BL25", "膀胱経", 114, 187, "back", "脾陽虚 腎虚"],
  [15, "足臨泣", "GB41", "胆経", 119, 364, "front", "気滞 肝血虚"],
  [15, "中府", "LU1", "肺経", 69, 96, "front", "肺気虚"],
  [16, "大横", "SP15", "脾経", 72, 182, "front", "脾気虚 脾陽虚"],
  [16, "陰谷", "KI10", "腎経", 109, 282, "back", "腎陰虚 陰虚"],
  [17, "尺沢", "LU5", "肺経", 46, 150, "front", "肺陰虚 痰湿"],
  [17, "膀胱兪", "BL28", "膀胱経", 86, 204, "back", "水滞 腎虚 痰湿"],
  [18, "支溝", "TE6", "三焦経", 157, 180, "back", "気滞 肝気犯胃"],
  [18, "攅竹", "BL2", "膀胱経", 94, 36, "front", "肝血虚 血虚"],
];

export const additions = cards.map(([unlockLevel, name, code, meridian, x, y, view, tags]) => ({
  unlockLevel, name, code, meridian, x, y, view, patterns: tags.split(" "),
  effectShort: meridian + "　" + code + " ／ " + (view === "front" ? "前面" : "背面"),
  effectDetail: "このゲームでは「" + tags.split(" ").join("」「") + "」の症例で加点候補。主証と兼証のどちらに対応するか見比べよう。",
}));

// 曲池 was already in the book but was missing from the playable pool.
const pool = [{ name: "曲池", code: "LI11", meridian: "大腸経", x: 159, y: 150,
  view: "front", patterns: ["気滞"], unlockLevel: 1 }, ...additions];

export function extendPlan(base, seed) {
  const main = base.correctPattern;
  const other = base.companion;
  const ordered = base.order?.lead;
  const order = ordered ? { ...base.order, lead: [...base.order.lead], support: [...base.order.support] } : base.order;
  const matches = card => card.patterns.includes(main) || (other && card.patterns.includes(other));
  const rotate = (list, count) => {
    if (list.length <= count) return list;
    const start = seed % list.length;
    return [...list.slice(start), ...list.slice(0, start)].slice(0, count);
  };
  const extras = rotate(pool.filter(card => card.patterns.includes(main)), other ? 2 : 4);
  if (other) extras.push(...rotate(pool.filter(card => card.patterns.includes(other) &&
    !card.patterns.includes(main)), 2));
  // Also include alternatives. A newly unlocked name isn't automatically an answer.
  const alternatives = pool.filter(card => !matches(card));
  const offset = seed % alternatives.length;
  extras.push(alternatives[offset]);
  if (ordered) extras.push(alternatives[(offset + 7) % alternatives.length]);
  const options = extras.map(card => {
    const primary = card.patterns.includes(main);
    const relevant = matches(card);
    const role = !relevant || !ordered ? null : other && primary ? "main" : "support";
    if (role) order[role === "main" ? "lead" : "support"].push(card.name);
    const topic = primary ? main : other;
    const reason = relevant ? "今回の「" + topic + "」に対応する" + (role === "main" ? "主証" : role && other ? "兼証" : "補助") + "のカードです。"
      : "今回の見立てとは異なる症例のカードです。";
    return { ...card, role, reason, method: "either", effectiveness: relevant ? 2 : 0 };
  });
  // Replace filler first. Preserve all original scoring options and a
  // playable set for low-level players opening a late practice lesson.
  const points = [...base.points];
  for (let i = points.length - 1; i >= 0 && points.length + options.length > 18; i--) {
    if (points[i].effectiveness === 0) points.splice(i, 1);
  }
  return { ...base, order, points: [...points, ...options] };
}
