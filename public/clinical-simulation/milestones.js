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

export function passedTrial({ caseDef, storyResult, mission }) {
  return !!caseDef.visit?.trial && storyResult === "cleared" && !!mission;
}

export function TrialAward({ visit }) {
  return el("div", "trial-award",
    el("strong", "red-seal", "合格"),
    el("div", "", el("b", "", visit.independent ? "今週の腕試し" : visit.day + "日目　" + (visit.day === finalDay ? "卒業試験" : "院長試験")),
      el("p", "", visit.independent ? "腕試しの勲章を獲得！" : "「" + words[visit.day] + "」")));
}

export function graduationMemories(story) {
  const visits = story.outcomes.filter(row => row.day <= finalDay);
  const best = visits.reduce((top, row) => row.result === "cleared" && row.score >= (top?.score ?? 0) ? row : top, null);
  const first = visits.find(row => row.day === 1);
  return { ...summaryFor(story), first: first && patientName(first), best,
    seals: [...exams].map(day => ({ day, passed: story.career.trials.includes(day) })) };
}

export function GraduationRecord({ story }) {
  const { completed, patients, cleared, seals, best } = graduationMemories(story);
  const stats = [["修業", completed + "日"], ["患者", patients + "人"], ["クリア", cleared + "日"],
    ["試験合格", seals.filter(s => s.passed).length + " / " + seals.length]];
  return el("div", "record-book",
    el("dl", "", ...stats.map(([label, value]) => el("div", "", el("dt", "", label), el("dd", "", value)))),
    el("div", "seal-row", ...seals.map(({ day, passed }) => el("div", "",
      el("small", "", day + "日目"), el("b", passed ? "red-seal" : "unsealed", passed ? "合格" : "未達")))),
    best && el("div", "best-visit", "最高 " + best.score + "点　" + best.day + "日目",
      patientName(best) && "　" + patientName(best) + "さん"));
}

export function Opening({ story, level, school, playerName, patient, onOpen }) {
  const graduation = story.calendar.pendingPayday;
  const { first } = graduationMemories(story);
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
          el("h2", "", graduation ? "修了証書" : "田中鍼灸院"), jsx(Stardust, { wide: true }))),
      el("div", "recipient", graduation ? "" : "院長　", playerName || protagonist.name, graduation && " 先生"),
      el("small", "standing", "Lv." + level, school && "　" + school),
      el("p", "farewell", graduation
        ? "「初めて白衣を着た朝を覚えとるか。" + (first ? first + "さんを迎えたあの日から、" : "") + "よくここまで来たな。明日からは、お前が院長だ」"
        : "「この暖簾はお前に託す。ここから先は、お前らしい院に育てていけ」"),
      graduation ? jsx(GraduationRecord, { story }) : el("div", "first-booking",
        el("strong", "", "最初のご予約　" + patient.name + "さん"),
        el("p", "", "カルテと道具を引き継ぎ、診察の収入で設備を整えよう。再来院と毎週の腕試しは、期限なく続きます。"),
        el("details", "", el("summary", "", "90日間の記録を見る"), jsx(GraduationRecord, { story }))),
      jsx("button", { type: "button", className: "primary", onClick: onOpen,
        children: graduation ? "最後の給料を受け取る" : "暖簾を掲げて開業する" })));
}
