import { spotZoneIds } from "./exam-spots.mjs";
import { maxSpirit, unlocked, visualClues, hasSubstituted, examKind, store, levelFor, storyFor } from "./engine.js";
import { trainingFor, prepare } from "./mastery.mjs";
import { clinicalCase } from "./clinical-logic.mjs";
import { visitCase } from "./visits.js";
import { readGame, isTemporary } from "./progress.mjs";
import { withGameSaveLock } from "./completion.mjs";
import { createCheckpointStore, makeCheckpointContext } from "./checkpoint.mjs";

// Live checkpoint activation is limited to story visits. The run/day guard
// makes a deleted (bounded) completion receipt safe: a committed story visit
// cannot still be at the same unfinished day in the same run.
export const storyCheckpointStore = createCheckpointStore({
  locks: { request: (_name, _options, action) => withGameSaveLock(action) }
});
export const storyCheckpointGuard = {
  currentStory() {
    const value = readGame();
    if (isTemporary()) throw Error("storage not durable");
    return { run:value.story?.career?.run ?? 1, day:value.story?.currentDay ?? 1,
      pendingEvening:!!value.story?.pendingEvening, tutorialDone:!!value.story?.tutorialDone };
  },
  // Called from checkpoint.save while the common game-save lock is held.
  // getStory/getPlayer are read-only, and do not acquire that lock again.
  async currentContext(identity) {
    const [story,player] = await Promise.all([store.getStory({}),store.getPlayer({})]);
    if (isTemporary()) throw Error("storage not durable");
    const visit = storyFor(story.currentDay);
    return makeStoryCheckpoint({caseDef:visitCase(visit,story,identity.preparation),player,level:levelFor(player.xp),
      storyMode:{...visit,run:story.career.run},encounterId:identity.encounterId,preparation:identity.preparation});
  },
  isSettled(id) {
    const value = readGame();
    if (isTemporary()) return null;
    return (value.completions ?? []).some(row=>row?.id === id);
  }
};
export function makeStoryCheckpoint({caseDef,player,level,storyMode,encounterId,preparation = null}) {
  if (!storyMode || !caseDef || isTemporary()) return null;
  const training = trainingFor(player,level);
  const prepared = clinicalCase(prepare(caseDef,training));
  return makeCheckpointContext({
    mode:"story",encounterId,run:storyMode.run,day:storyMode.day,visitDay:storyMode.day,
    source:"story",preparation,caseDef:prepared,level,player,training,
    spiritLimit:maxSpirit + (prepared.extraSpirit ?? 0),followupLimit:training.skills.includes("probe") ? 3 : 2,
    pointNames:prepared.points.filter(point=>unlocked(point.name,level)).map(point=>point.name),
    observedIds:visualClues(prepared).map(clue=>clue.id),
    spotZoneIdsByExam:Object.fromEntries(prepared.exams.map(exam=>[exam.id,spotZoneIds(examKind(exam),prepared)]).filter(([,ids])=>ids.length)), firstSubstitution:!hasSubstituted()
  });
}

export function checkpointMessage(status) {
  return ({
    "storage-error":"途中保存を確認できません。保存設定や空き容量を確認してから再度お試しください。",
    "guard-required":"診察の確定状況を確認できないため、安全のため再開・保存しません。",
    "changed-start":"別の画面で診察開始時の条件（装備・技能など）が変わったため、今回は途中保存していません。この画面で診察を続けられます。",
    "incompatible":"症例または開始時の技能が変わりました。前の途中保存はそのまま残っています。",
    "stale-visit":"別の日、または別の周回の途中保存があります。現在の診察には再利用できません。",
    "already-settled":"この診察の結果は確定しています。途中保存から再度処理はできません。",
    "active-visit":"この途中保存はすでに再開されています。別のタブを確認してください。強制終了した場合は、結果が未確定か確認し、破棄して最初から診察できます。",
    "conflict":"別の画面で途中保存が更新されました。拠点へ戻って確認してください。",
    "invalid-state":"途中保存できない状態です。観察や施術の途中では保存できません。",
    "unstable":"今は保存できません。開いている確認・演出を終えてからお試しください。",
    "damaged":"途中保存を読み取れません。既存の成績・経験値には触れていません。",
    "unsupported-version":"別バージョンの途中保存があります。上書きせず保留しています。",
    "empty":"再開できる途中保存はありません。",
  })[status] ?? "途中保存の状態を確認できません。";
}
