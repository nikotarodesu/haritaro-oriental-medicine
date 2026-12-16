import { jsx, useEffect, playResult, vibrate, cases, days, shortLabel, outcomeFor, methodFit, rating } from "./engine.js";
import { isTemporary } from "./progress.mjs";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const button = (label, onClick, className = "secondary") =>
  jsx("button", { type: "button", className, onClick, children: label });
const review = (label, href) => jsx("a", { href, target: "_blank", rel: "noopener", children: label + " ↗" });
const term = (name, value) => el("div", "", el("dt", "", name), el("dd", "", value));
const labels = ["不適合", "弱い関連", "補助", "要穴"];
const methodName = method => method === "kyu" ? "灸" : "鍼";

function suggestionsFor({ wrongPicks, caseDef, askedQs, pickedExams, evidence, shortage, missingSkillNames,
  selected, methods, unlockedNames, feelResult, orderResult, interrupted, gaveUp }) {
  const tips = [];
  const missing = [...caseDef.questions, ...caseDef.exams].filter(item => item.relevance === "key"
    && ![...askedQs, ...pickedExams].some(seen => seen.id === item.id && !seen.locked));
  const missed = caseDef.points.find(item => item.effectiveness === 3 && !selected.includes(item) && unlockedNames.includes(item.name));
  if (shortage && missingSkillNames.length) tips.push("スキルで「" + missingSkillNames.join("、") + "」を習得すると、読み取れる所見が増えます。");
  if ((shortage || interrupted || gaveUp || wrongPicks.length) && missing.length) {
    tips.push("「" + shortLabel(missing[0].label) + "」も確認すると、見立ての手がかりが増えます。");
  }
  if (wrongPicks.length) tips.push("最初に選んだ「" + wrongPicks[0] + "」と「" + caseDef.correctPattern + "」の違いを、下の解説で確かめてみましょう。");
  if (evidence.some(item => item.relevance !== "key")) tips.push("選んだ所見の中に、補助的なものがあります。下の解説を読み、特に重要な所見を選び直してみましょう。");
  for (const item of selected) {
    if (item.effectiveness === 0) tips.push("この症例で「" + item.name + "」を選んだ理由を、証と照らし合わせてみましょう。");
    else if (methodFit(item, methods[item.name]) === "mismatch") tips.push("この症例の「" + item.name + "」は、" + methodName(item.method) + "を選ぶと評価が上がります。");
  }
  if (selected.length && missed) tips.push("ほかの候補に「" + missed.name + "」があります。" + missed.reason);
  if (orderResult?.state === "mixed") tips.push("ツボの順番も振り返りましょう。" + orderResult.note);
  if (feelResult && !feelResult.best && !feelResult.skipped) tips.push(feelResult.explain);
  if (missing.length) tips.push("次は「" + shortLabel(missing[0].label) + "」にも注目してみましょう。");
  return tips;
}

export function Report(props) {
  const {
    caseDef, wrongPicks, evidence, decisiveCount, decisiveNeed, points, methods, pScore, ptScore,
    bedBonus, hariBoostName, kyuBoostName, total, shortage, hearts, heartBonus, heartEvents,
    interrupted, xpBreakdown: xp, repDelta, gaveUp, saved, saveFailed, orderResult, feelResult,
    hypothesisResult, confirmKind, timedPressCount, daishin, storyResult, storyDayLabel,
    onStoryAdvance, onExit, onReplay, onNext, timePassage, timeEvent, tutorial, tutorialReplay,
    tutorialFinishFailed, onTutorialFinish,
  } = props;
  useEffect(() => { playResult(); vibrate(25); }, []);
  const incomplete = interrupted || gaveUp;
  const ending = storyResult && outcomeFor(storyResult);
  const next = cases.find(item => item.no === caseDef.no + 1);
  const selected = points.map(name => caseDef.points.find(item => item.name === name)).filter(Boolean);
  const tips = suggestionsFor({ ...props, selected });
  const bonus = heartBonus + bedBonus + (orderResult?.bonus ?? 0) + (feelResult?.bonus ?? 0) + (hypothesisResult?.bonus ?? 0);
  const capped = pScore + ptScore + bonus > total;
  const topic = storyDayLabel ?? (tutorial ? "院長との練習" : "カルテ練習");
  const result = interrupted ? "診察中断" : gaveUp ? "見送り" : total >= 60 ? "クリア" : "もう一歩";
  const thanks = total >= 75 ? caseDef.thanksHigh : total >= 45 ? caseDef.thanksMid : caseDef.thanksLow;
  const reaction = total >= 75 ? caseDef.reactionHigh : total >= 45 ? caseDef.reactionMid : caseDef.reactionLow;
  const status = isTemporary() ? "このページを閉じるまで有効" : saveFailed ? "成績を保存できませんでした"
    : incomplete ? "クリア記録なし" : saved ? "成績を保存しました" : "保存中…";
  const primary = storyResult ? button(storyDayLabel === days.length + "日目" ? "5日間を振り返る" : "翌日へ進む", onStoryAdvance, "primary")
    : tutorial && !tutorialReplay ? button("本編の1日目へ", onTutorialFinish, "primary")
    : next && !tutorial ? button("次の症例を練習する", () => onNext(next.id), "primary")
    : button("拠点へ戻る", onExit, "primary");
  const showExit = storyResult || (tutorial ? !tutorialReplay : next);
  return el("div", "report",
    el("section", "result-card",
      el("div", "result-head",
        el("div", "", el("p", "eyebrow", topic, "　", caseDef.name, "さん"),
          el("h2", "", result, !incomplete && "　" + rating(total))),
        !incomplete && el("p", "score", total, el("small", "", " / 100点"))),
      ending && el("p", "outcome", el("strong", "", ending.title), "　", ending.line),
      !incomplete && el("dl", "summary", term("証立て", pScore + "点"), term("配穴", ptScore + "点"), term("ボーナス", bonus + "点")),
      capped && !incomplete && el("p", "cap", "合計" + (pScore + ptScore + bonus) + "点。総合得点の上限は100点です。"),
      el("p", "earnings", xp && "経験値 +" + xp.total + " XP", !!repDelta && "　評判 " + (repDelta > 0 ? "+" : "") + repDelta,
        jsx("span", { role: "status", children: status }))),
    el("section", "next-tip",
      el("h3", "", tips.length ? "次に試すこと" : "院長からひとこと"),
      el("p", "", tips[0] ?? (incomplete ? "カルテを読み返し、患者さんの話で気になるところを探しましょう。"
        : "大切な所見を押さえられました。今の見立てを、自分の言葉でも説明してみましょう。"))),
    tutorialFinishFailed && el("p", "angry", "練習の終了を記録できませんでした。もう一度試してください。"),
    el("div", "report-actions", primary, button("もう一度練習する", onReplay), showExit && button("拠点へ戻る", onExit)),
    storyResult && el("p", "cap", "練習しても今日の結末は変わりません。"),
    el("section", "reasoning",
      el("h3", "", "この症例の見立て　" + caseDef.correctPattern),
      el("p", "", caseDef.patternWhy),
      evidence.length > 0 && el("div", "basis", "選んだ根拠", evidence.map(item =>
        jsx("span", { children: item.title + (item.relevance === "key" ? "（決め手）" : "（補助）") }, item.id))),
      el("p", "cap", "発見した重要な所見 " + decisiveCount + "件（目標 " + decisiveNeed + "件）",
        shortage && !incomplete && "　所見が足りず、証立ての上限は25点です。"),
      !!wrongPicks.length && el("p", "", "ほかに考えた証　" + wrongPicks.join("、"))),
    selected.length > 0 && el("details", "",
      el("summary", "", "選んだツボを振り返る（" + selected.length + "点）"),
      selected.map((item, index) => {
        const method = methods[item.name];
        const tool = item.name === hariBoostName || item.name === kyuBoostName;
        return jsx("div", {
          className: "point-review",
          children: [
            el("h4", "", index + 1 + ". " + item.name + "（" + methodName(method) + "）　" + labels[tool ? 2 : item.effectiveness]),
            el("p", "", item.reason, tool && "道具の効果で評価が上がりました。",
              methodFit(item, method) === "mismatch" && "この症例の設定では" + methodName(item.method) + "のほうが合います。"),
          ],
        }, item.name);
      }),
      !incomplete && el("p", "", caseDef.name + "さん", thanks),
      !incomplete && el("p", "", reaction)),
    el("details", "",
      el("summary", "", "ボーナスと経験値の内訳"),
      !incomplete && el("p", "", "ハート " + hearts + "個で +" + heartBonus + "点", bedBonus > 0 && "　ベッド +" + bedBonus + "点"),
      heartEvents.map(event => jsx("p", { children: event.reason }, event.key)),
      orderResult && el("p", "", "選んだ順番 +" + orderResult.bonus + "点　" + orderResult.note),
      feelResult && el("p", "", "微調整 +" + feelResult.bonus + "点　" + feelResult.label + "。", feelResult.explain),
      hypothesisResult && el("p", "", "仮説「" + hypothesisResult.pattern + "」 +" + hypothesisResult.bonus + "点"),
      confirmKind && el("p", "", "最後の確認　" + ({ match: "一致", near: "一部一致", off: "不一致" })[confirmKind]),
      !!timedPressCount && el("p", "", "合図に合わせた深掘り " + timedPressCount + "回"),
      xp && el("p", "", "経験値　基本 " + xp.base + "、発見 " + xp.hidden + "、証立て " + xp.pattern + "、配穴 " + xp.points
        + "、脈診 " + xp.pulse + "、参考書 " + xp.book, tutorial && "（練習では合計の半分を獲得）"),
      daishin && el("p", "", "院長の代診を担当しました。")),
    tips.length > 1 && el("details", "", el("summary", "", "ほかの改善点を見る"),
      tips.slice(1, 5).map((tip, index) => jsx("p", { children: tip }, index))),
    timePassage && el("p", "news", timePassage.days + "日後　" + timePassage.month + "月" + Math.min(30, timePassage.day) + "日　",
      timeEvent, timePassage.pendingPayday && "　給料日です。拠点で明細を確認しましょう。"),
    el("nav", "review-links", review("弁証を練習する", "/simulator"), review("配穴を練習する", "/practice/haiketsu"), review("模擬症例を読む", "/cases#case-catalog")),
    el("p", "cap", "架空の症例を使った学習ゲームです。評価はゲーム内の設定に基づきます。"));
}
