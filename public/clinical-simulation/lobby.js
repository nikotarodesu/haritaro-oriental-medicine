import {
  jsx, useState, useEffect, useQueryClient, store, days, cases, points, goods, clinicImage,
  protagonist, Avatar, Icon, experience, rank, reputationFor, availableSkills, unlockedCount,
  followUp, conversations, events, Toggle, vibrate, Director, Portrait,
} from "./engine.js";
import { completedCases } from "./progress.mjs";
import { MusicSwitch } from "./music.js";

// The standalone game uses the JSX runtime already bundled with the illustrations.
const el = (tag, className, ...children) => jsx(tag, { className, children });
const button = (label, onClick, className = "secondary") =>
  jsx("button", { type: "button", className, onClick, children: label });

function Today({ story, patient, day, navigate, start, nextDay }) {
  const [confirm, setConfirm] = useState(false);
  const queries = useQueryClient();
  const done = !day;
  const first = !story.tutorialDone;
  const evening = story.pendingEvening;
  const final = story.currentDay === days.length;
  const payday = story.calendar.pendingPayday;
  const title = first ? "初めての診察" : done ? "5日間の振り返り" : day.title;
  const line = first ? "常連の安田さんが来院しました。院長と練習する間は、間違えてもハートは減りません。"
    : done ? "カルテからもう一度練習できます。物語をやり直しても経験値やスキルは残ります。"
    : evening ? patient.name + "さんの診察が終わりました。"
    : patient.name + "さん「" + patient.chiefComplaint + "」";
  const advance = async () => {
    if (done) {
      if (!confirm) return setConfirm(true);
      await store.resetStory({});
      await queries.invalidateQueries({ queryKey: ["story"] });
      setConfirm(false);
    } else if (first) start("tutorial");
    else if (evening) await nextDay();
    else navigate("morning");
  };
  const action = first ? "院長と一緒に診察する" : done ? confirm ? "1日目からやり直す" : "物語をもう一度"
    : evening ? final ? "5日間を振り返る" : "翌日へ進む" : "診察を始める";
  const previous = story.outcomes.at(-1);
  const news = previous && !evening && previous.day < story.currentDay && followUp(previous);
  return el("section", "today",
    el("div", "scene",
      jsx("img", { src: clinicImage, alt: "夕日が差し込む鍼灸院の診察室", fetchPriority: "high" }),
      first || !patient ? jsx(Director, { mood: "smile", bust: true, className: "scene-character" })
        : jsx(Portrait, { figure: patient.figure, tone: patient.face, sex: patient.sex, bust: true, still: true, className: "scene-character" }),
      el("div", "chapter",
        el("span", "", first ? "チュートリアル" : done ? "物語を終えて" : "物語　" + day.day + "日目 / " + days.length + "日"),
        el("h2", "", title))),
    el("div", "invitation",
      first ? el("p", "route", "問診", el("i", "", "›"), "観察", el("i", "", "›"), "証立て", el("i", "", "›"), "施術")
        : jsx("ol", { "aria-label": "物語の進み具合", className: "timeline", children: days.map(item => {
          const result = story.outcomes.find(outcome => outcome.day === item.day);
          return jsx("li", {
            "aria-current": day === item ? "step" : undefined,
            className: result ? "visited" : "",
            children: [item.day + "日目", result ? el("small", "", result.result === "interrupted" ? "中断" : result.result === "gaveup" ? "見送り" : result.score + "点") : null],
          }, item.day);
        }) }),
      el("p", "storyline", line),
      payday && button("給料明細を見る", () => navigate("salary"), "payday"),
      button([action, jsx("span", { "aria-hidden": true, children: "→" })], advance, "primary"),
      confirm && button("やめる", () => setConfirm(false)),
      news && el("p", "news", news.title + "　" + news.line)));
}

function readEvents() {
  try {
    const value = JSON.parse(localStorage.getItem("sim:home-events-used"));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function ClinicEvent({ story, day }) {
  const queries = useQueryClient();
  const [seen, setSeen] = useState(readEvents);
  const [reply, setReply] = useState("");
  const { month, pendingPayday } = story.calendar;
  const date = Math.min(30, story.calendar.day);
  if (!story.tutorialDone || !day || pendingPayday) return null;
  const half = date <= 15 ? 0 : 1;
  const eventId = "event:" + month + ":" + half;
  const chatId = "chat:" + month + ":" + date;
  const event = date >= 5 && !seen.includes(eventId);
  const chat = (month + date) % 2 === 0 && !seen.includes(chatId);
  if (reply) return el("section", "event", el("p", "", reply), button("閉じる", () => setReply("")));
  if (!event && !chat) return null;
  const scene = event ? events[(month + half) % events.length] : conversations[(month * 31 + date) % conversations.length];
  const respond = async option => {
    const updated = [...seen, event ? eventId : chatId];
    setSeen(updated);
    try { localStorage.setItem("sim:home-events-used", JSON.stringify(updated)); } catch { /* Session only */ }
    if (!option) return;
    setReply([option.resultLine ?? option.reply, option.rep && "評判 +" + option.rep, option.xp && "XP +" + option.xp].filter(Boolean).join("　"));
    if (option.rep) await store.awardReputation({ delta: option.rep });
    if (option.xp) await store.awardXp({ amount: option.xp });
    await queries.invalidateQueries({ queryKey: ["player"] });
  };
  return el("section", "event", el("h3", "", scene.title ?? "院長との会話"),
    el("p", "", scene.line), scene.options.map(option =>
      jsx("button", { type: "button", className: "secondary", onClick: () => respond(option), children: option.label }, option.label)),
    event && button("見送る", () => respond(null)));
}

function RecordList({ progress, start }) {
  return el("div", "records",
    el("p", "", "本編の進み具合は変わりません。60点以上でクリアです。"),
    cases.map(item => {
      const record = progress.summary.find(row => row.caseId === item.id);
      const best = record?.attempts ? "最高 " + record.bestScore + "点 ・ " + record.attempts + "回" : "未挑戦";
      return jsx("button", {
        type: "button", onClick: () => start(item.id),
        children: [el("span", "", el("strong", "", item.title), el("small", "", best)), el("span", "practice-link", "練習する →")],
      }, item.id);
    }),
    button("院長ともう一度練習する", () => start("tutorial")));
}

function ToolPanel({ panel, close, progress, player, start, navigate, muted, music, vibe, onToggleMute, onToggleMusic, onToggleVibe }) {
  const items = goods.filter(item => player.items.includes(item.id));
  useEffect(() => {
    // The parent expands the frame after measuring the updated lobby.
    const frame = requestAnimationFrame(() => {
      const panel = document.querySelector(".tool-panel");
      panel?.scrollIntoView({ block: "center" });
      panel?.querySelector("button")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [panel]);
  return el("section", "tool-panel",
    el("div", "tool-title", el("h2", "", { chart: "カルテから練習する", items: "持っている道具", settings: "設定" }[panel]), button("閉じる", close)),
    panel === "chart" && jsx(RecordList, { progress, start }),
    panel === "items" && el("div", "items",
      items.length ? items.map(item => jsx("p", { children: [el("strong", "", item.name), item.desc] }, item.id))
        : el("p", "", "まだ道具を持っていません。給料日を迎えると道具屋で買い物ができます。"),
      button("道具屋へ行く", () => navigate("shop"))),
    panel === "settings" && el("div", "settings",
      el("div", "", "ゲーム音全体", jsx(Toggle, { kind: "sound", on: !muted, onToggle: onToggleMute, ariaLabel: "ゲーム音全体のオン・オフ" })),
      el("div", "", "診察中のBGM", jsx(MusicSwitch, { muted, music, onToggleMusic })),
      el("div", "", "振動", jsx(Toggle, { kind: "vibe", on: vibe, onToggle: onToggleVibe, ariaLabel: "振動のオン・オフ" }))));
}

export function Lobby(props) {
  const { player, story, level, progress, navigate, muted, vibe, start } = props;
  const [panel, setPanel] = useState(null);
  const xp = experience(player.xp);
  const skillPoints = availableSkills(level, player.skillLevels);
  const cleared = completedCases(cases, progress.summary);
  const wallet = player.wallet.toLocaleString() + "円";
  const open = kind => {
    vibrate(10);
    if (["skills", "book", "shop"].includes(kind)) navigate(kind);
    else setPanel(panel === kind ? null : kind);
  };
  const actions = [
    ["skill", "skills", "スキル", skillPoints ? "あと" + skillPoints + "pt 使えます" : "習得状況を見る"],
    ["zukan", "book", "図鑑", "ツボ " + unlockedCount(level) + " / " + points.length],
    ["chart", "chart", "カルテ", "クリア " + cleared + " / " + cases.length + "件"],
    ["items", "items", "道具", "所持 " + player.items.length + "点"],
    ["shop", "shop", "買い物", goods.some(item => !player.items.includes(item.id) && item.price <= player.wallet) ? "購入できます" : "道具屋を見る"],
    ["settings", "settings", "設定", "音" + (muted ? "オフ" : "オン") + "・振動" + (vibe ? "オン" : "オフ")],
  ];
  return el("main", "lobby",
    el("div", "story", jsx(Today, props), jsx(ClinicEvent, props, story.currentDay)),
    el("div", "desk",
      el("section", "profile",
        el("div", "portrait", jsx(Avatar, { level })),
        el("div", "stats",
          el("div", "identity", el("h2", "", protagonist.name), el("span", "", "Lv." + level + "　" + rank(level))),
          jsx("progress", { value: xp.nextAt ? xp.into : 1, max: xp.nextAt ? xp.span : 1, "aria-label": "経験値" }),
          el("div", "xp", "XP " + player.xp, el("span", "", xp.nextAt ? "次のレベルまで " + (xp.nextAt - player.xp) : "最高レベル")))),
      el("dl", "summary", ...[
        ["日付", story.calendar.month + "月" + Math.min(story.calendar.day, 30) + "日"],
        ["所持金", wallet],
        ["評判", reputationFor(player.reputation).name + " (" + player.reputation + ")"],
      ].map(([label, value]) => el("div", "", el("dt", "", label), el("dd", "", value)))),
      player.respecOpen && el("p", "news", "次の診察が終わるまで、スキルを振り直せます。"),
      jsx("nav", { className: "actions", "aria-label": "拠点メニュー", children: actions.map(([icon, id, label, detail]) =>
        jsx("button", {
          type: "button", onClick: () => open(id),
          "aria-expanded": ["items", "settings", "chart"].includes(id) ? panel === id : undefined,
          children: [jsx(Icon, { kind: icon }), el("span", "", el("strong", "", label), el("small", "", detail))],
        }, id)) }),
      panel && jsx(ToolPanel, { ...props, panel, close: () => setPanel(null) }),
      !panel && el("div", "help",
        jsx("details", { children: [
          el("summary", "", "遊び方と保存の仕組み"),
          el("p", "", "患者さんの話を聞き、体の様子を観察します。所見を2〜3個選んで見立てを決め、ツボを3〜5点選ぶと結果に進みます。"),
          el("p", "", "本編は全5日。診察が終わると成績と経験値をこのブラウザに保存します。診察中の操作は保存されません。"),
          el("p", "", "カルテでは4症例を何度でも練習できます。練習でも日付は進み、経験値や給料が手に入ります。"),
          story.tutorialDone && button("院長と練習する", () => start("tutorial")),
        ] }))));
}
