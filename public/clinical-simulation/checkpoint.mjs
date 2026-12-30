// A checkpoint is deliberately separate from haritaro-clinical-sim:v1.
// It is not a result, a reward transaction, or an alternate player save.
export const CHECKPOINT_KEY = "sim:consultation-checkpoint:v1";
export const CHECKPOINT_SCHEMA = 1;
export const CHECKPOINT_LOG_LIMIT = 150;
export const CHECKPOINT_RULESET = "clinical-stable-phase-v1";
export const CHECKPOINT_PHASES = Object.freeze(["interview", "exam", "pattern", "treatment"]);

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const object = value => !!value && typeof value === "object" && !Array.isArray(value);
const int = (value, from, to) => Number.isSafeInteger(value) && value >= from && value <= to;
const bounded = (value, count = 120) => typeof value === "string" && value.length > 0 && value.length <= count;
const bool = value => typeof value === "boolean";
const oneOf = (value, list) => list.includes(value);
const unique = (items, allowed, max = 100) => Array.isArray(items) && items.length <= max &&
  new Set(items).size === items.length && items.every(item => typeof item === "string" && allowed.includes(item));
const subset = (items, allowed) => items.every(item => allowed.includes(item));
const ids = rows => Array.isArray(rows) ? [...new Set(rows.map(row => row?.id).filter(value => bounded(value)))] : [];
const invalid = () => ({ status: "invalid-state" });

// Canonicalize only immutable fictional case data and the gameplay inputs
// affecting costs/gates/scoring. No real appointment, clinical data, player name,
// unstructured storage or account information is part of the fingerprint.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (object(value)) return Object.fromEntries(Object.keys(value).sort()
    .filter(key => typeof value[key] !== "undefined" && typeof value[key] !== "function")
    .map(key => [key, canonical(value[key])]));
  return value;
}
export function checkpointFingerprint(value) {
  const source = JSON.stringify(canonical(value));
  let a = 2166136261, b = 0x85ebca6b;
  for (let i = 0; i < source.length; i++) {
    a = Math.imul(a ^ source.charCodeAt(i), 16777619);
    b = Math.imul(b ^ source.charCodeAt(i), 0x9e3779b1);
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0") + ":" + source.length;
}
function validIdentity(id) {
  return object(id) && oneOf(id.mode, ["story", "practice", "tutorial"]) &&
    bounded(id.encounterId,128) && bounded(id.caseId,120) && bounded(id.ruleset,120) &&
    int(id.run,1,1e9) && int(id.day,1,1e9) &&
    (id.visitDay == null || int(id.visitDay,1,1e9)) &&
    (id.mode !== "story" || id.visitDay === id.day) &&
    oneOf(id.source,id.mode === "story" ? ["story"] : id.mode === "tutorial" ? ["tutorial"] : ["basic","lesson","replay"]) &&
    oneOf(id.preparation,[null,"talk","look"]) && (id.mode === "story" || id.preparation === null) &&
    (id.source === "lesson" ? bounded(id.focus,120) && id.visitDay != null : id.focus === null) &&
    (id.source === "replay" ? id.visitDay != null : true) &&
    (id.source === "basic" || id.source === "tutorial" ? id.visitDay === null : true) &&
    bool(id.tutorialReplay) && int(id.level,1,99) && bounded(id.fingerprint,80);
}
const identityEqual = (a, b) => ["mode","encounterId","caseId","ruleset","run","day","visitDay","source","preparation","focus","tutorialReplay","level","fingerprint"]
  .every(key => a[key] === b[key]);

// The adapter passes the prepared case and start-level point pool, not the
// changing UI or current player after an experience award.
export function makeCheckpointContext({
  mode, encounterId, run, day, visitDay = null, source = mode === "story" ? "story" : mode === "tutorial" ? "tutorial" : "basic",
  preparation = null, focus = null, ruleset = CHECKPOINT_RULESET, tutorialReplay = false,
  caseDef, level, player, training, spiritLimit, followupLimit, pointNames, observedIds = [], spotZoneIdsByExam = {},
  firstSubstitution = false,
}) {
  if (!object(caseDef) || !object(player) || !int(spiritLimit,0,1000) || !int(followupLimit,0,10)) return null;
  const questions = ids(caseDef.questions), exams = ids(caseDef.exams), charts = ids(caseDef.chart);
  const patterns = [...new Set((caseDef.patternOptions ?? []).filter(name => bounded(name)))];
  const allPoints = (caseDef.points ?? []).map(point => point.name);
  if (!Array.isArray(pointNames) || !unique(pointNames,allPoints,100) ||
      !Array.isArray(observedIds) || !unique(observedIds,observedIds,100) ||
      !int(caseDef.questionLimit,0,30) || !int(caseDef.examLimit,0,30)) return null;
  const skillSignature = {
    level, skillLevels: player.skillLevels ?? {}, skillBranches: player.skillBranches ?? {},
    items: player.items ?? [], reputation: player.reputation ?? 0, training,
    firstSubstitution, pointNames, observedIds, spiritLimit, followupLimit
  };
  const identity = { mode, encounterId, run, day, visitDay, source, preparation, focus, ruleset, tutorialReplay, caseId:caseDef.id, level,
    fingerprint:checkpointFingerprint({ caseDef, skillSignature }) };
  if (!validIdentity(identity)) return null;
  const press = ids((caseDef.questions ?? []).filter(question => question.press));
  const pressBonus = ids((caseDef.questions ?? []).filter(question => question.press?.bonusAnswer));
  const clueCharts = ids((caseDef.chart ?? []).filter(chart => chart.clueTitle));
  return { identity,
    constraints:{ questions, exams, charts, patterns, press, pressBonus, clueCharts,
      pointNames:[...pointNames], observedIds:[...observedIds], spotZoneIdsByExam, questionLimit:caseDef.questionLimit,
      freeQuestionIds:ids((caseDef.questions ?? []).filter(question=>question.freeContext)),
      examLimit:caseDef.examLimit, followupLimit, spiritLimit, companion:!!caseDef.companion } };
}

// Any of these transients can have an uncommitted cost, delayed state callback,
// pending score mutation or one-shot animation. Keep the earlier safe snapshot
// instead of serializing them or trying to re-run event handlers on resume.
export function isStableCheckpoint({ phase, entered, treating, adjustmentStep = "none", exam, inspection,
  cutIn, pendingPoint, reviewPlan, interrupted, gaveUp, settlementStatus, detail,
  clinicalDialog, confirmLeave, recoveryPending } = {}) {
  return CHECKPOINT_PHASES.includes(phase) && entered === true &&
    !treating && adjustmentStep === "none" && !exam && !inspection && !cutIn &&
    !pendingPoint && !reviewPlan && !interrupted && !gaveUp &&
    !detail && !clinicalDialog && !confirmLeave && !recoveryPending &&
    (settlementStatus === undefined || settlementStatus === null || settlementStatus === "idle");
}
function normalizeLog(rows) {
  if (!Array.isArray(rows) || rows.length > CHECKPOINT_LOG_LIMIT) return null;
  const output = [];
  for (const row of rows) {
    if (!object(row) || !oneOf(row.who,["patient","director","player","system"]) || !bounded(row.text,1200)) return null;
    if (row.highlight != null && !bounded(row.highlight,160)) return null;
    output.push({ who:row.who, text:row.text, ...(row.highlight ? {highlight:row.highlight} : {}), ...(row.angry === true ? {angry:true} : {}) });
  }
  return output;
}
function normalizeLosses(rows) {
  if (!Array.isArray(rows) || rows.length > 16 || rows.some(row => !object(row) || !bounded(row.reason,300))) return null;
  return rows.map(row => ({ reason:row.reason }));
}
// Snapshot fields are whitelisted. The adapter reconstructs the incoming state
// by using these values as React initial state / ref values. Never replay user
// actions to restore: those actions consume spirit, change hearts and reward XP.
export function normalizeCheckpointState(value, context) {
  const c = context?.constraints;
  if (!object(value) || !c || !CHECKPOINT_PHASES.includes(value.phase)) return null;
  const { asked, followups, timed, examined, paid, observed, viewed, found, evidence, chosen, wrong,
    evaded, visited, grades, partialExams, spotSeen, methods, slots, accepted, patternScore, hypothesis, prediction, confirmation, confirmedProposal,
    cue, spirit, hearts, recovered, shaken, misses, shortages, warnings, helped, losses, log,
    confidence, confirmed, referred } = value;
  const freeQuestions = c.freeQuestionIds ?? [];
  if (!unique(asked,c.questions,c.questionLimit+freeQuestions.length) ||
      asked.filter(id=>!freeQuestions.includes(id)).length > c.questionLimit || !unique(followups,c.press,c.followupLimit) ||
      !subset(followups,asked) || !unique(timed,c.pressBonus,c.followupLimit) || !subset(timed,followups) ||
      !unique(examined,c.exams,c.examLimit) || !unique(paid,c.exams,c.exams.length) || !subset(examined,paid) ||
      !unique(observed,c.observedIds) || !unique(viewed,c.charts) || !unique(found,c.clueCharts) || !subset(found,viewed) ||
      !unique(chosen,c.pointNames,5) || !Array.isArray(wrong) || wrong.length > 40 || !subset(wrong,c.patterns) ||
      !unique(evaded,c.questions) || !subset(evaded,asked) || !unique(visited,CHECKPOINT_PHASES,4) ||
      !visited.includes("interview") || !visited.includes(value.phase)) return null;
  const eligible = [...asked,...examined,...found.map(id=>"chart:"+id),...followups.map(id=>"press:"+id),...timed.map(id=>"press-bonus:"+id)];
  if (!unique(evidence,eligible,3) || !object(grades) || !Object.keys(grades).every(key=>paid.includes(key) && oneOf(grades[key],["full","vague"])) ||
      !object(partialExams) || !Object.keys(partialExams).every(key=>paid.includes(key) && bool(partialExams[key])) ||
      !object(methods) || Object.keys(methods).length !== chosen.length || !chosen.every(key=>own(methods,key)&&oneOf(methods[key],["hari","kyu"]))) return null;
  const validPattern = name => name == null || c.patterns.includes(name);
  if (!object(slots) || !validPattern(slots.main) || !validPattern(slots.other) ||
      !oneOf(slots.active,c.companion?["main","other"]:["main"]) ||
      (slots.main != null && slots.main === slots.other) || (!c.companion && slots.other != null) ||
      !validPattern(accepted) || (chosen.length && !accepted) || (value.phase === "treatment" && !accepted) ||
      !int(patternScore,0,50) || (!accepted && patternScore !== 0) ||
      !validPattern(prediction) || !int(confidence,1,3) ||
      (hypothesis != null && (!object(hypothesis) || !c.patterns.includes(hypothesis.pattern) || !int(hypothesis.confidence,1,3))) ||
      !bool(confirmed) || !oneOf(confirmation,[null,"match","near","off"]) ||
      (cue != null && (!c.press.includes(cue) || !asked.includes(cue) || followups.includes(cue)))) return null;
  if (!int(spirit,0,c.spiritLimit) || !int(hearts,1,3) ||
      !int(misses,0,40) || !int(shortages,0,40) || !int(warnings,0,10) ||
      !bool(recovered) || !bool(shaken) || !bool(helped) || !bool(referred)) return null;
  const cleanLog = normalizeLog(log), cleanLosses = normalizeLosses(losses);
  if (!cleanLog || !cleanLosses) return null;
  // Optional v1 field: past feedback may refer to a paid exam that the player
  // removed from the current observations. Keep the historical identity, but
  // never allow that exam into current evidence until it has been observed again.
  const historicalEligible = [...eligible,...paid];
  // Old or invalid identity remains historical, not a broken save.
  const cleanProposal = confirmed && confirmation && object(confirmedProposal) &&
    c.patterns.includes(confirmedProposal.main) &&
    (c.companion ? c.patterns.includes(confirmedProposal.other) && confirmedProposal.other !== confirmedProposal.main : confirmedProposal.other == null) &&
    unique(confirmedProposal.evidence,historicalEligible,3) && confirmedProposal.evidence.length >= 2
    ? {main:confirmedProposal.main,other:confirmedProposal.other??null,evidence:[...confirmedProposal.evidence].sort()} : null;

  const cleanSpotSeen = Object.fromEntries(Object.entries(object(spotSeen) ? spotSeen : {}).filter(([id,seen])=>{
    const allowed = c.spotZoneIdsByExam?.[id];
    return paid.includes(id) && Array.isArray(allowed) && unique(seen,allowed,allowed.length) && seen.length>0 &&
      partialExams[id] === (seen.length < allowed.length);
  }).map(([id,seen])=>[id,[...seen]]));

  return {
    phase:value.phase, asked:[...asked], followups:[...followups],timed:[...timed], examined:[...examined],paid:[...paid],
    observed:[...observed],viewed:[...viewed],found:[...found],evidence:[...evidence],chosen:[...chosen],wrong:[...wrong],
    evaded:[...evaded],visited:[...visited], grades:{...grades},partialExams:{...partialExams},spotSeen:cleanSpotSeen,methods:{...methods},
    slots:{main:slots.main??null,other:slots.other??null,active:slots.active},accepted:accepted??null,patternScore,
    hypothesis:hypothesis ? {pattern:hypothesis.pattern,confidence:hypothesis.confidence} : null,
    prediction:prediction??null,confidence,confirmed,confirmation,...(cleanProposal ? {confirmedProposal:cleanProposal} : {}),cue:cue??null,spirit,hearts,recovered,shaken,
    misses,shortages,warnings,helped,referred,losses:cleanLosses,log:cleanLog
  };
}
function parseEnvelope(raw) {
  if (raw == null) return { status:"empty" };
  if (typeof raw !== "string" || raw.length > 280000) return {status:"damaged"};
  try {
    const row = JSON.parse(raw);
    if (!object(row)) return {status:"damaged"};
    if (row.schema !== CHECKPOINT_SCHEMA) return {status:"unsupported-version"};
    if (!validIdentity(row.identity) || !int(row.revision,1,1e9) || !int(row.updatedAt,0,Number.MAX_SAFE_INTEGER) || !object(row.state) ||
        !oneOf(row.stateKind ?? "suspended",["suspended","active"]))
      return {status:"damaged"};
    return {status:"stored", checkpoint:row};
  } catch { return {status:"damaged"}; }
}
const leaseOf = row => ({ encounterId:row.identity.encounterId, revision:row.revision });
const sameLease = (row, lease) => object(lease) && row.identity.encounterId === lease.encounterId && row.revision === lease.revision;

// Guard must be evaluated inside the lock. A missing/unknown settlement lookup
// fails closed, even for practice and tutorial. The real finalizer must remain
// the authoritative idempotence mechanism; this is only draft/checkpoint I/O.
async function liveGuard(identity, guard) {
  if (!guard || typeof guard.currentStory !== "function" || typeof guard.isSettled !== "function") return {status:"guard-required"};
  try {
    const settled = await guard.isSettled(identity.encounterId);
    if (settled === true) return {status:"already-settled"};
    if (settled !== false) return {status:"guard-required"};
    const story = await guard.currentStory();
    if (!story || story.run !== identity.run || story.day !== identity.day) return {status:"stale-visit"};
    if (identity.mode === "story" && story.pendingEvening) return {status:"stale-visit"};
    if (identity.mode === "tutorial" && !!story.tutorialDone !== identity.tutorialReplay) return {status:"stale-visit"};
    return {status:"live"};
  } catch { return {status:"guard-required"}; }
}
function browserStorage() { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } }
function browserLocks() { try { return typeof navigator !== "undefined" ? navigator.locks : null; } catch { return null; } }
export function createCheckpointStore({storage = browserStorage(), locks = browserLocks(), now = Date.now} = {}) {
  const read = () => {
    try { return storage ? parseEnvelope(storage.getItem(CHECKPOINT_KEY)) : {status:"storage-error"}; }
    catch { return {status:"storage-error"}; }
  };
  const transact = async action => {
    try {
      if (locks && typeof locks.request === "function") return await locks.request(CHECKPOINT_KEY,{mode:"exclusive"},action);
      // Fallback only offers best-effort CAS/readback; localStorage does not
      // provide atomic cross-tab compare-and-swap. Settlement remains authoritative.
      return await action();
    } catch { return {status:"storage-error"}; }
  };
  const write = (value, expected) => {
    // Re-read after possible asynchronous guard; never silently replace a newer
    // draft, including a different encounter at the same story position.
    const before = read();
    if ((expected === null && before.status !== "empty") ||
        (expected !== null && (before.status !== "stored" || !sameLease(before.checkpoint,expected)))) return {status:"conflict"};
    storage.setItem(CHECKPOINT_KEY,JSON.stringify(value));
    const after = read();
    if (after.status !== "stored" || JSON.stringify(after.checkpoint) !== JSON.stringify(value)) return {status:"conflict"};
    return {status:"saved",lease:leaseOf(value),updatedAt:value.updatedAt};
  };
  return {
    // Inspect exposes only metadata until a trusted case context and a fresh
    // finalization guard have been supplied.
    inspect() {
      const result = read();
      if (result.status !== "stored") return result;
      const { identity, revision, updatedAt, stateKind = "suspended" } = result.checkpoint;
      return {status:"stored",identity:{...identity},lease:{encounterId:identity.encounterId,revision},updatedAt,stateKind};
    },
    async save({context, state, transients, lease = null, guard} = {}) {
      if (!context || !validIdentity(context.identity) || !isStableCheckpoint(transients) || transients.phase !== state?.phase)
        return {status:"unstable"};
      const normalized = normalizeCheckpointState(state,context);
      if (!normalized) return invalid();
      return transact(async () => {
        const current = read();
        if (current.status !== "empty" && current.status !== "stored") return current;
        if (lease === null ? current.status !== "empty" : current.status !== "stored" || !sameLease(current.checkpoint,lease) ||
          !identityEqual(current.checkpoint.identity,context.identity)) return {status:"conflict"};
        const verified = await liveGuard(context.identity,guard);
        if (verified.status !== "live") return verified;
        // A different tab can change the starting loadout before the first
        // checkpoint exists. Reconstruct the live start context under this
        // same transaction lock; never save a draft that cannot be resumed.
        if (typeof guard.currentContext === "function") {
          let fresh;
          try { fresh = await guard.currentContext(context.identity); }
          catch { return {status:"guard-required"}; }
          if (!fresh || !validIdentity(fresh.identity)) return {status:"guard-required"};
          if (!identityEqual(fresh.identity,context.identity)) return {status:"changed-start"};
        }
        const revision = lease === null ? 1 : lease.revision + 1;
        if (!int(revision,1,1e9)) return {status:"conflict"};
        const updatedAt = now();
        if (!int(updatedAt,0,Number.MAX_SAFE_INTEGER)) return {status:"storage-error"};
        return write({schema:CHECKPOINT_SCHEMA,identity:{...context.identity},revision,updatedAt,stateKind:"suspended",state:normalized},lease);
      });
    },
    // Claiming a suspended checkpoint marks it active before any gameplay is
    // restored. An abrupt exit after claim cannot silently replay a treatment
    // or result. A deliberate save-and-exit suspends the exact active lease.
    async resume({context, guard, claim = false} = {}) {
      if (!context || !validIdentity(context.identity)) return {status:"guard-required"};
      return transact(async () => {
        const result = read();
        if (result.status !== "stored") return result;
        const checkpoint = result.checkpoint;
        if (!identityEqual(checkpoint.identity,context.identity)) return {status:"incompatible"};
        const verified = await liveGuard(context.identity,guard);
        if (verified.status !== "live") return verified;
        if (checkpoint.stateKind === "active") return {status:"active-visit"};
        const current = read();
        if (current.status !== "stored" || JSON.stringify(current.checkpoint) !== JSON.stringify(checkpoint)) return {status:"conflict"};
        const state = normalizeCheckpointState(checkpoint.state,context);
        if (!state) return invalid();
        if (!claim) return {status:"ready",state,lease:leaseOf(checkpoint),updatedAt:checkpoint.updatedAt};
        const revision = checkpoint.revision + 1, updatedAt = now();
        if (!int(revision,1,1e9) || !int(updatedAt,0,Number.MAX_SAFE_INTEGER)) return {status:"storage-error"};
        const saved = write({...checkpoint,revision,updatedAt,stateKind:"active"},leaseOf(checkpoint));
        return saved.status === "saved" ? {status:"ready",state,lease:saved.lease,updatedAt} : saved;
      });
    },
    // Only an explicit discard of the selected lease, or verified successful
    // finalization for that encounter, can remove a stored checkpoint.
    async clear({lease, confirmedDiscard = false, guard} = {}) {
      return transact(async () => {
        const result = read();
        if (result.status !== "stored") return result;
        if (!sameLease(result.checkpoint,lease)) return {status:"conflict"};
        if (!confirmedDiscard) {
          if (typeof guard?.isSettled !== "function" || await guard.isSettled(lease.encounterId) !== true)
            return {status:"guard-required"};
        }
        const current = read();
        if (current.status !== "stored" || !sameLease(current.checkpoint,lease)) return {status:"conflict"};
        storage.removeItem(CHECKPOINT_KEY);
        return read().status === "empty" ? {status:"cleared"} : {status:"conflict"};
      });
    },
    // An invalid/unknown-version envelope is deliberately not overwritten.
    // A UI may offer explicit discard only after showing a meaningful warning.
    async discardUnreadable({confirmedDiscard = false} = {}) {
      if (!confirmedDiscard) return {status:"guard-required"};
      return transact(() => {
        const result = read();
        if (result.status !== "damaged" && result.status !== "unsupported-version") return {status:"conflict"};
        storage.removeItem(CHECKPOINT_KEY);
        return read().status === "empty" ? {status:"cleared"} : {status:"conflict"};
      });
    },
  };
}


// Called synchronously inside the game-save lock immediately before any
// story settlement mutation. A resumed visit may finish only with the exact
// active lease it claimed. A normal visit may not supersede a suspended or
// active checkpoint for its own story day.
export function settlementCheckpointStatus({id,story,checkpointLease} = {}) {
  if (!story) return "ready";
  const current = createCheckpointStore().inspect();
  if (checkpointLease != null) {
    if (current.status === "storage-error") return "retry";
    return current.status === "stored" && current.stateKind === "active" &&
      current.identity.mode === "story" && current.identity.encounterId === id &&
      current.identity.run === story.run && current.identity.day === story.day &&
      checkpointLease.encounterId === id && current.lease.revision === checkpointLease.revision
      ? "ready" : "stale";
  }
  // No lease: preserve ordinary/legacy gameplay and storage fallback,
  // but do not displace a live saved visit occupying this same day.
  if (current.status === "stored" && current.identity.mode === "story" &&
    current.identity.run === story.run && current.identity.day === story.day) return "stale";
  return "ready";
}
