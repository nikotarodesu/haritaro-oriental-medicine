import {
  useState, useEffect, useQuery, QueryProvider, QueryClient, createRoot, jsx,
  readMute, readVibration, setMuted, setVibration, vibrate, store, levelFor, storyFor, cases, getAudioContext,
  tutorialCase, referrals, Morning, Salary, Shop, Skills, Encyclopedia,
} from "./engine.js";
import { Consultation } from "./consultation.js";
import { Lobby } from "./lobby.js";
import { readMusic, saveMusic } from "./music.js";
import { encounterFor } from "./progress.mjs";

const clinic = document.getElementById("clinic");
const queries = new QueryClient();
const refresh = key => queries.invalidateQueries({ queryKey: [key] });

function Game() {
  const [screen, navigate] = useState("home");
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState("story");
  const [muted, changeSound] = useState(readMute);
  const [music, changeMusic] = useState(readMusic);
  const [vibe, changeVibe] = useState(readVibration);
  const { data: progress } = useQuery({ queryKey: ["progress"], queryFn: () => store.getProgress({}) });
  const { data: player } = useQuery({ queryKey: ["player"], queryFn: () => store.getPlayer({}) });
  const { data: story } = useQuery({ queryKey: ["story"], queryFn: () => store.getStory({}) });

  useEffect(() => {
    clinic.dataset.screen = screen;
    window.scrollTo(0, 0);
  }, [screen, attempt]);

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
  const patient = cases.find(item => item.id === day?.caseId);
  const home = () => navigate("home");
  const start = selection => {
    if (!muted) getAudioContext();
    vibrate(12);
    setMode(selection);
    setAttempt(value => value + 1);
    navigate("playing");
  };
  const nextDay = async () => {
    if (!story.pendingEvening) return;
    await store.advanceToNextDay({});
    await refresh("story");
    home();
  };

  if (screen === "playing") {
    const { active, tutorial, storyMode } = encounterFor(mode, day, cases, tutorialCase);
    if (active) {
      const referral = referrals[active.id];
      const introduced = referral && (referral.fromCaseId === tutorialCase.id ? story.tutorialDone
        : progress.summary.some(item => item.caseId === referral.fromCaseId && item.cleared));
      return jsx(Consultation, {
        ...options, caseDef: active, player, level, calendar: story.calendar,
        referral: introduced ? referral : null, tutorial, storyMode,
        tutorialReplay: story.tutorialDone,
        onTutorialComplete: () => navigate("morning"),
        onExit: home,
        // An optional replay must not replace today's outcome or advance the story.
        onReplay: () => start(tutorial ? "tutorial" : active.id),
        onNext: start, onStoryAdvance: nextDay,
      }, attempt);
    }
  }
  if (screen === "morning" && day && patient) return jsx(Morning, {
    story, caseDef: patient, reputation: player.reputation, onStart: () => start("story"), onBack: home,
  });
  if (screen === "salary") return jsx(Salary, {
    month: story.calendar.month, monthResults: story.calendar.monthResults,
    onClaimed: () => navigate("shop"), onBack: home,
  });
  if (screen === "shop") return jsx(Shop, { wallet: player.wallet, items: player.items, onClose: home });
  if (screen === "skills") return jsx(Skills, { player, level, onClose: home });
  if (screen === "book") return jsx(Encyclopedia, { player, progress, onClose: home });
  return jsx(Lobby, {
    ...options, progress, player, story, day, patient, level, navigate, start, nextDay,
  });
}

createRoot(document.getElementById("game")).render(jsx(QueryProvider, { client: queries, children: jsx(Game, {}) }));
