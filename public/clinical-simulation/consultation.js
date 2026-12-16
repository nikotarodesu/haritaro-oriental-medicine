// This standalone player uses the JSX runtime from the original game bundle.
import { useQueryClient, useEffect, startMusic, stopMusic, useState, useRef, messageId, maxSpirit, skillLevel, skillBranch, reputationFor, hasSubstituted, shortLabel, skills, store, interludes, unlocked, pointScore, orderScore, adjustmentBonus, confidenceBonus, useMutation, levelFor, markSubstitution, actionCost, examCost, minimumSpirit, playLow, vibrate, playMiss, playClue, playSelect, playBonus, examKind, visualClues, playOpen, patternBase, playCorrect, unlockLevel, playBell, hitRadius, stages, labelOffsets, jsxs, jsx, Skills, Reaction, CutIn, Intro, Pulse, Tongue, Abdomen, Inspection, Hearts, Toggle, Spirit, Scene, Portrait, zooms, Fragment, meridians, shorten, areaOf, director } from "./engine.js";
import { Report } from "./report.js";
import { Dialogue } from "./dialogue.js";
function useConsultation({
  caseDef,
  player,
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
  // Awarding XP can unlock points. Grade this visit against the options available at its start.
  const [level] = useState(currentLevel);
  const visitedRef = useRef(new Set(["interview"]));
  const [tutorialReplay] = useState(alreadyFinished);
  const choiceListRef = useRef(null);
  const methodPanelRef = useRef(null);
  const adjustmentPanelRef = useRef(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const tips = {
    interview: "まず1つ質問します。「深掘り」では質問回数を使わずに聞き返せます。",
    exam: "項目を選び、観察を1つ終えたら次に進めます。記録はカルテで読み返せます。",
    pattern: "証を1つ選び、根拠にする所見を2〜3個選びます。足りないときは上の「問診」「観察」から戻れます。",
    treatment: "図か一覧でツボを選び、鍼か灸を選択します。選んだ名前を押すと取り消せます。"
  };
  useEffect(() => {
    startMusic();
    return () => stopMusic();
  }, []);
  const [phase, setPhase] = useState("intro");
  const dayRecordedRef = useRef(false);
  const [recordTab, setRecordTab] = useState("chart");
  const [recordOpen, setRecordOpen] = useState(false);
  const [asked, setAsked] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [cue, setCue] = useState(null);
  const [timed, setTimed] = useState([]);
  const [hypothesis, setHypothesis] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [adjustmentStep, setAdjustmentStep] = useState("none");
  const [adjustment, setAdjustment] = useState(null);
  const [skippedAdjustment, setSkippedAdjustment] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const referredRef = useRef(false);
  const [examined, setExamined] = useState([]);
  const [candidate, selectCandidate] = useState(null);
  const [wrong, setWrong] = useState([]);
  const [accepted, setAccepted] = useState(null);
  const [patternScore, setPatternScore] = useState(0);
  const [chosen, setChosen] = useState([]);
  const [methods, setMethods] = useState({});
  const [pendingPoint, setPendingPoint] = useState(null);
  const [treating, setTreating] = useState(false);
  const [view, setView] = useState("front");
  const [target, setTarget] = useState(null);
  const [toast, notify] = useState(null);
  const toastKey = toast?.key ?? null;
  useEffect(() => {
    if (toastKey === null) return;
    const c = setTimeout(() => notify(null), 3400);
    return () => clearTimeout(c);
  }, [toastKey]);
  const [bubble, setBubble] = useState({
    key: 0,
    who: "patient",
    text: `「${caseDef.chiefComplaint}」`
  });
  const [log, setLog] = useState(() => [{
    key: 0,
    who: "patient",
    text: `「${caseDef.chiefComplaint}」`
  }]);
  const [folded, setFolded] = useState(false);
  const [motion, setMotion] = useState(null);
  const [zoom, setZoom] = useState(null);
  const [cutIn, setCutIn] = useState(null);
  const [emotion, setEmotion] = useState(null);
  const reactionCountRef = useRef(0);
  const react = (c, k = false) => {
    if (!k && reactionCountRef.current >= 3) return;
    reactionCountRef.current += 1;
    setEmotion({
      id: messageId(),
      emotion: c
    });
  };
  const reactionKey = emotion?.id ?? null;
  useEffect(() => {
    if (reactionKey === null) return;
    const c = setTimeout(() => setEmotion(null), 2100);
    return () => clearTimeout(c);
  }, [reactionKey]);
  const [shake, setShake] = useState(null);
  const [shortages, setShortages] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  const [hearts, setHearts] = useState(3);
  const [losses, setLosses] = useState([]);
  const [lost, setLost] = useState(null);
  const [healed, setHealed] = useState(null);
  const [recovered, setRecovered] = useState(false);
  const [interrupted, setInterrupted] = useState(false);
  const [flash, setFlash] = useState(0);
  const [evaded, setEvaded] = useState([]);
  const warningsRef = useRef(0);
  const [badPoints, setBadPoints] = useState([]);
  const [shaken, setShaken] = useState(false);
  const heartsRef = useRef(3);
  const [grades, setGrades] = useState({});
  const [exam, setExam] = useState(null);
  const [spirit, setSpirit] = useState(maxSpirit);
  const spiritRef = useRef(maxSpirit);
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
  const helpedRef = useRef(false);
  const [paid, setPaid] = useState([]);
  const [inspection, setInspection] = useState(null);
  const [observed, setObserved] = useState([]);
  const [viewed, setViewed] = useState([]);
  const [found, setFound] = useState([]);
  const [detail, setDetail] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [xp, setXp] = useState(null);
  const [repDelta, setRepDelta] = useState(null);
  const [celebration, setCelebration] = useState(null);
  const [levelUp, setLevelUp] = useState(null);
  const [afterLevel, setAfterLevel] = useState(null);
  const recordedRef = useRef(false);
  const rewardedRef = useRef(false);
  const startingLevelRef = useRef(level);
  const levels = player.skillLevels;
  const skill = c => skillLevel(levels, c);
  const branch = c => skillBranch(player.skillBranches, c);
  const reputation = reputationFor(player.reputation);
  const famous = !!caseDef.strictDecisive && reputation.index >= 2;
  const [firstSubstitution] = useState(() => !hasSubstituted());
  const substitute = !!storyMode && !tutorial && firstSubstitution && (reputation.index >= 2 || storyMode.day >= 5);
  const reception = reputation.index >= 2 && caseDef.difficulty >= 3 ? "受付メモ：評判を聞いて来院 ― 他院で良くならなかった難症例" : reputation.index >= 1 ? "受付メモ：近所の噂を聞いて来院" : null;
  const limit = caseDef.questionLimit;
  const questionFor = c => {
    const k = !!c.requiresSkill && skill("monshin") < 3 && !famous;
    return {
      ...c,
      answer: k ? c.evasiveAnswer ?? c.answer : c.answer,
      relevance: k ? "low" : c.relevance,
      locked: k
    };
  };
  const findingFor = c => {
    const _ = !(!c.skillGate || skill(c.skillGate) >= 1 || grades[c.id] === "full");
    const U = _ ? c.vagueFinding ?? c.finding : c.finding + (c.skillBonus && skill("myakushin") >= 2 ? c.skillBonus : "");
    return {
      ...c,
      finding: U,
      relevance: _ ? "low" : c.relevance,
      locked: _
    };
  };
  const answers = caseDef.questions.filter(c => asked.includes(c.id)).map(questionFor);
  const findings = caseDef.exams.filter(c => examined.includes(c.id)).map(findingFor);
  const followupClues = caseDef.questions.filter(c => followups.includes(c.id) && c.press).flatMap(c => {
    const k = {
      id: `press:${c.id}`,
      title: `深掘り：${shortLabel(c.label)}`,
      relevance: c.press.relevance,
      answer: c.press.answer,
      hidden: c.press.hidden === true,
      supports: undefined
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
  const decisiveCount = collected.filter(c => c.relevance === "key" && caseDef.hiddenIds.includes(c.id) && !c.locked).length + chartClues.length + followupClues.filter(c => c.relevance === "key").length;
  const required = caseDef.decisiveNeed ?? 3;
  const shortage = decisiveCount < required;
  const missingSkills = (() => {
    const c = [];
    for (let k of caseDef.questions) if (k.requiresSkill && skill("monshin") < 3 && !famous) c.push("問診Lv.3（深掘り質問）");
    for (let k of caseDef.exams) if (k.skillGate && skill(k.skillGate) < 1 && grades[k.id] !== "full") c.push(`${skills[k.skillGate]?.name ?? "診察"}Lv.1`);
    return [...new Set(c)];
  })();
  const supports = c => c.supports ?? (c.relevance === "key" ? [caseDef.correctPattern, ...Object.keys(caseDef.nearMiss)] : [caseDef.correctPattern]);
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
    supports: [caseDef.correctPattern]
  }))];
  const strength = evidence.length === 0 ? 0 : evidence.reduce((c, k) => {
    const _ = clues.find(U => U.id === k);
    if (!_) return c;
    return c + (_.relevance === "key" ? 1 : _.relevance === "useful" ? 0.5 : 0);
  }, 0) / evidence.length;
  const mood = phase === "result" ? "neutral" : motion === "bounce" ? "joy" : accepted ? "joy" : phase === "pattern" && wrong.length > 0 ? "angry" : keyCount >= 3 ? "relieved" : keyCount >= 1 ? "hopeful" : "worried";
  const reactedRef = useRef(false);
  const [daysPassed] = useState(() => 2 + Math.floor(Math.random() * 3));
  const advancedRef = useRef(false);
  const [passage, setPassage] = useState(null);
  const eventLine = interludes[(caseDef.no + daysPassed) % interludes.length] ?? "";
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
    const c = pointScore(accessibleCase, selections);
    if (!needleBoost && !moxaBoost) return c;
    const k = {
      ...accessibleCase,
      points: accessibleCase.points.map(_ => _.name === needleBoost || _.name === moxaBoost ? {
        ..._,
        effectiveness: 2
      } : _)
    };
    return pointScore(k, selections);
  })();
  const heartBonus = hearts * 5;
  const bedBonus = player.items.includes("bed") && accepted ? 5 : 0;
  const order = orderScore(accessibleCase, chosen);
  const feelBonus = adjustment?.best ? adjustmentBonus : 0;
  const hypothesisBonus = hypothesis && accepted && hypothesis.pattern === accepted ? confidenceBonus[hypothesis.confidence] ?? 0 : 0;
  const total = Math.min(100, patternScore + pointsScore + heartBonus + bedBonus + order.bonus + feelBonus + hypothesisBonus);
  const save = useMutation({
    mutationFn: async () => await store.saveResult({
      caseId: caseDef.id,
      patternChosen: accepted ?? "",
      patternCorrect: wrong.length === 0,
      patternScore,
      pointScore: pointsScore,
      totalScore: total,
      selectedPoints: chosen,
      questionsAsked: asked.length
    }),
    onError: () => {},
    onSettled: () => queries.invalidateQueries({
      queryKey: ["progress"]
    })
  });
  const outcome = phase !== "result" || !storyMode ? null : interrupted ? "interrupted" : gaveUp ? "gaveup" : total >= 60 ? "cleared" : "struggled";
  const [finishError, setFinishError] = useState(false);
  const finish = useMutation({
    mutationFn: async () => await store.finishTutorial({}),
    onError: () => setFinishError(true),
    onSuccess: () => setFinishError(false),
    onSettled: () => queries.invalidateQueries({
      queryKey: ["story"]
    })
  });
  const awardXp = useMutation({
    mutationFn: async c => await store.awardXp({
      amount: c
    }),
    onError: () => {},
    onSuccess: c => {
      const k = levelFor(c.xp);
      if (k > startingLevelRef.current) setLevelUp(k);
    },
    onSettled: () => queries.invalidateQueries({
      queryKey: ["player"]
    })
  });
  const awardRep = useMutation({
    mutationFn: async c => await store.awardReputation({
      delta: c
    }),
    onError: () => {},
    onSettled: () => queries.invalidateQueries({
      queryKey: ["player"]
    })
  });
  // Each effect records its part of the result once, even as the query cache updates.
  useEffect(() => {
    if (phase !== "result" || reactedRef.current) return;
    reactedRef.current = true;
    if (interrupted) react("anxiety", true);else if (total >= 60) react(caseDef.id === "case-2-jinkyo" ? "shy" : "joy", true);
  });
  useEffect(() => {
    if (phase !== "result" || advancedRef.current) return;
    advancedRef.current = true;
    if (tutorial) return;
    const c = daysPassed;
    store.advanceCalendar({
      days: c,
      score: total
    }).then(k => setPassage({
      days: c,
      month: k.month,
      day: k.day,
      pendingPayday: k.pendingPayday
    })).catch(() => {}).finally(() => queries.invalidateQueries({
      queryKey: ["story"]
    }));
  });
  useEffect(() => {
    if (phase !== "result" || recordedRef.current || !accepted || interrupted) return;
    recordedRef.current = true;
    save.mutate();
    if (tutorial && !tutorialReplay) finish.mutate();
  });
  useEffect(() => {
    if (phase !== "result" || !storyMode || !outcome || dayRecordedRef.current) return;
    dayRecordedRef.current = true;
    store.completeDay({
      caseId: caseDef.id,
      encounter: storyMode.encounter,
      result: outcome,
      score: total
    }).catch(() => {}).finally(() => queries.invalidateQueries({
      queryKey: ["story"]
    }));
  });
  useEffect(() => {
    if (phase !== "result" || rewardedRef.current) return;
    rewardedRef.current = true;
    if (substitute) markSubstitution();
    const c = Object.values(grades).filter(He => He === "full").length > 0 && findings.some(He => He.rhythm && !He.locked) ? 5 : 0;
    const k = gaveUp || interrupted ? {
      base: 15,
      hidden: decisiveCount * 8,
      pattern: 0,
      points: 0,
      pulse: c
    } : {
      base: total >= 60 ? 60 : 25,
      hidden: decisiveCount * 8,
      pattern: wrong.length === 0 ? strength >= 0.99 ? 20 : 10 : 0,
      points: Math.round(pointsScore / 2),
      pulse: c
    };
    const _ = k.base + k.hidden + k.pattern + k.points + k.pulse;
    const U = player.items.includes("book") ? Math.round(_ * 0.1) : 0;
    const B = tutorial ? Math.round((_ + U) * 0.5) : _ + U;
    setXp({
      ...k,
      book: U,
      total: B
    });
    const te = (gaveUp || interrupted ? 0 : total >= 75 ? 15 : total >= 60 ? 10 : total >= 40 ? 3 : -5) + (substitute && total >= 60 ? 5 : 0);
    setRepDelta(te);
    awardXp.mutate(B);
    if (te !== 0) awardRep.mutate(te);
  }, [phase, awardRep, awardXp, decisiveCount, findings, gaveUp, grades, interrupted, player.items,
    pointsScore, strength, substitute, total, tutorial, wrong.length]);
  const leave = () => {
    if (treating || interrupted || cutIn) return;
    if (asked.length || examined.length || viewed.length) setConfirmLeave(true);else onExit();
  };
  const costOf = c => actionCost + examCost(c, levels);
  const payForExam = c => {
    if (paid.includes(c.id)) return true;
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
      setPaid(U => [...U, c.id]);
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
    setPaid(_ => [..._, c.id]);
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
    interview: "まずは、患者さんがどんなときに困っているか聞いてみよう。",
    exam: "問診で気になったことを、観察で確かめよう。",
    pattern: "どの所見が決め手かな。根拠を2つ以上選んでみよう。",
    treatment: "見立てに合わせて、ツボを3〜5点選んでみよう。"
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
  const showCutIn = (c, k, _, U) => {
    afterCutInRef.current = U ?? null;
    setCutIn({
      id: messageId(),
      kind: c,
      title: k,
      sub: _
    });
  };
  const finishCutIn = c => {
    setCutIn(null);
    const k = afterCutInRef.current;
    afterCutInRef.current = null;
    k?.();
    if (c === "correct") {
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
      setTimeout(() => setPhase("result"), 1300);
    }
  };
  const recover = () => {
    if (recovered || heartsRef.current >= 3 || heartsRef.current <= 0) return;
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
      showCutIn("hidden", "隠れた症状！", "", () => say("patient", te, _));
    } else {
      const U = caseDef.examHitLines[hiddenCount % caseDef.examHitLines.length] ?? caseDef.examHitLines[0] ?? "";
      const B = U ? `「${U}」${c}` : c;
      showCutIn("hidden", "隠れた症状！", "", () => patientSays(B));
    }
    recover();
  };
  const ask = c => {
    if (asked.includes(c.id) || asked.length >= limit) return;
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
      react("angry");
      showCutIn("wrong", "動揺…！", "");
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
        react("angry");
        loseHeart("避けていた話題を蒸し返して動揺した");
      }
    } else if (caseDef.hiddenIds.includes(c.id)) reveal(k.answer, "question", _);else if (c.relevance === "key" || c.relevance === "useful") playSelect();
    if (c.press && c.press.cue && !k.locked) if (heartsRef.current >= 3) {
      setCue(c.id);
      notify({
        key: messageId(),
        kind: "useful",
        text: `合図：${c.press.cue} ― いま深掘りすると踏み込めそうだ`
      });
    } else notify({
      key: messageId(),
      kind: "low",
      text: "患者が警戒していて、表情の合図が読めない…"
    });
  };
  const followupLimit = 2;
  const probe = c => {
    if (!c.press || followups.includes(c.id) || followups.length >= followupLimit) return;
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
    vibrate();
    if (examined.includes(c.id)) {
      setEvidence(ids => ids.filter(id => id !== c.id));
      setExamined(k => k.filter(_ => _ !== c.id));
      setZoom(null);
      return;
    }
    if (examined.length >= caseDef.examLimit) return;
    if (!payForExam(c)) return;
    if (examKind(c) === "visual") {
      setInspection(c);
      return;
    }
    setExam(c);
  };
  const recordExam = (c, k) => {
    if (!examined.includes(c.id)) setExamined(U => [...U, c.id]);
    setZoom(null);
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
  const finishExam = () => {
    const c = exam;
    setExam(null);
    if (!c) return;
    recordExam(c, findingFor(c));
  };
  const finishPulse = c => {
    const k = exam;
    setExam(null);
    if (!k) return;
    setGrades(_ => ({
      ..._,
      [k.id]: c ? "full" : "vague"
    }));
    if (!examined.includes(k.id)) setExamined(_ => [..._, k.id]);
    setZoom(null);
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
    setExam(null);
    if (!c) return;
    refund(c);
  };
  const finishInspection = c => {
    const k = inspection;
    setInspection(null);
    if (!k) return;
    setObserved(c);
    if (!examined.includes(k.id)) setExamined(U => [...U, k.id]);
    setZoom(null);
    const _ = findingFor(k);
    if (c.length > 0) {
      const U = visualClues(caseDef).filter(B => c.includes(B.id)).map(B => B.label).join("／");
      patientSays(`（視診）${U}`);
      playSelect();
    } else patientSays(_.finding);
  };
  const refund = c => {
    if (!paid.includes(c.id)) return;
    spiritRef.current = Math.min(maxSpirit, spiritRef.current + costOf(c));
    setSpirit(spiritRef.current);
    setCost(null);
    setPaid(k => k.filter(_ => _ !== c.id));
  };
  const cancelInspection = () => {
    const c = inspection;
    setInspection(null);
    if (!c) return;
    refund(c);
  };
  const readChart = c => {
    vibrate();
    playOpen();
    if (!viewed.includes(c.id)) {
      spend("カルテ");
      setViewed(_ => [..._, c.id]);
    }
    if (!!c.clueTitle && !found.includes(c.id)) {
      setFound(_ => [..._, c.id]);
      reveal(c.clueBody ?? c.detail);
    } else patientSays(c.detail);
  };
  const submit = () => {
    if (!candidate || accepted) return;
    if (evidence.length < 2) return;
    vibrate(20);
    spend("証立て");
    if (candidate === caseDef.correctPattern && caseDef.strictDecisive && shortage) {
      playMiss();
      setShake({
        id: messageId(),
        size: "lg"
      });
      setShortages(c => c + 1);
      patientSays(`「${caseDef.shortageLine ?? ""}」`);
      animate("slump");
      showCutIn("wrong", "根拠が足りない…！", "", () => notify({
        key: messageId(),
        kind: "low",
        text: `足りない技術：${missingSkills.join("、") || "裏の症状あつめ"}`
      }));
      loseHeart("根拠不足を突きつけられ、動揺した");
      return;
    }
    if (candidate === caseDef.correctPattern) {
      const c = patternBase(wrong.length);
      let k = Math.round(c * (0.3 + 0.7 * strength));
      if (shortage) k = Math.min(k, 25);
      setPatternScore(k);
      setAccepted(candidate);
      playCorrect();
      vibrate(30);
      setShake({
        id: messageId(),
        size: "sm"
      });
      patientSays(`「${caseDef.patternRightLine}」`);
      animate("bounce");
      react("joy");
      const _ = shortage ? "ただし根拠が薄い…（証立て上限25点）" : strength < 0.99 ? "根拠が少しズレていた…" : "根拠も完璧！";
      showCutIn("correct", "見抜いた！", "", () => notify({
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
      showCutIn("wrong", "違う…！", "", () => notify({
        key: messageId(),
        kind: "low",
        text: c
      }));
      loseHeart(`証「${candidate}」の見立てを外し、動揺した`);
      selectCandidate(null);
    }
  };
  const skipCutIn = () => {
    if (!cutIn) return;
    finishCutIn(cutIn.kind);
  };
  const cutInKey = cutIn?.id ?? null;
  const cutInType = cutIn?.kind ?? null;
  useEffect(() => {
    if (cutInKey === null || cutInType === null) return;
    const k = setTimeout(() => finishCutIn(cutInType), cutInType === "clue" ? 1100 : cutInType === "correct" ? 1500 : 1400);
    return () => clearTimeout(k);
  }, [cutInKey, cutInType]);
  const pickPoint = c => {
    if (treating) return;
    if (!unlocked(c.name, level)) {
      vibrate();
      playLow();
      notify({
        key: messageId(),
        kind: "low",
        text: `「${c.name}」はLv.${unlockLevel(c.name)}で解放される（図鑑で先が見える）`
      });
      return;
    }
    vibrate();
    setTarget(c.name);
    if (chosen.includes(c.name)) {
      setChosen(k => k.filter(_ => _ !== c.name));
      setMethods(k => {
        const _ = {
          ...k
        };
        delete _[c.name];
        return _;
      });
      if (pendingPoint === c.name) setPendingPoint(null);
      playSelect();
      return;
    }
    if (chosen.length >= 5) return;
    setPendingPoint(c.name);
    setFolded(true);
    playSelect();
  };
  const pickMethod = c => {
    if (!pendingPoint || treating) return;
    vibrate(12);
    setChosen(k => [...k, pendingPoint]);
    setMethods(k => ({
      ...k,
      [pendingPoint]: c
    }));
    setPendingPoint(null);
    playSelect();
  };
  const finishTreatment = () => {
    window.setTimeout(() => {
      setLeaving(true);
      playBell();
    }, 500);
    window.setTimeout(() => {
      if (heartsRef.current > 0) setPhase("result");
    }, 1150);
  };
  const adjust = c => {
    if (adjustmentStep !== "choose") return;
    vibrate(15);
    if (c) {
      setAdjustment(c);
      patientSays(c.resultLine);
      if (c.best) playBonus();
    } else {
      setSkippedAdjustment(true);
      patientSays("（このまま様子を見ることにした）");
    }
    setAdjustmentStep("done");
    finishTreatment();
  };
  const treat = () => {
    if (chosen.length < 3 || treating || pendingPoint) return;
    vibrate(20);
    spend("施術");
    setTreating(true);
    setPendingPoint(null);
    const c = caseDef.points.filter(U => chosen.includes(U.name));
    const k = c.filter(U => U.effectiveness === 0);
    const _ = c.some(U => U.effectiveness >= 3);
    if (k.length > 0) {
      patientSays(`「${caseDef.badPointLine}」`);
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
            react("angry");
            loseHeart(`合わないツボ「${B.name}」で施術して動揺した`);
          }
        }
      }
    } else if (_) {
      patientSays(`「${caseDef.treatLine}」`);
      animate("bounce");
    }
    if (caseDef.feel) window.setTimeout(() => {
      setAdjustmentStep("choose");
      patientSays(caseDef.feel.reaction);
    }, 1250);else {
      window.setTimeout(() => {
        setLeaving(true);
        playBell();
      }, 1150);
      window.setTimeout(() => {
        if (heartsRef.current > 0) setPhase("result");
      }, 1750);
    }
  };
  const hitTest = (c, k, _, U) => {
    if (!_) return;
    let B;
    let te;
    const He = typeof _.getScreenCTM === "function" ? _.getScreenCTM() : null;
    if (He) {
      const qe = new DOMPoint(c, k).matrixTransform(He.inverse());
      B = qe.x;
      te = qe.y;
    } else {
      const qe = _.getBoundingClientRect();
      if (qe.width <= 0 || qe.height <= 0) return;
      B = (c - qe.left) / qe.width * 200;
      te = (k - qe.top) / qe.height * 400;
    }
    let sn = null;
    for (let qe of U) {
      const Di = Math.hypot(qe.x - B, qe.y - te);
      if (Di <= hitRadius && (sn === null || Di < sn.d)) sn = {
        d: Di,
        run: qe.run
      };
    }
    if (sn) sn.run();
  };
  const moveTo = c => {
    if (treating || interrupted || cutIn) return;
    vibrate();
    if (!visitedRef.current.has(c)) {
      visitedRef.current.add(c);
      spend("移動");
    } else setCost(null);
    setPendingPoint(null);
    setPhase(c);
    setRecordOpen(false);
    setZoom(null);
    notify(null);
    setFolded(false);
  };
  const stageIndex = stages.findIndex(c => c.id === phase);
  const clueCount = answers.filter(c => c.relevance !== "low").length + findings.filter(c => c.relevance !== "low").length + followupClues.filter(c => c.relevance !== "low").length + chartClues.length + observed.length;
  const visiblePoints = caseDef.points.filter(c => c.view === view);
  const visibleChosen = chosen.filter(c => visiblePoints.some(k => k.name === c)).map(c => visiblePoints.find(k => k.name === c)).filter(Boolean);
  const offsets = labelOffsets(visiblePoints, c => chosen.includes(c.name) || pendingPoint === c.name || target === c.name ? 11.5 : 9.5);
  const withLevelUp = c => (...k) => {
    if (levelUp !== null) {
      setAfterLevel(() => () => c(...k));
      setCelebration(levelUp);
      setLevelUp(null);
    } else c(...k);
  };
  useEffect(() => {
    window.scrollTo(0, 0);
    if (choiceListRef.current) choiceListRef.current.scrollTop = 0;
  }, [phase]);
  useEffect(() => {
    const panel = pendingPoint ? methodPanelRef : adjustmentStep === "choose" ? adjustmentPanelRef : null;
    if (panel?.current) {
      panel.current.scrollIntoView({
        block: "nearest"
      });
      panel.current.querySelector("button")?.focus({
        preventScroll: true
      });
    }
  }, [pendingPoint, adjustmentStep]);
  const startInterview = () => {
    vibrate(12);
    playBell();
    setEntered(true);
    setPhase("interview");
    if (referral && !referredRef.current) {
      referredRef.current = true;
      say("patient", referral.line);
    }
  };
  return {
    phase, celebration, player, afterLevel, emotion, caseDef, wrong, clues, evidence,
    decisiveCount, chosen, methods, answers, findings, patternScore, pointsScore,
    bedBonus, needleBoost, moxaBoost, total, shortage, hearts, heartBonus, losses,
    interrupted, xp, repDelta, gaveUp, missingSkills, found, required, save, order,
    adjustment, feelBonus, skippedAdjustment, hypothesis, hypothesisBonus, confirmation,
    timed, substitute, level, outcome, storyMode, passage, eventLine, tutorial, tutorialReplay,
    finishError, withLevelUp, finish, cutIn, skipCutIn, leave, referral, flash, exam,
    skill, branch, finishPulse, cancelExam, finishExam, inspection, observed, finishInspection,
    cancelInspection, confirmLeave, recordOpen, treating, calendar, lost, healed,
    muted, vibe, spirit, flashing, flashKey, cost, stageIndex, accepted, moveTo,
    shake, entered, leaving, hitTest, visiblePoints, pickPoint, mood, view, motion,
    zoom, visibleChosen, pendingPoint, offsets, target, toast, bubble, folded, choiceListRef,
    tips, dismissed, dismiss, limit, asked, ask, followups, followupLimit, cue, probe,
    examined, findingFor, costOf, paid, examine, candidate, prediction, confidence,
    notify, selectCandidate, collected, followupClues, supports, showMap, confirmed,
    spend, patientSays, shortages, methodPanelRef, pickMethod, adjustmentStep, adjustmentPanelRef,
    adjust, clueCount, submit, treat, reception, recordTab, log, detail, viewed,
    readChart, startInterview,
    setCelebration, setAfterLevel, setEmotion, onTutorialComplete, onStoryAdvance,
    onExit, onReplay, onNext, setPhase, setConfirmLeave, onToggleMute, onToggleVibe,
    setView, setFolded, setPrediction, setConfidence, setHypothesis, setShowMap,
    setEvidence, setConfirmed, setConfirmation, setGaveUp, setPendingPoint, setRecordTab,
    setRecordOpen, setDetail,
  };
}

export function Consultation(props) {
  const game = useConsultation(props);
  if (game.phase === "result") return jsxs("main", {
    className: "mx-auto w-full max-w-4xl px-4 pb-8",
    children: [game.celebration !== null && jsx(Skills, {
      player: game.player,
      level: game.celebration,
      celebration: true,
      onClose: () => {
        game.setCelebration(null);
        const c = game.afterLevel;
        game.setAfterLevel(null);
        c?.();
      }
    }), game.emotion && jsx(Reaction, {
      caseDef: game.caseDef,
      emotion: game.emotion.emotion,
      onDone: () => game.setEmotion(null)
    }, game.emotion.id), jsx(Report, {
      caseDef: game.caseDef,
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
      saved: game.save.isSuccess,
      saveFailed: game.save.isError,
      orderResult: game.order.state === "none" ? null : {
        state: game.order.state,
        bonus: game.order.bonus,
        note: game.caseDef.order?.note ?? ""
      },
      feelResult: game.adjustment ? {
        label: game.adjustment.label,
        best: game.adjustment.best,
        explain: game.adjustment.explain,
        bonus: game.feelBonus
      } : game.skippedAdjustment ? {
        skipped: true,
        label: "調整しないで終えた",
        best: false,
        explain: "微調整は見送った。反応が読めない時は、無理に足さない判断も正解の一つ",
        bonus: 0
      } : null,
      hypothesisResult: game.hypothesis ? {
        pattern: game.hypothesis.pattern,
        confidence: game.hypothesis.confidence,
        matched: game.hypothesis.pattern === game.caseDef.correctPattern,
        bonus: game.hypothesisBonus
      } : null,
      confirmKind: game.confirmation,
      timedPressCount: game.timed.length,
      daishin: game.substitute,
      unlockedNames: game.caseDef.points.filter(c => unlocked(c.name, game.level)).map(c => c.name),
      storyResult: game.outcome,
      storyDayLabel: game.storyMode ? `${game.storyMode.day}日目` : null,
      timePassage: game.passage,
      timeEvent: game.eventLine,
      tutorial: game.tutorial,
      tutorialReplay: game.tutorialReplay,
      tutorialFinishFailed: game.finishError,
      onTutorialFinish: game.withLevelUp(() => {
        if (game.finishError) game.finish.mutate({}, {
          onSuccess: game.onTutorialComplete
        });else game.onTutorialComplete();
      }),
      onStoryAdvance: game.withLevelUp(game.onStoryAdvance),
      onExit: game.withLevelUp(game.onExit),
      onReplay: game.withLevelUp(game.onReplay),
      onNext: game.withLevelUp(game.onNext)
    })]
  });
  return jsxs("main", {
    className: "consultation",
    "data-phase": game.phase,
    onPointerDown: () => {
      if (game.cutIn) game.skipCutIn();
    },
    children: [game.cutIn && jsx(CutIn, {
      cutin: game.cutIn
    }, game.cutIn.id), game.emotion && jsx(Reaction, {
      caseDef: game.caseDef,
      emotion: game.emotion.emotion,
      onDone: () => game.setEmotion(null)
    }, game.emotion.id), game.phase === "intro" && jsx(Intro, {
      caseDef: game.caseDef,
      directorIntro: game.tutorial,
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
      onDone: game.finishExam,
      onCancel: game.cancelExam
    }), game.exam && examKind(game.exam) === "abdomen" && jsx(Abdomen, {
      caseDef: game.caseDef,
      level: game.skill("fukushin"),
      branch: game.branch("fukushin"),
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
    }), game.confirmLeave && jsxs("div", {
      className: "leave-prompt",
      role: "alertdialog",
      "aria-label": "診察を中断しますか？",
      "aria-modal": true,
      children: [jsxs("div", {
        children: [jsx("h2", {
          children: "診察を中断しますか？"
        }), jsx("p", {
          children: "今回の選択は保存されません。次はこの症例の最初からになります。"
        }), jsx("button", {
          type: "button",
          className: "primary",
          autoFocus: true,
          onClick: () => game.setConfirmLeave(false),
          children: "診察を続ける"
        }), jsx("button", {
          type: "button",
          className: "secondary",
          onClick: game.onExit,
          children: "中断して拠点へ"
        })]
      })]
    }), jsxs("header", {
      inert: game.confirmLeave || game.phase === "intro" || game.recordOpen || !!game.exam || !!game.inspection,
      className: "mt-2 shrink-0 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2",
      children: [jsxs("div", {
        className: "flex items-center gap-2",
        children: [jsxs("button", {
          type: "button",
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
            children: game.tutorial ? "練習" : game.storyMode ? `${game.storyMode.day}日目${game.storyMode.encounter === 2 ? "・再来院" : ""}` : `練習 ${game.caseDef.title}`
          })]
        }), jsx(Hearts, {
          hearts: game.hearts,
          lastLostIndex: game.lost,
          healIndex: game.healed
        }), jsx(Toggle, {
          kind: "sound",
          on: !game.muted,
          onToggle: game.onToggleMute,
          ariaLabel: "効果音のオン・オフ",
          caption: "音"
        }), jsx(Toggle, {
          kind: "vibe",
          on: game.vibe,
          onToggle: game.onToggleVibe,
          ariaLabel: "振動のオン・オフ",
          caption: "振動"
        })]
      }), jsxs("div", {
        className: "mt-1.5 flex items-center gap-2",
        children: [jsx(Spirit, {
          spirit: game.spirit,
          max: maxSpirit,
          flashKey: game.flashing ? game.flashKey : 0
        }), game.cost && jsxs("span", {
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
        className: "mt-1 flex items-center gap-1 text-xs whitespace-nowrap sm:text-sm",
        children: stages.filter(c => c.id !== "result").map((c, k) => jsxs("span", {
          className: "flex items-center gap-1",
          children: [k > 0 && jsx("span", {
            className: "text-[var(--dim)]",
            "aria-hidden": "true",
            children: "→"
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
      inert: game.confirmLeave || game.phase === "intro" || game.recordOpen || !!game.exam || !!game.inspection,
      className: `workbench ${game.shake ? game.shake.size === "lg" ? "fx-shake-lg" : "fx-shake-sm" : ""}`,
      children: [jsxs("section", {
        "aria-label": "患者",
        className: `spotlight relative shrink-0 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] lg:h-full lg:shrink ${game.phase === "treatment" ? "h-[57dvh]" : game.phase === "exam" ? "h-64 sm:h-80" : game.phase === "interview" ? "h-24 sm:h-36" : "h-32 sm:h-44"}`,
        children: [jsx(Scene, {
          month: game.calendar.month
        }), jsxs("div", {
          className: "relative flex h-full items-stretch justify-center",
          children: [jsx("div", {
            className: `relative h-full ${game.entered ? "figure-enter" : ""} ${game.leaving ? "figure-leave" : ""} ${game.phase === "treatment" ? "flex min-w-0 flex-1 justify-center" : ""}`,
            onClick: c => {
              if (game.phase !== "treatment") return;
              const k = c.currentTarget.querySelector("svg");
              if (!k) return;
              game.hitTest(c.clientX, c.clientY, k, game.visiblePoints.map(_ => ({
                x: _.x,
                y: _.y,
                run: () => game.pickPoint(_)
              })));
            },
            children: jsx(Portrait, {
              figure: game.caseDef.figure,
              tone: game.caseDef.face,
              mood: game.mood,
              view: game.phase === "treatment" ? game.view : "front",
              react: game.motion,
              still: game.phase === "exam" || game.phase === "treatment",
              zoomOrigin: game.zoom ? zooms[game.zoom].origin : undefined,
              zoomScale: game.phase === "exam" && game.zoom ? zooms[game.zoom].scale : 1,
              sex: game.caseDef.sex,
              undressed: game.phase === "treatment",
              bust: game.phase !== "exam" && game.phase !== "treatment",
              className: "h-full w-auto",
              children: game.phase === "treatment" && jsxs(Fragment, {
                children: [game.skill("keiraku") >= 1 && game.visiblePoints.length >= 2 && jsx("polyline", {
                  points: [...game.visiblePoints].sort((c, k) => c.y - k.y).map(c => `${c.x},${c.y}`).join(" "),
                  fill: "none",
                  stroke: "var(--gold)",
                  strokeWidth: "2",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  opacity: game.skill("keiraku") >= 2 ? 0.45 : 0.16,
                  className: game.branch("keiraku") === "flow" && game.skill("keiraku") >= 2 ? "meridian-flow" : undefined,
                  style: game.skill("keiraku") >= 2 ? {
                    filter: "drop-shadow(0 0 4px rgba(255,214,120,0.8))"
                  } : undefined
                }), (game.skill("keiraku") >= 3 || game.branch("keiraku") === "point" && game.skill("keiraku") >= 2) && (() => {
                  const c = game.visiblePoints.filter(U => U.effectiveness >= 2);
                  if (c.length === 0) return null;
                  const k = c.reduce((U, B) => U + B.x, 0) / c.length;
                  const _ = c.reduce((U, B) => U + B.y, 0) / c.length;
                  return jsx("circle", {
                    cx: k,
                    cy: _,
                    r: "62",
                    fill: "rgba(255,214,120,0.16)",
                    className: "glow-disc",
                    style: {
                      filter: "blur(10px)"
                    },
                    "aria-hidden": "true"
                  });
                })(), game.visibleChosen.length >= 2 && jsx("polyline", {
                  points: game.visibleChosen.map(c => `${c.x},${c.y}`).join(" "),
                  fill: "none",
                  stroke: "var(--vermillion)",
                  strokeWidth: "2.5",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  className: "meridian-line",
                  opacity: "0.9"
                }), game.visiblePoints.map(c => {
                  const k = game.chosen.includes(c.name);
                  const _ = game.pendingPoint === c.name;
                  const U = !unlocked(c.name, game.level);
                  const B = meridians(c.x, c.y);
                  const te = game.offsets.get(c.name);
                  const He = k || _ || game.target === c.name ? 11.5 : 9.5;
                  const sn = c.name.length * He * 1.04 + 10;
                  const qe = k || _;
                  return jsxs("g", {
                    onClick: Di => {
                      Di.stopPropagation();
                      game.pickPoint(c);
                    },
                    style: {
                      pointerEvents: "none"
                    },
                    role: "button",
                    "aria-label": U ? `${c.name}（Lv.${unlockLevel(c.name)}で解放）` : `${c.name}を${k ? "外す" : "選ぶ"}`,
                    "aria-pressed": k,
                    children: [jsx("rect", {
                      x: B.x,
                      y: B.y,
                      width: hitRadius * 2,
                      height: hitRadius * 2,
                      fill: "transparent"
                    }), te?.leader && jsxs(Fragment, {
                      children: [jsx("line", {
                        x1: c.x,
                        y1: c.y,
                        x2: te.lx,
                        y2: te.ly,
                        stroke: qe ? "var(--gold)" : "rgba(240,244,246,0.55)",
                        strokeWidth: "1.1"
                      }), jsx("circle", {
                        cx: c.x,
                        cy: c.y,
                        r: "1.9",
                        fill: qe ? "var(--gold)" : "rgba(240,244,246,0.8)"
                      })]
                    }), jsx("circle", {
                      cx: c.x,
                      cy: c.y,
                      r: "8.5",
                      fill: U ? "rgba(88,98,106,0.92)" : k ? "var(--vermillion)" : _ ? "var(--gold)" : "rgba(240,244,246,0.92)",
                      stroke: U ? "rgba(200,210,216,0.65)" : k ? "#fff" : _ ? "#fff" : "var(--vermillion)",
                      strokeWidth: "2.4",
                      className: k ? "point-on" : undefined
                    }), U && jsxs("g", {
                      transform: `translate(${c.x} ${c.y})`,
                      "aria-hidden": "true",
                      children: [jsx("rect", {
                        x: "-3.6",
                        y: "0.2",
                        width: "7.2",
                        height: "5.8",
                        rx: "1.4",
                        fill: "#20262c",
                        stroke: "rgba(230,200,160,0.95)",
                        strokeWidth: "1"
                      }), jsx("path", {
                        d: "M-2.2 0.2 V-1.8 a2.2 2.2 0 0 1 4.4 0 V0.2",
                        fill: "none",
                        stroke: "rgba(230,200,160,0.95)",
                        strokeWidth: "1.1"
                      })]
                    }), te && jsxs("g", {
                      "aria-hidden": "true",
                      children: [jsx("rect", {
                        x: te.lx - sn / 2,
                        y: te.ly - He / 2 - 3.5,
                        width: sn,
                        height: He + 7,
                        rx: "3.5",
                        fill: "rgba(10,15,20,0.78)",
                        stroke: qe ? "var(--gold)" : "rgba(255,255,255,0.28)",
                        strokeWidth: qe ? 1.4 : 0.8
                      }), jsx("text", {
                        x: te.lx,
                        y: te.ly + He * 0.36,
                        textAnchor: "middle",
                        fontSize: He,
                        fontWeight: "800",
                        fill: U ? "rgba(178,190,197,0.8)" : qe ? "#ffd9a8" : "rgba(240,244,246,0.95)",
                        children: c.name
                      })]
                    }), k && game.methods[c.name] && jsx("text", {
                      x: c.x,
                      y: c.y + 20,
                      textAnchor: "middle",
                      fontSize: "8.5",
                      fontWeight: "800",
                      fill: "#ffd9a8",
                      stroke: "rgba(0,0,0,0.55)",
                      strokeWidth: "2.2",
                      paintOrder: "stroke",
                      children: game.methods[c.name] === "hari" ? "鍼" : "灸"
                    }), jsx("circle", {
                      cx: c.x,
                      cy: c.y,
                      r: "9",
                      fill: "transparent",
                      style: {
                        pointerEvents: "all"
                      },
                      className: "cursor-pointer"
                    })]
                  }, c.name);
                })]
              })
            })
          }), game.toast && jsx("p", {
            role: "status",
            className: `clue-pop pointer-events-none absolute z-10 w-max max-w-[92%] -translate-x-1/2 rounded-full px-3 py-1.5 text-center text-xs leading-snug font-bold shadow-lg ${game.phase === "treatment" ? "bottom-16 left-1/2" : "bottom-2 left-1/2"} ${game.toast.kind === "key" ? "bg-[var(--vermillion)] text-white" : game.toast.kind === "useful" ? "bg-[var(--surface-alt)] text-white" : "bg-[rgba(20,26,32,0.88)] text-[#ffb59d]"}`,
            children: game.toast.text
          }, game.toast.key), game.phase === "treatment" && jsx("button", {
            type: "button",
            onClick: () => {
              vibrate();
              game.setView(game.view === "front" ? "back" : "front");
            },
            "aria-label": game.view === "front" ? "背面を見る" : "前面を見る",
            className: "absolute bottom-2 left-2 z-10 rounded-full border-2 border-[var(--accent)] bg-[rgba(13,20,27,0.9)] px-4 py-2.5 font-mincho text-base font-bold text-white shadow-lg backdrop-blur-sm",
            children: game.view === "front" ? "背面を見る" : "前面を見る"
          })]
        })]
      }), jsxs("div", {
        className: "conversation",
        children: [jsx(Dialogue, {
          bubble: game.bubble,
          notification: game.toast,
          patientName: game.caseDef.name,
          collapsed: game.folded,
          onToggleCollapse: () => game.setFolded(c => !c)
        }), jsxs("section", {
          "aria-label": "コマンド",
          className: "mt-2 flex min-h-0 flex-1 flex-col rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]",
          children: [jsxs("div", {
            ref: game.choiceListRef,
            className: "choices",
            children: [game.phase === "interview" && jsx("p", {
              className: "complaint",
              children: "主訴　" + game.caseDef.chiefComplaint
            }), game.tips[game.phase] && jsxs("div", {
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
            }), game.phase === "interview" && jsxs("div", {
              role: "group",
              "aria-label": "問診",
              className: "rise-in",
              children: [jsxs("p", {
                className: "text-sm font-bold",
                children: ["聞けるのはあと ", jsx("span", {
                  className: "font-game text-2xl font-bold text-[var(--vermillion)]",
                  children: game.limit - game.asked.length
                }), " 回"]
              }), jsxs("div", {
                className: "mt-2 grid grid-cols-2 gap-1.5",
                children: [game.caseDef.questions.filter(c => !game.asked.includes(c.id)).map(c => jsx("button", {
                  type: "button",
                  onClick: () => game.ask(c),
                  disabled: game.asked.length >= game.limit,
                  className: "min-h-12 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-center text-sm leading-snug font-bold disabled:opacity-40 sm:text-base",
                  children: shortLabel(c.label)
                }, c.id)), game.answers.map(c => jsxs("span", {
                  className: "flex min-h-12 items-center justify-center rounded-[var(--radius)] bg-[var(--surface-alt)] px-2 py-1.5 text-center text-sm leading-snug font-bold text-[var(--dim)]",
                  children: ["✓ ", shortLabel(c.label)]
                }, c.id))]
              }), (() => {
                const c = game.answers.filter(_ => _.press && !game.followups.includes(_.id));
                if (c.length === 0) return null;
                const k = game.followupLimit - game.followups.length;
                return jsxs("div", {
                  className: "mt-2.5 border-t border-dashed border-[var(--border)] pt-2",
                  children: [jsxs("p", {
                    className: "text-xs font-bold text-[var(--gold)]",
                    children: ["深掘り ― 曖昧な答えを聞き返す（あと", k, "回・質問回数には数えない）"]
                  }), jsx("div", {
                    className: "mt-1.5 flex flex-wrap gap-1.5",
                    children: c.map(_ => {
                      const U = game.cue === _.id;
                      return jsxs("button", {
                        type: "button",
                        disabled: k <= 0,
                        onClick: () => game.probe(game.caseDef.questions.find(B => B.id === _.id)),
                        "aria-label": `「${shortLabel(_.label)}」を深掘りする${U ? "（合図が出ている）" : ""}`,
                        className: `min-h-11 rounded-full border-2 px-3 py-1.5 text-sm font-bold disabled:opacity-40 ${U ? "pick-bounce border-[var(--vermillion)] bg-[var(--vermillion)] text-white" : "border-dashed border-[var(--gold)]"}`,
                        children: ["深掘り：「", shortLabel(_.label), "」", U ? " ― 合図が出ている！" : ""]
                      }, _.id);
                    })
                  }), game.cue && jsx("p", {
                    className: "mt-1.5 text-xs font-bold text-[var(--vermillion)]",
                    children: "合図は次の質問を聞くまで。タイミングよく深掘りすると、追加の所見が出る"
                  })]
                });
              })()]
            }), game.phase === "exam" && jsxs("div", {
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
                    className: `min-h-14 rounded-[var(--radius)] border px-3 py-2 text-left disabled:opacity-40 ${k ? "border-[var(--vermillion)] bg-[var(--surface-alt)]" : "border-[var(--border)]"}`,
                    children: [jsxs("span", {
                      className: "font-mincho text-base font-bold",
                      children: [k ? "✓ " : "", He ? "視診（カメラ）" : shortLabel(c.label)]
                    }), jsx("span", {
                      className: "mt-0.5 block text-sm font-normal",
                      children: k ? He ? `見つけた特徴 ${game.observed.length} 件` : shorten(_.finding) : He ? "カメラで顔から足元まで" : c.rhythm ? "波形と指先で感じる" : areaOf(c) === "head" ? "舌を大きくみる" : "腹を押して反応をみる"
                    }), jsx("span", {
                      className: `mt-0.5 block text-xs font-bold ${te ? "text-[var(--dim)]" : "text-[var(--vermillion)]"}`,
                      children: B ? "精神力 消費済み" : `精神力 -${U}${!te ? "（足りない）" : ""}`
                    })]
                  }, c.id);
                })
              })]
            }), game.phase === "pattern" && jsxs("div", {
              role: "group",
              "aria-label": "証立て",
              className: "rise-in",
              children: [!game.accepted && jsx("ol", {
                className: "flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs whitespace-nowrap sm:text-sm",
                "aria-label": "証立ての手順",
                children: ["① 証を選ぶ", "② 根拠を2〜3個選ぶ", "③ 見立てを決める"].map((c, k) => {
                  const _ = !game.candidate ? 0 : game.evidence.length < 2 ? 1 : 2;
                  return jsxs("li", {
                    className: "flex items-center gap-1.5",
                    children: [k > 0 && jsx("span", {
                      className: "text-[var(--dim)]",
                      "aria-hidden": "true",
                      children: "→"
                    }), jsx("span", {
                      "aria-current": k === _ ? "step" : undefined,
                      className: k === _ ? "font-bold text-[var(--gold)]" : "text-[var(--dim)]",
                      children: c
                    })]
                  }, c);
                })
              }), !game.accepted && jsxs("details", {
                className: "hypothesis",
                children: [jsx("summary", {
                  children: game.hypothesis ? "仮説を確認" : "先に仮説を立てる（任意）"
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
                        vibrate(15);
                        playBonus();
                        game.setHypothesis({
                          pattern: game.prediction,
                          confidence: game.confidence
                        });
                        game.notify({
                          key: messageId(),
                          kind: "useful",
                          text: `仮説「${game.prediction}」を宣言した（自信度 ${game.confidence === 3 ? "高" : game.confidence === 2 ? "中" : "低"}）`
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
              }), jsx("p", {
                className: "mt-2 text-sm font-bold",
                children: game.accepted ? "選んだ証　" + game.accepted : "① 証を選ぶ"
              }), jsx("p", {
                className: "mt-0.5 text-xs leading-relaxed text-[var(--dim)]",
                children: "「合う所見」は、候補を支える主な所見の数です（最大3件）。"
              }), jsx("div", {
                className: "mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5",
                children: game.caseDef.patternOptions.map(c => {
                  const k = game.wrong.includes(c);
                  return jsxs("button", {
                    type: "button",
                    "aria-pressed": game.candidate === c,
                    disabled: k || !!game.accepted,
                    onClick: () => {
                      vibrate();
                      game.selectCandidate(c);
                    },
                    className: `relative min-h-16 overflow-hidden rounded-[var(--radius)] border px-1 py-2 font-mincho text-xl font-bold disabled:opacity-40 ${game.candidate === c ? "pick-bounce border-[var(--vermillion)] bg-[var(--vermillion)] text-white" : "border-[var(--border)]"}`,
                    children: [c, (() => {
                      const _ = Math.min(3, [...game.collected.filter(U => !U.locked && U.relevance === "key"), ...game.followupClues.filter(U => U.relevance === "key")].filter(U => game.supports(U).includes(c)).length);
                      return jsxs("span", {
                        className: "mt-1.5 block whitespace-nowrap",
                        "aria-label": `合うカルテ所見 ${_} 件`,
                        children: [jsx("span", {
                          className: "flex items-center justify-center gap-1.5",
                          "aria-hidden": "true",
                          children: [0, 1, 2].map(U => jsx("span", {
                            className: `h-2.5 w-2.5 shrink-0 rounded-full ${U < _ ? "bg-[var(--gold)]" : "border border-current opacity-50"}`
                          }, U))
                        }), jsxs("span", {
                          className: `mt-1 block text-center text-[11px] font-bold ${game.candidate === c ? "text-white" : "text-[var(--dim)]"}`,
                          "aria-hidden": "true",
                          children: ["合う所見 ", _, "件"]
                        })]
                      });
                    })(), k && jsx("span", {
                      className: "block text-xs",
                      children: "✕ 違った"
                    })]
                  }, c);
                })
              }), jsxs("div", {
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
                  children: game.showMap ? "重なりマップを閉じる" : "重なりマップを見る"
                }), game.showMap && jsxs("div", {
                  className: "record-in mt-2 overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-alt)] p-2.5",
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
                          className: `px-1 py-1 font-mincho text-sm font-bold ${c === game.candidate ? "text-[var(--gold)]" : ""}`,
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
              }), jsxs("div", {
                className: `mt-3 rounded-[var(--radius)] ${game.candidate && !game.accepted && game.evidence.length < 2 ? "border-2 border-[var(--gold)] bg-[var(--surface-alt)] px-2.5 py-2" : ""}`,
                children: [jsxs("p", {
                  className: "text-sm font-bold",
                  children: [game.candidate && game.evidence.length < 2 ? jsxs(Fragment, {
                    children: ["② 根拠にする所見を選ぶ ", jsxs("span", {
                      className: "text-[var(--vermillion)]",
                      children: ["（あと", 2 - game.evidence.length, "個）"]
                    })]
                  }) : jsx(Fragment, {
                    children: "② 根拠にする所見（2〜3個）"
                  }), " ", jsxs("span", {
                    className: "font-normal text-[var(--dim)]",
                    children: [game.evidence.length, "/3"]
                  })]
                }), jsxs("div", {
                  className: "mt-1.5 flex flex-wrap gap-1.5",
                  children: [game.clues.length === 0 && jsx("span", {
                    className: "text-sm text-[var(--dim)]",
                    children: "所見が不足している。問診・観察へ戻って集めよう。"
                  }), game.clues.map(c => {
                    const k = game.evidence.includes(c.id);
                    return jsx("button", {
                      type: "button",
                      "aria-pressed": k,
                      disabled: !!game.accepted || !k && game.evidence.length >= 3,
                      onClick: () => {
                        vibrate();
                        game.setEvidence(_ => k ? _.filter(U => U !== c.id) : _.length >= 3 ? _ : [..._, c.id]);
                      },
                      className: `min-h-11 rounded-full border px-3 py-2 text-sm font-bold ${k ? "pick-bounce border-[var(--gold)] bg-[var(--gold)] text-white" : "border-[var(--border)]"}`,
                      children: c.title
                    }, c.id);
                  })]
                })]
              }), game.wrong.length > 0 && jsxs("p", {
                className: "mt-2 text-sm font-bold text-[var(--vermillion)]",
                children: ["外した証：", game.wrong.join("、")]
              }), game.candidate && !game.accepted && game.caseDef.confirmLines && jsxs("div", {
                className: "mt-2.5",
                children: [jsx("button", {
                  type: "button",
                  disabled: game.confirmed,
                  onClick: () => {
                    vibrate(12);
                    game.spend("確認");
                    game.setConfirmed(true);
                    const c = game.candidate === game.caseDef.correctPattern ? "match" : (game.caseDef.nearMiss[game.candidate] ?? 0) > 0 ? "near" : "off";
                    game.setConfirmation(c);
                    game.patientSays(game.caseDef.confirmLines[c]);
                    game.notify({
                      key: messageId(),
                      kind: c === "off" ? "low" : "useful",
                      text: c === "match" ? "（本人の言葉と、集めた所見が噛み合う手応え）" : c === "near" ? "（半分は合っているような、微妙な反応…）" : "（言葉がすっと入らない感じがする…）"
                    });
                  },
                  "aria-label": "最後の確認：選んだ証を患者に確かめる",
                  className: "min-h-11 rounded-full border-2 border-[var(--gold)] px-4 py-2 text-sm font-bold disabled:opacity-40",
                  children: game.confirmed ? "最後の確認は使った" : `最後の確認：「${game.candidate}」の見立てを患者に確かめる（1回だけ）`
                }), game.confirmed && game.confirmation && jsx("p", {
                  className: "mt-1 text-xs font-bold text-[var(--dim)]",
                  children: game.confirmation === "match" ? "本人の言葉と噛み合う手応えがあった" : game.confirmation === "near" ? "半分は合っているような反応だった" : "言葉が入っていかない感じだった ― 証を選び直すのも手"
                })]
              }), (game.shortages >= 1 || game.clues.length < 2) && !game.accepted && !game.tutorial && jsx("button", {
                type: "button",
                onClick: () => {
                  if (game.caseDef.strictDecisive) try {
                    localStorage.setItem(`revenge:${game.caseDef.id}`, "1");
                  } catch {}
                  game.setGaveUp(true);
                  game.setPhase("result");
                },
                className: "mt-3 w-full rounded-[var(--radius)] border border-[var(--border)] px-4 py-2.5 font-bold",
                children: "今日はここまで（結果へ）"
              })]
            }), game.phase === "treatment" && jsxs("div", {
              role: "group",
              "aria-label": "施術",
              className: "rise-in",
              children: [jsxs("div", {
                className: "flex flex-wrap items-baseline gap-x-3 gap-y-1",
                children: [jsxs("p", {
                  className: "text-base font-bold",
                  children: ["証：", jsx("span", {
                    className: "font-mincho text-xl font-bold text-[var(--vermillion)]",
                    children: game.accepted
                  })]
                }), jsx("p", {
                  className: "text-sm text-[var(--dim)]",
                  children: "図か一覧から3〜5点選びます。"
                })]
              }), jsxs("div", {
                className: "mt-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-2",
                children: [jsxs("div", {
                  className: "flex items-baseline justify-between gap-2",
                  role: "status",
                  "aria-label": `選んだツボ ${game.chosen.length} 点（3〜5点）`,
                  children: [jsx("span", {
                    className: "text-xs font-bold text-[var(--dim)]",
                    children: "選んだツボ（押すと外す）"
                  }), jsxs("span", {
                    className: "font-mincho leading-none font-bold whitespace-nowrap",
                    children: [jsx("span", {
                      className: "text-2xl",
                      children: game.chosen.length
                    }), jsx("span", {
                      className: "text-xs text-[var(--dim)]",
                      children: " / 5点"
                    })]
                  })]
                }), game.pendingPoint && !game.treating && jsxs("div", {
                  className: "record-in mt-2 rounded-md border-2 border-dashed border-[var(--gold)] bg-[rgba(20,26,32,0.92)] px-3 py-2.5",
                  role: "group",
                  ref: game.methodPanelRef,
                  "aria-label": `${game.pendingPoint}の方法を選ぶ`,
                  children: [jsxs("p", {
                    className: "font-mincho text-lg leading-tight font-bold text-[#ffd9a8]",
                    children: [game.pendingPoint, " に、鍼と灸のどちらをする？"]
                  }), jsxs("div", {
                    className: "mt-2 grid grid-cols-2 gap-2",
                    children: [jsx("button", {
                      type: "button",
                      onClick: () => game.pickMethod("hari"),
                      className: "rounded-[var(--radius)] bg-[var(--vermillion)] px-3 py-3 font-mincho text-lg font-bold text-white",
                      children: "鍼をする"
                    }), jsx("button", {
                      type: "button",
                      onClick: () => game.pickMethod("kyu"),
                      className: "rounded-[var(--radius)] bg-[var(--gold)] px-3 py-3 font-mincho text-lg font-bold text-[#2a2113]",
                      children: "灸をする"
                    })]
                  }), jsx("button", {
                    type: "button",
                    onClick: () => {
                      vibrate();
                      game.setPendingPoint(null);
                    },
                    "aria-label": "方法の選択をやめる",
                    className: "mt-2 w-full rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[#c8d2d8]",
                    children: "やめる（選ばない）"
                  })]
                }), jsx("div", {
                  className: "mt-2 flex flex-wrap gap-1.5",
                  children: game.chosen.length === 0 ? jsx("p", {
                    className: "text-xs text-[var(--dim)]",
                    children: "まだ選んでいません"
                  }) : game.chosen.map((c, k) => jsxs("button", {
                    type: "button",
                    onClick: () => game.pickPoint(game.caseDef.points.find(_ => _.name === c)),
                    "aria-label": `${k + 1}番目に選んだ${c}を外す`,
                    className: "pick-bounce flex items-center gap-1.5 rounded-full bg-[var(--vermillion)] px-3 py-1.5 font-mincho text-base leading-tight font-bold text-white",
                    children: [jsxs("span", {
                      className: "whitespace-nowrap",
                      children: [k + 1, ". ", c]
                    }), jsxs("span", {
                      className: "rounded-full bg-[rgba(0,0,0,0.35)] px-1.5 py-0.5 text-xs whitespace-nowrap",
                      children: [game.methods[c] === "kyu" ? "灸" : "鍼", " ×"]
                    })]
                  }, c))
                })]
              }), !game.treating && !game.pendingPoint && jsxs("div", {
                className: "point-list",
                role: "group",
                "aria-label": "ツボの一覧",
                children: [jsx("p", {
                  children: "一覧から選ぶ"
                }), ...game.caseDef.points.filter(item => unlocked(item.name, game.level)).map(item => jsx("button", {
                  type: "button",
                  "aria-pressed": game.chosen.includes(item.name),
                  disabled: game.chosen.length >= 5 && !game.chosen.includes(item.name),
                  onClick: () => {
                    game.setView(item.view);
                    game.pickPoint(item);
                  },
                  children: item.name
                }, item.name))]
              }), game.caseDef.order && game.chosen.length >= 2 && !game.treating && jsxs("p", {
                className: "mt-1.5 text-xs leading-relaxed text-[var(--dim)]",
                children: ["順番（補瀉）：", game.caseDef.order.note, "。選んだ順に番号がつき、流れが合うと評価が少し上がる", game.order.state === "match" && jsx("span", {
                  className: "font-bold text-[var(--gold)]",
                  children: " ― いまの順番は流れに合っている"
                }), game.order.state === "mixed" && jsx("span", {
                  className: "font-bold text-[var(--vermillion)]",
                  children: " ― いまの順番は流れと逆になっている"
                })]
              }), game.treating && game.adjustmentStep !== "choose" && jsx("p", {
                className: "mt-2 text-sm font-bold text-[var(--gold)]",
                role: "status",
                children: "施術中…患者の反応を見ている"
              }), game.treating && game.adjustmentStep === "choose" && game.caseDef.feel && jsxs("div", {
                className: "record-in mt-2 rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface-alt)] px-3 py-2.5",
                role: "group",
                ref: game.adjustmentPanelRef,
                "aria-label": "手応えの微調整",
                children: [jsx("p", {
                  className: "font-mincho text-base font-bold text-[var(--gold)]",
                  children: "手応え ― 残った感覚に、1回だけ微調整できる"
                }), jsx("p", {
                  className: "mt-0.5 text-sm leading-relaxed",
                  children: game.caseDef.feel.reaction
                }), jsxs("div", {
                  className: "mt-2 grid gap-1.5",
                  children: [game.caseDef.feel.options.map(c => jsx("button", {
                    type: "button",
                    onClick: () => game.adjust(c),
                    "aria-label": `微調整：${c.label}`,
                    className: "min-h-11 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left text-sm font-bold",
                    children: c.label
                  }, c.id)), jsx("button", {
                    type: "button",
                    onClick: () => game.adjust(null),
                    "aria-label": "微調整しないで施術を終える",
                    className: "min-h-11 rounded-[var(--radius)] border border-dashed border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--dim)]",
                    children: "調整しないで終える"
                  })]
                })]
              }), game.skill("keiraku") >= 1 && jsx("p", {
                className: "mt-1 text-xs text-[var(--dim)]",
                children: game.skill("keiraku") >= 3 ? "経絡Lv.3：合うツボの辺りに気配の光が出る（点そのものは光らない。最後は自分の判断で）" : game.skill("keiraku") >= 2 && game.branch("keiraku") === "point" ? "反応点の目：合うツボの辺りに気配の光が出る（点そのものは光らない。最後は自分の判断で）" : game.skill("keiraku") >= 2 && game.branch("keiraku") === "flow" ? "流れの目：経絡のラインに気が流れて見える" : game.skill("keiraku") >= 2 ? "経絡Lv.2：経絡のラインが光って見える" : "経絡Lv.1：経絡のラインがかすかに見える"
              })]
            })]
          }), jsxs("div", {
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
                onClick: () => {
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
                disabled: game.asked.length === 0,
                onClick: () => game.moveTo("exam"),
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-mincho text-lg font-bold text-[var(--on-accent)] disabled:opacity-40",
                children: game.asked.length ? "観察へ →" : "質問を1つ選ぶ"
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
                disabled: !game.candidate || game.evidence.length < 2,
                onClick: game.submit,
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--vermillion)] px-4 py-3 font-mincho text-lg font-bold text-white disabled:opacity-40",
                children: game.clues.length < 2 ? "所見をあと" + (2 - game.clues.length) + "個集める" : !game.candidate ? "① まず証を選ぶ" : game.evidence.length < 2 ? `② 根拠をあと${2 - game.evidence.length}個選ぶ` : "見立てを決める"
              })), game.phase === "treatment" && jsx("button", {
                type: "button",
                disabled: game.chosen.length < 3 || game.treating || !!game.pendingPoint,
                onClick: game.treat,
                className: "next-glow w-full rounded-[var(--radius)] bg-[var(--vermillion)] px-4 py-3 font-mincho text-lg font-bold text-white disabled:opacity-40",
                children: game.treating ? game.adjustmentStep === "choose" ? "微調整を選ぶ" : "施術中…" : game.pendingPoint ? "鍼か灸を選ぶ" : game.chosen.length < 3 ? "あと" + (3 - game.chosen.length) + "点選ぶ" : "施術を確定する"
              })]
            })]
          })]
        })]
      })]
    }, game.shake?.id ?? 0), game.recordOpen && jsx("div", {
      className: "fixed inset-0 z-50 flex items-end justify-center bg-[rgba(5,8,12,0.62)] sm:items-center",
      role: "dialog",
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
            children: [jsxs("section", {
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
                children: [game.findings.filter(c => c.relevance !== "low").length === 0 && jsx("p", {
                  className: "text-sm text-[var(--dim)]",
                  children: "まだ四診の所見はない"
                }), game.findings.filter(c => c.relevance !== "low").map(c => {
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
