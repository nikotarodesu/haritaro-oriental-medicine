import { finalDay } from "./campaign.mjs";

// Presentation-only learning lenses. Never change the calendar, trials or score.
const themes = [
  { label: "前回との比較", before: "前回の記録があれば、今日の訴えとの違いを一つ探そう。",
    after: visit => visit.previous ? "前回と今回の訴え・反応の違いを一つ振り返ろう。" : "次回と比べたい今日の所見を一つ振り返ろう。" },
  { label: "根拠の整理", before: "複合症例では、主証と兼証それぞれの根拠を考えよう。",
    after: (_, companion) => companion ? "主証と兼証の根拠を一つずつ振り返ろう。" : "見立ての決め手になった所見を一つ振り返ろう。" },
  { label: "判断の振り返り", before: "迷った判断と、そのとき足りなかった情報を意識しよう。",
    after: () => "迷った判断があれば、その理由と足りなかった情報を振り返ろう。" },
  { label: "反応と記録", before: "施術の有無と患者の反応は分けて確認しよう。",
    after: () => "施術の有無と反応・未評価を区別できたか振り返ろう。" },
];

export function weeklyReflection(visit) {
  if (!visit?.independent || !Number.isSafeInteger(visit.day) || visit.day <= finalDay) return null;
  return themes[Math.floor((visit.day - finalDay - 1) / 7) % themes.length];
}

export function resultReflection({ visit, companion, storyResult, settlementStatus, interrupted, gaveUp, deferredDecision }) {
  // Existing safety and interruption feedback is intentionally left alone.
  if (!storyResult || !["committed", "duplicate"].includes(settlementStatus) ||
      interrupted || gaveUp || deferredDecision) return null;
  const theme = weeklyReflection(visit);
  return theme ? { label: theme.label, prompt: theme.after(visit, companion) } : null;
}
