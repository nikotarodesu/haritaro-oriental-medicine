// Only future visits are upgraded. An existing chart keeps its original case
// identity so the patient can be replayed with the findings used at the time.
const schedule = {
  10: "肝気犯胃", 12: "瘀血", 13: "肝血虚", 14: "血虚", 16: "脾気虚",
  18: "肺気虚", 19: "胃陰虚", 20: "脾陽虚", 22: "痰湿", 23: "陰虚",
  26: "心血虚", 28: "肺陰虚", 29: "腎陰虚",
  30: "気滞+血虚",

  31: "脾気虚", 32: "脾陽虚", 33: "肺陰虚", 34: "肝気犯胃+気虚",
  35: "胃陰虚", 36: "腎陰虚", 37: "心血虚+気滞", 38: "痰湿",
  39: "肺気虚+脾気虚", 41: "肝気犯胃", 42: "痰湿+脾気虚",
  43: "血虚", 44: "肺陰虚", 45: "気滞+瘀血", 47: "心血虚",
  48: "肝血虚+気滞", 49: "陰虚", 50: "肺気虚", 51: "気虚+血虚",
  53: "瘀血", 54: "肝血虚+心血虚", 56: "胃陰虚", 57: "脾陽虚+気虚",
  58: "血虚", 59: "脾気虚", 60: "腎陰虚+肝血虚",

  61: "胃陰虚", 62: "肺陰虚+胃陰虚", 63: "瘀血+気虚", 64: "肝気犯胃",
  65: "脾気虚+痰湿", 66: "痰湿+気滞", 67: "陰虚",
  68: "肺気虚+血虚", 69: "胃陰虚+肝気犯胃", 70: "脾気虚",
  71: "肝気犯胃+気虚", 72: "腎陰虚+心血虚", 73: "肺気虚",
  74: "痰湿+脾陽虚", 75: "気滞+肝血虚", 76: "心血虚",
  77: "肺陰虚+気滞", 78: "脾陽虚+痰湿", 79: "胃陰虚",
  80: "瘀血+気滞", 81: "気虚+心血虚", 82: "肝血虚",
  83: "腎陰虚+肝血虚", 84: "脾気虚+血虚", 85: "肺気虚",
  86: "肝血虚+瘀血", 87: "肝気犯胃+胃陰虚", 88: "気虚+血虚",
  89: "血虚+気滞", 90: "気滞+脾気虚",
};

export const singleRounds = [...new Set(Object.values(schedule).filter(name => !name.includes("+")))];
export const doubleRounds = [...new Set(Object.values(schedule).filter(name => name.includes("+")))];

const mornings = {
  12: "長い対局で駒を取るたびに、決まった場所が気になってね。",
  13: "額装の途中、写真の細い輪郭が見づらくて何度も休みました。",
  14: "縫い針に糸を通す時、目と指先の両方が気になりました。",
  19: "レシピの横に、試食をどれくらい残したかも書きました。",
  23: "舞台が終わっても、帰って寝る頃には手足が熱いんです。",
  26: "展示は始まったのに、眠るとまだ準備に追われる夢を見ます。",
  28: "電話取材のあと、声がかれて読み合わせができませんでした。",
  47: "眠れなかった日には、楽譜の隅に小さな月を描いています。",
  49: "夕立のあとは涼しいのに、寝る頃は手足だけが熱くなります。",
  53: "大きな注文を一人で抱え込んでから、同じ一点が気になります。",
  63: "盤に手を伸ばすと肩の一点が気になる。休憩も増えたよ。",
  65: "昼休みが終わると、本棚まで戻るのにも時間がかかります。",
  67: "記念式典で泊まった宿でも、夜に布団を何度も直したんだ。",
  80: "歩くときの肩の張りと、夜まで残る一点の痛みは違うんだよ。",
  84: "お祝いの花を選ぶ前に、昼食と、花びらの色を見比べる時の話を。",
  85: "窓口で一人ずつ本の説明をしていると、声が続かないんです。",
  89: "最初は肩のことでしたね。最近は書類の字のほうが気になります。",
  90: "最初に話した腹のこともあるが、今いちばん困るのは忙しい日の張りだ。",
};

function rotation(slot, block, trial) {
  const turn = (slot + block) % 5;
  if (trial || turn === 0 || turn === 2 || turn === 4) {
    return doubleRounds[(slot * 3 + block) % doubleRounds.length];
  }
  if (turn === 1) return singleRounds[(slot + block * 2) % singleRounds.length];
  return null; // A visit using one of the five original profiles.
}

export function assignRound(visit, slot, block) {
  const focus = visit.independent ? rotation(slot, block, visit.trial) : schedule[visit.day];
  if (!focus) return visit;
  const [main, companion] = focus.split("+");
  return { ...visit, original: visit, main, companion, focus, caseId: "round-" + focus,
    morningLine: mornings[visit.day] ?? visit.morningLine };
}
