import {
  jsx, useState, useEffect, useQueryClient, store, cases, points, goods, clinicImage,
  protagonist, Avatar, Icon, experience, rank, reputationFor, availableSkills, unlockedCount,
  followUp, conversations, events, Toggle, vibrate, Director, Portrait,
} from "./engine.js";
import { completedCases } from "./progress.mjs";
import { Week, JourneyMap, RecordBook, Business, CasePractice } from "./journey.js";
import { finalDay, dayLabel } from "./campaign.mjs";
import { resultLabel } from "./visits.js";
import { MusicSwitch } from "./music.js";
import { trainingFor } from "./mastery.mjs";

// The standalone game uses the JSX runtime already bundled with the illustrations.
const el = (tag, className, ...children) => jsx(tag, { className, children });
const button = (label, onClick, className = "secondary") =>
  jsx("button", { type: "button", className, onClick, children: label });

function Today({ story, patient, day, navigate, start, nextDay, justOpened }) {
  const first = !story.tutorialDone;
  const evening = story.pendingEvening;
  const payday = story.calendar.pendingPayday && !evening;
  const title = first ? "初めての診察" : day.title;
  const previous = story.outcomes.at(-1);
  const line = first ? "常連の安田さんが来院しました。院長と練習する間は、間違えてもハートは減りません。"
    : evening && previous ? patient.name + "さん　" + resultLabel(previous) + "。診察を終えました。"
    : patient.name + "さん「" + patient.chiefComplaint + "」";
  const advance = () => {
    if (first) start("tutorial");
    else if (evening) nextDay();
    else navigate(payday ? "salary" : "morning");
  };
  const action = first ? "院長と一緒に診察する" : evening ? day.day === finalDay ? "卒業・独立開業へ" : "翌日へ進む"
    : payday ? "給料明細を見る" : "診察を始める";
  const news = previous && !evening && day.day <= 5 && followUp(previous);
  return el("section", "today",
    el("div", "scene",
      jsx("img", { src: clinicImage, alt: "夕日が差し込む鍼灸院の診察室", fetchPriority: "high" }),
      first || !patient ? jsx(Director, { mood: "smile", bust: true, className: "scene-character" })
        : jsx(Portrait, { figure: patient.figure, tone: patient.face, sex: patient.sex, bust: true, still: true, className: "scene-character" }),
      el("div", "chapter",
        el("span", justOpened ? "inauguration" : "", justOpened ? "✦ 祝　田中鍼灸院 開業 ✦" : first ? "チュートリアル" : day.independent ? "独立開業　" + (day.day - finalDay) + "日目" : day.chapter + "　" + dayLabel(day.day),
          !first && day.companion && "　◆ 複合"),
        el("h2", "", title))),
    el("div", "invitation",
      first ? el("p", "route", "問診", el("i", "", "›"), "観察", el("i", "", "›"), "証立て", el("i", "", "›"), "施術")
        : jsx(Week, { day, story }),
      el("p", "storyline", line),
      payday && el("p", "pay-info", "給料日です。明細を受け取ると次の診察に進めます。"),
      button([action, jsx("span", { "aria-hidden": true, children: "→" })], advance, "primary"),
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
  if (!story.tutorialDone || day.independent || pendingPayday || story.pendingEvening) return null;
  const half = date <= 15 ? 0 : 1;
  const eventId = "event:" + story.career.run + ":" + month + ":" + half;
  const chatId = "chat:" + story.career.run + ":" + month + ":" + date;
  const event = date >= 5 && !seen.includes(eventId);
  const chat = (month + date) % 2 === 0 && !seen.includes(chatId);
  if (reply) return el("section", "event", el("p", "", reply), button("閉じる", () => setReply("")));
  if (!event && !chat) return null;
  const scene = event ? events[(month + half) % events.length] : conversations[(month * 31 + date) % conversations.length];
  const respond = async option => {
    const updated = [...seen, event ? eventId : chatId].slice(-90);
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

function RecordList({ progress, start, story }) {
  return el("div", "records",
    el("p", "", "日付を進めず練習できます。60点以上でクリア。経験値と評判は変わります。"),
    jsx(CasePractice, { story, start }),
    jsx(RecordBook, { story, start }),
    el("h3", "", "基本の症例"),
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

function PlayerProfile({ playerName, onSavePlayerName }) {
  const [value, setValue] = useState(playerName);
  const [message, setMessage] = useState("");
  return jsx("form", {
    className: "player-profile",
    onSubmit(event) {
      event.preventDefault();
      const { name, persisted } = onSavePlayerName(value);
      setValue(name);
      setMessage(!persisted ? "ブラウザに保存できないため、このプレイ中だけ反映します。"
        : name ? "名前を保存しました。" : "初期の名前に戻しました。");
    },
    children: [
      el("h3", "", "院長プロフィール"),
      jsx("label", { htmlFor: "sim-player-name", children: "主人公の名前（任意）" }),
      jsx("input", { id: "sim-player-name", type: "text", value, maxLength: 48,
        autoComplete: "off", spellCheck: false, placeholder: protagonist.name,
        "aria-describedby": "sim-player-name-help",
        onChange(event) { setValue(event.currentTarget.value); setMessage(""); } }),
      jsx("p", { id: "sim-player-name-help", children: "24文字まで。このブラウザにだけ保存します。空欄で初期の名前に戻せます。" }),
      jsx("button", { type: "submit", className: "secondary", children: "名前を保存" }),
      jsx("span", { role: "status", children: message }),
    ],
  });
}

function ToolPanel({ panel, close, progress, story, player, start, navigate, muted, music, vibe, onToggleMute, onToggleMusic, onToggleVibe, playerName, onSavePlayerName }) {
  const items = goods.filter(item => player.items.includes(item.id));
  useEffect(() => {
    // The parent expands the frame after measuring the updated lobby.
    const frame = requestAnimationFrame(() => {
      const section = document.querySelector(".tool-panel");
      section?.scrollIntoView({ block: panel === "chart" ? "start" : "center" });
      section?.querySelector("button")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [panel]);
  return el("section", "tool-panel",
    el("div", "tool-title", el("h2", "", { chart: "カルテから練習する", items: "持っている道具", settings: "設定" }[panel]), button("閉じる", close)),
    panel === "chart" && el("div", "", playerName && el("p", "", "担当：", playerName), jsx(RecordList, { progress, start, story })),
    panel === "items" && el("div", "items",
      items.length ? items.map(item => jsx("p", { children: [el("strong", "", item.name), item.desc] }, item.id))
        : el("p", "", "まだ道具を持っていません。給料日を迎えると道具屋で買い物ができます。"),
      button("道具屋へ行く", () => navigate("shop"))),
    panel === "settings" && el("div", "settings",
      el("div", "", "ゲーム音全体", jsx(Toggle, { kind: "sound", on: !muted, onToggle: onToggleMute, ariaLabel: "ゲーム音全体のオン・オフ" })),
      el("div", "", "診察中のBGM", jsx(MusicSwitch, { muted, music, onToggleMusic })),
      el("div", "", "振動", jsx(Toggle, { kind: "vibe", on: vibe, onToggle: onToggleVibe, ariaLabel: "振動のオン・オフ" })),
      jsx(PlayerProfile, { playerName, onSavePlayerName })));
}

export function Lobby(props) {
  const { player, story, level, progress, navigate, muted, vibe, start, playerName } = props;
  const [panel, setPanel] = useState(null);
  const xp = experience(player.xp);
  const skillPoints = availableSkills(level, player.skillLevels);
  const training = trainingFor(player, level);
  const upcoming = points.filter(item => item.unlockLevel === level + 1);
  const cleared = completedCases(cases, progress.summary);
  const wallet = player.wallet.toLocaleString() + "円";
  const open = kind => {
    vibrate(10);
    if (["skills", "book", "shop"].includes(kind)) navigate(kind);
    else setPanel(panel === kind ? null : kind);
  };
  const actions = [
    ["skill", "skills", "スキル", training.remaining ? "上級 " + training.remaining + "pt" : skillPoints ? "あと" + skillPoints + "pt 使えます" : "習得状況を見る"],
    ["zukan", "book", "図鑑", "ツボ " + unlockedCount(level) + " / " + points.length],
    ["chart", "chart", "カルテ", story.outcomes.length ? "経過 " + story.outcomes.length + "件" : cleared ? "基本 " + cleared + " / " + cases.length + "件" : "複合症例も練習"],
    ["items", "items", "道具", "所持 " + player.items.length + "点"],
    ["shop", "shop", "買い物", goods.some(item => !player.items.includes(item.id) && item.price <= player.wallet) ? "購入できます" : "道具屋を見る"],
    ["settings", "settings", "設定", "音" + (muted ? "オフ" : "オン") + "・振動" + (vibe ? "オン" : "オフ")],
  ];
  return el("main", "lobby",
    el("div", "story", jsx(Today, props),
      story.career.opened && jsx(Business, { story, player }),
      jsx(JourneyMap, { story }), jsx(ClinicEvent, props, story.currentDay)),
    el("div", "desk",
      el("section", "profile",
        el("div", "portrait", jsx(Avatar, { level })),
        el("div", "stats",
          el("div", "identity", el("h2", "", playerName || protagonist.name), el("span", "", "Lv." + level + "　" + rank(level))),
          jsx("progress", { value: xp.nextAt ? xp.into : 1, max: xp.nextAt ? xp.span : 1, "aria-label": "経験値" }),
          el("div", "xp", "XP " + player.xp, el("span", "", xp.nextAt ? "次のレベルまで " + (xp.nextAt - player.xp) : "最高レベル")))),
      el("dl", "summary", ...[
        ["日付", story.calendar.month + "月" + Math.min(story.calendar.day, 30) + "日"],
        ["所持金", wallet],
        ["評判", reputationFor(player.reputation).name + " (" + player.reputation + ")"],
      ].map(([label, value]) => el("div", "", el("dt", "", label), el("dd", "", value)))),
      upcoming.length > 0 && el("div", "deck-reward", el("strong", "", "Lv." + (level + 1) + " で解放"),
        el("span", "", upcoming.map(item => item.name).join("・"))),
      jsx("button", {type:"button",className:"deck-reward dojo-entry",onClick:()=>navigate("academy"),children:[
        el("strong","",training.school?.name ?? "上級スキルと流派"),
        el("span","",training.school ? training.school.art+"　"+training.rank+"段・"+training.marks%10+"/10印" :
          level<19 ? "Lv.19から　›" : level<31 ? "上級 "+training.remaining+"pt　›" : "流派を選ぶ　›")] }),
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
          el("p", "", "本編は90日間。卒業後は独立開業し、期限なく続けられます。診察が終わると成績と経験値をこのブラウザに保存します。診察中の操作は保存されません。"),
          el("p", "", "今日の訴えに関わる質問か「前回からの変化」を聞いてクリアすると、その人の次の来院時に精神力が5増えます。"),
          el("p", "", "カルテでは過去の診察に加えて、単独症例と複合症例も練習できます。練習では日付や患者さんの経過は変わりません。"),
          el("p", "", "Lv.19から上級スキル、Lv.31から流派と奥義を解放。開業後は得意な施術で熟練度を伸ばし、Lv.99になっても昇段を続けられます。"),
          story.tutorialDone && button("院長と練習する", () => start("tutorial")),
        ] }))));
}
