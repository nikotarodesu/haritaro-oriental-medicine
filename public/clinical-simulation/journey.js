import { jsx, useState, useQueryClient, store, Portrait, Director, clinicImage, playSelect, playBell, storyFor } from "./engine.js";
import { chapters, finalDay, dayLabel, eventFor, eventOptions } from "./campaign.mjs";
import { chief, patientName, replayFor, resultLabel, summaryFor } from "./visits.js";
import { upgrades } from "./career.mjs";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const button = (label, onClick, className = "secondary") => jsx("button", { type: "button", onClick, className, children: label });
const money = amount => amount.toLocaleString("ja-JP") + "円";

export function Mission({ visit, compact }) {
  return el("div", "day-mission" + (compact ? " small-mission" : ""),
    el("span", "", visit.trial ? "試験" : "★"), el("strong", "", visit.mission.label),
    !compact && el("small", "", "クリアと同時に達成で ＋" + visit.mission.bonus + " XP"));
}

export function VisitHistory({ visit }) {
  const prev = visit.previous;
  if (!prev) return null;
  return el("section", "case-history",
    el("h3", "", "前回のカルテ", el("small", "", dayLabel(prev.day), "　", resultLabel(prev))),
    el("p", "", "「", prev.complaint, "」"),
    prev.pattern && el("p", "history-detail", prev.pattern, prev.evidence?.length ? "　" + prev.evidence.join("・") : ""),
    prev.selected?.length > 0 && el("p", "history-detail", "配穴　", prev.selected.join(" → ")),
    el("p", "change-note", el("b", "", visit.comparison.status), "　", visit.comparison.concern, " → ", visit.subject),
    visit.comparison.bonus > 0 && el("p", "change-note", "前回の聞き取りで精神力 ＋", visit.comparison.bonus));
}

export function Week({ day, story }) {
  const start = day.day - (day.day - 1 - (day.independent ? finalDay : 0)) % 7;
  const week = 1 + Math.floor((start - (day.independent ? finalDay : 0) - 1) / 7);
  const count = day.independent ? 7 : Math.min(7, finalDay + 1 - start);
  return el("div", "weekly",
    el("div", "week-head", el("b", "", "第", week, "週"),
      el("span", "", day.independent ? "開業 " + (day.day - finalDay) + "日目" : day.day + " / 90日"),
      el("span", "", "★ ", story.career.stamps)),
    jsx("ol", { className: "week-path", "aria-label": "今週の進み具合",
      children: Array.from({ length: count }, (_, i) => {
        const index = start + i;
        const appointment = storyFor(index);
        const done = story.outcomes.find(item => item.day === index);
        return jsx("li", {
          "aria-label": dayLabel(index) + " " + appointment.title + (done ? " " + resultLabel(done) : ""),
          "aria-current": index === day.day ? "step" : undefined,
          className: done ? "checked" : appointment.trial ? "trial" : "",
          children: [el("b", "", day.independent ? index - finalDay : index),
            el("small", "", done ? resultLabel(done) : appointment.trial ? "試験" : index === day.day ? "今日" : "・")],
        }, index);
      }),
    }));
}

export function JourneyMap({ story }) {
  const { career, currentDay } = story;
  const stats = summaryFor(story);
  return el("details", "roadmap",
    el("summary", "", "修業の道のり　", el("span", "", stats.completed, " / 90日", career.run > 1 && "　" + career.run + "周目")),
    el("ol", "", chapters.map(([start, name, line], i) => {
      const end = chapters[i + 1]?.[0] - 1;
      const passed = currentDay > end;
      return jsx("li", { className: passed ? "passed" : currentDay >= start ? "here" : "",
        children: [el("i", "", passed ? "✓" : i + 1), el("div", "", el("b", "", name), el("small", "", line)),
          el("span", "", start === 91 ? "91日〜" : start + "〜" + end + "日")] }, start);
    })),
    el("p", "", "試験クリア　", career.trials.length, " / 4　　目標達成　", career.stamps, "回"),
    el("p", "", career.run > 1
      ? "6日目から難度が一段上がります。8日目から質問が減り、16日目からは候補の所見数が隠れます。"
      : "8日目から経過の聞き取りが増えます。16日目からは質問回数が少なくなり、31日目からは証の候補が6つに増えて所見数が隠れます。"));
}

export function Morning({ patient, story, onStart, onBack }) {
  const visit = patient.visit;
  const { day, encounter, trial, independent, previous } = visit;
  const repeat = story.career.run > 1;
  const event = eventFor(day);
  const [choice, choose] = useState(null);
  const extra = choice === "talk" ? 1 : 0;
  const icon = trial ? "試" : previous ? "再" : "初";
  const headline = trial ? (independent ? "週末の腕試し" : "院長試験") : "第" + encounter + "診";
  return el("main", "morning-book" + (trial ? " trial-day" : ""),
    el("div", "morning-page",
      el("header", "journey-top", button("← 拠点へ", onBack), el("b", "", visit.chapter), el("span", "", dayLabel(day))),
      el("div", "patient-banner",
        jsx("img", { src: clinicImage, alt: "" }),
        jsx(Portrait, { figure: patient.figure, tone: patient.face, sex: patient.sex, still: true,
          mood: previous ? "hopeful" : "neutral", className: "morning-art", bust: true }),
        el("div", "name-strip", el("span", "", el("i", "", icon), headline), el("h1", "", visit.title),
          el("strong", "", patient.name, " さん"), el("small", "", patient.patient))),
      el("div", "morning-brief",
        el("p", "script-line", (day <= 5 || independent) ? visit.morningLine : "「" + visit.morningLine + "」"),
        el("p", "main-complaint", "「", patient.chiefComplaint, "」"),
        day === 8 && el("p", "new-rule", "第2週　再来院の患者さんに、前回からの変化を聞いてみよう。"),
        day === (repeat ? 8 : 16) && el("p", "new-rule", "今日から問診は基本4回。カルテのメモと深掘りを活用しよう。"),
        day === (repeat ? 16 : 31) && el("p", "new-rule", "今日から証の候補は6つ。所見数は非表示ですが、重なりマップで比べられます。"),
        day === (repeat ? 31 : 61) && el("p", "new-rule", "今日から問診は基本3回。前回のカルテにも目を通そう。"),
        trial && el("p", "new-rule", "試験では決め手が足りないとハートを失います。カルテの記録も調べよう。"),
        previous && jsx(VisitHistory, { visit }),
        jsx(Mission, { visit }),
        event && el("section", "prep-event",
          el("h2", "", el("small", "", "朝の出来事"), event[0]),
          el("p", "", event[1]),
          el("div", "", eventOptions.map(([id, gain], i) =>
            jsx("button", { type: "button", "aria-pressed": choice === id, onClick: () => {
              choose(choice === id ? null : id); playSelect();
            }, children: [event[i + 2], el("small", "", gain)] }, id))))),
      el("footer", "morning-start",
        el("div", "", el("b", "", "問診 ", patient.questionLimit + extra, "回"),
          el("b", "", "観察 ", patient.examLimit, "回"), el("b", "", "決め手 ", patient.decisiveNeed, "件")),
        button("▶ 診察をはじめる", () => onStart(choice), "primary"),
        event && !choice && el("small", "", "朝の出来事は任意です。選んだ効果は今日だけ有効です。"),
        story.career.run > 1 && el("small", "", story.career.run, "周目　難度アップ"))));
}

export function Opening({ story, onOpen }) {
  const stats = summaryFor(story);
  const payday = story.calendar.pendingPayday;
  return el("main", "opening",
    el("div", "diploma",
      el("div", "laurels", "◆　修業修了　◆"),
      jsx(Director, { mood: "smile", bust: true, className: "mentor" }),
      el("h2", "", "暖簾を分ける日"),
      el("p", "", "「初めて白衣を着た朝を覚えとるか。明日からは、お前が自分の院の院長だ」"),
      el("dl", "", ...[["修業", stats.completed + "日"], ["患者", stats.patients + "人"], ["クリア", stats.cleared + "日"], ["試験", story.career.trials.length + " / 4"]]
        .map(([label, value]) => el("div", "", el("dt", "", label), el("dd", "", value)))),
      el("h3", "", "田中鍼灸院"),
      el("p", "", "カルテも道具も、新しい院へ。明日からは診察の収入で設備を整えよう。毎週の腕試しと再来院が、期限なく続きます。"),
      button(payday ? "最後の給料を受け取る" : "独立開業する　→", () => { playBell(); onOpen(); }, "primary")));
}

export function RecordBook({ story, start }) {
  const [patient, select] = useState("");
  const rows = [...story.outcomes].reverse();
  const names = [...new Set(rows.map(patientName))];
  if (!rows.length) return null;
  const records = patient ? rows.filter(row => patientName(row) === patient) : rows;
  return el("section", "case-book",
    el("h3", "", "経過カルテ"),
    el("label", "", "患者別に見る",
      jsx("select", { value: patient, onChange: e => select(e.target.value), children: [
        jsx("option", { value: "", children: "全員" }),
        names.map(name => jsx("option", { value: name, children: name }, name)),
      ] })),
    el("div", "journal-rows", records.map(row => {
      const visit = storyFor(row.day);
      return jsx("details", { children: [
        el("summary", "", el("span", "", el("small", "", dayLabel(row.day), "　", visit.title),
          el("b", "", patientName(row))), el("strong", "", row.mission ? "★ " : "", resultLabel(row))),
        el("p", "", "「", chief(row), "」"),
        row.pattern && el("p", "", "見立て　", row.pattern),
        !!row.evidence?.length && el("p", "", "根拠　", row.evidence.join("・")),
        !!row.selected?.length && el("p", "", row.selected.join(" → ")),
        button("この日の症例を練習", () => start(replayFor(row, story))),
      ] }, row.day);
    })),
    story.currentDay > finalDay && el("p", "", "本編と開業後の直近42日分を表示しています。"),
    el("h3", "", "基本の症例"));
}

export function Business({ story, player }) {
  const queries = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const { career } = story;
  const refresh = async () => {
    for (const key of ["story", "player"]) await queries.invalidateQueries({ queryKey: [key] });
  };
  const purchase = async id => {
    if (await store.buyRoom(id)) playBell();
    await refresh();
  };
  return el("section", "business",
    el("div", "shop-sign", el("h2", "", "田中鍼灸院"), el("span", "", "開業 ", story.currentDay - finalDay, "日目")),
    el("p", "", "累計収入　", money(career.profit), "　／　腕試し ", career.badges, "勝"),
    el("p", "", "連続クリア ", career.streak, "日　　自己ベスト ", career.best, "日"),
    el("details", "",
      el("summary", "", "院の設備を整える　", career.rooms.length, " / ", upgrades.length),
      el("p", "", "所持金 ", money(player.wallet), "。設備の効果は開業中ずっと有効です。"),
      upgrades.map(item => {
        const owned = career.rooms.includes(item.id);
        return jsx("button", { type: "button", disabled: owned || item.cost > player.wallet,
          onClick: () => purchase(item.id), children: [
            el("span", "", el("b", "", item.name), el("small", "", item.effect)),
            el("strong", "", owned ? "設置済" : money(item.cost) + "で設置"),
          ] }, item.id);
      })),
    el("details", "", el("summary", "", "物語をもう一度"),
      el("p", "", "今の経過カルテと連続記録をリセットし、難度を上げて1日目に戻ります。経験値・スキル・所持金・道具・設備・自己ベストは残ります。"),
      confirm ? el("div", "", button("やめる", () => setConfirm(false)),
        button("確認して1日目からやり直す", async () => { await store.resetStory(); await refresh(); }))
        : button("周回の確認へ", () => setConfirm(true))));
}
