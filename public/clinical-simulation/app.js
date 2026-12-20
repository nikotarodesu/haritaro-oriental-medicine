import {
  useState, useEffect, useQuery, QueryProvider, QueryClient, createRoot, jsx,
  readMute, readVibration, setMuted, setVibration, vibrate, store, levelFor, storyFor, cases, getAudioContext,
  tutorialCase, referrals, Salary, Shop, Encyclopedia,
} from "./engine.js";
import { Consultation } from "./consultation.js";
import { Lobby } from "./lobby.js";
import { readMusic, saveMusic, playReward } from "./music.js";
import { readPlayerName, savePlayerName } from "./player-name.mjs";
import { encounterFor } from "./progress.mjs";
import { visitCase } from "./visits.js";
import { Morning } from "./journey.js";
import { Opening } from "./milestones.js";
import { finalDay } from "./campaign.mjs";
import { Academy, BasicSkills } from "./academy.js";
import { trainingFor, prepare } from "./mastery.mjs";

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
  const [muted, changeSound] = useState(readMute);
  const [music, changeMusic] = useState(readMusic);
  const [vibe, changeVibe] = useState(readVibration);
  const [playerName, changePlayerName] = useState(readPlayerName);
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
  const home = () => navigate("home");
  const start = (selection, preparation) => {
    if (selection === "story" && story.pendingEvening) return;
    if (selection === "story" && story.calendar.pendingPayday) return navigate("salary");
    const next = typeof selection === "object" ? { active: selection, tutorial: false, storyMode: null }
      : encounterFor(selection, day, cases, tutorialCase);
    if (next.storyMode) next.active = visitCase(day, story, preparation);
    if (!next.active) return;
    if (!muted) getAudioContext();
    vibrate(12);
    setSession({ ...next, calendar: story.calendar });
    setAttempt(value => value + 1);
    navigate("playing");
  };
  const nextDay = async () => {
    if (!story.pendingEvening) return;
    await store.advanceToNextDay({ day: story.currentDay });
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
        ...options, caseDef: active, player, level, calendar: session.calendar,
        referral: introduced ? referral : null, tutorial, storyMode,
        tutorialReplay: story.tutorialDone,
        onTutorialComplete: () => navigate("morning"),
        onExit: home,
        // An optional replay must not replace today's outcome or advance the story.
        onReplay: () => start(tutorial ? "tutorial" : active),
        onNext: start, onStoryAdvance: nextDay,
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
    story, playerName, level, school: training.school?.name, patient, onOpen: async () => {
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
    ...options, progress, player, story, day, patient, level, navigate, start, nextDay, playerName, justOpened,
    onSavePlayerName(value) {
      const saved = savePlayerName(value);
      changePlayerName(saved.name);
      return saved;
    },
  });
}

createRoot(document.getElementById("game")).render(jsx(QueryProvider, { client: queries, children: jsx(Game, {}) }));
