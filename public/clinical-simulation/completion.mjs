import { createCheckpointStore, settlementCheckpointStatus } from "./checkpoint.mjs";
// One local-save transaction for a complete consultation. A consultation id
// is stable across retries; scheduled appointments are additionally bound to
// the campaign run/day, so stale screens cannot grant rewards a second time.
const limit = 256;
const saveLock = "haritaro-clinical-simulation:completion";
const integer = (n, min, max, label) => {
  if (!Number.isSafeInteger(n) || n < min || n > max) throw Error(label + "が不正です");
  return n;
};
const idOf = id => {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw Error("診察IDが不正です");
  return id;
};
// Use the same lock for the result and campaign mutations that can invalidate it.
export async function withGameSaveLock(action) {
  const locks = globalThis.navigator?.locks;
  if (locks?.request) return locks.request(saveLock, { mode: "exclusive" }, async () => action());
  return action();
}

// The fingerprint includes starting equipment, skills and training. Check the
// latest storage under the same lock used by checkpoint save/claim, not just
// the checkpoint displayed in this tab. Never discard or rewrite a draft.
export const checkpointLoadoutNotice = "途中保存中は購入・スキル変更ができません。拠点で診察を再開して終えるか、途中保存を破棄してください。";
// Call only inside the game-save lock. Facilities and a story restart use
// the same check without acquiring the lock a second time.
export function requireNoCheckpoint(notice = checkpointLoadoutNotice) {
  const status = createCheckpointStore().inspect().status;
  if (["stored", "damaged", "unsupported-version"].includes(status)) throw Error(notice);
}
export function withLoadoutChange(action) {
  return withGameSaveLock(() => {
    requireNoCheckpoint();
    return action();
  });
}

export function consultationId() {
  return globalThis.crypto?.randomUUID?.() ??
    Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) + "-" + Math.random().toString(36).slice(2);
}

export function createVisitFinalizer({ readGame, writeGame, newStory, newPlayer, appendVisitResult, applyDayCompletion, applyTrialPractice }) {
  function settle(input) {
    const id = idOf(input.id);
    const xp = integer(input.xp, 0, 500, "経験値");
    const reputation = integer(input.reputation, -50, 50, "評判");
    if (input.story && input.practiceTrial) throw Error("診察の種類が不正です");
    // Separate the working copy even when localStorage has switched to an
    // in-memory fallback. A rejected or invalid attempt must leave it intact.
    const game = JSON.parse(JSON.stringify(readGame()));
    const receipts = Array.isArray(game.completions) ? game.completions : [];
    const run = game.story?.career?.run ?? 1;
    if ((input.story && input.story.run !== run) || (input.practiceTrial && input.practiceTrial.run !== run)) return { status: "stale", id };
    const prior = receipts.find(row => row?.id === id);
    if (prior) return { ...prior, status: "duplicate" };
    // Two tabs may open the first tutorial before either records completion.
    // A later intentional replay has tutorialCompleted=false and remains valid.
    if (input.tutorialCompleted && game.story?.tutorialDone === 1) return { status: "stale", id };
    // A second tab, an old result screen after advancing, or a visit kept
    // open across a story reset must never mutate the new run.
    if (input.story && (input.story.day !== (game.story?.currentDay ?? 1) ||
        game.story?.pendingEvening)) return { status: "stale", id };
    if (input.story) {
      const checkpointStatus = settlementCheckpointStatus(input);
      if (checkpointStatus === "retry") throw Error("途中保存の状態を確認できません");
      if (checkpointStatus !== "ready") return { status: "stale", id };
    }
    const player = game.player ??= newPlayer();
    player.xp ??= 0;
    player.reputation ??= 0;
    integer(player.xp, 0, Number.MAX_SAFE_INTEGER - xp, "保存された経験値");
    integer(player.reputation, 0, Number.MAX_SAFE_INTEGER - Math.max(0, reputation), "保存された評判");
    let passage = null;
    if (input.story) {
      // Apply the same career rules before awarding XP, as the original
      // settlement sequence did. A guarded rejection commits nothing.
      passage = applyDayCompletion(game, input.story);
      if (!passage) return { status: "stale", id };
    }
    if (input.report) {
      if (input.story && (input.report.caseId !== input.story.caseId || input.report.visitDay !== input.story.day)) {
        throw Error("診察日が不正です");
      }
      appendVisitResult(game, input.report);
    }
    if (input.tutorialCompleted) {
      if (!input.report || input.report.caseId !== "case-0-tutorial") throw Error("練習結果が不正です");
      const story = game.story ??= newStory();
      story.tutorialDone = 1;
    }
    let practiceTrialRecognized;
    if (input.practiceTrial) {
      if (!input.report || input.report.caseId !== input.practiceTrial.caseId ||
          input.report.visitDay !== input.practiceTrial.day || input.report.totalScore !== input.practiceTrial.score) {
        throw Error("追試の記録が不正です");
      }
      practiceTrialRecognized = applyTrialPractice(game, input.practiceTrial);
    }
    player.xp += xp;
    const before = player.reputation;
    player.reputation = Math.max(0, before + reputation);
    const receipt = { id, earned: xp, reputation: player.reputation - before, xp: player.xp, passage,
      ...(input.practiceTrial ? { practiceTrialRecognized } : {}) };
    game.completions = [...receipts.slice(-(limit - 1)), receipt];
    writeGame(game);
    return { ...receipt, status: "committed" };
  }
  return async input => {
    // Web Locks serialize tabs sharing the same origin. In environments
    // without Web Locks, settle still has no async gap between read/write.
    return withGameSaveLock(() => settle(input));
  };
}
