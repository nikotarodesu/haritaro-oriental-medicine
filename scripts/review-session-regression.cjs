/* eslint-disable @typescript-eslint/no-require-imports -- Offline session and client-event checks. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { createDataLoader } = require('./data-loader.cjs');
const root = path.resolve(__dirname, '..');
function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}
const storage = memoryStorage();
const browser = { sessionStorage: storage, location: { search: '' } };
const load = createDataLoader({ window: browser });
const session = load('src/utils/reviewSession');
const { LEARNING_QUESTIONS } = load('src/data/learningQuestionBank');
const { shuffledIndices } = load('src/utils/learningReview');
const questions = LEARNING_QUESTIONS.slice(0, 3);
const now = Date.UTC(2026, 9, 8, 0);
const owner = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
let checkpoint = session.createReviewSession(questions, owner, id, now);
assert(checkpoint);
assert.equal(JSON.stringify(Object.keys(checkpoint).sort()), JSON.stringify(['version','owner','id','createdAt','updatedAt','questions','index','choice','answers'].sort()));
assert(!JSON.stringify(checkpoint).includes(questions[0].question), 'temporary storage contains IDs/revisions, never textbook text');
checkpoint = session.chooseReviewAnswer(checkpoint, questions[0].correctIndex, questions, now + 10);
checkpoint = session.submitReviewAnswer(checkpoint, questions, now + 20);
assert.equal(session.submitReviewAnswer(checkpoint, questions, now + 21), null, 'submitted state cannot grade twice');
checkpoint = session.advanceReviewSession(checkpoint, questions, now + 30);
checkpoint = session.chooseReviewAnswer(checkpoint, 1, questions, now + 40);
session.saveReviewSession(storage, checkpoint);
const restored = session.restoreReviewSession(storage, owner, questions, id, now + 50).session;
assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(JSON.stringify(checkpoint)));
assert.equal(restored.index, 1);
assert.equal(restored.choice, 1, 'unsubmitted selections also survive a return');
assert.equal(JSON.stringify(shuffledIndices(4, `${restored.id}-${questions[1].id}`)), JSON.stringify(shuffledIndices(4, `${checkpoint.id}-${questions[1].id}`)), 'same answer order after restoration');

// A related exercise is a single detour, not a replacement for the ten-question queue.
const lectureQuestions = LEARNING_QUESTIONS.filter(question => question.kind !== 'exam');
const tenQuestions = lectureQuestions.slice(0, 10);
let originalTen = session.createReviewSession(tenQuestions, owner, id, now);
for (let i = 0; i < 2; i++) {
  originalTen = session.chooseReviewAnswer(originalTen, tenQuestions[i].correctIndex, lectureQuestions, now + i * 10);
  originalTen = session.submitReviewAnswer(originalTen, lectureQuestions, now + i * 10 + 1);
  originalTen = session.advanceReviewSession(originalTen, lectureQuestions, now + i * 10 + 2);
}
originalTen = session.chooseReviewAnswer(originalTen, 1, lectureQuestions, now + 25);
const related = lectureQuestions.find(question => question.id !== tenQuestions[2].id && question.lectureId === tenQuestions[2].lectureId);
assert(related);
const detourId = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
let detour = session.startReviewDetour(originalTen, [related], detourId, lectureQuestions, now + 30);
assert(detour);
assert.equal(detour.questions.length, 1);
assert.deepEqual(JSON.parse(JSON.stringify(detour.returnTo)), JSON.parse(JSON.stringify(originalTen)));
assert.equal(session.startReviewDetour(detour, [related], 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', lectureQuestions, now + 31), null, 'detours cannot accumulate a nested stack');
assert.equal(session.startReviewDetour(originalTen, [related], id, lectureQuestions, now + 31), null, 'a detour needs its own answer-order seed');
for (const damaged of [
  { ...detour, returnTo: { ...originalTen, owner: 'other' } },
  { ...detour, returnTo: { ...originalTen, answers: [] } },
  { ...detour, returnTo: { ...originalTen, returnTo: originalTen } },
  { ...detour, returnTo: null },
]) assert.equal(session.validateReviewSession(damaged, owner, lectureQuestions, now + 35), null, 'invalid suspended checkpoints cannot be restored');
detour = session.chooseReviewAnswer(detour, related.correctIndex, lectureQuestions, now + 40);
session.saveReviewSession(storage, detour);
detour = session.restoreReviewSession(storage, owner, lectureQuestions, detourId, now + 50).session;
assert.equal(detour.choice, related.correctIndex, 'a reload preserves an unfinished similar question');
detour = session.submitReviewAnswer(detour, lectureQuestions, now + 60);
assert.equal(session.submitReviewAnswer(detour, lectureQuestions, now + 61), null);
session.saveReviewSession(storage, detour);
detour = session.restoreReviewSession(storage, owner, lectureQuestions, detourId, now + 70).session;
assert.equal(detour.answers[0], related.correctIndex, 'a submitted similar question also restores without grading again');
const returnedTen = session.returnFromReviewDetour(detour, lectureQuestions, now + 80);
assert.deepEqual(JSON.parse(JSON.stringify({ ...returnedTen, updatedAt: originalTen.updatedAt })), JSON.parse(JSON.stringify(originalTen)));
assert.equal(JSON.stringify(shuffledIndices(tenQuestions[2].options.length, `${returnedTen.id}-${tenQuestions[2].id}`)), JSON.stringify(shuffledIndices(tenQuestions[2].options.length, `${originalTen.id}-${tenQuestions[2].id}`)), 'the original shuffled options retain their seed');
assert.equal(returnedTen.questions.slice(returnedTen.index).map(question => question.id).join(','), tenQuestions.slice(2).map(question => question.id).join(','), 'all eight remaining original questions stay in order');
session.saveReviewSession(storage, detour);
assert.equal(session.restoreReviewSession(storage, owner, lectureQuestions, id, now + 90).session.id, id, 'an original lecture return link restores its original queue while a detour is suspended');
assert.equal(JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY)).id, id);

for (const invalid of [null, [], {}, { ...checkpoint, version: 2 }, { ...checkpoint, owner: 'other' },
  { ...checkpoint, id: 'https://outside.example' }, { ...checkpoint, index: -1 }, { ...checkpoint, index: 3 },
  { ...checkpoint, choice: 99 }, { ...checkpoint, choice: undefined }, { ...checkpoint, answers: [null, null, null] },
  { ...checkpoint, answers: [0, null, 0] }, { ...checkpoint, answers: [0] }, { ...checkpoint, questions: [...checkpoint.questions, checkpoint.questions[0]] },
  { ...checkpoint, updatedAt: '2026-02-30T00:00:00.000Z' }, { ...checkpoint, updatedAt: new Date(now + 120_000).toISOString() }]) {
  assert.equal(session.validateReviewSession(invalid, owner, questions, now + 50), null);
}
assert.equal(session.validateReviewSession(checkpoint, owner, questions, now + session.REVIEW_SESSION_TTL), null, '24h expiry');
assert.equal(session.validateReviewSession(checkpoint, owner, questions.slice(1), now + 50), null, 'removed questions invalidate the whole set');
const revisionChange = questions.map((q, i) => i === 1 ? { ...q, revision: 'new-revision' } : q);
assert.equal(session.validateReviewSession(checkpoint, owner, revisionChange, now + 50), null);
const changedOptions = questions.map((q, i) => i === 1 ? { ...q, options: [...q.options].reverse() } : q);
assert.equal(session.validateReviewSession(checkpoint, owner, changedOptions, now + 50), null, 'changed option order invalidates even an unchanged source revision');
assert.equal(session.advanceReviewSession(checkpoint, changedOptions, now + 50), null);
const replacement = session.createReviewSession(questions, owner, 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', now + 60);
session.saveReviewSession(storage, replacement);
assert.equal(session.restoreReviewSession(storage, owner, questions, id, now + 70).status, 'different');
assert(storage.getItem(session.REVIEW_SESSION_KEY), 'an old explanation link does not delete a newer set');
assert.equal(session.restoreReviewSession(storage, 'other-owner', questions, null, now + 70).session, null);
assert.equal(storage.getItem(session.REVIEW_SESSION_KEY), null, 'owner mismatch is purged');
storage.setItem(session.REVIEW_SESSION_KEY, 'not json');
assert.equal(session.restoreReviewSession(storage, owner, questions, null, now + 70).status, 'invalid');
assert.equal(storage.getItem(session.REVIEW_SESSION_KEY), null);
storage.setItem(session.REVIEW_SESSION_KEY, ' '.repeat(1_000_001));
assert.equal(session.restoreReviewSession(storage, owner, questions, null, now + 70).status, 'invalid', 'oversized payloads are rejected before parsing');
assert.equal(session.restoreReviewSession(null, owner, questions).status, 'unavailable');
const unavailable = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }, removeItem() { throw Error('blocked'); } };
assert.equal(session.saveReviewSession(unavailable, replacement), false);
assert.equal(session.restoreReviewSession(unavailable, owner, questions).session, null);
assert.equal(session.reviewSessionReturnHref('javascript:alert(1)'), '/learn/review#learning-review');

// Execute real ReviewWorkspace event handlers, then remount it as a route navigation would.
let auth = { user: { id: owner }, isLoading: false };
let progress = { isMounted: true, quizResults: {}, quizHistory: [], completedLectures: {}, revisedQuestionCount: 0, lastVisitedLectureId: null };
let sync = { ready: true, values: {} };
let answersSaved = 0;
let focusedPracticeList = false;
progress.saveQuizResult = record => { answersSaved++; progress.quizResults = { ...progress.quizResults, [record.questionId]: record }; };
let hooks = [], cursor = 0, uuid = 1;
const fakeReact = { ...React, useMemo: compute => compute(), useEffect() {},
  useState(initial) { const index = cursor++; if (!(index in hooks)) hooks[index] = typeof initial === 'function' ? initial() : initial; return [hooks[index], next => { hooks[index] = typeof next === 'function' ? next(hooks[index]) : next; }]; },
  useRef(initial) { const index = cursor++; if (!(index in hooks)) hooks[index] = { current: initial }; return hooks[index]; } };
const Link = () => null;
const FocusReview = () => null;
const SyncStatus = () => null;
const recordedChecks = [];
function client(relative, { react = fakeReact, browserGlobals = {} } = {}) {
  const file = path.join(root, relative);
  const exports = {};
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), { fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const localRequire = name => {
    if (name === 'react') return react;
    if (name === 'next/link') return Link;
    if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams(browser.location.search) };
    if (name === '@/contexts/AuthContext') return { useAuth: () => auth };
    if (name === '@/contexts/CurriculumProgressContext') return { useCurriculumProgress: () => progress };
    if (name === '@/contexts/LearningSyncContext') return { useLearningSync: () => sync };
    if (name === '@/utils/analytics') return { trackEvent(name, params) {
      if (params?.placement === 'reading_unit_check') recordedChecks.push({name, params});
    } };
    if (name === '@/data/tsubo/studyStorage') return { recordAnswerInStore() {} };
    if (name === './LearningFocusReview') return FocusReview;
    if (name === './LearningSyncStatus') return SyncStatus;
    if (name === './QuestionEvidence') return () => null;
    if (name === './ContentNavigationLink') return Link;
    if (name.startsWith('@/')) return load('src/' + name.slice(2));
    return require(name);
  };
  vm.runInNewContext(compiled, { exports, require: localRequire, window: browser, URLSearchParams, Date, console, requestAnimationFrame: action => action(),
    document: { getElementById: value => value === 'practice-reviews' ? { scrollIntoView() {}, focus() { focusedPracticeList = true; } } : null },
    crypto: { randomUUID: () => `00000000-0000-4000-8000-${String(uuid++).padStart(12, '0')}` }, setTimeout, clearTimeout, ...browserGlobals });
  return exports.default;
}
const Panel = client('src/components/learning/LearningReviewPanel.tsx');
const Card = client('src/components/learning/ReviewQuestionCard.tsx');
const LectureReturnLink = client('src/components/learning/ReviewLectureReturnLink.tsx');
let workspace, workspaceProps, tree;
function mount(props = {}) {
  hooks = []; cursor = 0;
  const outer = Panel(props);
  if (typeof outer.type !== 'function') { tree = outer; workspace = null; return; }
  workspace = outer.type; workspaceProps = outer.props; render();
}
function render() { cursor = 0; tree = workspace(workspaceProps); }
function nodes(node, list = []) {
  if (Array.isArray(node)) { node.forEach(item => nodes(item, list)); return list; }
  if (!node || typeof node !== 'object') return list;
  list.push(node); nodes(node.props?.children, list); return list;
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join('');
  return typeof node === 'string' || typeof node === 'number' ? String(node) : node && typeof node === 'object' ? text(node.props?.children) : '';
}
function button(label) { const node = nodes(tree).find(node => node.type === 'button' && text(node).includes(label)); assert(node, label); return node; }
function showsCaseReview() { return nodes(tree).some(node => node.type === FocusReview); }
const { CURRICULUM_CHAPTERS_META } = load('src/data/curriculumOutline');
mount();
assert(!showsCaseReview(), 'A new learner is not shown advanced case reasoning controls');
assert(button('最初の確認問題を解く'));
assert(text(tree).includes('回答履歴はまだありません'));
assert(!text(tree).includes('今日の復習：0問') && !text(tree).includes('間違えた問題：0問') && !text(tree).includes('前回の講義を読む'));
assert(nodes(tree).some(node => node.type === Link && node.props.href === '/learn/lectures/getting-started' && text(node) === '第1講を読む'));
assert(nodes(tree).some(node => node.type === Link && node.props.href === '/learn#course-mini-case-intro'));
progress.revisedQuestionCount = 1;
mount();
assert(text(tree).includes('更新前に答えた問題が1問あります。以前の回答は採点に含めません。'));
assert(!text(tree).includes('回答履歴はまだありません'));
progress.revisedQuestionCount = 0;
progress.completedLectures = { 'lecture-yinyang-1': true }; progress.lastVisitedLectureId = 'lecture-yinyang-2'; mount();
assert(!showsCaseReview(), 'Basic study remains focused on review and short examples');
assert(nodes(tree).some(node => node.type === Link && node.props.href === '/learn#course-mini-case-yinyang'));
progress.completedLectures = { 'lecture-diagnosis-1': false }; progress.lastVisitedLectureId = null; mount();
assert(!showsCaseReview(), 'An unchecked completion flag does not imply clinical study');
for (const chapter of CURRICULUM_CHAPTERS_META.filter(chapter => ['stage-2', 'stage-3'].includes(chapter.stageId))) {
  progress.completedLectures = { [chapter.lectureIds[0]]: true }; mount();
  assert(showsCaseReview(), chapter.id + ': later chapter study preserves case review');
}
progress.completedLectures = {}; progress.lastVisitedLectureId = 'lecture-diagnosis-1'; mount();
assert(showsCaseReview(), 'Returning to a later lecture preserves its case-learning context');
progress.lastVisitedLectureId = null; progress.quizResults = { fixture: { kind: 'lecture', lectureId: 'lecture-pathomechanism-1' } }; mount();
assert(showsCaseReview(), 'A later lecture answer is also a study record');
progress.quizResults = {};
const { PROGRESSIVE_CASES } = load('src/data/progressiveCases');
const { CASE_REASONING_RUBRICS } = load('src/data/caseReasoningRubrics');
const { getCaseRevision, readCaseLearningRecords } = load('src/utils/learningFocus');
const caseItem = PROGRESSIVE_CASES[0];
const caseRecord = { caseId: caseItem.id, score: 36, revision: getCaseRevision(caseItem.id),
  answers: Object.fromEntries(caseItem.steps.map((step, index) => [index, step.options.findIndex(option => option.points === 2)])),
  reasonAnswers: Object.fromEntries(CASE_REASONING_RUBRICS[caseItem.id].map((rubric, index) => [index, rubric.filter(reason => reason.supports).map(reason => reason.id)])),
  safetyReviewRequired: false, answeredAt: '2026-10-08T00:00:00.000Z' };
sync.values = { ['case:' + caseItem.id]: caseRecord };
assert.equal(readCaseLearningRecords(sync.values).length, 1, 'The case-only history fixture is valid'); mount();
assert(showsCaseReview(), 'Case history alone keeps its review even without lecture progress');
sync = { ready: false, values: sync.values }; mount();
assert(!showsCaseReview(), 'Unready owner data does not reveal the previous owner case history');
sync = { ready: true, values: { ['case:' + caseItem.id]: { ...caseRecord, revision: 'obsolete' } } }; mount();
assert(!showsCaseReview(), 'An obsolete case record does not trigger advanced suggestions');
sync.values = {};
mount();
button('最初の確認問題を解く').props.onClick(); render();
assert.equal(JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY)).questions.length, 1);
storage.removeItem(session.REVIEW_SESSION_KEY);
progress.lastVisitedLectureId = 'lecture-intro-1';
mount();
button('未回答の確認問題を解く').props.onClick(); render();
progress.lastVisitedLectureId = null;
const started = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
button(questions[0].options[questions[0].correctIndex]).props.onClick(); render();
const grade = button('回答を確定').props.onClick;
grade(); grade(); render();
assert.equal(answersSaved, 1, 'actual handler ignores a rapid second submit');
assert(text(tree).includes('正解です。'));
assert(nodes(tree).some(node => node.props?.id === 'learning-review-feedback' && node.props.tabIndex === -1));
const publicLectureHref = '/learn/lectures/getting-started#lecture-review';
const lectureUrl = new URL(session.reviewSessionLectureHref(publicLectureHref, started.id), 'https://www.haritaro.jp');
assert.equal(lectureUrl.hash, '#lecture-review');
assert.equal(lectureUrl.searchParams.get('reviewSession'), started.id);
assert.equal(session.reviewSessionLectureHref(publicLectureHref, 'invalid'), publicLectureHref);
browser.location.search = lectureUrl.search;
const actualLectureReturn = LectureReturnLink();
assert.equal(actualLectureReturn.props.href, session.reviewSessionReturnHref(started.id));
assert.equal(text(actualLectureReturn), '中断した復習に戻る');
browser.location.search = '?reviewSession=invalid';
assert.equal(text(LectureReturnLink()), '全講義の復習へ');
assert.equal(LectureReturnLink().props.href, '/learn/review#learning-review');
const explanation = nodes(tree).find(node => node.type === Link && text(node) === '講義で解説を読む');
browser.location.search = new URL(explanation.props.href, 'https://www.haritaro.jp').search;
const card = Card({ questions: LEARNING_QUESTIONS, lectureId: questions[0].lectureId });
const back = nodes(card).find(node => node.type === Link && text(node) === '中断した復習に戻る');
assert(back);
assert.equal(back.props.href, session.reviewSessionReturnHref(started.id));
browser.location.search = new URL(back.props.href, 'https://www.haritaro.jp').search;
mount();
assert(text(tree).includes('中断した復習を再開しました'));
assert(text(tree).includes('正解です。'));
assert.equal(answersSaved, 1, 'restoration does not add an answer or alter its interval');
assert(!nodes(tree).some(node => node.type === 'button' && text(node) === '回答を確定'));
button('次の問題へ').props.onClick(); render();
button(questions[1].options[0]).props.onClick(); render();
mount();
assert(nodes(tree).some(node => node.type === 'button' && node.props['aria-pressed'] && text(node).includes(questions[1].options[0])), 'unsubmitted selection returns on the same question');
assert(text(tree).includes('2 / 3'));
const resumeCurrent = nodes(tree).find(node => node.type === Link && node.props.href === '#learning-review-practice');
assert.equal(text(resumeCurrent), '2問目から続ける');
const alternateSets = nodes(tree).find(node => node.type === 'details' && text(node).includes('別の問題セットを始める'));
assert(alternateSets && !alternateSets.props.open);
assert(nodes(alternateSets).some(node => node.type === 'button' && text(node) === '未回答の確認問題を解く'));
assert(nodes(tree).indexOf(resumeCurrent) < nodes(tree).indexOf(alternateSets));
button('回答を確定').props.onClick(); render();
button('次の問題へ').props.onClick(); render();
button(questions[2].options[0]).props.onClick(); render();
button('回答を確定').props.onClick(); render();
button('復習を完了する').props.onClick(); render();
assert.equal(storage.getItem(session.REVIEW_SESSION_KEY), null);
assert(text(tree).includes('今回の復習が完了しました'));
assert(nodes(tree).some(node => node.props?.id === 'learning-review-complete' && node.props.tabIndex === -1));
mount();
assert(!text(tree).includes(questions[2].question), 'completed sets cannot resurrect');
browser.location.search = ''; mount();
button('未回答の確認問題を解く').props.onClick(); render();
const legacySession = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
storage.setItem(session.REVIEW_SESSION_KEY, JSON.stringify({ ...legacySession, owner: 'former-account' }));
mount();
assert.equal(storage.getItem(session.REVIEW_SESSION_KEY), null);
assert(!nodes(tree).some(node => node.props?.id === 'learning-review-practice'), 'A former account session is discarded for guest review');
progress.isMounted = false; mount();
assert(text(tree).includes('このブラウザーの学習記録を読み込んでいます。'));
progress.isMounted = true;

// A real generated acupoint question follows the same route return without a textbook-map entry.
const { ACUPOINTS_MASTER } = load('src/data/tsubo/acupointsMaster');
const { generateQuestionsForPoints } = load('src/data/tsubo/quizData');
const { questionRevision } = load('src/utils/learningReview');
const generated = generateQuestionsForPoints(ACUPOINTS_MASTER, 'meridian_of_point', undefined, 'session-regression').find(q => q.acupointCode === 'LI4');
assert(generated);
const ordered = [...generated.options].sort((a,b) => a.id.localeCompare(b.id));
const correctIndex = ordered.findIndex(option => option.id === generated.correctOptionId);
const acupoint = { id: `tsubo-${generated.acupointCode}-${generated.skill}`, question: generated.prompt,
  options: ordered.map(option => option.text), correctIndex, explanation: generated.explanation,
  lectureId: 'lecture-treatment-8', lectureTitle: 'LI4・経穴演習', chapterId: 'tsubo', chapterTitle: '経穴演習', kind: 'acupoint',
  href: '/tsubo/practice', revision: questionRevision(generated.prompt, [ordered[correctIndex].text], 0, generated.explanation) };
auth = { user: { id: owner }, isLoading: false };
progress.quizResults[acupoint.id] = { ...acupoint, questionId: acupoint.id, questionText: acupoint.question, correctAnswerIndex: acupoint.correctIndex, practiceHref: acupoint.href };
progress.completedLectures = { 'lecture-diagnosis-1': true };
browser.location.search = ''; mount();
nodes(tree).find(node => node.type === FocusReview).props.onStart([acupoint]); render();
button(acupoint.options[correctIndex]).props.onClick(); render();
button('回答を確定').props.onClick(); render();
const acupointExplanation = nodes(tree).find(node => node.type === Link && text(node) === '講義で解説を読む');
browser.location.search = new URL(acupointExplanation.props.href, 'https://www.haritaro.jp').search;
const acupointCard = Card({ questions: LEARNING_QUESTIONS, lectureId: acupoint.lectureId });
assert(text(acupointCard).includes(acupoint.question));
assert(nodes(acupointCard).some(node => node.type === Link && text(node) === '経穴演習で確認'));
const acupointBack = nodes(acupointCard).find(node => node.type === Link && text(node) === '中断した復習に戻る');
assert(acupointBack);
browser.location.search = new URL(acupointBack.props.href, 'https://www.haritaro.jp').search;
const savedBeforeReturn = answersSaved; mount();
assert(text(tree).includes(acupoint.question));
assert(text(tree).includes('正解です。'));
assert.equal(answersSaved, savedBeforeReturn, 'acupoint restoration also never replays grading');

// Exercise the real detour and return handlers with a full ten-question review.
session.saveReviewSession(storage, null);
browser.location.search = '';
progress.quizResults = Object.fromEntries(tenQuestions.map(question => [question.id, { nextReviewDate: '2000-01-01', isCorrect: false }]));
progress.completedLectures = {};
progress.lastVisitedLectureId = null;
const answersBeforeDetour = answersSaved;
mount();
button('今日の復習').props.onClick(); render();
button(tenQuestions[0].options[tenQuestions[0].correctIndex]).props.onClick(); render();
button('回答を確定').props.onClick(); render();
button('次の問題へ').props.onClick(); render();
button(tenQuestions[1].options[tenQuestions[1].correctIndex]).props.onClick(); render();
button('回答を確定').props.onClick(); render();
const originalUi = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
const originalOptions = nodes(tree).filter(node => node.type === 'button' && node.props.className?.includes('quiz-option')).map(text);
button('同じテーマの類題で確認').props.onClick(); render();
let detourUi = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
assert.equal(detourUi.returnTo.id, originalUi.id);
assert(text(tree).includes('元の復習（2 / 10問目）'));
assert(!nodes(tree).some(node => node.type === 'button' && text(node).includes('同じテーマの類題')), 'a detour offers return rather than an unbounded chain of detours');
const uiRelated = lectureQuestions.find(question => question.id === detourUi.questions[0].id);
button(uiRelated.options[uiRelated.correctIndex]).props.onClick(); render();
const savesBeforeReload = answersSaved;
mount();
assert.equal(answersSaved, savesBeforeReload);
assert(nodes(tree).some(node => node.type === 'button' && node.props['aria-pressed'] && text(node).includes(uiRelated.options[uiRelated.correctIndex])));
const submitDetour = button('回答を確定').props.onClick;
submitDetour(); submitDetour(); render();
assert.equal(answersSaved, answersBeforeDetour + 3, 'two original answers and one similar answer are each saved once');
mount();
assert(text(tree).includes('正解です。'));
assert.equal(answersSaved, answersBeforeDetour + 3, 'a reload after similar-question grading never scores again');
button('類題を終えて元の復習に戻る').props.onClick(); render();
let returnedUi = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
assert.equal(returnedUi.id, originalUi.id);
assert.equal(returnedUi.index, 1);
assert.equal(JSON.stringify(returnedUi.answers), JSON.stringify(originalUi.answers));
assert.deepEqual(nodes(tree).filter(node => node.type === 'button' && node.props.className?.includes('quiz-option')).map(text), originalOptions, 'original answer order and selected/submitted labels return unchanged');
assert(text(tree).includes('元の復習に戻りました'));
assert.equal(answersSaved, answersBeforeDetour + 3);
button('次の問題へ').props.onClick(); render();
assert(text(tree).includes('3 / 10'));
for (let i = 2; i < tenQuestions.length; i++) {
  assert(text(tree).includes(tenQuestions[i].question), 'the remaining queue keeps its original order');
  button(tenQuestions[i].options[tenQuestions[i].correctIndex]).props.onClick(); render();
  button('回答を確定').props.onClick(); render();
  button(i < tenQuestions.length - 1 ? '次の問題へ' : '復習を完了する').props.onClick(); render();
}
assert.equal(answersSaved, answersBeforeDetour + 11, 'all ten original questions plus one similar question produce eleven records');
assert.equal(storage.getItem(session.REVIEW_SESSION_KEY), null);

// Leaving a similar question before answering also retains the submitted original state.
progress.quizResults = {};
mount(); button('最初の確認問題を解く').props.onClick(); render();
button(tenQuestions[0].options[0]).props.onClick(); render();
button('回答を確定').props.onClick(); render();
const beforeEarlyReturn = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
button('同じテーマの類題で確認').props.onClick(); render();
const beforeEarlyReturnSaved = answersSaved;
button('元の復習に戻る').props.onClick(); render();
returnedUi = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
assert.equal(returnedUi.id, beforeEarlyReturn.id);
assert.equal(JSON.stringify(returnedUi.answers), JSON.stringify(beforeEarlyReturn.answers));
assert.equal(answersSaved, beforeEarlyReturnSaved, 'returning without answering a similar question creates no extra learning record');

// The compact index keeps its optional controls closed, but never hides a
// current question, restored-session notice, or a storage/sync warning.
session.saveReviewSession(storage, null);
browser.location.search = '';
progress.quizResults = { [questions[0].id]: { nextReviewDate: '2000-01-01', isCorrect: false } };
progress.completedLectures = {};
progress.lastVisitedLectureId = 'lecture-intro-1';
sync = { ready: true, values: {}, status: 'local' };
mount();
assert(nodes(tree).some(node => node.type === Link && text(node).includes('前回の講義を読む')), 'Normal review locations retain their resume link');
mount({ compact: true });
function compactDisclosure() { return nodes(tree).find(node => node.type === 'details' && node.props.className === 'curriculum-review-disclosure'); }
function outsideDisclosure() { const inside = new Set(nodes(compactDisclosure())); return nodes(tree).filter(node => !inside.has(node)); }
assert(compactDisclosure());
assert(!compactDisclosure().props.open, 'Optional index review controls start collapsed');
assert(text(nodes(compactDisclosure()).find(node => node.type === 'summary')).includes('今日の復習1問'), 'The due count is readable before opening');
assert(!nodes(tree).some(node => node.type === Link && text(node).includes('前回の講義を読む')), 'The compact index omits only its duplicate resume entry');
button('今日の復習').props.onClick(); render();
assert(outsideDisclosure().some(node => node.props?.id === 'learning-review-practice'), 'An active problem stays visible even when optional controls are closed');
const compactSession = JSON.parse(storage.getItem(session.REVIEW_SESSION_KEY));
browser.location.search = '?resumeReview=' + compactSession.id;
mount({ compact: true });
assert(outsideDisclosure().some(node => node.props?.role === 'status' && text(node).includes('中断した復習を再開しました')), 'Restored-session status is outside the disclosure');
assert(outsideDisclosure().some(node => node.props?.id === 'learning-review-practice'), 'Restored questions are not hidden');
sync.status = 'memory'; render();
assert(outsideDisclosure().some(node => node.type === SyncStatus), 'Failed durable storage keeps the sync warning outside the disclosure');
assert(text(tree).includes('学習履歴の保存状況は、この画面で確認できます。'));
assert(!text(tree).includes('保存・同期の状態'));
browser.sessionStorage = unavailable;
button(questions[0].options[0]).props.onClick(); render();
assert(outsideDisclosure().some(node => node.props?.role === 'status' && text(node).includes('途中状態を一時保存できません')), 'Temporary checkpoint failures remain visible');
browser.sessionStorage = storage;
session.saveReviewSession(storage, null);
browser.location.search = '';
storage.setItem(session.REVIEW_SESSION_KEY, 'invalid');
mount({ compact: true });
assert(outsideDisclosure().some(node => node.props?.role === 'status' && text(node).includes('再開できません')), 'Invalid checkpoint feedback remains visible');

// Compact storage presentation makes the browser-local state and failures visible.
const SyncStatusUI = client('src/components/learning/LearningSyncStatus.tsx');
for (const [status, ready, message] of [
  ['local', true, 'このブラウザーに保存されます'],
  ['local', false, 'このブラウザーの学習記録を読み込んでいます。'],
  ['memory', true, 'このブラウザーに学習履歴を保存できません'],
]) {
  sync = { ready, status };
  const syncTree = SyncStatusUI({ compact: true });
  const visibleStatus = nodes(syncTree).find(node => node.props?.role === 'status');
  assert(text(visibleStatus).includes(message));
  assert(!nodes(syncTree).some(node => node.type === 'details' || node.type === 'button'));
  if (status === 'memory') assert(text(syncTree).includes('この画面を閉じると入力内容が消えます'));
}

const { PRACTICE_REVIEW_QUESTIONS } = load('src/data/practiceReviewCatalog');
const { practiceReviewKey, readPracticeReview, recordPracticeReviewAnswer } = load('src/utils/practiceReview');
const { caseStudyAnswerKey, caseStudyAttemptKey } = load('src/utils/caseStudyProgress');
const { setLearningStorageAdapter } = load('src/utils/learningStorageBridge');
const atlasQuestion = PRACTICE_REVIEW_QUESTIONS.find(item => item.kind === 'atlas');
const caseQuestion = PRACTICE_REVIEW_QUESTIONS.find(item => item.kind === 'case');
const legacy = caseQuestion.caseStep;
const legacyKey = caseStudyAnswerKey(legacy.caseId, legacy.stepNumber);
const missed = legacy.options.find(option => !option.isCorrect);
assert.equal(new Set(PRACTICE_REVIEW_QUESTIONS.map(item => item.id)).size, PRACTICE_REVIEW_QUESTIONS.length);
sync = { ready: true, status: 'local', values: {
  [legacyKey]: { attempt: 'initial', optionId: missed.id, answeredAt: Date.now() },
} };
setLearningStorageAdapter({ owner: 'guest', values: () => sync.values, set(key, value) { sync.values[key] = value; } });
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
recordPracticeReviewAnswer(atlasQuestion, false, yesterday.getTime());
assert.equal(readPracticeReview(sync.values, caseQuestion).isCorrect, false, 'Earlier case answers are included');
assert.equal(readPracticeReview(sync.values, { ...atlasQuestion, revision: 'changed' }), undefined);
progress.quizResults = {};
session.saveReviewSession(storage, null);
browser.location.search = '';
mount({ practiceQuestions: [atlasQuestion, caseQuestion] });
assert.match(text(button('間違えた問題')), /2問/);
assert.match(text(button('今日の復習')), /1問/);
button('今日の復習').props.onClick(); render();
assert(focusedPracticeList);
const activityLinks = () => nodes(nodes(tree).find(node => node.props?.id === 'practice-reviews')).filter(node => node.type === Link).map(node => node.props.href);
assert.deepEqual(activityLinks(), [atlasQuestion.href]);
button('間違えた問題').props.onClick(); render();
assert.deepEqual(activityLinks(), [atlasQuestion.href, caseQuestion.href]);
recordPracticeReviewAnswer(caseQuestion, true);
recordPracticeReviewAnswer(atlasQuestion, true);
assert.equal(sync.values[legacyKey].optionId, missed.id, 'A case review does not overwrite the original practice answer');
assert.equal(sync.values[practiceReviewKey(caseQuestion.id)].mistakes, 1);
sync.values[caseStudyAttemptKey(legacy.caseId)] = 'new-attempt';
assert.equal(readPracticeReview(sync.values, caseQuestion).isCorrect, true, 'The new review result survives restarting the case');
render();
assert(!nodes(tree).some(node => node.type === 'button' && text(node).includes('間違えた問題')));
assert.deepEqual(activityLinks(), []);
setLearningStorageAdapter(null);

// Moving through a lecture's radio choices must not grade them or affect review history.
const ReadingCheck = client('src/components/curriculum/ReadingUnitCheck.tsx');
const { READING_UNIT_QUESTIONS, getReadingUnitQuestions } = load('src/data/publicLectures/readingUnitQuestions');
for (const { slug } of load('src/data/publicLectures/readingUnits').readingUnits) {
  const items = getReadingUnitQuestions(slug);
  const [first, extra] = ReadingCheck({ unitId: slug, questions: items }).props.children;
  assert.equal(first.props.question.id, items[0].id, slug + ' opens with one matching question');
  assert.equal(first.props.number, 1);
  assert.equal(extra.type, 'details');
  assert(!extra.props.open, slug + ' keeps more questions optional');
  const others = nodes(extra).filter(node => node.type === first.type);
  assert.deepEqual(others.map(node => node.props.question.id), Array.from(items.slice(1), item => item.id));
  assert(others.every((node, index) => node.props.number === index + 2));
}
const [readingQuestion] = READING_UNIT_QUESTIONS;
const readingElement = ReadingCheck({ unitId: 'getting-started', questions: [readingQuestion] }).props.children[0];
function renderReading() { cursor = 0; tree = readingElement.type(readingElement.props); }
function choices() { return nodes(tree).filter(node => node.type === 'input' && node.props.type === 'radio'); }
hooks = []; progress.quizResults = {}; answersSaved = 0;
renderReading();
assert(button('回答を確定').props.disabled);
choices()[0].props.onChange(); renderReading();
choices()[1].props.onChange(); renderReading();
assert.equal(answersSaved, 0);
const confirm = button('回答を確定').props.onClick;
confirm(); confirm(); renderReading();
assert.equal(answersSaved, 1, 'Double activation saves one attempt');
assert(choices().every(option => option.props.disabled));
hooks = []; renderReading();
assert(choices()[1].props.checked, 'A saved answer remains graded after a visit');
button('もう一度解く').props.onClick(); renderReading();
assert(button('回答を確定').props.disabled && !choices().some(option => option.props.checked));
assert.equal(answersSaved, 1);
choices()[0].props.onChange(); renderReading(); button('回答を確定').props.onClick(); renderReading();
assert.equal(answersSaved, 2, 'An explicitly confirmed retry adds one new attempt');
assert.deepEqual(recordedChecks.map(event => event.name), ['quiz_start', 'quiz_answer', 'quiz_complete']);
for (const event of recordedChecks) {
  assert.deepEqual(Object.keys(event.params).sort(), ['lecture_id', 'placement', 'tool_id', 'total']);
}

// A jump within the published lecture changes its URL but only body parts are reading positions.
const lessonWindow = Object.assign(new EventTarget(), {
  location: { pathname: '/learn/lectures/yin-yang-basics', hash: '' }, innerHeight: 800, scrollY: 0,
});
const lessonParts = ['first', 'second', 'third'].map((id, index) => ({
  dataset: { lecturePart: id },
  getBoundingClientRect: () => ({ top: 400 + index * 1000 - lessonWindow.scrollY, bottom: 1400 + index * 1000 - lessonWindow.scrollY }),
}));
const lessonTargets = new Map(lessonParts.map(part => [part.dataset.lecturePart, { closest: () => part }]));
lessonTargets.set('lecture-review', { closest: () => null });
const visitedParts = [];
const exercises = [];
progress.recordVisitedLecture = (id, kind) => (kind === 'exercise' ? exercises : visitedParts).push(id);
let scheduledFrame;
const positionCleanups = [];
const LecturePosition = client('src/components/curriculum/PublicLecturePosition.tsx', {
  react: { useEffectEvent: action => action, useEffect: effect => positionCleanups.push(effect()) },
  browserGlobals: {
    window: lessonWindow,
    document: { getElementById: id => lessonTargets.get(id) ?? null, querySelectorAll: () => lessonParts },
    requestAnimationFrame: action => { scheduledFrame = action; return 1; },
    cancelAnimationFrame: () => { scheduledFrame = undefined; },
  },
});
function visitPosition(hash, scrollY, restore = false) {
  lessonWindow.location.hash = hash;
  lessonWindow.scrollY = scrollY;
  if (restore) lessonWindow.dispatchEvent(new Event('hashchange'));
  lessonWindow.dispatchEvent(new Event('scroll'));
  scheduledFrame?.();
  scheduledFrame = undefined;
}
LecturePosition({ lectureId: 'first', trackPart: true });
assert.equal(visitedParts.at(-1), 'first');
visitPosition('#lecture-review', 3420);
visitPosition('#lecture-review', 3500);
assert.deepEqual(visitedParts, ['first'], 'Jumping to and scrolling within the quiz keeps the first reading position');
visitPosition('#lecture-review', 1320);
assert.equal(visitedParts.at(-1), 'second', 'Scrolling back into the body tracks the actual visible part');
visitPosition('#third', 2340);
assert.equal(visitedParts.at(-1), 'third', 'A managed deep link records its explicit part without a native hashchange');
visitPosition('#lecture-review', 3420);
assert.equal(visitedParts.at(-1), 'third', 'The quiz also preserves a later reading position');
visitPosition('#first', 340, true);
assert.equal(visitedParts.at(-1), 'first', 'Browser history restoration still follows the linked body part');
for (const cleanup of positionCleanups.splice(0)) cleanup?.();
visitPosition('#lecture-review', 3500);
const previousVisitCount = visitedParts.length;
LecturePosition({ lectureId: 'first', trackPart: true });
assert.equal(visitedParts.length, previousVisitCount, 'Opening a review bookmark preserves older saved progress');
for (const cleanup of positionCleanups.splice(0)) cleanup?.();

LecturePosition({ lectureId: 'lecture-meridians-2', exercise: true });
assert.deepEqual(exercises, ['lecture-meridians-2']);
assert.equal(visitedParts.length, previousVisitCount, 'Opening a separate exercise preserves the exact lecture part');
for (const cleanup of positionCleanups.splice(0)) cleanup?.();

// Execute the actual lecture key handler, extracted with the TypeScript AST.
const readerFile = path.join(root, 'src/components/curriculum/CurriculumLectureReader.tsx');
const ast = ts.createSourceFile(readerFile, fs.readFileSync(readerFile, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let keyFunction;
function inspect(node) { if (ts.isVariableDeclaration(node) && node.name.getText(ast) === 'handleKeyDown') keyFunction = node.initializer.getText(ast); ts.forEachChild(node, inspect); }
inspect(ast); assert(keyFunction);
const handlerExports = {}, pushes = [];
vm.runInNewContext(ts.transpileModule(`exports.handle = ${keyFunction}`, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText,
  { exports: handlerExports, getLectureShortcut: load('src/utils/lectureKeyboardNavigation').getLectureShortcut,
    previousHref: '/previous-lecture', nextHref: '/next-lecture', router: { push: href => pushes.push(href) } });
function key(key, flags = {}, interactive = false) {
  let prevented = false;
  handlerExports.handle({ key, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, isComposing: false, defaultPrevented: false,
    target: { isContentEditable: false, closest: () => interactive ? {} : null }, ...flags, preventDefault() { prevented = true; } });
  return prevented;
}
assert.equal(key('ArrowLeft', { altKey: true }), false);
assert.equal(key('ArrowRight', { altKey: true }), false);
for (const flag of ['altKey','ctrlKey','metaKey','shiftKey','isComposing','defaultPrevented']) assert.equal(key('[', { [flag]: true }), false);
assert.equal(key('[', {}, true), false);
assert.equal(pushes.length, 0, 'browser history, composing and interactive controls are untouched');
assert.equal(key('['), true); assert.equal(key(']'), true);
assert.deepEqual(pushes, ['/previous-lecture','/next-lecture']);
console.log('Passed: staged basic/case review entry, revision-safe temporary review sessions, ten-question queue preservation across a similar-question detour/reload/return, duplicate-submit protection, completion/new sets/owner isolation, blocked storage, and real lecture keyboard handlers.');
