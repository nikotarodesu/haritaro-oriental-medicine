import {
  useState, useEffect, useRef, useQuery, QueryProvider, QueryClient, createRoot, jsx,
  readMute, readVibration, setMuted, setVibration, vibrate, store, levelFor, storyFor, cases, getAudioContext,
  tutorialCase, referrals, Salary, Shop, Encyclopedia,
} from "./engine.js";
import { Consultation } from "./consultation.js";
import { Lobby } from "./lobby.js";
import { readMusic, saveMusic, playReward } from "./music.js";
import { readPlayerName, savePlayerName } from "./player-name.mjs";
import { readPlayPreferences, savePlayPreferences, clinicDisplayName } from "./play-preferences.mjs";
import { encounterFor } from "./progress.mjs";
import { visitCase } from "./visits.js";
import { Morning } from "./journey.js";
import { Opening } from "./milestones.js";
import { finalDay } from "./campaign.mjs";
import { Academy, BasicSkills } from "./academy.js";
import { trainingFor, prepare } from "./mastery.mjs";
import { consultationId } from "./completion.mjs";
import { storyCheckpointStore, storyCheckpointGuard, makeStoryCheckpoint, checkpointMessage } from "./checkpoint-adapter.mjs";
import { CHECKPOINT_KEY } from "./checkpoint.mjs";

const clinic = document.getElementById("clinic");
const queries = new QueryClient();
const refresh = key => queries.invalidateQueries({ queryKey: [key] });

// Collecting a pay slip advances the calendar while the slip is still on screen.
function PaySlip({ calendar, last, ...actions }) {
  const [issued] = useState(calendar);
  const slip = jsx(Salary, { month: issued.month, monthResults: issued.monthResults, ...actions });
  if (!last) return slip;
  return jsx("div", { className: "last-pay", children: [slip,
    !calendar.pendingPayday && jsx("button", { type: "button", className: "primary",
      onClick: actions.onBack, children: "独立開業の朝へ　→" }),
  ] });
}

function Game() {
  const [screen, navigate] = useState("home");
  const [justOpened, setJustOpened] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState(null);
  const [checkpoint, setCheckpoint] = useState(() => storyCheckpointStore.inspect());
  const [checkpointBusy, setCheckpointBusy] = useState(false);
  const checkpointBusyRef = useRef(false);
  const [checkpointNotice, setCheckpointNotice] = useState("");
  const refreshCheckpoint = () => setCheckpoint(storyCheckpointStore.inspect());
  useEffect(() => {
    const sync = event => { if (event.key === CHECKPOINT_KEY || event.key === null) refreshCheckpoint(); };
    window.addEventListener("storage",sync);
    return () => window.removeEventListener("storage",sync);
  },[]);
  const [muted, changeSound] = useState(readMute);
  const [music, changeMusic] = useState(readMusic);
  const [vibe, changeVibe] = useState(readVibration);
  const [playerName, changePlayerName] = useState(readPlayerName);
  const [playPreferences, changePlayPreferences] = useState(readPlayPreferences);
  const clinicName = clinicDisplayName(playPreferences, playerName);
  const { data: progress } = useQuery({ queryKey: ["progress"], queryFn: () => store.getProgress({}) });
  const { data: player } = useQuery({ queryKey: ["player"], queryFn: () => store.getPlayer({}) });
  const { data: story } = useQuery({ queryKey: ["story"], queryFn: () => store.getStory({}) });

  const displayScreen = screen === "home" && story?.currentDay > finalDay && !story.career.opened ? "graduation" : screen;
  useEffect(() => {
    clinic.dataset.screen = displayScreen;
    window.scrollTo(0, 0);
  }, [displayScreen, attempt]);
  useEffect(() => {
    if (!justOpened || !story.career.opened) return;
    const timer = setTimeout(() => setJustOpened(false), 2600);
    return () => clearTimeout(timer);
  }, [justOpened, story]);

  if (!player || !story || !progress) return jsx("p", { className: "loading", children: "診察室を準備しています…" });
  const options = {
    muted, music, vibe,
    onToggleMute() {
      setMuted(!muted);
      if (muted) getAudioContext();
      changeSound(!muted);
    },
    onToggleMusic() {
      const next = muted || !music;
      if (muted) {
        setMuted(false);
        changeSound(false);
      }
      if (next) getAudioContext();
      changeMusic(next);
      saveMusic(next);
    },
    onToggleVibe() {
      setVibration(!vibe);
      changeVibe(!vibe);
      if (!vibe) vibrate(15);
    },
  };
  const level = levelFor(player.xp);
  const day = storyFor(story.currentDay);
  const training = trainingFor(player, level);
  const patient = prepare(visitCase(day, story), training);
  const home = () => { refreshCheckpoint(); navigate("home"); };
  const checkpointBlocksStart = ["stored","damaged","unsupported-version"].includes(checkpoint.status);
  const openConsultation = (next, frozen, restored = null) => {
    if (!muted) getAudioContext();
    vibrate(12);
    setSession({ ...next, calendar:frozen.calendar, encounterId:frozen.encounterId,
      startingPlayer:frozen.startingPlayer, startingLevel:frozen.startingLevel,
      preparation:frozen.preparation ?? null, restored });
    setAttempt(value => value + 1);
    navigate("playing");
  };
  const resumeCheckpoint = async () => {
    if (checkpointBusyRef.current) return;
    const current = storyCheckpointStore.inspect();
    if (current.status !== "stored") { setCheckpointNotice(checkpointMessage(current.status)); refreshCheckpoint(); return; }
    if (current.stateKind === "active") { setCheckpointNotice(checkpointMessage("active-visit")); return; }
    const identity = current.identity;
    if (identity.mode !== "story") { setCheckpointNotice(checkpointMessage("incompatible")); return; }
    checkpointBusyRef.current = true; setCheckpointBusy(true); setCheckpointNotice("");
    try {
      const [freshStory,freshPlayer] = await Promise.all([store.getStory({}),store.getPlayer({})]);
      if (freshStory.currentDay !== identity.day || freshStory.career.run !== identity.run || freshStory.pendingEvening) {
        setCheckpointNotice(checkpointMessage("stale-visit")); return;
      }
      const currentDay = storyFor(freshStory.currentDay);
      const storyMode = {...currentDay,run:freshStory.career.run};
      const active = visitCase(currentDay,freshStory,identity.preparation);
      const freshLevel = levelFor(freshPlayer.xp);
      const context = makeStoryCheckpoint({caseDef:active,player:freshPlayer,level:freshLevel,storyMode,encounterId:identity.encounterId,preparation:identity.preparation});
      const resume = context ? await storyCheckpointStore.resume({context,guard:storyCheckpointGuard,claim:true}) : {status:"incompatible"};
      if (resume.status !== "ready") { setCheckpointNotice(checkpointMessage(resume.status)); return; }
      openConsultation({active,tutorial:false,storyMode},{calendar:freshStory.calendar,encounterId:identity.encounterId,
        startingPlayer:freshPlayer,startingLevel:freshLevel,preparation:identity.preparation},resume);
    } catch { setCheckpointNotice(checkpointMessage("storage-error")); }
    finally { refreshCheckpoint(); checkpointBusyRef.current=false; setCheckpointBusy(false); }
  };
  const discardCheckpoint = async expected => {
    if (checkpointBusyRef.current) return;
    checkpointBusyRef.current=true; setCheckpointBusy(true);
    try {
      const result = expected.status === "stored"
        ? await storyCheckpointStore.clear({lease:expected.lease,confirmedDiscard:true})
        : await storyCheckpointStore.discardUnreadable({confirmedDiscard:true});
      setCheckpointNotice(result.status === "cleared" ? "途中保存だけを破棄しました。成績・経験値は変更していません。" : checkpointMessage(result.status));
    } finally { refreshCheckpoint(); checkpointBusyRef.current=false; setCheckpointBusy(false); }
  };
  const start = (selection, preparation) => {
    if (checkpointBusyRef.current) return;
    const currentDraft = storyCheckpointStore.inspect();
    if (["stored","damaged","unsupported-version"].includes(currentDraft.status)) {
      refreshCheckpoint(); setCheckpointNotice("途中保存を再開するか、破棄してから別の診察を始めてください。"); home(); return;
    }
    if (selection === "story" && story.pendingEvening) return;
    if (selection === "story" && story.calendar.pendingPayday) return navigate("salary");
    const next = typeof selection === "object" ? { active: selection, tutorial: false, storyMode: null }
      : encounterFor(selection, day, cases, tutorialCase);
    if (next.storyMode) {
      next.active = visitCase(day, story, preparation);
      next.storyMode = { ...next.storyMode, run: story.career.run };
    }
    if (!next.active) return;
    if (!next.storyMode && next.active.visit?.trial && !next.active.visit.independent) {
      next.active = { ...next.active, visit: { ...next.active.visit, trialRun: story.career.run } };
    }
    openConsultation(next,{calendar:story.calendar,encounterId:consultationId(),startingPlayer:player,startingLevel:level,preparation});
  };
  const nextDay = async (expected = null) => {
    if (!story.pendingEvening) return home();
    const day = expected?.day ?? story.currentDay;
    const run = expected?.run ?? story.career.run;
    await store.advanceToNextDay({ day, run });
    await refresh("story");
    home();
  };

  if (screen === "playing" && session) {
    const { active, tutorial, storyMode } = session;
    if (active) {
      const referral = (!active.visit || active.visit.day <= 4) && referrals[active.id];
      const introduced = referral && (referral.fromCaseId === tutorialCase.id ? story.tutorialDone
        : progress.summary.some(item => item.caseId === referral.fromCaseId && item.cleared));
      return jsx(Consultation, {
        ...options, caseDef: active, player, level:session.startingLevel ?? level, calendar: session.calendar,
        startingPlayer:session.startingPlayer, sessionEncounterId:session.encounterId,
        preparation:session.preparation, restoredCheckpoint:session.restored, onCheckpointChanged:refreshCheckpoint,
        referral: introduced ? referral : null, tutorial, storyMode,
        tutorialReplay: story.tutorialDone,
        onTutorialComplete: () => navigate("morning"),
        onExit: home,
        // An optional replay must not replace today's outcome or advance the story.
        onReplay: () => start(tutorial ? "tutorial" : active),
        onNext: start, onStoryAdvance: () => nextDay(storyMode ? { day: storyMode.day, run: storyMode.run } : null),
      }, attempt);
    }
  }
  if (screen === "morning") return jsx(Morning, {
    story, patient, onStart: prep => start("story", prep), onBack: home,
  });
  if (screen === "salary") return jsx(PaySlip, {
    calendar: story.calendar, last: story.currentDay > finalDay && !story.career.opened,
    onClaimed: () => navigate("shop"), onBack: home,
  });
  if (screen === "shop") return jsx(Shop, { wallet: player.wallet, items: player.items, onClose: home });
  if (screen === "skills") return jsx(level >= 19 ? Academy : BasicSkills, { player, level, onClose: home });
  if (screen === "academy") return jsx(Academy, { player, level, onClose: home });
  if (screen === "book") return jsx(Encyclopedia, { player, progress, onClose: home });
  if (day.day > finalDay && !story.career.opened) return jsx(Opening, {
    story, playerName, clinicName, level, school: training.school?.name, patient, onOpen: async () => {
      if (story.calendar.pendingPayday) return navigate("salary");
      if (await store.openClinic()) {
        setJustOpened(true);
        playReward("opening");
        vibrate(40);
      }
      await refresh("story");
    },
  });
  return jsx(Lobby, {
    ...options, progress, player, story, day, patient, level, navigate: target => { if (!checkpointBusyRef.current) navigate(target); }, start, nextDay, playerName, clinicName, playPreferences, justOpened,
    checkpoint, checkpointBlocksStart, checkpointBusy, checkpointNotice, onResumeCheckpoint:resumeCheckpoint,onDiscardCheckpoint:discardCheckpoint,
    onSavePlayPreferences(update) {
      const saved = savePlayPreferences(update);
      changePlayPreferences(saved.value);
      return saved;
    },
    onSavePlayerName(value) {
      const saved = savePlayerName(value);
      changePlayerName(saved.name);
      return saved;
    },
  });
}

createRoot(document.getElementById("game")).render(jsx(QueryProvider, { client: queries, children: jsx(Game, {}) }));
