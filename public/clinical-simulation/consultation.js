import { spotZoneIds } from "./exam-spots.mjs";
// This standalone player uses the JSX runtime from the original game bundle.
import { useQueryClient, useEffect, useState, useRef, messageId, maxSpirit, skillLevel, skillBranch, reputationFor, hasSubstituted, shortLabel, skills, store, interludes, unlocked, orderScore, adjustmentBonus, confidenceBonus, useMutation, levelFor, markSubstitution, actionCost, examCost, minimumSpirit, playLow, vibrate, playMiss, playClue, playSelect, playBonus, examKind, visualClues, playOpen, patternBase, playCorrect, playBell, stages, jsxs, jsx, Hearts, Toggle, Spirit, Scene, Portrait, Fragment, shorten, areaOf, director } from "./engine.js";
import { MusicSwitch, useMusic } from "./music.js";
import { Interview, FollowupChance, Candidates, Evidence } from "./commands.js";
import { PointMap, PointPlan, MethodPicker, TreatmentShow, Adjustment, changeOrder, pageForPoint } from "./treatment.js";
import { CutIn, Intro, Discovery, useDiscovery } from "./interlude.js";
import { playInsight } from "./music.js";
import { Pulse, Tongue, Abdomen, Inspection, ExamIcon } from "./exams.js";
import { Report } from "./report.js";
import { Dialogue } from "./dialogue.js";
import { metObjective } from "./visits.js";
import { dayLabel } from "./campaign.mjs";
import { VisitHistory, Mission } from "./journey.js";
import { sequenceBonus } from "./episodes.js";
import { checkPair, assessEvidence, decisiveKeys, labelFor, placeCard, completeProposal, proposalSnapshot, confirmationScope } from "./reasoning.mjs";
import { clinicalCase, assessTreatment, assessmentAdjustment, scoreScenarioPlan, clinicalScoreBreakdown, previousPlan } from "./clinical-logic.mjs";
import { readPlayPreferences } from "./play-preferences.mjs";
import { Academy, BasicSkills } from "./academy.js";
import { trainingFor, prepare, technique } from "./mastery.mjs";
import { ConfirmPlan } from "./treatment.js";
import { consultationId } from "./completion.mjs";
import { storyCheckpointStore, storyCheckpointGuard, makeStoryCheckpoint, checkpointMessage } from "./checkpoint-adapter.mjs";
import { CHECKPOINT_LOG_LIMIT } from "./checkpoint.mjs";
function useConsultation({
  caseDef: originalCase,
  player: livePlayer,
  startingPlayer = null,
  sessionEncounterId = null,
  preparation = null,
  restoredCheckpoint = null,
  onCheckpointChanged = () => {},
  level: currentLevel,
  muted,
  vibe,
  onToggleMute,
  onToggleVibe,
  onExit,
  onReplay,
  onNext,
  storyMode,
  onStoryAdvance,
  calendar,
  referral = null,
  tutorial = false,
  tutorialReplay: alreadyFinished = false,
  onTutorialComplete
}) {
  const queries = useQueryClient();
  const draft = restoredCheckpoint?.state ?? null;
  const [player] = useState(() => startingPlayer ?? livePlayer);
  // Awarding XP can unlock points. Grade this visit against the options available at its start.
  const [level] = useState(currentLevel);
  const [training] = useState(() => trainingFor(player, tutorial ? 1 : level));
  const [caseDef] = useState(() => clinicalCase(prepare(originalCase, training)));
  const [preferences] = useState(readPlayPreferences);
  const selfJudge = level >= 19 && preferences.selfJudge;
  const shortAnimation = preferences.shortAnimation;
  const [has] = useState(() => id => training.skills.includes(id));
  const [reviewPlan, setReviewPlan] = useState(false);
  const reviewPlanSession = useRef(null);
  const renderedReviewPlanSession = reviewPlanSession.current;
  const reviewPlanRevision = useRef(0);
  const renderedReviewPlanRevision = reviewPlanRevision.current;
  const closeReviewPlan = () => { reviewPlanSession.current = null; setReviewPlan(false); };
  const [invoke, setInvoke] = useState(false);
  const visitedRef = useRef(new Set(draft?.visited ?? ["interview"]));
  const [tutorialReplay] = useState(alreadyFinished);
  const choiceListRef = useRef(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const leaveConfirmation = useRef(null);
  const renderedLeaveConfirmation = leaveConfirmation.current;
  const tips = {
    interview: "まず1つ質問します。「深掘り」では質問回数を使わずに聞き返せます。",
    exam: "項目を選び、観察を1つ終えたら次に進めます。記録はカルテで読み返せます。",
    pattern: caseDef.companion ? "主訴に対応する主証と、背景にある兼証を選び、別々の根拠をそろえよう。"
      : "証を1つ選び、根拠にする所見を2〜3個選びます。足りないときは上の「問診」「観察」から戻れます。",
  };
  const [phase, setPhaseState] = useState(draft?.phase ?? "intro");
  const phaseRef = useRef(phase);
  // A return to the same phase is a new visit to that screen, not a revival
  // of the previous visit's action callbacks.
  const phaseRevision = useRef(0);
  const renderedPhaseRevision = phaseRevision.current;
  const setPhase = next => {
    if (phaseRef.current !== next) phaseRevision.current += 1;
    phaseRef.current = next; setPhaseState(next);
  };
  const [recordTab, setRecordTabState] = useState("chart");
  const [recordOpen, setRecordOpenState] = useState(false);
  const recordSession = useRef(null);
  const recordRevision = useRef(0);
  const renderedRecordRevision = recordRevision.current;
  const recordTabRef = useRef("chart");
  const renderedRecordSession = recordSession.current;
  const setRecordOpen = open => {
    if (open && !recordSession.current) { recordRevision.current += 1; recordSession.current = {}; }
    if (!open && recordSession.current) { recordRevision.current += 1; recordSession.current = null; }
    setRecordOpenState(open);
  };
  const setRecordTab = tab => {
    if (recordTabRef.current !== tab && recordSession.current) recordSession.current = {};
    recordTabRef.current = tab;
    setRecordTabState(tab);
  };
  const [asked, setAsked] = useState(draft?.asked ?? []);
  const [followups, setFollowups] = useState(draft?.followups ?? []);
  const [cue, setCueState] = useState(draft?.cue ?? null);
  // An interview action can clear or replace the displayed follow-up cue
  // before a queued click from an earlier render reaches its handler.
  const cueRef = useRef(cue);
  const setCue = next => { cueRef.current = next; setCueState(next); };
  const [timed, setTimed] = useState(draft?.timed ?? []);
  // Claim actions synchronously; state updates may be batched within one render.
  const askedRef = useRef(new Set(draft?.asked ?? []));
  const followupsRef = useRef(new Set(draft?.followups ?? []));
  const chartActionsThisRender = new Set();
  let interviewActionClaimed = false;
  const [hypothesis, setHypothesis] = useState(draft?.hypothesis ?? null);
  const hypothesisDeclaredRef = useRef(!!draft?.hypothesis);
  const [prediction, setPrediction] = useState(draft?.prediction ?? null);
  const [confidence, setConfidence] = useState(draft?.confidence ?? 2);
  const [confirmed, setConfirmed] = useState(draft?.confirmed ?? false);
  const [confirmation, setConfirmation] = useState(draft?.confirmation ?? null);
  const [confirmedProposal,setConfirmedProposal] = useState(draft?.confirmedProposal??null);
  const confirmationUsed = useRef(draft?.confirmed??false);
  const [adjustmentStep, setAdjustmentStep] = useState("none");
  const [adjustment, setAdjustment] = useState(null);
  const [deferredDecision, setDeferredDecision] = useState(null);
  const [treatmentResponse, setTreatmentResponse] = useState(null);
  const [skippedAdjustment, setSkippedAdjustment] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [entered, setEntered] = useState(!!draft);
  // Arrival animations can complete more than once or after navigation.
  const enteredRef = useRef(!!draft);
  const referredRef = useRef(draft?.referred ?? false);
  const [examined, setExamined] = useState(draft?.examined ?? []);
  // A result can be queued before the next render. Retire pre-result exam
  // controls and protect that recorded progress from accidental exit.
  const examinedRef = useRef(examined);
  const updateExamined = next => { examinedRef.current = next; setExamined(next); };
  const registerExamined = id => {
    if (!examinedRef.current.includes(id)) updateExamined([...examinedRef.current,id]);
  };
  const [slots, setSlots] = useState(draft?.slots ?? { main: null, other: null, active: "main" });
  const { main: candidate, other } = slots;
  const selectCandidate = name => setSlots(prev => caseDef.companion && name
    ? placeCard(prev, name) : { main: name, other: null, active: "main" });
  const [misses, setMisses] = useState(draft?.misses ?? 0);
  const [wrong, setWrong] = useState(draft?.wrong ?? []);
  const [accepted, setAccepted] = useState(draft?.accepted ?? null);
  // Feedback and terminal decisions must be claimed before React commits the render.
  const proposalAcceptedRef = useRef(!!draft?.accepted);
  let proposalSubmittedThisRender = false;
  // Submission and confirmation use a rendered proposal snapshot. Editing
  // a candidate or its evidence immediately retires controls for that snapshot.
  const proposalRevision = useRef(0);
  // Unlike edit revisions, this generation changes only on submission.
  // Multiple deliberate edits in one render stay available until feedback.
  const proposalAttempt = useRef(0);
  const renderedProposalAttempt = proposalAttempt.current;
  const [renderedProposalRevision, setProposalRevision] = useState(0);
  const reviseProposal = () => setProposalRevision(++proposalRevision.current);
  const [patternScore, setPatternScore] = useState(draft?.patternScore ?? 0);
  const [chosen, setChosen] = useState(draft?.chosen ?? []);
  const chosenRef = useRef(chosen);
  const updateChosen = names => { chosenRef.current = names; setChosen(names); };
  const [methods, setMethods] = useState(draft?.methods ?? {});
  const [pendingPoint, setPendingPoint] = useState(null);
  // A stale method/cancel callback cannot affect a later point picker.
  const pointSessionRef = useRef(null);
  const renderedPointSession = pointSessionRef.current;
  // Null means no picker, but a previous null render must not be revived
  // after opening and closing the picker.
  const pointSelectionRevision = useRef(0);
  const renderedPointSelectionRevision = pointSelectionRevision.current;
  const [treating, setTreating] = useState(false);
  const terminalDecisionRef = useRef(null);
  const treatmentResolved = useRef(false);
  const adjustmentApplied = useRef(false);
  const [view, setView] = useState("front");
  const [pages, setPages] = useState({ front: 0, back: 0 });
  const [nearby, setNearby] = useState([]);
  const [toast, notify] = useState(null);
  const toastKey = toast?.key ?? null;
  useEffect(() => {
    if (toastKey === null) return;
    const c = setTimeout(() => notify(null), 3400);
    return () => clearTimeout(c);
  }, [toastKey]);
  const [initialLog] = useState(() => draft?.log?.length
    ? draft.log.map((entry,index)=>({...entry,key:"resume-log-"+index}))
    : [{key:0,who:"patient",text:`「${caseDef.chiefComplaint}」`}]);
  const [bubble, setBubble] = useState(() => initialLog.at(-1));
  const [log, setLog] = useState(initialLog);
  const [folded, setFolded] = useState(false);
  const [motion, setMotion] = useState(null);
  const [cutIn, setCutIn] = useState(null);
  const [shake, setShake] = useState(null);
  const [shortages, setShortages] = useState(draft?.shortages ?? 0);
  const [gaveUp, setGaveUp] = useState(false);
  const [hearts, setHearts] = useState(draft?.hearts ?? 3);
  const [losses, setLosses] = useState(() => (draft?.losses ?? []).map((loss,index)=>({...loss,key:"resume-loss-"+index})));
  const [lost, setLost] = useState(null);
  const [healed, setHealed] = useState(null);
  const [recovered, setRecovered] = useState(draft?.recovered ?? false);
  const recoveredRef = useRef(draft?.recovered ?? false);
  const [interrupted, setInterrupted] = useState(false);
  const [flash, setFlash] = useState(0);
  const [evaded, setEvaded] = useState(draft?.evaded ?? []);
  const warningsRef = useRef(draft?.warnings ?? 0);
  const [badPoints, setBadPoints] = useState([]);
  const [shaken, setShaken] = useState(draft?.shaken ?? false);
  const heartsRef = useRef(draft?.hearts ?? 3);
  const [grades, setGrades] = useState(draft?.grades ?? {});
  const [partialExams, setPartialExams] = useState(draft?.partialExams ?? {});
  const [spotSeen,setSpotSeen] = useState(draft?.spotSeen ?? {});
  const [exam, setExam] = useState(null);
  const spiritLimit = maxSpirit + (caseDef.extraSpirit ?? 0);
  const [spirit, setSpirit] = useState(draft?.spirit ?? spiritLimit);
  const spiritRef = useRef(draft?.spirit ?? spiritLimit);
  const [flashKey, setFlashKey] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [cost, setCost] = useState(null);
  const showCost = (c, k) => {
    if (c > 0) setCost({
      amount: c,
      label: k,
      key: messageId()
    });
  };
  const [dismissed, setDismissed] = useState(() => {
    try {
      const c = localStorage.getItem("sim:phase-help-seen");
      return c && JSON.parse(c) || {
        interview: true,
        exam: true,
        pattern: true,
        treatment: true
      };
    } catch {
      return {};
    }
  });
  const dismiss = c => {
    setDismissed(k => {
      const _ = {
        ...k,
        [c]: !k[c]
      };
      try {
        localStorage.setItem("sim:phase-help-seen", JSON.stringify(_));
      } catch {}
      return _;
    });
  };
  const helpedRef = useRef(draft?.helped ?? false);
  const [paid, setPaid] = useState(draft?.paid ?? []);
  const [inspection, setInspection] = useState(null);
  const [observed, setObserved] = useState(draft?.observed ?? []);
  const [viewed, setViewed] = useState(draft?.viewed ?? []);
  const [found, setFound] = useState(draft?.found ?? []);
  const viewedRef = useRef(new Set(draft?.viewed ?? []));
  const foundRef = useRef(new Set(draft?.found ?? []));
  const paidRef = useRef(new Set(draft?.paid ?? []));
  const [detail, setDetail] = useState(null);
  const [evidence, setEvidence] = useState(draft?.evidence ?? []);
  const [xp, setXp] = useState(null);
  const [repDelta, setRepDelta] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [levelUp, setLevelUp] = useState(null);
  const resultNavigation = useRef({ claimed: false, continuation: null });
  const rewardedRef = useRef(false);
  const startingLevelRef = useRef(level);
  const levels = player.skillLevels;
  const skill = c => skillLevel(levels, c);
  // Respec keeps the branch choice, but an untrained skill has no active branch.
  const branch = c => skill(c) >= 1 ? skillBranch(player.skillBranches, c) : null;
  const reputation = reputationFor(player.reputation);
  const famous = !!caseDef.strictDecisive && reputation.index >= 2;
  const [firstSubstitution] = useState(() => !hasSubstituted());
  const substitute = !!storyMode && !storyMode.independent && !tutorial && firstSubstitution && (reputation.index >= 2 || storyMode.day >= 5);
  const reception = caseDef.visit?.previous ? null
    : reputation.index >= 2 && caseDef.difficulty >= 3 ? "受付メモ：評判を聞いて来院 ― 他院で良くならなかった難症例"
    : reputation.index >= 1 ? "受付メモ：近所の噂を聞いて来院" : null;
  const limit = caseDef.questionLimit;
  const diagnosticAsked = asked.filter(id => !caseDef.questions.find(item => item.id === id)?.freeContext).length;
  const questionFor = c => {
    const k = !!c.requiresSkill && skill("monshin") < 3 && !famous;
    return {
      ...c,
      answer: k ? c.evasiveAnswer ?? c.answer : c.answer,
      relevance: k ? "low" : c.relevance,
      locked: k
    };
  };
  const findingFor = (c, completed = false) => {
    if (!completed && partialExams[c.id]) return {...c, locked:true,relevance:"low",finding:"一部だけ観察しました。全体の所見は未確認です。"};
    const _ = grades[c.id] === "vague" || (grades[c.id] !== "full" && !!c.skillGate && skill(c.skillGate) < 1);
    const U = _ ? c.vagueFinding ?? c.finding : c.finding + (c.skillBonus && skill("myakushin") >= 2 ? c.skillBonus : "");
    return {
      ...c,
      finding: U,
      relevance: _ ? "low" : c.relevance,
      locked: _
    };
  };
  const answers = caseDef.questions.filter(c => asked.includes(c.id)).map(questionFor);
  const findings = caseDef.exams.filter(c => examined.includes(c.id)).map(c => findingFor(c));
  const followupClues = caseDef.questions.filter(c => followups.includes(c.id) && c.press).flatMap(c => {
    const k = {
      id: `press:${c.id}`,
      title: `深掘り：${shortLabel(c.label)}`,
      relevance: c.press.relevance,
      answer: c.press.answer,
      hidden: c.press.hidden === true,
      supports: c.press.supports
    };
    if (timed.includes(c.id) && c.press.bonusAnswer) return [k, {
      id: `press-bonus:${c.id}`,
      title: `踏み込んだ深掘り：${c.press.bonusTitle ?? shortLabel(c.label)}`,
      relevance: c.press.bonusRelevance ?? "useful",
      answer: c.press.bonusAnswer,
      hidden: false,
      supports: undefined
    }];
    return [k];
  });
  const chartClues = caseDef.chart.filter(c => found.includes(c.id) && c.clueTitle);
  const keyCount = answers.filter(c => c.relevance === "key").length + findings.filter(c => c.relevance === "key").length + followupClues.filter(c => c.relevance === "key").length;
  const missing = caseDef.questions.find(c => c.relevance === "key" && !answers.some(k => k.id === c.id && !k.locked)) ?? caseDef.exams.find(c => c.relevance === "key" && !findings.some(k => k.id === c.id && !k.locked)) ?? null;
  const collected = [...answers, ...findings];
  const hiddenCount = collected.filter(c => caseDef.hiddenIds.includes(c.id) && !c.locked).length + chartClues.length;
  const keys = decisiveKeys(caseDef, collected, chartClues, followupClues);
  const decisiveCount = keys.length;
  const required = caseDef.decisiveNeed ?? 3;
  const discovery = useDiscovery(keys, required, cutIn, phase);
  const shortage = decisiveCount < required;
  const missingSkills = (() => {
    const c = [];
    for (let k of caseDef.questions) if (k.requiresSkill && skill("monshin") < 3 && !famous) c.push("問診Lv.3（深掘り質問）");
    for (let k of caseDef.exams) if (k.skillGate && skill(k.skillGate) < 1 && grades[k.id] !== "full") c.push(`${skills[k.skillGate]?.name ?? "診察"}Lv.1`);
    return [...new Set(c)];
  })();
  const supports = c => c.supports ?? (c.relevance === "key" ? [caseDef.correctPattern, ...Object.keys(caseDef.nearMiss)] : [caseDef.correctPattern]).filter(name => !c.eliminates?.includes(name));
  const clues = [...answers.filter(c => !c.locked && c.relevance !== "low").map(c => ({
    id: c.id,
    title: shortLabel(c.label),
    relevance: c.relevance,
    supports: supports(c)
  })), ...findings.filter(c => !c.locked && c.relevance !== "low").map(c => ({
    id: c.id,
    title: shortLabel(c.label),
    relevance: c.relevance,
    supports: supports(c)
  })), ...followupClues.filter(c => c.relevance !== "low").map(c => ({
    id: c.id,
    title: c.title,
    relevance: c.relevance,
    supports: supports(c)
  })), ...chartClues.map(c => ({
    id: `chart:${c.id}`,
    title: c.clueTitle ?? c.label,
    relevance: "key",
    supports: c.supports ?? [caseDef.correctPattern]
  }))];
  const selectedClues = clues.filter(item => evidence.includes(item.id));
  const canSubmit = completeProposal({candidate,other,companion:caseDef.companion,evidence,accepted,safetyCue:caseDef.safetyCue});
  const confirmedScope = confirmationScope(confirmedProposal,candidate,other,evidence);
  const reasoningCheck = assessEvidence(selectedClues, candidate, other, caseDef.patternOptions, clues);
  const linked = caseDef.companion ? reasoningCheck.linked : true;
  const strength = reasoningCheck.strength;
  const mood = phase === "result" ? "neutral" : motion === "bounce" ? "joy" : accepted ? "joy" : phase === "pattern" && wrong.length > 0 ? "angry" : keyCount >= 3 ? "relieved" : keyCount >= 1 ? "hopeful" : "worried";
  const [passage, setPassage] = useState(null);
  const eventLine = storyMode && !storyMode.independent ? interludes[storyMode.day % interludes.length] : "";
  const selections = chosen.map(c => ({
    name: c,
    method: methods[c] ?? "hari"
  }));
  const accessibleCase = {
    ...caseDef,
    points: caseDef.points.filter(c => unlocked(c.name, level))
  };
  const needleBoost = player.items.includes("hari") ? accessibleCase.points.find(c => chosen.includes(c.name) && c.effectiveness === 1 && (methods[c.name] ?? "hari") === "hari")?.name ?? null : null;
  const moxaBoost = player.items.includes("mogusa") ? accessibleCase.points.find(c => chosen.includes(c.name) && c.effectiveness === 1 && (methods[c.name] ?? "hari") === "kyu" && c.name !== needleBoost)?.name ?? null : null;
  const pointsScore = (() => {
    const c = scoreScenarioPlan(accessibleCase.points, selections);
    if (!needleBoost && !moxaBoost) return c;
    const k = {
      ...accessibleCase,
      points: accessibleCase.points.map(_ => _.name === needleBoost || _.name === moxaBoost ? {
        ..._,
        effectiveness: 2
      } : _)
    };
    return scoreScenarioPlan(k.points, selections);
  })();
  const heartBonus = hearts * 5;
  const bedBonus = player.items.includes("bed") && accepted ? 5 : 0;
  const order = caseDef.order?.lead ? sequenceBonus(caseDef.order, chosen) : orderScore(accessibleCase, chosen);
  const feelBonus = adjustment?.best ? adjustmentBonus : 0;
  const hypothesisBonus = hypothesis && accepted && hypothesis.pattern === accepted ? confidenceBonus[hypothesis.confidence] ?? 0 : 0;
  // No automatic heat-style award for a generated heat-awareness scenario.
  const styleTraining = caseDef.methodContext === "heat-awareness" && selections.some(item => item.method === "kyu")
    ? {...training,school:undefined} : training;
  const techniqueResult = technique(styleTraining, selections, accessibleCase.points, order, adjustment?.best, invoke);
  const adjustmentPlan = treatmentResponse ? assessmentAdjustment(caseDef, treatmentResponse, accessibleCase.points) : null;
  const scoreBreakdown = clinicalScoreBreakdown(patternScore, pointsScore, heartBonus + bedBonus + order.bonus + feelBonus + hypothesisBonus + techniqueResult.bonus, treatmentResponse);
  const total = scoreBreakdown.total;
  const outcome = phase !== "result" || !storyMode ? null : interrupted ? "interrupted" : gaveUp ? "gaveup" : total >= 60 ? "cleared" : "struggled";
  const completedExamCount = findings.filter(finding=>!finding.locked).length;
  const objectiveStats = {
    cleared: !interrupted && !gaveUp && total >= 60, total, decisive: decisiveCount, asked, probed: !!followups.length,
    exams: completedExamCount, evidence: evidence.length, order: order.state, chart: !!found.length,
    first: !wrong.length, forecast: hypothesis?.pattern === accepted, linked,
  };
  const mission = !!storyMode && metObjective(caseDef, objectiveStats);
  const [encounterId] = useState(() => sessionEncounterId ?? consultationId());
  const [checkpointContext] = useState(() => makeStoryCheckpoint({caseDef:originalCase,player,level,storyMode,encounterId,preparation}));
  const checkpointLease = useRef(restoredCheckpoint?.lease ?? null);
  const checkpointBusyRef = useRef(false);
  const [checkpointBusy,setCheckpointBusy] = useState(false);
  const [checkpointNotice,setCheckpointNotice] = useState("");
  const settlementInput = useRef(null);
  const [settlementStatus, setSettlementStatus] = useState("pending");
  const [practiceTrialRecognized, setPracticeTrialRecognized] = useState(false);
  const settlementRetryGeneration = useRef(0);
  const renderedRetryGeneration = settlementRetryGeneration.current;
  const [finishError, setFinishError] = useState(false);
  const save = useMutation({
    mutationFn: async () => store.finalizeVisit(settlementInput.current),
    onSuccess: async result => {
      if (checkpointLease.current && ["committed","duplicate"].includes(result.status)) {
        const cleared = await storyCheckpointStore.clear({lease:checkpointLease.current,guard:storyCheckpointGuard});
        if (cleared.status === "cleared" || cleared.status === "empty") checkpointLease.current = null;
        onCheckpointChanged();
      }
      setSettlementStatus(result.status);
      setPracticeTrialRecognized(["committed", "duplicate"].includes(result.status) && result.practiceTrialRecognized === true);
      if (result.status === "stale") {
        if (storyMode) setPassage({ stale: true });
        setXp(null);
        setRepDelta(0);
        return;
      }
      setFinishError(false);
      if (substitute) markSubstitution();
      if (storyMode) setPassage(result.passage);
      setXp({ ...settlementInput.current.breakdown, total: result.earned });
      setRepDelta(result.reputation);
      const k = levelFor(result.xp);
      if (k > startingLevelRef.current) setLevelUp(k);
    },
    onError: () => {
      setSettlementStatus("error");
      if (storyMode) setPassage({ error: true });
      if (tutorial && !tutorialReplay) setFinishError(true);
    },
    onSettled: () => Promise.all(["progress", "story", "player"].map(key => queries.invalidateQueries({ queryKey: [key] }))),
  });
  const retrySettlement = () => {
    if (settlementStatus !== "error" || !settlementInput.current ||
        renderedRetryGeneration !== settlementRetryGeneration.current) return;
    // Claim the retry synchronously; queued callbacks from this error cannot
    // duplicate the write or act on a later failed attempt.
    settlementRetryGeneration.current += 1;
    setSettlementStatus("pending");
    setFinishError(false);
    save.mutate();
  };
  // Finalize the result, calendar, income, tutorial marker and rewards in one
  // transaction. The ref guards repeated renders; the persisted visit id and
  // run/day guards cover retries, old tabs and page remounts.
  useEffect(() => {
    if (phase !== "result" || rewardedRef.current) return;
    rewardedRef.current = true;
    const decision = typeof deferredDecision === "undefined" ? undefined : deferredDecision;
    const response = typeof treatmentResponse === "undefined" ? undefined : treatmentResponse;
    const properSafety = !!storyMode && !!decision && decision === caseDef.safetyCue?.action;
    const c = Object.values(grades).filter(He => He === "full").length > 0 && findings.some(He => He.rhythm && !He.locked) ? 5 : 0;
    const k = properSafety ? {
      base: 100, hidden: 0, pattern: 0, points: 0, pulse: 0
    } : gaveUp || interrupted ? {
      base: 15, hidden: decisiveCount * 8, pattern: 0, points: 0, pulse: c
    } : {
      base: total >= 60 ? 60 : 25,
      hidden: decisiveCount * 8,
      pattern: wrong.length === 0 ? strength >= 0.99 ? 20 : 10 : 0,
      points: Math.round(pointsScore / 2),
      pulse: c
    };
    const sum = k.base + k.hidden + k.pattern + k.points + k.pulse;
    const book = player.items.includes("book") ? Math.round(sum * 0.1) : 0;
    const extra = mission ? caseDef.visit.mission.bonus : 0;
    const advanced = !gaveUp && !interrupted && total >= 60 ? techniqueResult.xp +
      (has("trust") && caseDef.visit?.previous && asked.includes("course") ? 12 : 0) +
      (has("insight") && completedExamCount >= 2 ? 12 : 0) : 0;
    const earned = tutorial ? Math.round((sum + book) * 0.5) : Math.min(500, sum + book + extra + advanced);
    const reputation = properSafety ? 15 : (gaveUp || interrupted ? 0 : total >= 75 ? 15 : total >= 60 ? 10 : total >= 40 ? 3 : -5) +
      (substitute && total >= 60 && !gaveUp && !interrupted ? 5 : 0);
    const report = accepted && !interrupted && !gaveUp && chosen.length >= 3 ? {
      caseId: caseDef.id, visitDay: caseDef.visit?.day, patternChosen: labelFor(caseDef),
      patternCorrect: wrong.length === 0, patternScore, pointScore: pointsScore,
      totalScore: total, selectedPoints: chosen, questionsAsked: asked.length,
    } : undefined;
    const trial = !storyMode && report && caseDef.visit?.trial && !caseDef.visit.independent &&
      Number.isSafeInteger(caseDef.visit.trialRun) && metObjective(caseDef, objectiveStats) ? {
        run: caseDef.visit.trialRun, day: caseDef.visit.day, caseId: caseDef.id, score: total, passed: true,
      } : undefined;
    settlementInput.current = {
      id: encounterId, checkpointLease: checkpointLease.current, xp: earned, reputation, report, tutorialCompleted: !!report && tutorial && !tutorialReplay,
      breakdown: { ...k, book, mission: extra, advanced, total: earned },
      practiceTrial: trial,
      story: storyMode ? {
        run: storyMode.run, day: storyMode.day, caseId: caseDef.id, complaint: caseDef.chiefComplaint,
        pattern: accepted ? labelFor(caseDef) : null,
        tracking: adjustment?.best ? adjustment.tracking : undefined,
        school: training.school?.id, specialty: techniqueResult.specialty, art: techniqueResult.active,
        listened: answers.some(item => !item.locked && (item.id === "course" || item.id === caseDef.visit.question)),
        evidence: clues.filter(item => evidence.includes(item.id)).map(item => item.title),
        selected: chosen.map(name => name + (methods[name] === "hari" ? "（鍼）" : "（灸）")),
        event: caseDef.visit.event, previous: caseDef.visit.previous, mission, result: outcome, score: total,
        clinicalOutcome: decision ? "deferred" : response?.state,
        clinicalAction: decision ?? adjustment?.action,
        clinicalAdjustment: adjustment?.point && adjustment?.method ? {point: adjustment.point, method: adjustment.method} : undefined,
      } : undefined,
    };
    save.mutate();
  }, [phase, save, decisiveCount, findings, gaveUp, grades, interrupted, player.items,
    pointsScore, strength, substitute, total, tutorial, wrong.length, mission, caseDef.visit, asked, examined, techniqueResult.xp, has]);
  const saveCheckpointAndExit = async () => {
    if (!checkpointContext || checkpointBusyRef.current) return;
    checkpointBusyRef.current=true; setCheckpointBusy(true); setCheckpointNotice("");
    const state = {
      phase, asked,followups,timed,examined,paid,observed,viewed,found,evidence,chosen,wrong,evaded,
      visited:[...visitedRef.current],grades,partialExams,spotSeen,methods,slots,accepted,patternScore,hypothesis,prediction,confirmation,confirmedProposal,
      cue,spirit:spiritRef.current,hearts:heartsRef.current,recovered,shaken,misses,shortages,warnings:warningsRef.current,
      helped:helpedRef.current,losses,log:log.slice(-CHECKPOINT_LOG_LIMIT),confidence,confirmed,referred:referredRef.current
    };
    const transients = {phase,entered,treating,adjustmentStep,exam,inspection,cutIn,pendingPoint,reviewPlan,interrupted,gaveUp,
      // The expanded detail ID is a display preference, not an active dialog.
      // A closed record drawer is stable even if that item stays expanded for reopening.
      settlementStatus:settlementInput.current ? "pending" : "idle",detail:recordOpen,clinicalDialog:deferredDecision || treatmentResponse,
      recoveryPending:heartsRef.current !== hearts || spiritRef.current !== spirit || !!activeExamRef.current || !!terminalDecisionRef.current || activeCutInRef.current !== null ||
        proposalSubmittedThisRender || !!pointSessionRef.current || !!reviewPlanSession.current || chosenRef.current !== chosen ||
        examinedRef.current !== examined || askedRef.current.size !== asked.length || followupsRef.current.size !== followups.length || viewedRef.current.size !== viewed.length ||
        foundRef.current.size !== found.length || paidRef.current.size !== paid.length || recoveredRef.current !== recovered};
    try {
      const result = await storyCheckpointStore.save({context:checkpointContext,state,transients,lease:checkpointLease.current,guard:storyCheckpointGuard});
      if (result.status !== "saved") { setCheckpointNotice(checkpointMessage(result.status)); return; }
      checkpointLease.current=result.lease;
      leaveConfirmation.current = {}; // retire handlers until this consultation unmounts
      onCheckpointChanged(); onExit();
    } catch { setCheckpointNotice(checkpointMessage("storage-error")); }
    finally { checkpointBusyRef.current=false; setCheckpointBusy(false); }
  };
  const leave = () => {
    if (examBusy() || treating || interrupted || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || checkpointBusyRef.current) return;
    if (leaveConfirmation.current || pointSessionRef.current || pendingPoint || reviewPlan || reviewPlanSession.current) return;
    // A queued first question/chart visit or diagnosis draft edit may already
    // be recorded before React commits the displayed controls. Preserve the
    // leave confirmation even when no questions or observations were taken.
    if ((checkpointContext && (entered || enteredRef.current)) || askedRef.current.size || examinedRef.current.length ||
        viewedRef.current.size || proposalRevision.current > 0 || hypothesisDeclaredRef.current) {
      leaveConfirmation.current = {};
      setConfirmLeave(true);
    } else { leaveConfirmation.current = {}; onExit(); }
  };
  const canAnswerLeave = () => !!renderedLeaveConfirmation &&
    renderedLeaveConfirmation === leaveConfirmation.current && !checkpointBusyRef.current;
  const cancelLeave = () => {
    if (!canAnswerLeave()) return;
    leaveConfirmation.current = null;
    setConfirmLeave(false);
  };
  const exitWithoutSave = () => {
    if (!canAnswerLeave()) return;
    leaveConfirmation.current = {};
    onExit();
  };
  const saveFromLeavePrompt = () => {
    if (canAnswerLeave()) return saveCheckpointAndExit();
  };
  const costOf = c => Math.max(1, actionCost + examCost(c, levels) - (has("focus") ? 3 : 0));
  const activeExamRef = useRef(null);
  // The current render's session token prevents a stale callback from closing
  // or refunding the next modal, even if the next exam has the same ID.
  const renderedExamSession = activeExamRef.current;
  // A closed modal's earlier list render must not reopen an observation.
  const examSelectionRevision = useRef(0);
  const renderedExamSelectionRevision = examSelectionRevision.current;
  // Block background actions as soon as an exam opens, and for the committed
  // modal render until it closes. Native dialog/inert are the visual barriers.
  const examBusy = () => !!activeExamRef.current || !!exam || !!inspection || !!leaveConfirmation.current || checkpointBusyRef.current;
  const claimExam = c => {
    const session = activeExamRef.current;
    if (!c || !session || session !== renderedExamSession || session.id !== c.id) return null;
    activeExamRef.current = null;
    examSelectionRevision.current += 1;
    return session;
  };
  const payForExam = c => {
    if (paidRef.current.has(c.id)) return true;
    const k = costOf(c);
    if (tutorial) {
      const _ = Math.max(minimumSpirit, spiritRef.current - k);
      if (_ < spiritRef.current) {
        showCost(spiritRef.current - _, shortLabel(c.label));
        spiritRef.current = _;
        setSpirit(_);
        setFlashKey(U => U + 1);
        setFlashing(true);
        setTimeout(() => setFlashing(false), 500);
      }
      paidRef.current.add(c.id);
      setPaid(U => U.includes(c.id) ? U : [...U, c.id]);
      return true;
    }
    if (spiritRef.current < k) {
      setFlashKey(_ => _ + 1);
      setFlashing(true);
      setTimeout(() => setFlashing(false), 1100);
      notify({
        key: messageId(),
        kind: "low",
        text: "精神力が足りない…（問診・証立ては進められる）"
      });
      playLow();
      return false;
    }
    showCost(k, shortLabel(c.label));
    spiritRef.current -= k;
    setSpirit(spiritRef.current);
    setFlashKey(_ => _ + 1);
    setFlashing(true);
    setTimeout(() => setFlashing(false), 500);
    paidRef.current.add(c.id);
    setPaid(U => U.includes(c.id) ? U : [...U, c.id]);
    return true;
  };
  const say = (c, k, _, U) => {
    const B = {
      key: messageId(),
      who: c,
      text: k,
      highlight: _,
      angry: U?.angry
    };
    setBubble(B);
    setLog(te => [...te, B]);
  };
  const lineKey = bubble.key;
  useEffect(() => {
    setFolded(false);
  }, [lineKey]);
  const patientSays = c => say("patient", c);
  const guide = c => say("director", c);
  const advice = {
    interview: "まずは「疲れの様子」を聞こう。気になる反応が出たら、深掘りもできるよ。",
    exam: "問診で気になったことを、観察で確かめよう。",
    pattern: caseDef.companion ? "主訴と、背景にあるもう一つの訴え。別々の根拠を選んでみよう。"
      : "「証」は体の状態を表すよ。「証の手引き」で比べて、証を1つ、根拠を2つ選ぼう。"
  };
  const guidedRef = useRef(new Set());
  useEffect(() => {
    if (!tutorial) return;
    const c = advice[phase];
    if (!c || guidedRef.current.has(phase)) return;
    guidedRef.current.add(phase);
    guide(c);
  });
  const introducedRef = useRef(false);
  useEffect(() => {
    if (!substitute || phase !== "interview" || introducedRef.current) return;
    introducedRef.current = true;
    guide("今日はワシの代診だ。任せたぞ ― ワシは見ているだけにする");
  });
  const spend = (c = "行動") => {
    const _ = Math.max(tutorial ? minimumSpirit : 0, spiritRef.current - actionCost);
    if (_ === spiritRef.current) {
      if (tutorial && !helpedRef.current) {
        helpedRef.current = true;
        guide("無理するな。精神力はワシが診ておく。深呼吸して続けろ");
      }
      return;
    }
    showCost(spiritRef.current - _, c);
    spiritRef.current = _;
    setSpirit(_);
    setFlashKey(U => U + 1);
    setFlashing(true);
    setTimeout(() => setFlashing(false), 500);
  };
  const afterCutInRef = useRef(null);
  const activeCutInRef = useRef(null);
  const showCutIn = (kind, title, sub, onDone, mood) => {
    afterCutInRef.current = onDone;
    const next = { id: messageId(), kind, title, sub, mood };
    activeCutInRef.current = next.id;
    setCutIn(next);
  };
  const skipCutIn = () => {
    if (!cutIn || activeCutInRef.current !== cutIn.id) return;
    activeCutInRef.current = null;
    const after = afterCutInRef.current;
    afterCutInRef.current = null;
    setCutIn(null);
    after?.();
    if (cutIn.kind === "correct") {
      setPhase("treatment");
      setRecordOpen(false);
    }
  };
  const animate = c => {
    setMotion(c);
    setTimeout(() => setMotion(null), 650);
  };
  const loseHeart = c => {
    if (heartsRef.current <= 0 || interrupted) return;
    if (tutorial) {
      vibrate(20);
      guide("慌てるな。ワシが見ている。落ち着いて、もう一度診てみろ");
      notify({
        key: messageId(),
        kind: "useful",
        text: "院長がフォローした（ハートは減らない）"
      });
      return;
    }
    vibrate(60);
    const k = heartsRef.current - 1;
    heartsRef.current = k;
    setHearts(k);
    setLost(k);
    setHealed(null);
    setLosses(_ => [..._, {
      key: messageId() + _.length,
      reason: c
    }]);
    setFlash(_ => _ + 1);
    playMiss();
    if (k <= 0) {
      setInterrupted(true);
      showCutIn("wrong", "診察を中断", c, () => setPhase("result"));
    }
  };
  const recover = () => {
    if (recoveredRef.current || heartsRef.current >= 3 || heartsRef.current <= 0) return;
    recoveredRef.current = true;
    const c = heartsRef.current + 1;
    heartsRef.current = c;
    setHearts(c);
    setRecovered(true);
    setHealed(c - 1);
    setLost(null);
    notify({
      key: messageId(),
      kind: "useful",
      text: "♥ 信頼が伝わった――ハート+1"
    });
  };
  const reveal = (c, k = "exam", _) => {
    playClue();
    vibrate(25);
    if (k === "question") {
      animate("bounce");
      const U = caseDef.hitLines[hiddenCount % caseDef.hitLines.length] ?? caseDef.hitLines[0] ?? "";
      const B = c.replace(/^[「『]/, "").replace(/[」』]$/, "");
      const te = U ? `「${U} ${B}」` : c;
      showCutIn("hidden", "隠れた症状！", te, () => say("patient", te, _));
    } else {
      const U = caseDef.examHitLines[hiddenCount % caseDef.examHitLines.length] ?? caseDef.examHitLines[0] ?? "";
      const B = U ? `「${U}」${c}` : c;
      showCutIn("hidden", "隠れた症状！", B, () => patientSays(B));
    }
    recover();
  };
  const ask = c => {
    const used = [...askedRef.current].filter(id=>!caseDef.questions.find(item=>item.id===id)?.freeContext).length;
    if (phaseRef.current !== "interview" || phase !== "interview" || phaseRevision.current !== renderedPhaseRevision || proposalAcceptedRef.current || examBusy() || cutIn || heartsRef.current <= 0 || activeCutInRef.current !== null || terminalDecisionRef.current || interviewActionClaimed || askedRef.current.has(c.id) || (!c.freeContext && used >= limit)) return;
    interviewActionClaimed = true;
    askedRef.current.add(c.id);
    vibrate();
    spend("問診");
    setCue(null);
    setAsked(te => [...te, c.id]);
    const k = questionFor(c);
    if (caseDef.shakeEvent && !shaken && c.id === caseDef.shakeEvent.triggerQuestionId) {
      setShaken(true);
      setShake({
        id: messageId(),
        size: "lg"
      });
      say("patient", `「${caseDef.shakeEvent.line}」`, undefined, {
        angry: true
      });
      animate("slump");
      showCutIn("wrong", "動揺…！", caseDef.shakeEvent.line, null, "angry");
      loseHeart("患者が急に不機嫌になり、動揺した");
      return;
    }
    const _ = !k.locked && (skill("monshin") >= 2 || branch("monshin") === "words" && skill("monshin") >= 1) && c.relevance !== "low" ? c.keyword : undefined;
    const U = k.locked && evaded.includes(c.id);
    if (!(!k.locked && caseDef.hiddenIds.includes(c.id))) say("patient", k.answer, _, U ? {
      angry: true
    } : undefined);
    if (branch("monshin") === "face" && !k.locked && c.relevance === "key" && !caseDef.hiddenIds.includes(c.id)) notify({
      key: messageId(),
      kind: "useful",
      text: "（表情の目）目元がゆるんだ ― 核心に触れた返答だ"
    });
    if (k.locked) {
      playLow();
      animate("slump");
      if (!evaded.includes(c.id)) {
        setEvaded(te => [...te, c.id]);
        notify({
          key: messageId(),
          kind: "low",
          text: "⚠ この話題は避けている…蒸し返すと怒るかも（問診Lv.3の深掘りで開く）"
        });
      } else {
        notify({
          key: messageId(),
          kind: "low",
          text: "⚠ 避けていた話題を蒸し返して、患者が怒った"
        });
        showCutIn("wrong", "動揺…！", "避けていた話題を蒸し返してしまった。", null, "angry");
        loseHeart("避けていた話題を蒸し返して動揺した");
      }
    } else if (caseDef.hiddenIds.includes(c.id)) reveal(k.answer, "question", _);else if (c.relevance === "key" || c.relevance === "useful") playSelect();
    if (c.press?.cue && !k.locked && followupsRef.current.size < followupLimit) {
      if (heartsRef.current >= 3) setCue(c.id);
      else notify({
        key: messageId(),
        kind: "low",
        text: "患者が警戒していて、表情の合図が読めない…"
      });
    }
  };
  const followupLimit = has("probe") ? 3 : 2;
  const probe = c => {
    if (cueRef.current !== cue) return;
    if (phaseRef.current !== "interview" || phase !== "interview" || phaseRevision.current !== renderedPhaseRevision || proposalAcceptedRef.current || examBusy() || cutIn || heartsRef.current <= 0 || activeCutInRef.current !== null || terminalDecisionRef.current || interviewActionClaimed || !c.press || !askedRef.current.has(c.id) || followupsRef.current.has(c.id) || followupsRef.current.size >= followupLimit) return;
    interviewActionClaimed = true;
    followupsRef.current.add(c.id);
    vibrate();
    const k = cue === c.id && !!c.press.bonusAnswer;
    if (k) {
      setTimed(B => [...B, c.id]);
      playBonus();
      notify({
        key: messageId(),
        kind: "useful",
        text: "タイミングが合った！踏み込んで聞けた"
      });
    }
    setCue(null);
    setFollowups(B => [...B, c.id]);
    const _ = questionFor(c);
    const U = !_.locked && (skill("monshin") >= 2 || branch("monshin") === "words" && skill("monshin") >= 1) && c.press.relevance !== "low" ? c.press.keyword : undefined;
    if (c.press.hidden && !_.locked) reveal(c.press.answer, "question", U);else if (say("patient", c.press.answer, U), c.press.relevance !== "low") playSelect();
    if (k && c.press.bonusAnswer) say("patient", c.press.bonusAnswer, U);
  };
  const examine = c => {
    if (phaseRef.current !== "exam" || phase !== "exam" || phaseRevision.current !== renderedPhaseRevision || proposalAcceptedRef.current || examBusy() || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || heartsRef.current <= 0 || examinedRef.current !== examined || examSelectionRevision.current !== renderedExamSelectionRevision) return;
    vibrate();
    if (examined.includes(c.id) && !partialExams[c.id]) {
      setEvidence(ids => ids.filter(id => id !== c.id));
      updateExamined(examinedRef.current.filter(id => id !== c.id));
      return;
    }
    if (!examined.includes(c.id) && examined.length >= caseDef.examLimit) return;
    // Cancelling a revisit must not refund the original exam. The tutorial can
    // also charge less than the displayed cost when spirit is close to its floor.
    const session = {id:c.id,newCharge:!paidRef.current.has(c.id),debit:0};
    const before = spiritRef.current;
    activeExamRef.current = session;
    if (!payForExam(c)) { activeExamRef.current = null; return; }
    examSelectionRevision.current += 1;
    session.debit = Math.max(0,before-spiritRef.current);
    if (examKind(c) === "visual") {
      setInspection(c);
      return;
    }
    setExam(c);
  };
  const recordExam = (c, k) => {
    registerExamined(c.id);
    const _ = !k.locked && caseDef.hiddenIds.includes(c.id);
    if (!_) patientSays(k.finding);
    if (k.locked) {
      playLow();
      notify({
        key: messageId(),
        kind: "low",
        text: `⚠ まだ診取りきれない…（${skills[c.skillGate ?? ""]?.name ?? "診察"}の技術が要る）`
      });
    } else if (_) reveal(k.finding);else if (c.relevance === "low") ;else playSelect();
  };
  const finishExam = seenIds => {
    const c = exam;
    const session = claimExam(c);
    if (!session) return;
    setExam(null);
    const allowed = spotZoneIds(examKind(c),caseDef);
    const submitted = Array.isArray(seenIds) ? seenIds.filter(id=>allowed.includes(id)) : [];
    if (!submitted.length) { refund(c,session); return; }
    const merged = [...new Set([...(spotSeen[c.id]??[]),...submitted])].filter(id=>allowed.includes(id));
    const partial = merged.length < allowed.length;
    setSpotSeen(previous=>({...previous,[c.id]:merged}));
    setPartialExams(previous => ({...previous,[c.id]:partial}));
    if (partial) {
      registerExamined(c.id);
      patientSays("（一部だけ観察。もう一度観察できます）");
      return;
    }
    recordExam(c, findingFor(c, true));
  };
  const finishPulse = c => {
    const k = exam;
    if (!claimExam(k)) return;
    setExam(null);
    setGrades(_ => ({
      ..._,
      [k.id]: c ? "full" : "vague"
    }));
    registerExamined(k.id);
    if (c) {
      vibrate(25);
      const _ = {
        ...k,
        finding: k.finding + (k.skillBonus && skill("myakushin") >= 2 ? k.skillBonus : "")
      };
      if (caseDef.hiddenIds.includes(k.id)) reveal(_.finding);else {
        patientSays(_.finding);
        playSelect();
      }
    } else {
      playLow();
      patientSays("（脈がつかめなかった…）");
    }
  };
  const cancelExam = () => {
    const c = exam;
    const session = claimExam(c);
    if (!session) return;
    setExam(null);
    refund(c,session);
  };
  const finishInspection = c => {
    const k = inspection;
    if (!claimExam(k)) return;
    setInspection(null);
    setObserved(c);
    registerExamined(k.id);
    const visual = visualClues(caseDef);
    const selected = visual.filter(B => c.includes(B.id));
    const partial = selected.length < visual.length;
    setPartialExams(previous => ({...previous,[k.id]:partial}));
    if (selected.length > 0) {
      patientSays("（視診）" + selected.map(B => B.label).join("／") + (partial ? "。全体の所見は未確認。" : ""));
      playSelect();
    } else patientSays("（視診の所見はまだ未確認）");
  };
  const refund = (c,session) => {
    if (!session.newCharge) return;
    // Refund exactly this session's actual debit, not an old balance.
    spiritRef.current = Math.min(spiritLimit, spiritRef.current + session.debit);
    paidRef.current.delete(c.id);
    setSpirit(spiritRef.current);
    setCost(null);
    setPaid(k => k.filter(_ => _ !== c.id));
  };
  const cancelInspection = () => {
    const c = inspection;
    const session = claimExam(c);
    if (!session) return;
    setInspection(null);
    refund(c,session);
  };
  const readChart = c => {
    // A chart button belongs to the open drawer and current tab, not a
    // previously closed drawer or a log tab.
    if (!recordOpen || recordTab !== "chart" || !renderedRecordSession ||
        recordSession.current !== renderedRecordSession || recordTabRef.current !== "chart") return;
    // Treatment confirmation and point-method selection are exclusive sessions.
    if (examBusy() || reviewPlan || reviewPlanSession.current || pendingPoint || pointSessionRef.current || cutIn || heartsRef.current <= 0 || activeCutInRef.current !== null || terminalDecisionRef.current || chartActionsThisRender.has(c.id)) return;
    chartActionsThisRender.add(c.id);
    vibrate();
    playOpen();
    if (!viewedRef.current.has(c.id)) {
      viewedRef.current.add(c.id);
      spend("カルテ");
      setViewed(_ => [..._, c.id]);
    }
    if (!!c.clueTitle && !foundRef.current.has(c.id)) {
      foundRef.current.add(c.id);
      setFound(_ => [..._, c.id]);
      reveal(c.clueBody ?? c.detail);
    } else patientSays(c.detail);
  };
  const confirmProposal = () => {
    if (proposalRevision.current !== renderedProposalRevision || examBusy() || heartsRef.current <= 0 || !canSubmit || !caseDef.confirmLines || confirmationUsed.current || phaseRef.current !== "pattern" || phase !== "pattern" || phaseRevision.current !== renderedPhaseRevision || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || proposalSubmittedThisRender || proposalAcceptedRef.current) return;
    confirmationUsed.current = true;
    reviseProposal();
    vibrate(12);
    spend("確認");
    setConfirmed(true);
    setConfirmedProposal(proposalSnapshot(candidate,other,evidence));
    const c = reasoningCheck.strength >= .75 && reasoningCheck.decisive && reasoningCheck.linked ? "match" : reasoningCheck.strength > 0 ? "near" : "off";
    setConfirmation(c);
    patientSays(c === "match" ? "「その所見は、私が話したことと合っています」" : c === "near" ? "「一部はそうですね。ほかの気になることも確認したいです」" : "「その説明と私が話したことには違いがあるようです」");
    notify({key:messageId(),kind:c === "off"?"low":"useful",text:"（本人の話と選んだ所見を確認しました。患者の反応だけでは証を確定できません）"});
  };
  const submit = () => {
    if (proposalRevision.current !== renderedProposalRevision || examBusy() || !canSubmit || phaseRef.current !== "pattern" || phase !== "pattern" || phaseRevision.current !== renderedPhaseRevision || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || proposalSubmittedThisRender || proposalAcceptedRef.current || heartsRef.current <= 0) return;
    proposalSubmittedThisRender = true;
    proposalAttempt.current += 1;
    // Retire every previous render of this proposal when feedback starts.
    // After a failed attempt or free pair correction, only fresh controls
    // may launch another submission, even if the draft itself did not change.
    reviseProposal();
    vibrate(20);
    const pair = caseDef.companion ? checkPair(caseDef, candidate, other) : null;
    if (pair?.reversed) {
      showCutIn("hidden", "組み合わせは正解！", "今日の主訴に合う方を主証へ。「入れ替え」で順番を直そう。ハートは減りません。");
      return;
    }
    spend("証立て");
    if (pair && !pair.ok) {
      const kept = pair.retry.main ?? pair.retry.other;
      const help = caseDef.visit.day === 30 && !misses;
      setSlots(pair.retry);
      setWrong(prev => [...prev, ...pair.wrong]);
      setMisses(n => n + 1);
      playMiss();
      const hint = kept ? "「" + kept + "」は合っています。" + (pair.retry.main ? "持参したメモを見て兼証を探そう。" : "最初の訴えから主証を探そう。")
        : "今日の訴えは「" + caseDef.visit.subject + "」。カルテの記録と持参したメモを比べよう。";
      showCutIn("wrong", kept ? "一つ見抜いた！" : "もう一度考えよう", hint + (help ? " 初回は院長がフォロー！" : ""));
      if (!help) loseHeart("複合症例の見立てを再検討");
      return;
    }
    if (candidate === caseDef.correctPattern && caseDef.strictDecisive && shortage) {
      playMiss();
      setShake({
        id: messageId(),
        size: "lg"
      });
      setShortages(c => c + 1);
      patientSays(`「${caseDef.shortageLine ?? ""}」`);
      animate("slump");
      showCutIn("wrong", "根拠が足りない…！", caseDef.shortageLine || "もう少し所見を集めてみよう。", () => notify({
        key: messageId(),
        kind: "low",
        text: `足りない技術：${missingSkills.join("、") || "裏の症状あつめ"}`
      }));
      loseHeart("根拠不足を突きつけられ、動揺した");
      return;
    }
    if (candidate === caseDef.correctPattern) {
      const c = patternBase(caseDef.companion ? misses : wrong.length);
      let k = Math.round(c * (0.3 + 0.7 * strength));
      if (shortage) k = Math.min(k, 25);
      if (!linked) k = Math.min(k, 30);
      if (reasoningCheck.canDiscriminate && !reasoningCheck.decisive) k = Math.min(k, 40);
      setPatternScore(k);
      proposalAcceptedRef.current = true;
      setAccepted(candidate);
      if (pair) playInsight("pair");
      else playCorrect();
      vibrate(pair ? 42 : 30);
      setShake({
        id: messageId(),
        size: "sm"
      });
      patientSays(`「${caseDef.patternRightLine}」`);
      animate("bounce");
      const _ = shortage ? "決め手が不足（証立て上限25点）" : !linked ? "片方の根拠が不足（証立て上限30点）"
        : reasoningCheck.irrelevant ? "選んだ証を支持しない所見が含まれています。"
        : reasoningCheck.canDiscriminate && !reasoningCheck.decisive ? "共通する所見だけでは鑑別が不十分です（証立て上限40点）。"
        : strength < 0.99 ? "補助の所見も含まれていました。" : reasoningCheck.decisive ? "候補を区別する根拠も確認できました！"
        : "見立てと所見が整合しました。鑑別に必要な所見を引き続き確かめましょう。";
      showCutIn("correct", pair ? "二つの証を見抜いた！" : "見抜いた！", _, () => notify({
        key: messageId(),
        kind: "useful",
        text: _
      }));
    } else {
      playMiss();
      setShake({
        id: messageId(),
        size: "lg"
      });
      setWrong(k => [...k, candidate]);
      patientSays(`「${caseDef.patternWrongLine}」`);
      animate("slump");
      const c = missing ? `未聴取の所見：「${shortLabel(missing.label)}」` : "カルテの所見を読み直そう";
      showCutIn("wrong", "違う…！", c, () => notify({
        key: messageId(),
        kind: "low",
        text: c
      }));
      loseHeart(`証「${candidate}」の見立てを外し、動揺した`);
      selectCandidate(null);
    }
  };
  const priorPlan = previousPlan(caseDef.visit?.previous?.selected, accessibleCase.points);
  const restorePriorPlan = () => {
    if (examBusy() || cutIn || activeCutInRef.current !== null || heartsRef.current <= 0 || phase !== "treatment" || treating || terminalDecisionRef.current || reviewPlan || reviewPlanSession.current || pointSessionRef.current || pointSelectionRevision.current !== renderedPointSelectionRevision || reviewPlanRevision.current !== renderedReviewPlanRevision || chosenRef.current !== chosen || chosenRef.current.length || !priorPlan.length) return;
    updateChosen(priorPlan.map(item=>item.name));
    setMethods(Object.fromEntries(priorPlan.map(item=>[item.name,item.method])));
    closeReviewPlan();
    notify({key:messageId(),kind:"useful",text:(caseDef.visit?.previous?.clinicalOutcome === "deferred" ? "前回の案（未施術）" : !caseDef.visit?.previous?.clinicalOutcome ? "前回選んだツボ" : "前回の配穴") + "を仮置きしました。今日の所見に合わせて見直してください。"});
  };
  const pickPoint = (point, adjacent = []) => {
    if (examBusy() || cutIn || activeCutInRef.current !== null || heartsRef.current <= 0 || phase !== "treatment" || treating || terminalDecisionRef.current || reviewPlan || reviewPlanSession.current || pointSessionRef.current !== renderedPointSession || pointSelectionRevision.current !== renderedPointSelectionRevision || reviewPlanRevision.current !== renderedReviewPlanRevision || !point || !unlocked(point.name, level)) return;
    if (chosenRef.current.length >= 5 && !chosenRef.current.includes(point.name)) return;
    pointSelectionRevision.current += 1;
    pointSessionRef.current = { name: point.name };
    setView(point.view);
    const page = pageForPoint({ caseDef, level }, point);
    setPages(previous => ({ ...previous, [point.view]: page }));
    setNearby(adjacent);
    setPendingPoint(point.name);
    vibrate(10);
    playSelect();
  };
  const currentPointSession = () => !!pendingPoint && !treating && !terminalDecisionRef.current && !leaveConfirmation.current && !checkpointBusyRef.current &&
    !!renderedPointSession && renderedPointSession === pointSessionRef.current && renderedPointSession.name === pendingPoint;
  const clearPendingPoint = () => { pointSelectionRevision.current += 1; pointSessionRef.current = null; setPendingPoint(null); };
  const cancelPoint = () => { if (currentPointSession()) clearPendingPoint(); };
  const removePoint = () => {
    if (!currentPointSession()) return;
    updateChosen(chosenRef.current.filter(name => name !== pendingPoint));
    setMethods(previous => {
      const result = { ...previous };
      delete result[pendingPoint];
      return result;
    });
    clearPendingPoint();
    playSelect();
  };
  const reorder = offset => {
    if (!currentPointSession()) return;
    updateChosen(changeOrder(chosenRef.current, pendingPoint, offset));
    vibrate(10);
    playSelect();
  };
  const pickMethod = method => {
    if (!currentPointSession() || !["hari","kyu"].includes(method)) return;
    const names = chosenRef.current;
    if (!names.includes(pendingPoint) && names.length >= 5) return;
    vibrate(12);
    updateChosen(names.includes(pendingPoint) ? names : [...names, pendingPoint]);
    setMethods(previous => ({ ...previous, [pendingPoint]: method }));
    clearPendingPoint();
    playSelect();
  };
  const finishTreatment = () => {
    playBell();
    if (heartsRef.current > 0) setPhase("result");
  };
  const adjust = selected => {
    if (adjustmentStep !== "choose" || !adjustmentPlan || adjustmentApplied.current) return;
    const c = selected ? adjustmentPlan.options.find(option => option.id === selected.id) : adjustmentPlan.cancel;
    if (selected && !c) return;
    adjustmentApplied.current = true;
    vibrate(15);
    if (c) {
      setAdjustment(c);
      if (!selected) setSkippedAdjustment(true);
      patientSays(c.resultLine);
      if (c.best) playBonus();
    } else {
      setSkippedAdjustment(true);
      patientSays("（このまま様子を見ることにした）");
    }
    setAdjustmentStep("done");
    if (c) showCutIn("complete", "施術完了", c.resultLine, finishTreatment, c.best ? "joy" : "neutral");
    else finishTreatment();
  };
  const defer = decision => {
    if (examBusy() || treating || phase === "result" || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || proposalSubmittedThisRender || pointSessionRef.current || heartsRef.current <= 0) return;
    const cue = caseDef.safetyCue;
    if (cue && decision !== cue.action) return;
    if (!cue && (decision !== "reassess" || phaseRef.current !== phase || phaseRevision.current !== renderedPhaseRevision ||
        pointSelectionRevision.current !== renderedPointSelectionRevision ||
        reviewPlanRevision.current !== renderedReviewPlanRevision || chosenRef.current !== chosen)) return;
    terminalDecisionRef.current = "defer";
    closeReviewPlan();
    setDeferredDecision(decision);
    setGaveUp(true);
    setPhase("result");
  };
  const endPattern = () => {
    if (examBusy() || phaseRef.current !== "pattern" || phase !== "pattern" || phaseRevision.current !== renderedPhaseRevision || proposalRevision.current !== renderedProposalRevision || foundRef.current.size !== found.length || accepted || proposalAcceptedRef.current || tutorial || !(shortages >= 1 || clues.length < 2) ||
        terminalDecisionRef.current || activeCutInRef.current !== null || proposalSubmittedThisRender || heartsRef.current <= 0) return;
    terminalDecisionRef.current = "defer";
    if (caseDef.strictDecisive) try { localStorage.setItem(`revenge:${caseDef.id}`, "1"); } catch {}
    setGaveUp(true);
    setPhase("result");
  };
  const changeReviewPlan = open => {
    if (examBusy() || terminalDecisionRef.current || activeCutInRef.current !== null || heartsRef.current <= 0) return;
    if (!open) {
      if (renderedReviewPlanSession && renderedReviewPlanSession === reviewPlanSession.current) closeReviewPlan();
      return;
    }
    if (phase !== "treatment" || caseDef.safetyCue || treating || cutIn || pendingPoint || pointSessionRef.current ||
        reviewPlanSession.current || reviewPlanRevision.current !== renderedReviewPlanRevision || pointSelectionRevision.current !== renderedPointSelectionRevision || chosenRef.current !== chosen || chosen.length < 3 || chosen.length > 5) return;
    // Closing one confirmation must retire its queued confirm/cancel callbacks.
    reviewPlanRevision.current += 1;
    reviewPlanSession.current = {};
    setReviewPlan(true);
  };
  const treat = activate => {
    if (examBusy() || caseDef.safetyCue || phase !== "treatment" || !reviewPlan || !renderedReviewPlanSession || renderedReviewPlanSession !== reviewPlanSession.current || chosen.length < 3 || chosen.length > 5 || chosenRef.current !== chosen || treating || pointSessionRef.current || pendingPoint || terminalDecisionRef.current || activeCutInRef.current !== null || heartsRef.current <= 0) return;
    terminalDecisionRef.current = "treat";
    closeReviewPlan();
    setInvoke(activate && techniqueResult.ready);
    vibrate(20);
    spend("施術");
    setTreating(true);
    clearPendingPoint();
    setAdjustmentStep("show");
  };
  const resolveTreatment = () => {
    if (adjustmentStep !== "show" || treatmentResolved.current) return;
    treatmentResolved.current = true;
    setAdjustmentStep("response");
    const response = assessTreatment(caseDef, selections);
    setTreatmentResponse(response);
    const k = response.unrelated;
    let upset = false;
    if (k.length > 0) {
      patientSays(response.reaction);
      animate("slump");
      if (tutorial) {
        guide("慌てるな。ワシが見ている。落ち着いて、もう一度診てみろ");
        notify({
          key: messageId(),
          kind: "useful",
          text: "院長がフォローした（ハートは減らない）"
        });
      } else {
        const U = player.items.includes("enpi") ? 2 : 1;
        for (let B of k) {
          if (badPoints.includes(B.name)) continue;
          setBadPoints(te => [...te, B.name]);
          if (warningsRef.current < U) {
            warningsRef.current += 1;
            notify({
              key: messageId(),
              kind: "low",
              text: "⚠ 顔をしかめた…合っていない点があったようだ"
            });
          } else {
            upset = true;
            loseHeart(`合わないツボ「${B.name}」で施術して動揺した`);
          }
        }
      }
    } else {
      patientSays(response.reaction);
      if (response.state === "improved") animate("bounce");
    }
    if (heartsRef.current <= 0) return;
    if (upset) showCutIn("wrong", "患者さんの反応を再確認", response.reaction, continueTreatment, "angry");
    else continueTreatment();
  };
  const continueTreatment = () => {
    setAdjustmentStep("choose");
  };
  const moveTo = c => {
    // The previous screen may retain a queued navigation callback.
    if (phaseRef.current !== phase || phaseRevision.current !== renderedPhaseRevision) return;
    // Once the diagnosis is accepted, the prior back buttons are retired.
    // Retained callbacks must not reopen the interview or observations.
    if (proposalAcceptedRef.current && c !== "treatment") return;
    if (examBusy() || reviewPlan || reviewPlanSession.current || pendingPoint || pointSessionRef.current || heartsRef.current <= 0 || treating || interrupted || cutIn || activeCutInRef.current !== null || terminalDecisionRef.current || caseDef.safetyCue) return;
    vibrate();
    if (!visitedRef.current.has(c)) {
      visitedRef.current.add(c);
      spend("移動");
    } else setCost(null);
    clearPendingPoint();
    setPhase(c);
    setRecordOpen(false);
    notify(null);
    setFolded(false);
  };
  const stageIndex = stages.findIndex(c => c.id === phase);
  const clueCount = clues.length;
  const withLevelUp = c => (...k) => {
    // Once a result action is chosen, queued clicks must not replace it
    // while the level-up overlay opens or navigate twice.
    if (phaseRef.current !== "result" || resultNavigation.current.claimed) return;
    resultNavigation.current.claimed = true;
    if (levelUp !== null) {
      resultNavigation.current.continuation = () => c(...k);
      setCelebration(levelUp);
      setLevelUp(null);
    } else c(...k);
  };
  const closeLevelUp = () => {
    const continuation = resultNavigation.current.continuation;
    if (!continuation) return;
    resultNavigation.current.continuation = null;
    setCelebration(null);
    continuation();
  };
  useEffect(() => {
    window.scrollTo(0, 0);
    if (choiceListRef.current) choiceListRef.current.scrollTop = 0;
  }, [phase]);
  const startInterview = () => {
    if (phase !== "intro" || enteredRef.current || leaveConfirmation.current || checkpointBusyRef.current ||
        terminalDecisionRef.current || activeCutInRef.current !== null || heartsRef.current <= 0) return;
    enteredRef.current = true;
    vibrate(12);
    playBell();
    setEntered(true);
    setPhase("interview");
    if (referral && !referredRef.current) {
      referredRef.current = true;
      say("patient", referral.line);
    }
  };
  // UI controls also expose setters directly (hypothesis, evidence and plan).
  // Retire those callbacks under the same synchronous leave/save guard as actions.
  const whileActive = action => (...args) => {
    if (!leaveConfirmation.current && !checkpointBusyRef.current) return action(...args);
  };
  // A queued drawer control cannot close or change the tab of a newer
  // drawer session. Opening from the main screen also requires the same phase.
  const whileCurrentRecord = action => (...args) => {
    if (recordRevision.current !== renderedRecordRevision ||
        recordSession.current !== renderedRecordSession ||
        phaseRevision.current !== renderedPhaseRevision ||
        leaveConfirmation.current || checkpointBusyRef.current ||
        activeCutInRef.current !== null || activeExamRef.current ||
        pointSessionRef.current || reviewPlanSession.current) return;
    return action(...args);
  };
  // Candidate and evidence controls belong to the currently editable proposal,
  // not to the accepted proposal or a feedback/terminal transition.
  const whileProposalEditable = action => (...args) => {
    if (proposalAttempt.current !== renderedProposalAttempt || phaseRef.current !== "pattern" || phase !== "pattern" || phaseRevision.current !== renderedPhaseRevision || examBusy() || cutIn || activeCutInRef.current !== null ||
        terminalDecisionRef.current || proposalAcceptedRef.current || proposalSubmittedThisRender ||
        heartsRef.current <= 0) return;
    reviseProposal();
    return action(...args);
  };
  const declareHypothesis = declaration => {
    if (proposalAttempt.current !== renderedProposalAttempt || phaseRef.current !== "pattern" || phase !== "pattern" || phaseRevision.current !== renderedPhaseRevision || examBusy() || activeCutInRef.current !== null ||
        terminalDecisionRef.current || proposalAcceptedRef.current || proposalSubmittedThisRender ||
        heartsRef.current <= 0 || hypothesisDeclaredRef.current ||
        !caseDef.patternOptions.includes(declaration?.pattern) || ![1,2,3].includes(declaration?.confidence)) return;
    hypothesisDeclaredRef.current = true;
    reviseProposal();
    setHypothesis(declaration);
    vibrate(15);
    playBonus();
    notify({key:messageId(),kind:"useful",
      text:`仮説「${declaration.pattern}」を宣言した（自信度 ${declaration.confidence === 3 ? "高" : declaration.confidence === 2 ? "中" : "低"}）`});
  };
  return {
    phase, celebration, levelUp, player:phase === "result" ? livePlayer : player, closeLevelUp, caseDef, wrong, clues, evidence, reviewPlan, setReviewPlan:changeReviewPlan, techniqueResult,
    decisiveCount, discovery, chosen, methods, answers, findings, patternScore, pointsScore,
    bedBonus, needleBoost, moxaBoost, total, shortage, hearts, heartBonus, losses,
    interrupted, xp, repDelta, gaveUp, missingSkills, found, required, save, order,
    adjustment, adjustmentPlan, scoreBreakdown, treatmentResponse, deferredDecision, defer, endPattern, feelBonus, skippedAdjustment, hypothesis, hypothesisBonus, confirmation,
    reasoningCheck, selfJudge, shortAnimation, canSubmit, confirmedScope, confirmProposal,
    timed, substitute, level, outcome, mission, storyMode, passage, eventLine, tutorial, tutorialReplay,
    finishError, settlementStatus, practiceTrialRecognized, retrySettlement, withLevelUp, cutIn, skipCutIn, leave, referral, flash, exam,
    skill, branch, finishPulse, cancelExam, finishExam, inspection, observed, finishInspection,
    cancelInspection, confirmLeave, recordOpen, treating, calendar, lost, healed,
    checkpointAvailable:!!checkpointContext,checkpointBusy,checkpointNotice,saveCheckpointAndExit,hasActiveCheckpoint:!!checkpointLease.current,
    muted, vibe, spirit, spiritLimit, flashing, flashKey, cost, stageIndex, accepted, moveTo,
    shake, entered, pickPoint, mood, view, motion, nearby, reorder, removePoint, resolveTreatment,
    pendingPoint, toast, bubble, folded, choiceListRef, priorPlan, restorePriorPlan,
    tips, dismissed, dismiss, limit, diagnosticAsked, asked, ask, followups, followupLimit, cue, probe,
    examined, partialExams, spotSeen, completedExamCount, findingFor, costOf, paid, examine, candidate, prediction, confidence, slots, setSlots:whileProposalEditable(setSlots), linked,
    notify:whileActive(notify), selectCandidate:whileProposalEditable(selectCandidate), collected, followupClues, supports, showMap, confirmed,
    spend, patientSays, shortages, pickMethod, adjustmentStep,
    adjust, clueCount, submit, treat, reception, recordTab, log, detail, viewed,
    readChart, startInterview,
    onTutorialComplete, onStoryAdvance,
    onExit, onReplay, onNext, setPhase:whileActive(setPhase), cancelLeave, exitWithoutSave, saveFromLeavePrompt, onToggleMute, onToggleVibe,
    setView, pages, setPages, setFolded, setPrediction:whileProposalEditable(setPrediction), setConfidence:whileProposalEditable(setConfidence), setHypothesis:declareHypothesis, setShowMap,
    setEvidence:whileProposalEditable(setEvidence), cancelPoint, setRecordTab:whileCurrentRecord(setRecordTab),
    setRecordOpen:whileCurrentRecord(setRecordOpen), setDetail:whileCurrentRecord(setDetail),
  };
}

function SafetyDecision({game}) {
  const cue = game.caseDef.safetyCue;
  return jsxs("section",{className:"adjust-warning",role:"group","aria-label":cue.title,children:[
    jsx("h3",{children:cue.title}),jsx("p",{children:cue.patientLine}),
    jsx("button",{type:"button",className:"primary",onClick:()=>game.defer(cue.action),children:cue.choice}),
    jsx("p",{children:"この架空症例では、施術より安全確認を優先します。"}),
    cue.href && jsx("a",{href:cue.href,target:"_blank",rel:"noopener",children:"消防庁の救急利用の目安 ↗"})
  ]});
}

function LeavePrompt({ game }) {
  const dialog = useRef(null), resume = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    resume.current?.focus({preventScroll: true});
    return () => { if (node.open) node.close(); };
  }, []);
  return jsxs("dialog", {
    ref: dialog, className: "game-modal leave-prompt", role: "alertdialog",
    "aria-label": "診察を中断しますか？",
    onCancel: event => { event.preventDefault(); event.stopPropagation(); game.cancelLeave(); },
    children: [jsxs("div", {
        children: [jsx("h2", {
          children: "診察を中断しますか？"
        }), jsx("p", {
          children: game.checkpointAvailable ? "本編の診察は安定した段階で保存できます。再開後は、もう一度保存して拠点へ戻るまで自動復帰しません。"+(game.log.length>CHECKPOINT_LOG_LIMIT?" 長い会話は直近"+CHECKPOINT_LOG_LIMIT+"件を保存します。所見や施術計画は保持されます。":"") : "今回の選択は保存されません。次はこの症例の最初からになります。"
        }), game.checkpointAvailable && jsx("button",{type:"button",className:"primary",disabled:game.checkpointBusy,onClick:game.saveFromLeavePrompt,children:game.checkpointBusy?"保存中…":"保存して拠点へ"}),
        game.checkpointNotice && jsx("p",{role:"status",children:game.checkpointNotice}), jsx("button", {
          type: "button",
          className: "primary",
          ref: resume, autoFocus: true, disabled:game.checkpointBusy,
          onClick: game.cancelLeave,
          children: "診察を続ける"
        }), jsx("button", {
          type: "button",
          className: "secondary",
          onClick: game.exitWithoutSave, disabled:game.checkpointBusy,
          children: game.hasActiveCheckpoint ? "保存せず拠点へ（途中保存は再開済みのまま）" : "保存せず拠点へ"
        })]
      })]
    });
}

// Use the browser's modal focus containment for the consultation record.
function mountRecordDialog(node) {
  if (!node) return;
  node.showModal();
  node.querySelector('button[aria-label="記録を閉じる"]')?.focus({preventScroll:true});
  return () => { if (node.open) node.close(); };
}

export function Consultation(props) {
  const game = useConsultation(props);
  const leaveButton = useRef(null), previousLeave = useRef(false);
  const recordDialog = useRef(null), recordTrigger = useRef(null), previousRecord = useRef(false);
  useEffect(() => {
    if (game.recordOpen) {
      previousRecord.current = true;
      return mountRecordDialog(recordDialog.current);
    }
    if (previousRecord.current && game.phase !== "result") recordTrigger.current?.focus({preventScroll:true});
    previousRecord.current = false;
  }, [game.recordOpen, game.phase]);
  useEffect(() => {
    if (previousLeave.current && !game.confirmLeave && game.phase !== "result") leaveButton.current?.focus({preventScroll: true});
    previousLeave.current = game.confirmLeave;
  }, [game.confirmLeave, game.phase]);
  useMusic(game.phase, props.music && !game.muted);
  if (game.phase === "result") return jsxs("main", {
    className: "mx-auto w-full max-w-4xl px-4 pb-8",
    children: [game.celebration !== null && jsx(game.celebration >= 19 ? Academy : BasicSkills, {
      player: game.player,
      level: game.celebration,
      celebration: true,
      onClose: game.closeLevelUp
    }), jsx(Report, {
      oldLevel: game.level,
      newLevel: game.levelUp ?? game.celebration,
      caseDef: game.caseDef,
      techniqueResult: game.techniqueResult,
      wrongPicks: game.wrong,
      evidence: game.clues.filter(item => game.evidence.includes(item.id)),
      decisiveCount: game.decisiveCount,
      points: game.chosen,
      methods: game.methods,
      askedQs: game.answers,
      pickedExams: game.findings,
      pScore: game.patternScore,
      ptScore: game.pointsScore,
      bedBonus: game.bedBonus,
      hariBoostName: game.needleBoost,
      kyuBoostName: game.moxaBoost,
      total: game.total,
      shortage: game.shortage,
      hearts: game.hearts,
      heartBonus: game.heartBonus,
      heartEvents: game.losses,
      interrupted: game.interrupted,
      xpBreakdown: game.xp,
      repDelta: game.repDelta,
      gaveUp: game.gaveUp,
      missingSkillNames: game.missingSkills,
      chartFoundIds: game.found,
      decisiveNeed: game.required,
      linked: game.linked,
      reasoningCheck: game.reasoningCheck, scoreBreakdown: game.scoreBreakdown, treatmentResponse: game.treatmentResponse, deferredDecision: game.deferredDecision, shortAnimation: game.shortAnimation,
      saved: game.save.isSuccess,
      saveFailed: game.save.isError || game.settlementStatus === "stale",
      settlementStatus: game.settlementStatus,
      practiceTrialRecognized: game.practiceTrialRecognized,
      onRetrySettlement: game.retrySettlement,
      orderResult: game.order.state === "none" ? null : {
        state: game.order.state,
        bonus: game.order.bonus,
        note: game.caseDef.order?.note ?? ""
      },
      feelResult: game.adjustment ? {
        label: game.adjustment.label,
        best: game.adjustment.best,
        explain: game.adjustment.explain,
        bonus: game.feelBonus,
        action: game.adjustment.action, point: game.adjustment.point, method: game.adjustment.method,
        record: !!game.adjustmentPlan?.record, tracking: game.adjustment.tracking
      } : game.skippedAdjustment ? {
        skipped: true,
        label: game.caseDef.feel?.prompt ? "記録を見送った" : "調整しないで終えた",
        best: false,
        explain: game.caseDef.feel?.prompt ? "次回は経過の手がかりを一つ選ぼう。" : "微調整は見送った。反応が読めない時は、無理に足さない判断も正解の一つ",
        bonus: 0
      } : null,
      hypothesisResult: game.hypothesis ? {
        pattern: game.hypothesis.pattern,
        confidence: game.hypothesis.confidence,
        matched: game.hypothesis.pattern === game.caseDef.correctPattern,
        bonus: game.hypothesisBonus
      } : null,
      confirmKind: game.confirmation,
      confirmScope: game.confirmedScope,
      timedPressCount: game.timed.length,
      daishin: game.substitute,
      unlockedNames: game.caseDef.points.filter(c => unlocked(c.name, game.level)).map(c => c.name),
      storyResult: game.outcome,
      mission: game.mission,
      storyDayLabel: game.storyMode ? dayLabel(game.storyMode.day) : null,
      timePassage: game.passage,
      timeEvent: game.eventLine,
      tutorial: game.tutorial,
      tutorialReplay: game.tutorialReplay,
      tutorialFinishFailed: game.finishError,
      onTutorialFinish: game.withLevelUp(() => {
        if (game.settlementStatus === "error") game.retrySettlement();
        else if (["committed", "duplicate"].includes(game.settlementStatus)) game.onTutorialComplete();
      }),
      onStoryAdvance: game.withLevelUp(() => {
        if (["committed", "duplicate"].includes(game.settlementStatus)) game.onStoryAdvance();
        else game.onExit();
      }),
      onExit: game.withLevelUp(game.onExit),
      onReplay: game.withLevelUp(game.onReplay),
      onNext: game.withLevelUp(game.onNext)
    })]
  });
  return jsxs("main", {
    className: "consultation",
    "data-phase": game.phase,
    children: [game.cutIn && jsx(CutIn, {
      cutin: game.cutIn, shortAnimation: game.shortAnimation,
      discovery: game.discovery?.cutId === game.cutIn.id ? game.discovery : null,
      caseDef: game.caseDef,
      onDone: game.skipCutIn
    }, game.cutIn.id), game.phase === "intro" && jsx(Intro, {
      caseDef: game.caseDef,
      directorIntro: game.tutorial, shortAnimation: game.shortAnimation,
      onExit: game.leave,
      onDone: game.startInterview
    }), game.flash > 0 && jsx("div", {
      className: "agitation-flash pointer-events-none fixed inset-0 z-40",
      "aria-hidden": "true"
    }, game.flash), game.exam && examKind(game.exam) === "pulse" && jsx(Pulse, {
      caseDef: game.caseDef,
      level: game.skill("myakushin"),
      branch: game.branch("myakushin"),
      stable: game.player.items.includes("makura"),
      onDone: game.finishPulse,
      onCancel: game.cancelExam
    }), game.exam && examKind(game.exam) === "tongue" && jsx(Tongue, {
      caseDef: game.caseDef,
      level: game.exam.skillGate ? game.skill(game.exam.skillGate) : 3,
      branch: game.branch("zetsushin"),
      light: game.player.items.includes("led"),
      alreadySeen: game.spotSeen[game.exam.id]??[],
      onDone: game.finishExam,
      onCancel: game.cancelExam
    }), game.exam && examKind(game.exam) === "abdomen" && jsx(Abdomen, {
      caseDef: game.caseDef,
      level: game.exam.skillGate ? game.skill("fukushin") : 3,
      branch: game.branch("fukushin"),
      alreadySeen: game.spotSeen[game.exam.id]??[],
      onDone: game.finishExam,
      onCancel: game.cancelExam
    }), game.inspection && jsx(Inspection, {
      caseDef: game.caseDef,
      skillLevel: game.skill("shishin"),
      branch: game.branch("shishin"),
      loupe: game.player.items.includes("loupe"),
      alreadyFound: game.observed,
      onDone: game.finishInspection,
      onCancel: game.cancelInspection
    }), game.confirmLeave && jsx(LeavePrompt, {game}), game.pendingPoint && jsx(MethodPicker, { game }, game.nearby.length > 1 ? "near" : "method"),
    game.reviewPlan && jsx(ConfirmPlan, { game }),
    game.adjustmentStep === "show" && jsx(TreatmentShow, { game }),
    game.adjustmentStep === "choose" && jsx(Adjustment, { game }),
    jsxs("header", {
      inert: !!game.cutIn || game.confirmLeave || game.phase === "intro" || game.recordOpen || !!game.exam || !!game.inspection,
      className: "mt-2 shrink-0 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2",
      children: [jsxs("div", {
        className: "clinic-status flex items-center gap-2",
        children: [jsxs("button", {
          type: "button",
          ref: leaveButton,
          onClick: game.leave,
          disabled: game.treating || game.interrupted || !!game.cutIn,
          "aria-label": "診察をやめて拠点へ戻る",
          className: "rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1 text-sm font-bold",
          children: "← 拠点"
        }), jsxs("p", {
          className: "flex min-w-0 flex-1 items-baseline gap-1.5",
          children: [jsxs("span", {
            className: "font-game shrink-0 text-base font-bold whitespace-nowrap",
            children: [game.calendar.month, "月", Math.min(game.calendar.day, 30), "日"]
          }), jsx("span", {
            className: "min-w-0 truncate text-sm text-[var(--dim)]",
            children: game.tutorial ? "練習" : game.storyMode ? dayLabel(game.storyMode.day) + (game.storyMode.encounter > 1 ? "・再来院" : "") : `練習 ${game.caseDef.title}`
          })]
        }), jsx(Hearts, {
          hearts: game.hearts,
          lastLostIndex: game.lost,
          healIndex: game.healed
        }), jsx(Toggle, {
          kind: "sound",
          on: !game.muted,
          onToggle: game.onToggleMute,
          ariaLabel: "ゲーム音全体のオン・オフ",
          caption: "音"
        }), jsx(MusicSwitch, { music: props.music, muted: game.muted, onToggleMusic: props.onToggleMusic }), jsx(Toggle, {
          kind: "vibe",
          on: game.vibe,
          onToggle: game.onToggleVibe,
          ariaLabel: "振動のオン・オフ",
          caption: "振動"
        })]
      }), jsxs("div", {
        className: "mt-1.5 flex items-center gap-2 insight-anchor",
        children: [jsx(Spirit, {
          spirit: game.spirit,
          max: game.spiritLimit,
          flashKey: game.flashing ? game.flashKey : 0
        }), game.discovery && !game.discovery.modal && !game.cutIn && jsx(Discovery, { cue: game.discovery }, game.discovery.key),
        game.cost && jsxs("span", {
          className: "clue-pop shrink-0 rounded-full bg-[rgba(224,138,99,0.16)] px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-[var(--vermillion)]",
          role: "status",
          "aria-label": `精神力 ${game.cost.amount} 消費（${game.cost.label}）`,
          children: ["−", game.cost.amount, " ", game.cost.label]
        }, game.cost.key), jsxs("span", {
          className: "font-game shrink-0 text-xs font-bold whitespace-nowrap",
          "aria-label": `所持金 ${game.player.wallet.toLocaleString()}円`,
          children: ["所持金 ", game.player.wallet.toLocaleString(), "円"]
        })]
      }), jsx("nav", {
        "aria-label": "進行",
        "aria-description": "完了した段階を選ぶと戻れます",
        className: "turn-steps mt-1 flex items-center gap-1 text-xs whitespace-nowrap sm:text-sm",
        children: stages.filter(c => c.id !== "result").map((c, k) => jsxs("span", {
          className: "flex items-center gap-1",
          "data-passed": k < game.stageIndex,
          children: [k > 0 && jsx("span", {
            className: "text-[var(--dim)]",
            "aria-hidden": "true",
            children: "›"
          }), k < game.stageIndex && !game.accepted && !game.treating && !game.interrupted ? jsx("button", {
            type: "button",
            onClick: () => game.moveTo(c.id),
            "aria-label": `${c.label}へ戻る`,
            className: "min-h-0 px-0.5 py-0.5 font-normal text-[var(--dim)] underline decoration-dotted underline-offset-4",
            children: c.label
          }) : jsx("span", {
            "aria-current": c.id === game.phase ? "step" : undefined,
            className: k === game.stageIndex ? "font-bold text-[var(--gold)]" : "text-[var(--dim)]",
            children: c.label
          })]
        }, c.id))
      })]
    }), jsxs("div", {
      inert: !!game.cutIn || game.confirmLeave || game.phase === "intro" || game.recordOpen || !!game.exam || !!game.inspection,
      className: `workbench ${game.shake ? game.shake.size === "lg" ? "fx-shake-lg" : "fx-shake-sm" : ""}`,
      children: [game.phase === "treatment" ? jsx(PointMap, { game }) : jsxs("section", {
        "aria-label": "患者",
        className: "spotlight relative shrink-0 overflow-hidden rounded-[var(--radius)] border",
        children: [jsx(Scene, { month: game.calendar.month }),
          jsx("div", { className: "patient-stage",
            children: jsx(Portrait, {
              figure: game.caseDef.figure, tone: game.caseDef.face, mood: game.mood,
              view: "front", react: game.motion, still: game.phase === "exam",
              sex: game.caseDef.sex, bust: game.phase !== "exam",
              className: game.entered ? "figure-enter h-full w-auto" : "h-full w-auto",
            }),
          }),
          jsx("div", { className: "name-plate", children: [game.caseDef.name, " さん"] }),
          game.toast && jsx("p", { role: "status", className: "clue-pop toast-note", children: game.toast.text }, game.toast.key),
        ],
      }), jsxs("div", {
        className: "conversation",
        children: [game.phase !== "treatment" && jsx(Dialogue, {
          bubble: game.bubble,
          notification: game.toast,
          patientName: game.caseDef.name,
          collapsed: game.folded,
          onToggleCollapse: () => game.setFolded(c => !c)
        }), jsxs("section", {
          "aria-label": "コマンド",
          className: "mt-2 flex min-h-0 flex-1 flex-col rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]",
          children: [game.phase === "treatment" && game.toast && jsx("p", {
            role: "status",
            className: "treatment-cue",
            children: game.toast.text,
          }, game.toast.key), jsxs("div", {
            ref: game.choiceListRef,
            className: "choices",
            children: [game.phase === "interview" && game.storyMode && jsx(Mission, { visit: game.caseDef.visit, compact: true }),
              game.phase === "interview" && jsx("p", {
              className: "complaint",
              children: "主訴　" + game.caseDef.chiefComplaint
            }), game.phase !== "treatment" && game.tips[game.phase] && jsxs("div", {
              className: "instructions",
              children: [jsx("button", {
                type: "button",
                "aria-expanded": !game.dismissed[game.phase],
                onClick: () => game.dismiss(game.phase),
                children: game.dismissed[game.phase] ? "進め方 ＋" : "進め方 −"
              }), !game.dismissed[game.phase] && jsx("p", {
                children: game.tips[game.phase]
              })]
            }), game.phase === "intro" && jsx("div", {
              role: "group",
              "aria-label": "開始",
              className: "rise-in",
              children: jsx("p", {
                className: "text-sm font-bold text-[var(--dim)]",
                children: game.tutorial ? "院長が見ている。落ち着いて始めよう" : "患者さんが来た。問診から始めよう"
              })
            }), game.phase === "interview" && (game.caseDef.safetyCue ? jsx(SafetyDecision, {game}) : jsx(Interview, { game })),
            game.phase === "exam" && jsxs("div", {
              role: "group",
              "aria-label": "観察",
              className: "rise-in",
              children: [jsxs("p", {
                className: "text-sm font-bold",
                children: ["診る項目をボタンで選ぶ（あと ", jsx("span", {
                  className: "font-game text-2xl font-bold text-[var(--vermillion)]",
                  children: game.caseDef.examLimit - game.examined.length
                }), " つ）"]
              }), jsx("div", {
                className: "mt-2 grid grid-cols-2 gap-2",
                children: game.caseDef.exams.map(c => {
                  const k = game.examined.includes(c.id);
                  const _ = game.findingFor(c);
                  const U = game.costOf(c);
                  const B = game.paid.includes(c.id);
                  const te = B || game.tutorial || game.spirit >= U;
                  const He = examKind(c) === "visual";
                  return jsxs("button", {
                    type: "button",
                    "aria-pressed": k,
                    onClick: () => game.examine(c),
                    disabled: !k && (game.examined.length >= game.caseDef.examLimit || !te),
                    className: `exam-choice min-h-14 rounded-[var(--radius)] border px-3 py-2 text-left disabled:opacity-40 ${k ? "border-[var(--vermillion)] bg-[var(--surface-alt)]" : "border-[var(--border)]"}`,
                    children: [jsxs("span", {
                      className: "font-mincho text-base font-bold",
                      children: [jsx(ExamIcon, { kind: examKind(c) }), game.partialExams[c.id] ? "途中・再観察 " : k ? "✓ " : "", He ? "視診（カメラ）" : shortLabel(c.label)]
                    }), jsx("span", {
                      className: "mt-0.5 block text-sm font-normal",
                      children: k ? game.partialExams[c.id] ? (He ? `見つけた特徴 ${game.observed.length} 件・全体は未確認` : "一部確認済み・全体は未確認") : He ? `見つけた特徴 ${game.observed.length} 件` : shorten(_.finding) : He ? "カメラで顔から足元まで" : c.rhythm ? "波形と指先で感じる" : areaOf(c) === "head" ? "舌を大きくみる" : "腹を押して反応をみる"
                    }), jsx("span", {
                      className: `mt-0.5 block text-xs font-bold ${te ? "text-[var(--dim)]" : "text-[var(--vermillion)]"}`,
                      children: B ? (k && !game.partialExams[c.id] ? "精神力 消費済み・記録から外す" : "精神力 消費済み") : `精神力 -${U}${!te ? "（足りない）" : ""}`
                    })]
                  }, c.id);
                })
              })]
            }), game.phase === "pattern" && jsxs("div", {
              role: "group",
              "aria-label": "証立て",
              className: "rise-in",
              children: [!game.accepted && jsxs("details", {
                className: "hypothesis",
                children: [jsx("summary", {
                  children: game.hypothesis ? "仮説を確認" : game.caseDef.companion ? "主証の仮説を立てる（任意）" : "先に仮説を立てる（任意）"
                }), game.hypothesis ? jsxs("p", {
                  className: "text-sm font-bold",
                  children: ["仮説：", jsx("span", {
                    className: "font-mincho text-base text-[var(--vermillion)]",
                    children: game.hypothesis.pattern
                  }), jsxs("span", {
                    className: "ml-2 text-xs text-[var(--dim)]",
                    children: ["自信度 ", game.hypothesis.confidence === 3 ? "高" : game.hypothesis.confidence === 2 ? "中" : "低", " ― 当たれば +", confidenceBonus[game.hypothesis.confidence], "点"]
                  })]
                }) : jsxs(Fragment, {
                  children: [jsxs("p", {
                    className: "text-sm font-bold",
                    children: ["仮説宣言（任意）", jsx("span", {
                      className: "ml-1 text-xs font-normal text-[var(--dim)]",
                      children: "証を選ぶ前に「これだと思う証」を宣言すると、当たった時にボーナス"
                    })]
                  }), jsx("div", {
                    className: "mt-1.5 flex flex-wrap gap-1.5",
                    children: game.caseDef.patternOptions.map(c => jsx("button", {
                      type: "button",
                      "aria-pressed": game.prediction === c,
                      "aria-label": `仮説は${c}だと思う`,
                      onClick: () => {
                        vibrate();
                        game.setPrediction(c);
                      },
                      className: `min-h-10 rounded-full border px-3 py-1.5 font-mincho text-sm font-bold ${game.prediction === c ? "border-[var(--vermillion)] bg-[var(--vermillion)] text-white" : "border-[var(--border)]"}`,
                      children: c
                    }, c))
                  }), jsxs("div", {
                    className: "mt-1.5 flex flex-wrap items-center gap-1.5",
                    children: [jsx("span", {
                      className: "text-xs font-bold text-[var(--dim)]",
                      children: "自信度"
                    }), [1, 2, 3].map(c => jsxs("button", {
                      type: "button",
                      "aria-pressed": game.confidence === c,
                      onClick: () => {
                        vibrate();
                        game.setConfidence(c);
                      },
                      className: `min-h-9 rounded-full border px-3 py-1 text-sm font-bold ${game.confidence === c ? "border-[var(--gold)] bg-[var(--gold)] text-[#2a2113]" : "border-[var(--border)]"}`,
                      children: [c === 1 ? "低" : c === 2 ? "中" : "高", "（+", confidenceBonus[c], "点）"]
                    }, c)), jsx("button", {
                      type: "button",
                      disabled: !game.prediction,
                      onClick: () => {
                        game.setHypothesis({
                          pattern: game.prediction,
                          confidence: game.confidence
                        });
                      },
                      className: "min-h-9 rounded-full bg-[var(--accent)] px-4 py-1 text-sm font-bold text-[var(--on-accent)] disabled:opacity-40",
                      children: "仮説を宣言する"
                    })]
                  })]
                })]
              }), !game.accepted && game.clues.length < 2 && jsxs("div", {
                className: "more-clues",
                children: [jsx("p", {
                  children: "根拠に使える所見があと" + (2 - game.clues.length) + "個必要です。問診や観察を追加するか、カルテを読み直しましょう。"
                }), jsx("button", {
                  type: "button",
                  onClick: () => game.moveTo("interview"),
                  children: "問診へ戻る"
                }), jsx("button", {
                  type: "button",
                  onClick: () => game.moveTo("exam"),
                  children: "観察へ戻る"
                })]
              }), jsx(Candidates, { game }), jsxs("div", {
                className: "mt-2.5",
                children: [jsx("button", {
                  type: "button",
                  "aria-expanded": game.showMap,
                  onClick: () => {
                    vibrate();
                    playOpen();
                    game.setShowMap(c => !c);
                  },
                  className: "min-h-10 rounded-full border border-[var(--gold)] px-3.5 py-1.5 text-sm font-bold text-[var(--gold)]",
                  children: game.showMap ? "重なりマップを閉じる" : game.selfJudge ? "任意のヒント：重なりマップ" : "重なりマップを見る"
                }), game.showMap && jsxs("div", {
                  role:"region", "aria-label":"所見と証の重なり表（横にスクロールできます）", tabIndex:0,
                  className: "overlap-scroll record-in mt-2 overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-alt)] p-2.5",
                  children: [jsx("p", {
                    className: "text-xs leading-relaxed font-bold text-[var(--dim)]",
                    children: "カルテの所見が、どの証にどう重なるかの目安。候補を消すものではない ― 最後は自分の判断で。"
                  }), game.clues.length === 0 ? jsx("p", {
                    className: "mt-1.5 text-sm",
                    children: "まだ重ねられる所見がない。問診・観察で集めよう。"
                  }) : jsxs("table", {
                    className: "mt-2 w-full border-collapse text-center",
                    children: [jsx("thead", {
                      children: jsxs("tr", {
                        children: [jsx("th", {
                          className: "px-1 py-1 text-left text-xs font-bold text-[var(--dim)]",
                          children: "所見"
                        }), game.caseDef.patternOptions.map(c => jsx("th", {
                          className: `px-1 py-1 font-mincho text-sm font-bold ${c === game.candidate ? "text-[var(--gold)]" : c === game.slots.other ? "companion-column" : ""}`,
                          children: c
                        }, c))]
                      })
                    }), jsxs("tbody", {
                      children: [game.clues.map(c => jsxs("tr", {
                        className: "border-t border-[var(--border)]",
                        children: [jsx("th", {
                          className: "max-w-28 px-1 py-1.5 text-left text-xs font-bold break-words",
                          children: c.title
                        }), game.caseDef.patternOptions.map(k => jsx("td", {
                          className: "px-1 py-1.5",
                          children: c.supports.includes(k) ? jsx("span", {
                            className: "inline-block h-3 w-3 rounded-full bg-[var(--gold)]",
                            role: "img",
                            "aria-label": "重なる"
                          }) : jsx("span", {
                            className: "text-[var(--dim)]",
                            "aria-hidden": "true",
                            children: "・"
                          })
                        }, k))]
                      }, c.id)), jsxs("tr", {
                        className: "border-t-2 border-[var(--gold)]",
                        children: [jsx("th", {
                          className: "px-1 py-1.5 text-left text-xs font-bold",
                          children: "重なりの数"
                        }), game.caseDef.patternOptions.map(c => jsx("td", {
                          className: "font-game px-1 py-1.5 text-base font-bold",
                          children: game.clues.filter(k => k.supports.includes(c)).length
                        }, c))]
                      })]
                    })]
                  })]
                })]
              }), jsx(Evidence, { game }), game.wrong.length > 0 && jsxs("p", {
                className: "mt-2 text-sm font-bold text-[var(--vermillion)]",
                children: ["外した証：", game.wrong.join("、")]
              }), game.candidate && !game.accepted && game.caseDef.confirmLines && jsxs("div", {
                className: "mt-2.5",
                children: [jsx("button", {
                  type: "button",
                  disabled: game.confirmed || !game.canSubmit,
                  onClick: game.confirmProposal,
                  "aria-label": "最後の確認：選んだ証を患者に確かめる",
                  className: "min-h-11 rounded-full border-2 border-[var(--gold)] px-4 py-2 text-sm font-bold disabled:opacity-40",
                  children: game.confirmed ? "最後の確認は使った" : !game.canSubmit ? "証と根拠をそろえると確認できます" : "最後の確認：今の見立てを患者に確かめる（1回だけ）"
                }), game.confirmed && game.confirmation && jsx("p", {
                  className: "mt-1 text-xs font-bold text-[var(--dim)]",
                  children: (game.confirmedScope === "current" ? "確認した見立て：" : "以前の見立てへの反応（現在の選択は未確認）：") + (game.confirmation === "match" ? "本人の言葉と噛み合う手応えがあった" : game.confirmation === "near" ? "一部は一致する反応だった" : "本人の話との違いがある反応だった")
                })]
              }), (game.shortages >= 1 || game.clues.length < 2) && !game.accepted && !game.tutorial && jsx("button", {
                type: "button",
                onClick: game.endPattern,
                className: "mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-bold",
                children: "今日はここまで（結果へ）"
              })]
            }), game.phase === "treatment" && jsx(PointPlan, { game })]
          }), game.phase === "interview" && game.cue && jsx(FollowupChance, { game }), jsxs("div", {
            className: "consultation-footer",
            children: [jsx("div", {
              className: "flex shrink-0 gap-1",
              role: "group",
              "aria-label": "記録（カルテ・会話ログ）",
              children: [{
                id: "chart",
                label: "カルテ",
                sub: `所見 ${game.clueCount}`
              }, {
                id: "log",
                label: "会話ログ",
                sub: ""
              }].map(c => jsxs("button", {
                type: "button",
                onClick: event => {
                  recordTrigger.current = event.currentTarget;
                  vibrate();
                  playOpen();
                  game.setRecordTab(c.id);
                  game.setRecordOpen(true);
                },
                "aria-label": `${c.label}を開く`,
                className: "rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface-alt)] px-2 py-2 font-mincho text-sm font-bold whitespace-nowrap",
                children: [c.label, c.sub && jsx("span", {
                  className: "block text-[11px] font-bold text-[var(--dim)]",
                  children: c.sub
                })]
              }, c.id))
            }), jsxs("div", {
              className: "flex min-w-0 flex-1 items-stretch",
              children: [game.phase === "intro" && jsx("span", {
                className: "flex w-full items-center justify-center rounded-[var(--radius)] bg-[var(--surface-alt)] px-4 py-3 font-mincho text-lg font-bold text-[var(--dim)]",
                children: "診察開始…"
              }), game.phase === "interview" && jsx("button", {
                type: "button",
                disabled: game.asked.length === 0 || !!game.caseDef.safetyCue,
                onClick: () => game.moveTo("exam"),
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-mincho text-lg font-bold text-[var(--on-accent)] disabled:opacity-40",
                children: game.caseDef.safetyCue ? "安全確認を優先" : game.asked.length ? "観察へ →" : "質問を1つ選ぶ"
              }), game.phase === "exam" && jsx("button", {
                type: "button",
                disabled: game.examined.length === 0,
                onClick: () => game.moveTo("pattern"),
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-mincho text-lg font-bold text-[var(--on-accent)] disabled:opacity-40",
                children: game.examined.length ? "証立てへ →" : "観察を1つ終える"
              }), game.phase === "pattern" && (game.accepted ? jsx("button", {
                type: "button",
                onClick: () => game.moveTo("treatment"),
                className: "w-full rounded-[var(--radius)] bg-[var(--vermillion)] px-4 py-3 font-mincho text-lg font-bold text-white",
                children: "施術へ →"
              }) : jsx("button", {
                type: "button",
                disabled: !game.canSubmit,
                onClick: game.submit,
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--vermillion)] px-4 py-3 font-mincho text-lg font-bold text-white disabled:opacity-40",
                children: game.clues.length < 2 ? "所見をあと" + (2 - game.clues.length) + "個集める"
                  : !game.candidate ? game.caseDef.companion ? "① 主証を選ぶ" : "① まず証を選ぶ"
                  : game.caseDef.companion && !game.slots.other ? "① 兼証を選ぶ"
                  : game.evidence.length < 2 ? `② 根拠をあと${2 - game.evidence.length}個選ぶ` : "見立てを決める"
              })), game.phase === "treatment" && jsx("button", {
                type: "button",
                disabled: game.chosen.length < 3 || game.treating || !!game.pendingPoint,
                onClick: () => game.setReviewPlan(true),
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--vermillion)] px-4 py-3 font-mincho text-lg font-bold text-white disabled:opacity-40",
                children: game.treating ? game.adjustmentStep === "choose" ? "振り返り" : "施術中…" : game.pendingPoint ? "鍼か灸を選ぶ" : game.chosen.length < 3 ? "あと" + (3 - game.chosen.length) + "点選ぶ" : game.techniqueResult.ready ? "奥義発動可・配穴を確認" : "配穴を確認する"
              })]
            })]
          })]
        })]
      })]
    }, game.shake?.id ?? 0), game.recordOpen && jsx("dialog", {
      ref: recordDialog,
      className: "fixed inset-0 z-50 flex items-end justify-center bg-[rgba(5,8,12,0.62)] sm:items-center",
      style: {margin:0, width:"100%", maxWidth:"none", height:"100%", maxHeight:"none", padding:0, border:0, color:"inherit"},
      role: "dialog",
      onCancel: event => { event.preventDefault(); event.stopPropagation(); game.setRecordOpen(false); },
      "aria-modal": "true",
      "aria-label": "記録（カルテと会話ログ）",
      onClick: c => {
        if (c.target === c.currentTarget) game.setRecordOpen(false);
      },
      children: jsxs("div", {
        className: "record-in flex max-h-[82dvh] w-full max-w-2xl flex-col rounded-t-2xl border-2 border-[var(--gold)] bg-[#10161d] shadow-2xl sm:rounded-2xl",
        children: [jsxs("div", {
          className: "flex items-center gap-2 border-b border-[var(--border)] px-4 py-3",
          children: [jsx("p", {
            className: "font-mincho text-lg font-bold",
            children: "記録"
          }), jsxs("p", {
            className: "min-w-0 flex-1 truncate text-xs text-[var(--dim)]",
            children: [game.caseDef.name, "（", game.caseDef.nameReading, "）｜", game.caseDef.patient]
          }), jsx("button", {
            type: "button",
            onClick: () => {
              vibrate();
              game.setRecordOpen(false);
            },
            "aria-label": "記録を閉じる",
            className: "rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-1.5 text-sm font-bold",
            children: "閉じる ✕"
          })]
        }), game.referral && jsxs("p", {
          className: "border-b border-[var(--border)] px-4 py-1.5 text-xs font-bold text-[var(--gold)]",
          children: ["紹介：", game.referral.fromName, "さんの紹介で来院"]
        }), game.reception && jsx("p", {
          className: "border-b border-[var(--border)] px-4 py-1.5 text-xs font-bold text-[var(--gold)]",
          children: game.reception
        }), game.substitute && jsxs("p", {
          className: "border-b border-[var(--border)] px-4 py-1.5 text-xs font-bold text-[var(--vermillion)]",
          children: ["代診：今日は", director.name, "（院長）の代診"]
        }), jsx("div", {
          className: "flex gap-1 px-3 pt-2",
          role: "tablist",
          "aria-label": "記録の種類",
          children: [{
            id: "chart",
            label: "カルテ"
          }, {
            id: "log",
            label: "会話ログ"
          }].map(c => jsx("button", {
            type: "button",
            role: "tab",
            "aria-selected": game.recordTab === c.id,
            onClick: () => {
              vibrate();
              game.setRecordTab(c.id);
            },
            className: `flex-1 rounded-t-lg px-2 py-2 text-base font-bold ${game.recordTab === c.id ? "bg-[var(--surface-alt)]" : "text-[var(--dim)]"}`,
            children: c.label
          }, c.id))
        }), jsxs("div", {
          className: "min-h-0 flex-1 overflow-y-auto bg-[var(--surface-alt)] p-3 pb-safe",
          children: [game.recordTab === "log" && jsxs("div", {
            role: "group",
            "aria-label": "会話ログ",
            className: "grid gap-1.5",
            children: [game.log.map(c => jsxs("div", {
              className: "rounded-[var(--radius)] bg-[var(--surface)] px-3 py-2",
              children: [jsx("p", {
                className: `text-xs font-bold ${c.who === "director" ? "text-[var(--vermillion)]" : "text-[var(--gold)]"}`,
                children: c.who === "director" ? `${director.name}（院長）` : game.caseDef.name
              }), jsx("p", {
                className: `mt-0.5 text-sm leading-relaxed ${c.angry ? "font-bold text-[#ff7a66]" : ""}`,
                children: c.text
              })]
            }, c.key)), jsx("p", {
              className: "text-xs text-[var(--dim)]",
              children: "セリフウィンドウを畳んでも、発言はここで時系列に読み返せる。"
            })]
          }), game.recordTab === "chart" && jsxs("div", {
            role: "group",
            "aria-label": "カルテ",
            className: "grid gap-4",
            children: [game.storyMode && jsx(Mission, { visit: game.caseDef.visit }),
              game.caseDef.visit?.previous && jsx(VisitHistory, { visit: game.caseDef.visit }),
              jsxs("section", {
              "aria-label": "来院時の様子",
              children: [jsx("h3", {
                className: "text-sm font-bold text-[var(--gold)]",
                children: "来院時の様子"
              }), jsx("div", {
                className: "mt-1.5 grid gap-1.5",
                children: game.caseDef.surfaceClues.map(c => jsxs("p", {
                  className: "rounded-[var(--radius)] bg-[var(--surface)] px-3 py-2 text-sm leading-relaxed",
                  children: [jsxs("span", {
                    className: "font-bold",
                    children: [c.title, "："]
                  }), c.body]
                }, c.title))
              })]
            }), jsxs("section", {
              "aria-label": "問診の所見",
              children: [jsx("h3", {
                className: "text-sm font-bold text-[var(--gold)]",
                children: "問診の所見"
              }), jsxs("div", {
                className: "mt-1.5 grid gap-1.5",
                children: [game.answers.filter(c => c.relevance !== "low").length === 0 && game.followupClues.filter(c => c.relevance !== "low").length === 0 && jsx("p", {
                  className: "text-sm text-[var(--dim)]",
                  children: "まだ所見になる返答はない"
                }), game.answers.filter(c => c.relevance !== "low").map(c => {
                  const k = `q:${c.id}`;
                  const _ = game.detail === k;
                  return jsxs("button", {
                    type: "button",
                    "aria-expanded": _,
                    onClick: () => {
                      vibrate();
                      game.setDetail(_ ? null : k);
                    },
                    className: `rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-left ${_ ? "outline-2 outline-[var(--accent)]" : ""}`,
                    children: [jsx("span", {
                      className: "text-sm font-bold",
                      children: shortLabel(c.label)
                    }), _ && jsx("span", {
                      className: "mt-1 block text-base leading-relaxed font-normal",
                      children: c.answer
                    })]
                  }, k);
                }), game.followupClues.filter(c => c.relevance !== "low").map(c => {
                  const k = game.detail === c.id;
                  return jsxs("button", {
                    type: "button",
                    "aria-expanded": k,
                    onClick: () => {
                      vibrate();
                      game.setDetail(k ? null : c.id);
                    },
                    className: `rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] px-3 py-2.5 text-left ${k ? "outline-2 outline-[var(--accent)]" : ""}`,
                    children: [jsx("span", {
                      className: "text-sm font-bold",
                      children: c.title
                    }), k && jsx("span", {
                      className: "mt-1 block text-base leading-relaxed font-normal",
                      children: c.answer
                    })]
                  }, c.id);
                })]
              })]
            }), jsxs("section", {
              "aria-label": "四診の所見",
              children: [jsx("h3", {
                className: "text-sm font-bold text-[var(--gold)]",
                children: "四診の所見"
              }), jsxs("div", {
                className: "mt-1.5 grid gap-1.5",
                children: [game.findings.filter(c => c.relevance !== "low" || game.partialExams[c.id]).length === 0 && jsx("p", {
                  className: "text-sm text-[var(--dim)]",
                  children: "まだ四診の所見はない"
                }), game.findings.filter(c => c.relevance !== "low" || game.partialExams[c.id]).map(c => {
                  const k = `e:${c.id}`;
                  const _ = game.detail === k;
                  const B = examKind(c) === "visual" ? visualClues(game.caseDef).filter(te => game.observed.includes(te.id)).map(te => te.label) : [];
                  return jsxs("button", {
                    type: "button",
                    "aria-expanded": _,
                    onClick: () => {
                      vibrate();
                      game.setDetail(_ ? null : k);
                    },
                    className: `rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-left ${_ ? "outline-2 outline-[var(--accent)]" : ""}`,
                    children: [jsx("span", {
                      className: "text-sm font-bold",
                      children: shortLabel(c.label)
                    }), _ && jsxs("span", {
                      className: "mt-1 block text-base leading-relaxed font-normal",
                      children: [c.finding, B.length > 0 && jsxs("span", {
                        className: "mt-1 block",
                        children: ["見つけた特徴：", B.join("／")]
                      })]
                    })]
                  }, k);
                })]
              })]
            }), jsxs("section", {
              "aria-label": "カルテ（背景）",
              children: [jsx("h3", {
                className: "text-sm font-bold text-[var(--gold)]",
                children: "カルテ（背景）"
              }), jsx("div", {
                className: "mt-1.5 grid gap-1.5 sm:grid-cols-2",
                children: game.caseDef.chart.map(c => {
                  const k = game.viewed.includes(c.id);
                  return jsxs("button", {
                    type: "button",
                    "aria-expanded": k,
                    onClick: () => game.readChart(c),
                    className: "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-left",
                    children: [jsxs("span", {
                      className: "text-sm font-bold",
                      children: [c.label, !k && jsx("span", {
                        className: "ml-2 font-normal text-[var(--dim)]",
                        children: "タップで読む"
                      })]
                    }), k && jsx("span", {
                      className: "mt-0.5 block text-sm font-normal",
                      children: c.detail
                    })]
                  }, c.id);
                })
              })]
            })]
          })]
        })]
      })
    })]
  });
}
