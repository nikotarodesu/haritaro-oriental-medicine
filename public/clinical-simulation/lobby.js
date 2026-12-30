import {
  jsx, useState, useEffect, useQueryClient, store, cases, points, goods, clinicImage,
  protagonist, Avatar, Icon, experience, rank, reputationFor, availableSkills, unlockedCount,
  followUp, conversations, events, Toggle, vibrate, Director, Portrait,
} from "./engine.js";
import { completedCases } from "./progress.mjs";
import { Week, JourneyMap, RecordBook, Business, CasePractice } from "./journey.js";
import { finalDay, dayLabel, nextGrowthTarget, caseIds } from "./campaign.mjs";
import { singleRounds, doubleRounds } from "./rounds.mjs";
import { clinicDisplayName } from "./play-preferences.mjs";
import { resultLabel } from "./visits.js";
import { MusicSwitch } from "./music.js";
import { trainingFor } from "./mastery.mjs";
import { withGameSaveLock, requireNoCheckpoint } from "./completion.mjs";
import { readHomeEvents, commitHomeEvent } from "./progress.mjs";

// The standalone game uses the JSX runtime already bundled with the illustrations.
const el = (tag, className, ...children) => jsx(tag, { className, children });
const button = (label, onClick, className = "secondary") =>
  jsx("button", { type: "button", className, onClick, children: label });

// Closing an in-page tool removes its focused close button. Return keyboard
// focus to the corresponding menu button before the panel is unmounted.
function closeToolPanel(panel, setPanel) {
  if (!["chart", "items", "settings"].includes(panel)) return;
  const trigger = document.querySelector('.actions button[data-tool="' + panel + '"]');
  trigger?.focus();
  setPanel(null);
}

function Today({ story, patient, day, navigate, start, nextDay, justOpened, clinicName, checkpointBlocksStart, checkpointBusy }) {
  const first = !story.tutorialDone;
  const evening = story.pendingEvening;
  const payday = story.calendar.pendingPayday && !evening;
  const title = first ? "初めての診察" : day.title;
  const previous = story.outcomes.at(-1);
  const line = first ? "常連の安田さんが来院しました。院長と練習する間は、間違えてもハートは減りません。"
    : evening && previous ? patient.name + "さん　" + resultLabel(previous) + "。診察を終えました。"
    : patient.name + "さん「" + patient.chiefComplaint + "」";
  const advance = () => {
    if (checkpointBlocksStart || checkpointBusy) return;
    if (first) start("tutorial");
    else if (evening) nextDay();
    else navigate(payday ? "salary" : "morning");
  };
  const action = first ? "院長と一緒に診察する" : evening ? day.day === finalDay ? "修業の記録・独立開業へ" : "翌日へ進む"
    : payday ? "給料明細を見る" : "診察を始める";
  const news = previous && !evening && day.day <= 5 && followUp(previous);
  return el("section", "today",
    el("div", "scene",
      jsx("img", { src: clinicImage, alt: "夕日が差し込む鍼灸院の診察室", fetchPriority: "high" }),
      first || !patient ? jsx(Director, { mood: "smile", bust: true, className: "scene-character" })
        : jsx(Portrait, { figure: patient.figure, tone: patient.face, sex: patient.sex, bust: true, still: true, className: "scene-character" }),
      el("div", "chapter",
        el("span", justOpened ? "inauguration" : "", justOpened ? "✦ 祝　" + clinicName + " 開業 ✦" : first ? "チュートリアル" : day.independent ? "独立開業　" + (day.day - finalDay) + "日目" : day.chapter + "　" + dayLabel(day.day),
          !first && day.companion && "　◆ 複合"),
        el("h2", "", title))),
    el("div", "invitation",
      first ? el("p", "route", "問診", el("i", "", "›"), "観察", el("i", "", "›"), "証立て", el("i", "", "›"), "施術")
        : jsx(Week, { day, story }),
      el("p", "storyline", line),
      payday && el("p", "pay-info", "給料日です。明細を受け取ると次の診察に進めます。"),
      jsx("button", {type:"button",className:"primary",disabled:checkpointBlocksStart || checkpointBusy,onClick:advance,
        children:[checkpointBlocksStart ? "途中保存の確認が必要です" : action, jsx("span", {"aria-hidden":true,children:"→"})]}),
      news && el("p", "news", news.title + "　" + news.line)));
}

function readEvents() {
  return readHomeEvents();
}

function ClinicEvent({ story, day, checkpointBlocksStart, checkpointBusy }) {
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
  const checkpointNotice = "途中保存中は拠点の出来事を選べません。診察を終えるか、途中保存を破棄してからお試しください。";
  if (checkpointBlocksStart || checkpointBusy) return el("section", "event",
    el("h3", "", scene.title ?? "院長との会話"), el("p", "", checkpointNotice));
  const respond = async option => {
    try {
      // Reputation and a level-up affect the saved diagnosis fingerprint.
      // Check the latest checkpoint under the same lock used by saving it,
      // before marking this event seen or awarding either reward.
      await withGameSaveLock(async () => {
        requireNoCheckpoint(checkpointNotice);
        // An already-rendered button can survive a day advance or career restart
        // in another tab. Never let that callback affect the new story.
        const freshStory = await store.getStory({});
        if (freshStory.currentDay !== story.currentDay || freshStory.career.run !== story.career.run ||
            freshStory.calendar.month !== month || freshStory.calendar.day !== story.calendar.day ||
            !freshStory.tutorialDone || freshStory.pendingEvening || freshStory.calendar.pendingPayday) {
          throw Error("診察日が変わりました。現在の拠点に戻って確認してください。");
        }
        // Older render callbacks may have the same seen array, or another tab
        // may have already answered. Recheck the current marker under the lock.
        const id = event ? eventId : chatId;
        const result = commitHomeEvent(id, option?.rep ?? 0, option?.xp ?? 0);
        setSeen(result.seen);
        if (!result.committed || !option) return;
        setReply([option.resultLine ?? option.reply, option.rep && "評判 +" + option.rep, option.xp && "XP +" + option.xp].filter(Boolean).join("　"));
      });
      await queries.invalidateQueries({ queryKey: ["player"] });
    } catch (error) {
      setReply(error instanceof Error ? error.message : "出来事を記録できませんでした。");
    }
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

function PlaySettings({ playerName, preferences, level, onSave }) {
  const [clinicName, setClinicName] = useState(preferences.clinicName);
  const [message, setMessage] = useState("");
  const update = value => {
    const saved = onSave(value);
    if (Object.hasOwn(value, "clinicName")) setClinicName(saved.value.clinicName);
    setMessage(saved.persisted ? "設定を保存しました。" : "保存できなかったため、このプレイ中のみ反映します。");
  };
  return el("section", "play-settings",
    el("h3", "", "長時間プレイの設定"),
    jsx("label", { className: "preference-row", children: [
      jsx("input", { type: "checkbox", checked: preferences.shortAnimation,
        onChange: event => update({ shortAnimation: event.currentTarget.checked }) }),
      el("span", "", el("b", "", "施術演出を短くする"), el("small", "", "診察内容と得点は変わりません。"))
    ] }),
    jsx("label", { className: "preference-row", children: [
      jsx("input", { type: "checkbox", checked: preferences.selfJudge,
        onChange: event => update({ selfJudge: event.currentTarget.checked }) }),
      el("span", "", el("b", "", "自己判断モード"), el("small", "", "Lv.19以降、確定前の答えを示す補助表示を減らします。" + (level < 19 ? "（現在は未解放）" : "")))
    ] }),
    jsx("form", { className: "clinic-name-settings", onSubmit: event => { event.preventDefault(); update({ clinicName }); }, children: [
      jsx("label", { htmlFor: "sim-clinic-name", children: "開業する鍼灸院の名前（任意）" }),
      jsx("input", { id: "sim-clinic-name", type: "text", value: clinicName, maxLength: 48, autoComplete: "off", spellCheck: false,
        placeholder: clinicDisplayName({}, playerName), onChange: event => { setClinicName(event.currentTarget.value); setMessage(""); } }),
      el("p", "", "空欄にすると主人公名から自動で決めます。"),
      jsx("button", { type: "submit", className: "secondary", children: "院名を保存" }),
    ] }),
    jsx("p", { role: "status", children: message }));
}
function ToolPanel({ panel, close, progress, story, player, start, navigate, muted, music, vibe, onToggleMute, onToggleMusic, onToggleVibe, playerName, onSavePlayerName, playPreferences, level, onSavePlayPreferences }) {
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
      jsx(PlayerProfile, { playerName, onSavePlayerName }),
      jsx(PlaySettings, { playerName, preferences: playPreferences, level, onSave: onSavePlayPreferences })));
}

function CheckpointPanel({checkpoint,checkpointBusy,checkpointNotice,story,onResumeCheckpoint,onDiscardCheckpoint}) {
  const [confirm,setConfirm] = useState(null);
  const stored = checkpoint?.status === "stored";
  const unreadable = ["damaged","unsupported-version"].includes(checkpoint?.status);
  if (!stored && !unreadable && !checkpointNotice) return null;
  const same = stored && checkpoint.identity.mode === "story" && checkpoint.identity.run === story.career.run &&
    checkpoint.identity.day === story.currentDay && !story.pendingEvening;
  const resumable = same && checkpoint.stateKind !== "active";
  const label = stored ? checkpoint.stateKind === "active" ? "診察は再開済みです" : "途中保存があります" : unreadable ? "途中保存を読み取れません" : "";
  const confirmKey = stored ? checkpoint.lease.encounterId + ":" + checkpoint.lease.revision : checkpoint?.status;
  const confirmed = confirm === confirmKey;
  return el("section","checkpoint-panel",
    label && el("h3","",label),
    stored && el("p","",dayLabel(checkpoint.identity.day), "の診察", !same && "（現在は別の日時・周回、または結果確定済み）"),
    stored && checkpoint.stateKind === "active" && el("p","","既に再開されています。別タブを確認し、終了していた場合は結果を確認してから破棄してください。保存した成績・経験値を消すことはありません。"),
    (stored||unreadable) && el("p","","途中保存を守るため、購入・スキル変更は診察を終えるか、途中保存を破棄するまでできません。閲覧はできます。"),
    resumable && jsx("button",{type:"button",className:"primary",disabled:checkpointBusy,onClick:onResumeCheckpoint,children:checkpointBusy?"確認中…":"続きから再開"}),
    (stored||unreadable) && (confirmed
      ? el("div","checkpoint-discard",
        el("p","","途中保存だけを破棄し、この診察は最初からになります。よろしいですか？"),
        jsx("button",{type:"button",className:"secondary",disabled:checkpointBusy,onClick:()=>{setConfirm(null);onDiscardCheckpoint(checkpoint)},children:"途中保存を破棄"}),
        jsx("button",{type:"button",className:"back-link",onClick:()=>setConfirm(null),children:"戻る"}))
      : jsx("button",{type:"button",className:"secondary",disabled:checkpointBusy,onClick:()=>setConfirm(confirmKey),children:"破棄して最初から"})),
    jsx("p",{role:"status",children:checkpointNotice}));
}
export function Lobby(props) {
  const { player, story, level, progress, navigate, muted, vibe, start, playerName } = props;
  const [panel, setPanel] = useState(null);
  const xp = experience(player.xp);
  const nextTarget = nextGrowthTarget(level);
  const masteryCases = new Set([...Object.values(caseIds), ...singleRounds.map(value => "round-" + value), ...doubleRounds.map(value => "round-" + value)]);
  const proficiency = Object.keys(story.career.proficiency ?? {}).filter(id => masteryCases.has(id)).length;
  const masteryTotal = masteryCases.size;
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
    el("div", "story", jsx(CheckpointPanel, props), jsx(Today, props),
      story.career.opened && jsx(Business, { story, player, clinicName: props.clinicName, start }),
      jsx(JourneyMap, { story, clinicName: props.clinicName }), jsx(ClinicEvent, props, story.currentDay)),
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
      el("details", "growth-target", el("summary", "", "成長目標　", nextTarget ? "Lv." + nextTarget.level + " ／ " : "", "症例 " + proficiency + " / " + masteryTotal),
      nextTarget && el("p", "", nextTarget.label, el("small", "", "　あと " + Math.max(0, nextTarget.xp - player.xp) + " XP")),
      el("p", "", "75点以上で達成した症例の種類を記録。物語・開業中の診察結果を周回しても保持します（ゲーム上の目標）。")),
    upcoming.length > 0 && el("div", "deck-reward", el("strong", "", "Lv." + (level + 1) + " で解放"),
        el("span", "", upcoming.map(item => item.name).join("・"))),
      jsx("button", {type:"button",className:"deck-reward dojo-entry",onClick:()=>navigate("academy"),children:[
        el("strong","",training.school?.name ?? "上級スキルと流派"),
        el("span","",training.school ? training.school.art+"　"+training.rank+"段・"+training.marks%10+"/10印" :
          level<19 ? "Lv.19から　›" : level<31 ? "上級 "+training.remaining+"pt　›" : "流派を選ぶ　›")] }),
      player.respecOpen && el("p", "news", "次の診察が終わるまで、スキルを振り直せます。"),
      jsx("nav", { className: "actions", "aria-label": "拠点メニュー", children: actions.map(([icon, id, label, detail]) =>
        jsx("button", {
          type: "button", onClick: () => open(id), "data-tool": id,
          "aria-expanded": ["items", "settings", "chart"].includes(id) ? panel === id : undefined,
          children: [jsx(Icon, { kind: icon }), el("span", "", el("strong", "", label), el("small", "", detail))],
        }, id)) }),
      panel && jsx(ToolPanel, { ...props, panel, close: () => closeToolPanel(panel, setPanel) }),
      !panel && el("div", "help",
        jsx("details", { children: [
          el("summary", "", "遊び方と保存の仕組み"),
          el("p", "", "患者さんの話を聞き、体の様子を観察します。所見を2〜3個選んで見立てを決め、ツボを3〜5点選ぶと結果に進みます。"),
          el("p", "", "本編は90日間。卒業後は独立開業し、期限なく続けられます。診察が終わると成績と経験値をこのブラウザに保存します。本編の安定した段階では「保存して拠点へ」で途中保存し、「続きから再開」で戻れます。自動保存ではなく、再開後も閉じる前に保存が必要です。練習は途中保存できません。"),
          el("p", "", "今日の訴えに関わる質問か「前回からの変化」を聞いてクリアすると、その人の次の来院時に精神力が5増えます。"),
          el("p", "", "カルテでは過去の診察に加えて、単独症例と複合症例も練習できます。練習では日付や患者さんの経過は変わりません。"),
          el("p", "", "Lv.19から上級スキル、Lv.31から流派と奥義を解放。開業後は得意な施術で熟練度を伸ばし、Lv.99になっても昇段を続けられます。"),
          story.tutorialDone && button("院長と練習する", () => start("tutorial")),
        ] }))));
}
