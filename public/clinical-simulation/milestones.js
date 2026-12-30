import { jsx, useEffect, Avatar, Director, clinicImage, protagonist, vibrate } from "./engine.js";
import { exams, finalDay } from "./campaign.mjs";
import { patientName, summaryFor } from "./visits.js";
import { Stardust } from "./rewards.js";
import { playReward } from "./music.js";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const words = {
  15: "二つの訴えを、ひとつの見立てに結べたな。",
  30: "初めての患者さん、今日は頼もしく見送れたな。",
  60: "カルテの一行から、変化を読み取れるようになったな。",
  90: "もう、わしの隣でなくても大丈夫だ。胸を張れ。",
};

export function recognizedRetake({ caseDef, storyResult, settlementStatus, practiceTrialRecognized }) {
  return !!caseDef.visit?.trial && !caseDef.visit.independent && !storyResult &&
    ["committed", "duplicate"].includes(settlementStatus) && practiceTrialRecognized === true;
}

export function passedTrial(props) {
  const { caseDef, storyResult, mission } = props;
  return recognizedRetake(props) || (!!caseDef.visit?.trial && storyResult === "cleared" && !!mission);
}

export function TrialAward({ visit, retake = false }) {
  return el("div", "trial-award",
    el("strong", "red-seal", "合格"),
    el("div", "", el("b", "", retake ? visit.day + "日目の追試" : visit.independent ? "今週の腕試し" : visit.day + "日目　" + (visit.day === finalDay ? "卒業試験" : "院長試験")),
      el("p", "", retake ? "試験の認定を更新しました。経過カルテで確認できます。" : visit.independent ? "腕試しの勲章を獲得！" : "「" + words[visit.day] + "」")));
}

export function graduationMemories(story) {
  const visits = story.outcomes.filter(row => row.day <= finalDay);
  const best = visits.reduce((top, row) => row.result === "cleared" && row.score >= (top?.score ?? 0) ? row : top, null);
  const first = visits.find(row => row.day === 1);
  return { ...summaryFor(story), first: first && patientName(first), best,
    seals: [...exams].map(day => ({ day, passed: story.career.trials.includes(day) })) };
}

export function GraduationRecord({ story, onRetake }) {
  const { completed, assessed = completed, safety = 0, patients, cleared, seals, best } = graduationMemories(story);
  const stats = [["修業", completed + "日"], ["患者", patients + "人"], ["診察クリア", cleared + " / " + assessed],
    ["試験合格", seals.filter(s => s.passed).length + " / " + seals.length]];
  const certified = completed >= finalDay && seals.every(item => item.passed);
  return el("div", "record-book",
    completed >= finalDay && el("strong", "recognition", certified ? "修業認定：全4試験合格" : "物語完了・試験認定未達（追試可能）"),
    el("dl", "", ...stats.map(([label, value]) => el("div", "", el("dt", "", label), el("dd", "", value)))),
    el("div", "seal-row", ...seals.map(({ day, passed }) => el("div", "",
      el("small", "", day + "日目"), el("b", passed ? "red-seal" : "unsealed", passed ? "合格" : "未達"),
      !passed && onRetake && story.currentDay > day && jsx("button", { type: "button", className: "secondary", onClick: () => onRetake(day), children: "追試" })))),
    safety > 0 && el("p", "dojo-note", "適切な安全対応 " + safety + "件（診察評価と別集計）"),
    best && el("div", "best-visit", "最高 " + best.score + "点　" + best.day + "日目",
      patientName(best) && "　" + patientName(best) + "さん"));
}

export function Opening({ story, level, school, playerName, clinicName, patient, onOpen }) {
  const graduation = story.calendar.pendingPayday;
  const { first, seals } = graduationMemories(story);
  const certified = seals.every(item => item.passed) && story.currentDay > finalDay;
  useEffect(() => {
    if (graduation) {
      playReward("graduation");
      vibrate(40);
    }
  }, [graduation]);
  return el("main", "opening " + (graduation ? "dusk" : "dawn"),
    el("div", "diploma",
      el("div", "doorway",
        jsx("img", { src: clinicImage, alt: "" }),
        graduation ? jsx(Director, { mood: "smile", bust: true, className: "mentor" })
          : el("div", "new-chief", jsx(Avatar, { level })),
        el("div", "inscription", el("small", "", graduation ? "九十日間の修業" : "独立開業　一日目"),
          el("h2", "", graduation ? (certified ? "修業修了証書" : "修業の記録") : (clinicName || "田中鍼灸院")), jsx(Stardust, { wide: true }))),
      el("div", "recipient", graduation ? "" : "院長　", playerName || protagonist.name, graduation && " 先生"),
      el("small", "standing", "Lv." + level, school && "　" + school),
      el("p", "farewell", graduation
        ? "「初めて白衣を着た朝を覚えとるか。" + (first ? first + "さんを迎えたあの日から、" : "") + (certified ? "よくここまで来たな。明日からは、お前が院長だ" : "よくここまで来たな。明日からの診察と、残りの試験に取り組もう") + "」"
        : "「この暖簾はお前に託す。ここから先は、お前らしい院に育てていけ」"),
      graduation ? jsx(GraduationRecord, { story }) : el("div", "first-booking",
        el("strong", "", "最初のご予約　" + patient.name + "さん"),
        el("p", "", "カルテと道具を引き継ぎ、診察の収入で設備を整えよう。再来院と毎週の腕試しは、期限なく続きます。"),
        !certified && el("p", "dojo-note", "開業はできます。全4試験合格の修業認定は、開業後に経過カルテから追試を受けて獲得できます。"),
        el("details", "", el("summary", "", "90日間の記録を見る"), jsx(GraduationRecord, { story }))),
      jsx("button", { type: "button", className: "primary", onClick: onOpen,
        children: graduation ? "最後の給料を受け取る" : "暖簾を掲げて開業する" })));
}
