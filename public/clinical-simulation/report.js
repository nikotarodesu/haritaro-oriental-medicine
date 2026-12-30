import { jsx, useEffect, useState, useRef, playSelect, splitScore, Portrait, playResult, vibrate, cases, shortLabel, outcomeFor, methodFit, rating } from "./engine.js";
import { finalDay, dayLabel } from "./campaign.mjs";
import { resultLabel } from "./visits.js";
import { labelFor } from "./reasoning.mjs";
import { isTemporary } from "./progress.mjs";
import { scoreAward, Stardust } from "./rewards.js";
import { playReward } from "./music.js";
import { passedTrial, recognizedRetake, TrialAward } from "./milestones.js";
import { resultReflection } from "./weekly-reflections.mjs";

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
  const highlightedMissing = (shortage || interrupted || gaveUp || wrongPicks.length) && missing.length;
  if (highlightedMissing) {
    tips.push("「" + shortLabel(missing[0].label) + "」も確認すると、見立ての手がかりが増えます。");
  }
  if (wrongPicks.length) tips.push("最初に選んだ「" + wrongPicks[0] + "」と「" + labelFor(caseDef) + "」の違いを、下の解説で確かめてみましょう。");
  if (evidence.some(item => item.relevance !== "key")) tips.push("選んだ所見の中に、補助的なものがあります。下の解説を読み、特に重要な所見を選び直してみましょう。");
  for (const item of selected) {
    if (item.effectiveness === 0) tips.push("この症例で「" + item.name + "」を選んだ理由を、証と照らし合わせてみましょう。");
    else if (methodFit(item, methods[item.name]) === "mismatch") tips.push("この症例の「" + item.name + "」は、" + methodName(item.method) + "を選ぶと評価が上がります。");
  }
  if (selected.length && missed && selected.some(item=>item.effectiveness<2)) tips.push("ほかの候補に「" + missed.name + "」があります。" + missed.reason);
  if (orderResult?.state === "mixed") tips.push("ツボの順番も振り返りましょう。" + orderResult.note);
  if (feelResult && !feelResult.best && !feelResult.skipped) tips.push(feelResult.explain);
  if (missing.length && !highlightedMissing) tips.push("次は「" + shortLabel(missing[0].label) + "」にも注目してみましょう。");
  return tips;
}

// Replay the original per-finding and per-point awards. This only presents the
// already calculated score. Saving XP, progress and currency stays in Consultation.
export function scoreSteps({ caseDef, askedQs, pickedExams, chartFoundIds, pScore, ptScore,
  points, methods, hariBoostName, kyuBoostName, hearts, heartBonus, bedBonus,
  orderResult, feelResult, hypothesisResult, techniqueResult, total, scoreBreakdown }) {
  const rows = [];
  const add = (part, title, score) => rows.push({ part, title, score });
  const clues = [...askedQs, ...pickedExams].filter(item => !item.locked
    && (item.relevance === "key" || caseDef.hiddenIds.includes(item.id))).map(item => shortLabel(item.label));
  for (const item of caseDef.chart) {
    if (item.clueTitle && chartFoundIds.includes(item.id)) clues.push(item.clueTitle);
  }
  const weights = caseDef.companion ? [2, 2] : [2];
  const pattern = splitScore(pScore, [...weights, ...clues.map(() => 1)]);
  add("証立て", (caseDef.companion ? "主証 " : "") + "「" + caseDef.correctPattern + "」を見抜いた！", pattern[0]);
  if (caseDef.companion) add("証立て", "兼証「" + caseDef.companion + "」も発見！", pattern[1]);
  clues.forEach((title, i) => add("所見", title, pattern[i + weights.length]));
  const selected = points.map(name => caseDef.points.find(item => item.name === name)).filter(Boolean);
  const scores = splitScore(ptScore, selected.map(item => {
    const method = methods[item.name] ?? "hari";
    const value = item.name === hariBoostName || item.name === kyuBoostName ? 2 : item.effectiveness;
    return Math.max(0, value - (methodFit(item, method) === "mismatch" ? 1 : 0));
  }));
  selected.forEach((item, i) => add("配穴", item.name + "（" + methodName(methods[item.name]) + "）", scores[i]));
  add("ボーナス", "残りハート × " + hearts, heartBonus);
  if (bedBonus) add("ボーナス", "高級治療ベッド", bedBonus);
  for (const row of techniqueResult?.rows ?? []) add("技", row.label, row.value);
  if (orderResult) add("順番", "ツボの順番", orderResult.bonus);
  if (feelResult) add(feelResult.record ?? !!caseDef.feel?.prompt ? "振り返り" : "微調整", feelResult.label, feelResult.bonus);
  if (hypothesisResult) add("仮説", hypothesisResult.pattern + (hypothesisResult.matched ? " 的中！" : ""), hypothesisResult.bonus);
  const scoringRows = scoreBreakdown ? [
    ...rows.filter(row=>["証立て","所見","配穴"].includes(row.part)),
    ...(scoreBreakdown.bonusApplied>0 ? [{part:"ボーナス",title:"追加評価の総合反映",score:scoreBreakdown.bonusApplied}] : []),
    ...(scoreBreakdown.safetyDeduction>0 ? [{part:"安全",title:"患者の反応に基づく上限",score:-scoreBreakdown.safetyDeduction}] : []),
  ] : rows;
  const raw = scoringRows.reduce((sum, row) => sum + row.score, 0);
  const awards = scoreBreakdown || raw === total ? scoringRows.map(row => row.score) : splitScore(total, scoringRows.map(row => row.score));
  let sum = 0;
  return scoringRows.map((row, i) => {
    sum += awards[i];
    return { ...row, score: awards[i], sum };
  });
}

export function Report(props) {
  if (props.gaveUp || props.interrupted || props.settlementStatus === "stale" || props.settlementStatus === "error") return jsx(FinalReport, props);
  return jsx(Tally, props);
}

function Tally(props) {
  const [rows] = useState(() => scoreSteps(props));
  const [count, setCount] = useState(() => props.shortAnimation || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? rows.length + 1 : 0);
  const finished = count > rows.length;
  useEffect(() => {
    if (finished) return;
    if (count > 0) playSelect();
    const timer = setTimeout(() => setCount(i => i + 1), count === 0 ? 600 : 900);
    return () => clearTimeout(timer);
  }, [count, finished]);
  if (finished) return jsx(FinalReport, props);
  const current = rows[count - 1];
  const sum = current?.sum ?? 0;
  return el("section", "tally",
    el("div", "tally-top", el("span", "cut-label", "診察終了"), button("スキップ ≫", () => setCount(rows.length + 1), "skip")),
    jsx("button", {
      type: "button", className: "tally-board", onClick: () => setCount(i => i + 1), "aria-label": count === rows.length ? "診察結果を表示" : "次の集計項目を表示",
      children: [
        el("span", "tally-label", "診察スコア"),
        jsx("span", { className: "tally-total", "aria-live": "polite", children: [
          jsx("strong", { children: sum }, count), el("small", "", " / 100 点")] }),
        el("span", "tally-meter", jsx("span", { style: { width: sum + "%" } })),
        el("span", "tally-lines", !count && el("span", "waiting", "集計中…"),
          rows.slice(0, count).map((item, i) => jsx("span", {
            className: "tally-row", children: [el("small", "", item.part), el("span", "", item.title), el("b", "", (item.score>=0?"+":"")+item.score)],
          }, i))),
        el("span", "tally-prompt", count + " / " + rows.length + "　タップで次へ ▶"),
      ],
    }));
}

function FinalReport(props) {
  const {
    caseDef, wrongPicks, evidence, decisiveCount, decisiveNeed, points, methods, pScore, ptScore,
    bedBonus, hariBoostName, kyuBoostName, total, shortage, hearts, heartBonus, heartEvents,
    interrupted, xpBreakdown: xp, repDelta, gaveUp, saved, saveFailed, orderResult, feelResult,
    hypothesisResult, confirmKind, confirmScope, timedPressCount, daishin, storyResult, storyDayLabel,
    onStoryAdvance, onExit, onReplay, onNext, timePassage, timeEvent, tutorial, tutorialReplay,
    tutorialFinishFailed, onTutorialFinish, treatmentResponse, deferredDecision, reasoningCheck, scoreBreakdown, settlementStatus, onRetrySettlement,
  } = props;
  const playedRef = useRef(false);
  // A provisional score is useful feedback, but seals and celebration must
  // wait for the actual settlement, not merely the local mission calculation.
  const confirmed = ["committed", "duplicate"].includes(settlementStatus);
  const award = confirmed ? scoreAward(props) : null;
  const passed = confirmed && passedTrial(props);
  const retake = recognizedRetake(props);
  useEffect(() => {
    if (!confirmed || playedRef.current) return;
    playedRef.current = true;
    if (passed) playReward("trial");
    else if (award) playReward(award);
    else playResult();
    vibrate(award === "perfect" ? 45 : 30);
  }, [confirmed, award, passed]);
  const incomplete = interrupted || gaveUp;
  // A legacy or incomplete result without a response does not attest to treatment.
  const treatmentUnconfirmed = incomplete && !deferredDecision && !treatmentResponse;
  const visit = caseDef.visit;
  const properSafety = !!deferredDecision && deferredDecision === caseDef.safetyCue?.action;
  const reflection = resultReflection({ visit, companion: caseDef.companion, storyResult, settlementStatus, interrupted, gaveUp, deferredDecision });
  const creditedSafety = confirmed && properSafety && timePassage?.safetyDecision === deferredDecision;
  const tracked = confirmed && feelResult?.record === true && feelResult.best &&
    typeof feelResult.tracking === "string" && feelResult.tracking.length > 0;
  const incomeLabel = !confirmed ? "収入の記録は未確定" : properSafety ? "施術収入なし（施術未実施）"
    : Number.isSafeInteger(timePassage?.income) && timePassage.income >= 0
      ? "本日の収入　" + timePassage.income.toLocaleString() + "円" : "収入の記録を確認できません";
  const ending = properSafety ? { title: "安全な判断", line: "施術は行わず、安全を優先しました。" }
    : storyResult && (visit.independent && storyResult === "interrupted"
      ? { title: "今日はここまで", line: confirmed ? "次の来院に向けて、経過を記録しました。" : "経過の記録は未確定です。" } : outcomeFor(storyResult));
  const next = !visit && cases.find(item => item.no === caseDef.no + 1);
  const selected = points.map(name => caseDef.points.find(item => item.name === name)).filter(Boolean);
  const tips = suggestionsFor({ ...props, selected });
  const bonus = heartBonus + bedBonus + (orderResult?.bonus ?? 0) + (feelResult?.bonus ?? 0) + (hypothesisResult?.bonus ?? 0) + (props.techniqueResult?.bonus ?? 0);
  const capped = !scoreBreakdown && pScore + ptScore + bonus > total;
  const topic = storyDayLabel ?? (tutorial ? "院長との練習" : "カルテ練習");
  const result = properSafety ? "適切な安全対応" : interrupted ? "診察中断" : deferredDecision ? "施術見送り・安全確認" : gaveUp ? "見送り" : total >= 60 ? "クリア" : "もう一歩";
  const thanks = treatmentResponse?.reaction ?? (total >= 75 ? caseDef.thanksHigh : total >= 45 ? caseDef.thanksMid : caseDef.thanksLow);
  const reaction = treatmentResponse ? null : total >= 75 ? caseDef.reactionHigh : total >= 45 ? caseDef.reactionMid : caseDef.reactionLow;
  const status = settlementStatus === "pending" ? "今回の記録を保存中…"
    : settlementStatus === "error" ? "記録に失敗しました。下から再試行できます。"
    : settlementStatus === "stale" ? "古い画面のため加点・記録は行いませんでした。"
    : settlementStatus === "duplicate" ? "同じ診察の記録を表示しています（重複加点なし）。"
    : isTemporary() ? "このページを閉じるまで有効" : saveFailed ? "成績を保存できませんでした"
    : creditedSafety ? "安全対応を記録しました" : deferredDecision ? "施術の見送りを記録しました" : incomplete ? "クリア記録なし" : saved || settlementStatus === "committed" ? "成績を保存しました" : "保存中…";
  const primary = storyResult ? button(visit.day === finalDay ? "卒業・独立開業へ" : "翌日へ進む", onStoryAdvance, "primary")
    : tutorial && !tutorialReplay ? button("本編の1日目へ", onTutorialFinish, "primary")
    : next && !tutorial ? button("次の症例を練習する", () => onNext(next.id), "primary")
    : button("拠点へ戻る", onExit, "primary");
  const showExit = storyResult || (tutorial ? !tutorialReplay : next);
  return el("div", "report",
    el("section", "result-card" + (award ? " rewarded " + award : ""),
      el("div", "result-head",
        jsx(Portrait, { figure: caseDef.figure, tone: caseDef.face, sex: caseDef.sex,
          mood: interrupted ? "anxiety" : incomplete ? "neutral" : total >= 60 ? "joy" : "neutral", bust: true, still: true, className: "result-face" }),
        el("div", "", el("p", "eyebrow", topic, "　", caseDef.name, "さん"),
          el("h2", "", result, !incomplete && "　" + rating(total))),
        !incomplete && el("p", "score", award && jsx(Stardust, { wide: award === "perfect" }),
          total, el("small", "", " / 100点"))),
      award && el("p", "score-ribbon", award === "perfect" ? "✦　満点達成　✦" : "✦　名医の腕前　✦"),
      passed ? jsx(TrialAward, { visit, retake }) : ending && el("p", "outcome", el("strong", "", ending.title), "　", ending.line),
      storyResult && el("div", "visit-earnings",
        properSafety ? el("p","","安全対応を優先したため、通常の診察目標・試験・施術成績とは分けて評価します。") :
          el("p", "", props.mission ? "★ 達成　" : "◇ 目標　", visit.mission.label,
            props.mission ? confirmed ? "　＋" + visit.mission.bonus + " XP" : "　記録未確定" : "　未達成"),
        creditedSafety && timePassage.monthlySafetyCredit != null &&
          el("p","","勤務評価には安全対応の成功相当として反映します。施術点数とは別です。"),
        creditedSafety && visit.independent && el("p","","連続クリア数は増減せず維持します。"),
        visit.previous && el("p", "", "前回 ", resultLabel(visit.previous), "　", visit.comparison.concern, " → 今回 ", visit.subject),
        tracked && el("p", "", "次回のカルテに記録　", feelResult.tracking),
        confirmed && timePassage?.nextDay && !properSafety && el("p", "", "次回予約　", dayLabel(timePassage.nextDay),
          timePassage.bonus > 0 && "　聞き取り成功！ 次回の精神力 ＋" + timePassage.bonus),
        visit.independent && el("p", "", incomeLabel)),
      confirmed && timePassage?.mastery && el("p","earnings",props.techniqueResult.school.name,"　熟練度 ＋",timePassage.mastery.gain,"印　",
        timePassage.mastery.promoted && "昇段！ ＋2,000円"),
      !incomplete && props.techniqueResult?.rows.length > 0 && el("p","earnings",props.techniqueResult.rows.map(row=>row.label+" ＋"+row.value+"点").join("　")),
      !incomplete && el("dl", "summary", term("証立て", pScore + "点"), term("配穴", ptScore + "点"), term("追加評価", scoreBreakdown ? scoreBreakdown.bonusApplied + "点（獲得" + scoreBreakdown.bonusEarned + "点）" : bonus + "点")),
      scoreBreakdown && !incomplete && el("p","cap","追加評価は基礎点の不足を相殺しません。総合反映は最大5点。" + (scoreBreakdown.safetyDeduction ? " 不快感を確認したため安全上限59点（−" + scoreBreakdown.safetyDeduction + "点）。" : "")),
      capped && !incomplete && el("p", "cap", treatmentResponse?.state === "discomfort" ? "不快感を確認したため、施術評価は59点を上限としました。安全な再評価を優先します。" : "合計" + (pScore + ptScore + bonus) + "点。上限の100点に合わせて加点を配分しました。"),
      props.newLevel && el("p", "earned-level", "▲ LEVEL UP　Lv.", props.oldLevel, " → Lv.", props.newLevel),
      el("p", "earnings", xp && "経験値 +" + xp.total + " XP", !!repDelta && "　評判 " + (repDelta > 0 ? "+" : "") + repDelta,
        jsx("span", { role: "status", children: status }))),
    el("section", "next-tip",
      el("h3", "", properSafety ? "安全対応の振り返り" : tips.length ? "次に試すこと" : "院長からひとこと"),
      el("p", "", deferredDecision ? (caseDef.safetyCue?.feedback ?? "施術を見送ることもできます。見送りの理由と今後の確認点を考えましょう。") : tips[0] ?? (incomplete ? "カルテを読み返し、患者さんの話で気になるところを探しましょう。"
        : "大切な所見を押さえられました。今の見立てを、自分の言葉でも説明してみましょう。")),
      reflection && el("p", "week-reflection", el("b", "", "今週の振り返り（任意）"), "　", reflection.prompt)),
    tutorialFinishFailed && el("p", "angry", "練習の終了を記録できませんでした。もう一度試してください。"),
    el("div", "report-actions", settlementStatus === "pending" ? el("p","","記録の完了を待っています。")
      : settlementStatus === "error" ? button("記録を再試行する", onRetrySettlement, "primary")
      : settlementStatus === "stale" ? button("拠点へ戻り最新の記録を確認する",onExit,"primary")
      : [primary, button("もう一度練習する", onReplay), showExit && button("拠点へ戻る", onExit)]),
    storyResult && confirmed && el("p", "cap", "練習しても今日の結末は変わりません。"),
    !properSafety && el("section", "reasoning",
      el("h3", "", "この症例の見立て　" + labelFor(caseDef)),
      caseDef.companion ? el("div", "pair-review", caseDef.comparisonTopics.map((item, i) =>
        jsx("section", { className: i ? "other" : "main", children: [
          el("strong", "", i ? "兼証　" : "主証　", item.name, " ・ ", item.subject),
          el("p", "", "「", item.quote, "」"), el("p", "", item.why),
        ] }, item.name))) : el("p", "", caseDef.patternWhy),
      caseDef.companion && !incomplete && !props.linked && el("p", "cap", "両方の証に別々の根拠を選ぶと、証立ての上限が30点から50点に上がります。"),
      reasoningCheck?.canDiscriminate && !reasoningCheck.decisive && !incomplete && el("p","cap","今回選んだ所見だけでは、似た候補を十分に区別できませんでした。"),
      evidence.length > 0 && el("div", "basis", "選んだ根拠", evidence.map(item =>
        jsx("span", { children: item.title + (item.relevance === "key" ? "（決め手）" : "（補助）") }, item.id))),
      el("p", "cap", "発見した重要な所見 " + decisiveCount + "件（目標 " + decisiveNeed + "件）",
        shortage && !incomplete && "　所見が足りず、証立ての上限は25点です。"),
      !!wrongPicks.length && el("p", "", "ほかに考えた証　" + wrongPicks.join("、"))),
    selected.length > 0 && el("details", "",
      el("summary", "", (deferredDecision ? "仮置きした未施術のツボ" : treatmentUnconfirmed ? "選んだツボ（施術の有無は未確認）" : "選んだツボを振り返る") + "（" + selected.length + "点）"),
      deferredDecision && el("p","cap","施術は実施していません。"),
      treatmentUnconfirmed && el("p","cap","施術の実施は確認できません。選んだ案として振り返ります。"),
      selected.map((item, index) => {
        const method = methods[item.name];
        const tool = !deferredDecision && !treatmentUnconfirmed && (item.name === hariBoostName || item.name === kyuBoostName);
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
      !incomplete && reaction && el("p", "", reaction),
      feelResult?.action === "add" && feelResult.point && el("p","","追加施術の記録：",feelResult.point,"（",methodName(feelResult.method),"）"),
      treatmentResponse?.state === "discomfort" && el("p","cap","不快感があったため、追加せず再評価することを優先しました。")),
    el("details", "",
      el("summary", "", deferredDecision ? "振り返りと獲得した経験値" : "追加評価の獲得と経験値"),
      !incomplete && el("p", "", "ハート " + hearts + "個で +" + heartBonus + "点", bedBonus > 0 && "　ベッド +" + bedBonus + "点"),
      heartEvents.map(event => jsx("p", { children: event.reason }, event.key)),
      orderResult && el("p", "", (deferredDecision ? "仮置きした順番（未採点）　" : "選んだ順番 +" + orderResult.bonus + "点　") + orderResult.note),
      feelResult && el("p", "", ((feelResult.record ?? !!caseDef.feel?.prompt) ? "振り返り +" : "微調整 +") + feelResult.bonus + "点　" + feelResult.label + "。", feelResult.explain),
      hypothesisResult && el("p", "", "仮説「" + hypothesisResult.pattern + "」" + (deferredDecision ? "（未採点）" : " +" + hypothesisResult.bonus + "点")),
      confirmKind && el("p", "", (confirmScope === "current" ? "最後の確認　" : "以前の見立てへの確認（現在の選択は未確認）　") + ({ match: "一致", near: "一部一致", off: "不一致" })[confirmKind]),
      !!timedPressCount && el("p", "", "合図に合わせた深掘り " + timedPressCount + "回"),
      xp && el("p", "", (creditedSafety ? "安全対応の経験値　基本 " : "経験値　基本 ") + xp.base + "、発見 " + xp.hidden + "、証立て " + xp.pattern + "、配穴 " + xp.points
        + "、脈診 " + xp.pulse + "、参考書 " + xp.book + "、目標 " + xp.mission + "、上級・流派 " + xp.advanced, tutorial && "（練習では合計の半分を獲得）"),
      daishin && el("p", "", "院長の代診を担当しました。")),
    !properSafety && tips.length > (deferredDecision ? 0 : 1) && el("details", "", el("summary", "", "ほかの改善点を見る"),
      tips.slice(deferredDecision ? 0 : 1, 5).map((tip, index) => jsx("p", { children: tip }, index))),
    confirmed && timePassage && !timePassage.error && !timePassage.stale && (timePassage.pendingPayday || (Number.isInteger(timePassage.month) && Number.isInteger(timePassage.day))) && el("p", "news", timePassage.pendingPayday ? "月末　" : "翌日　" + timePassage.month + "月" + timePassage.day + "日　",
      timeEvent, timePassage.pendingPayday && "　給料日です。拠点で明細を確認しましょう。"),
    el("nav", "review-links", review("弁証を練習する", "/simulator"), review("配穴を練習する", "/practice/haiketsu"), review("模擬症例を読む", "/cases#case-catalog")),
    el("p", "cap", "架空の症例を使った学習ゲームです。評価はゲーム内の設定に基づきます。"));
}
