# Clinical simulation: stable-phase suspension and resume

## User-facing operation

This implementation enables **story visits only**. From the on-screen "← 拠点" menu while the diagnosis is in a stable phase, choose "保存して拠点へ". At the lobby, choose "続きから再開". The checkpoint preserves the fictional questions, follow-ups, observations (including incomplete examination flags), discovered chart clues, evidence, candidate choices, spirit/hearts, selection of points/methods, and one-shot gameplay flags. It does not award experience, pay income, write a result, or move the story day.

Practice and tutorial keep their existing exit behavior. Automatic background saving on every click is not enabled. Once a checkpoint has been reopened it becomes **active**, and another tab or page reload cannot reopen it again. To continue safely later, explicitly choose "保存して拠点へ" again. Closing/reloading after reopening without saving does not preserve intervening gameplay. The previous record is retained as an active marker, not silently overwritten. If a treatment animation or result settlement was already in flight before an abrupt close, the old active checkpoint cannot replay it. The user may explicitly discard the unfinished checkpoint and begin the case again after checking that no result was committed. No automatically repeated treatment or result processing.

## Persistence and identity

The checkpoint key `sim:consultation-checkpoint:v1` is separate from the existing player/progress key `haritaro-clinical-sim:v1`. The checkpoint includes the persistent encounter ID used by the visit finalizer; its run, starting day, selected visit day, and typed morning choice (null/talk/look); the starting level, immutable prepared fictional case, point pool, and skill/gear/training fingerprint. The App reconstructs the exact visit and validates the fingerprint before claiming a checkpoint. The consultation's gameplay player snapshot remains fixed from the start; the result screen receives the live player for level-up/skill UI.

The adapter uses the same game-save lock as finalization, not a separate race-prone lock. The module verifies and atomically claims a suspended lease as active before restoring state; re-suspension requires the exact current lease revision. Web Locks provides cross-tab serialization where available. The fallback offers best-effort localStorage CAS/readback and the authoritative story run/day plus unique settlement receipt guards. A completed day or a different run cannot be re-entered from an old draft. Settlement checks the exact active lease inside the same lock before changing the save. If a different tab explicitly discarded that lease, the old resumed tab cannot grant experience, income, or rewards. An ordinary no-lease tab also cannot overwrite the same day's suspended or active checkpoint. Completed receipt retries are returned before this check, preserving idempotence even after checkpoint cleanup.

This adapter deliberately accepts only story visits: the finalizer's bounded receipt history cannot be treated as conclusive non-settlement for arbitrary practice sessions. A committed story visit is instead additionally blocked by its pending evening/day/run. If existing game persistence is temporary/in-memory, the adapter refuses durable checkpoint operations.

## Stable boundaries

Save only after coherent interview, exam, pattern and pre-confirmation treatment state. Rejected states include paid examination currently open, inspection or cut-in modal, method picker, plan confirmation, an active needle/moxa animation, clinical response decision, result settlement, and interruption. The manual exit modal itself is the only expected save confirmation and is not serialized.

On restoration, initial React state and refs are hydrated directly; no user action is replayed. Restore `heartsRef`, `spiritRef`, visited phases, paid observations, one-shot flags, partial examinations, slots, and evidence. UI-only modal callbacks, animations, focus, and keys are recreated or reset. A mid-animation checkpoint does not exist. A successful finalizer receipt removes only the matching active lease, and a delayed cleanup cannot delete a newer checkpoint.

**Do not extend checkpoint support to practice/tutorial without a durable receipt strategy for the same encounter ID.** Any new gameplay-affecting state must be included in validation and hydration before enabling checkpoint use for that state. Save-format changes must preserve old player data and reject incompatible checkpoints rather than silently accepting a different medical scenario.

## Verification and remaining limits

- `node scripts/clinical-simulation-checkpoint-regression.mjs`: validation, four phases, malformed data, storage failure, stable identity, active claims, simultaneous claims, lease conflict, settled guards, stale day/run, existing-save invariants.
- `node scripts/clinical-simulation-checkpoint-integration-regression.mjs`: actual game engine, actual consultation hook with a minimal deterministic React/timer harness, actual local storage/finalizer (synthetic fixtures only). Tests construct context for 180 story/opening visits, carry five checkpoint cycles through question, exam, partial observation, pattern and treatment planning, compare the state between mounts, block a same-ID active race and stale day/run, settle one real game result, and deny a deliberately restored completed checkpoint.
- Actual browser interaction, mobile back gesture and keyboard focus, iPad layout and manual end-to-end click verification still require a connected browser. No browser test is claimed by the hook tests.

Before enabling for public release, verify manually from a clean browser and with a previous compatible save, including actual completed treatment after reopen, repeated save, competing tabs, session resumed then browser closed, exact result retention and display at mobile width. Confirm no new production writes or requests are performed during testing.
