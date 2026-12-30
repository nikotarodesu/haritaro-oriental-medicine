/* eslint-disable @typescript-eslint/no-require-imports -- Matches the existing CommonJS regression runner. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(name) {
  const base = path.resolve(root, name);
  if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
  const file = [base + '.ts', base + '.tsx', path.join(base, 'index.ts')].find(candidate => fs.existsSync(candidate));
  assert(file, `Cannot resolve ${name}`);
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    },
  }).outputText;
  vm.runInNewContext(code, { exports, URL, require: id => {
    if (id.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_, name) => String(name) }) };
    if (id === 'next/link') return { __esModule: true, default: props => React.createElement('a', { href: props.href, className: props.className }, props.children) };
    if (id === '@/components/design/PageIntro') return { __esModule: true, default: ({ title, children }) => React.createElement('header', null, title, children) };
    if (id === '@/contexts/CurriculumProgressContext') return { useCurriculumProgress: () => progress };
    if (id === '@/utils/analytics') return { trackEvent() {} };
    if (id.startsWith('@/')) return load('src/' + id.slice(2));
    if (id.startsWith('.')) return load(path.resolve(path.dirname(file), id));
    return require(id);
  } }, { filename: file });
  return exports;
}
const progress = { isMounted: false };
const home = renderToStaticMarkup(React.createElement(load('src/app/page').default));
assert.match(home, /role="search"/);
assert.match(home, /action="\/search"/);
assert.equal((home.match(/role="search"/g) ?? []).length, 1);
assert(home.indexOf('role="search"') < home.indexOf('name="cover-mode"'), 'Search is accessible from every mode');
assert.match(home, /<input(?=[^>]*type="search")(?=[^>]*name="q")[^>]*>/);
const destinationPairs = [['/tsubo','はり太郎のツボ図鑑'], ['/learn','はり太郎の東洋医学'], ['/clinical','はり太郎の臨床演習']];
for (const [href, name] of destinationPairs) assert(home.includes(`href="${href}"`) || home.includes(`href="${href}#`), name);
for (const label of ['調べる', '学ぶ', '練習する']) assert(home.includes(`value="${label}"`));
for (const href of ['/learn/acupuncture', '/research', '/library', '/clinical']) assert(home.includes(`href="${href}"`));
assert.equal((home.match(/name="cover-point"/g) ?? []).length, 4);
assert.equal((home.match(/<details\b/g) ?? []).length, 4);
assert(!home.includes('cover-case') && !home.includes('解答例を読む'), 'Home does not show the case prompt or its answer');
assert(!/<details[^>]*\bopen\b/.test(home));
assert.match(home, /href="\/symptoms"[^>]*>症状から探す/);
assert.doesNotMatch(home, /aria-label="気になる症状から探す"/, 'Use one path to the symptoms guide instead of repeated shortcuts');
assert.doesNotMatch(home, />\s*知\s*</);
assert.match(home, /<h1 class="cover-site-heading">はり太郎の東洋医学<\/h1>/);
const latest = load('src/data/researchData').getResearchArticlesNewestFirst().slice(0, 3);
for (const { slug } of latest) assert(home.includes('href="/research/' + slug + '"'));
for (const heading of ['ツボを図で探す', '東洋医学を学ぶ', '症例で見立てを練習']) assert(home.includes(`>${heading}</h2>`));
const firstCase = load('src/data/cases/caseStudyCatalog').CASE_STUDY_DESCRIPTORS[0];
const homeFind = home.split('aria-labelledby="find-title"')[1].split('</section>')[0];
assert(homeFind.includes('href="/tsubo" class="reading-start"'));
const homeStudy = home.split('aria-labelledby="study-title"')[1].split('</section>')[0];
assert(home.includes('href="/note"') && home.includes('data-analytics-action="home_solo"'));
assert(!home.includes('無料・登録不要'));
const homePractice = home.split('aria-labelledby="practice-title"')[1].split('</section>')[0];
assert.equal((homeStudy.match(/class="reading-start"/g) ?? []).length, 1);
assert(homeStudy.includes('href="/learn#reading-topics"') && homeStudy.includes('全16講から選ぶ'));
assert.match(homeStudy, /<a(?=[^>]*href="\/learn#reading-topics")(?=[^>]*data-home-scroll-target="cover-contents")[^>]*>/,
  'Study uses its in-page index and preserves the dedicated index as a fallback');
assert.match(home, /<h2(?=[^>]*id="cover-contents")(?=[^>]*tabindex="-1")[^>]*>/i,
  'Keyboard navigation can focus the index heading');
assert(!homeStudy.includes('href="/learn/essentials"'));
assert.equal((homePractice.match(/class="reading-start"/g) ?? []).length, 1);
assert(homePractice.includes(`href="/cases/${firstCase.id}" class="reading-start"><strong>頭痛の初級5問を解く</strong>`));
assert(homePractice.includes('href="/clinical"'));
for (const href of ['/learn/review', '/simulator', '/learn#mini-case-topics']) assert(!homePractice.includes(`href="${href}"`), 'Practice home delegates secondary destinations to its hub');
assert(!homePractice.includes('href="/clinical/simulation"'), 'The game has a separate practice panel');
assert.match(home, /class="cover-game"><a href="\/clinical\/simulation" class="cover-game-link"/);
assert(!homePractice.includes('href="/cases#case-catalog"'), 'The catalog is not a competing home primary action');
assert(home.includes('href="/learn/acupuncture"'), 'The acupuncture guide remains available from home');
assert(home.indexOf('role="search"') < home.indexOf('href="/symptoms"'));
assert(home.indexOf('href="/symptoms"') < home.indexOf('class="platform-series-grid"'), 'The general guide follows search and precedes the learning paths');
for (const mode of [homeFind, homeStudy, homePractice]) {
  assert.equal((mode.match(/class="reading-start"/g) ?? []).length, 1, 'One primary action per mode');
  assert.equal((mode.match(/class="cover-examples"/g) ?? []).length, 1, 'One shared secondary action per mode');
  assert(mode.indexOf('class="reading-start"') < mode.indexOf('class="cover-examples"'), 'Primary precedes secondary');
}
const homeGame = home.split('class="cover-game-link"')[1].split('</a>')[0];
assert(homeGame.indexOf('ゲームで問診を体験') < homeGame.indexOf('<img'), 'Mobile game entry starts with its accessible title, not decorative art');
const coverCss = fs.readFileSync(path.join(root, 'src/app/platform.css'), 'utf8');
assert.match(coverCss, /\.cover-tagline\s*\{[^}]*white-space:\s*normal;/,
  'Short tagline wraps only when needed instead of overflowing narrow or enlarged text');
const atlasIndexCss = fs.readFileSync(path.join(root, 'src/app/tsubo/atlas-index.module.css'), 'utf8');
assert.match(atlasIndexCss, /\.header \.intro\s*\{[^}]*white-space:\s*normal;/,
  'Atlas introduction can reflow at narrow widths and large text');

assert.match(coverCss, /\.cover-examples\s*\{[^}]*color:\s*var\(--accent-readable\)/);
assert.match(coverCss, /\.cover-examples a\s*\{[^}]*justify-content:\s*space-between;[^}]*min-height:\s*2\.75rem/);
assert.match(coverCss, /grid-template-areas:\s*"copy art arrow"/);
assert.match(coverCss, /grid-template-areas:\s*"art art" "copy arrow"/);
const knownReading = load('src/data/publicLectures/readingUnits').readingUnits[2];
progress.isMounted = true;
progress.lastVisitedLectureId = knownReading.parts[0].lectureId;
progress.quizResults = {};
const homeWithHistory = renderToStaticMarkup(React.createElement(load('src/app/page').default));
const returningFind = homeWithHistory.split('aria-labelledby="find-title"')[1].split('</section>')[0];
assert(returningFind.indexOf('href="/symptoms"') < returningFind.indexOf('続きから読む'), 'Symptom entry is prioritized over personalized lecture resumption');
assert(returningFind.includes('続きから読む'), 'Keep the optional resume feature for returning learners');
progress.isMounted = false;
delete progress.lastVisitedLectureId;

const figure = home.match(/<a[^>]+href="\/tsubo\/li4#acupoint-diagram"[^>]*>[\s\S]*?<\/a>/)?.[0];
assert(figure?.includes('hegu-ink.webp') && figure.includes('platform-hand-point'), 'The cover links the marked hand illustration to the position diagram');
for (const [code, name, reading] of [['st36', '足三里', 'あしさんり'], ['pc6', '内関', 'ないかん'], ['lr3', '太衝', 'たいしょう']]) {
  const card = home.split('href="/tsubo/' + code + '#acupoint-diagram"')[1]?.split('</a>')[0];
  assert(card?.includes(code + '-ink.webp') && card.includes('<strong>' + name + '</strong>') && card.includes(reading) && card.includes(code.toUpperCase()));
}
for (const [code, x, y] of [['li4', '44%', '58.5%'], ['pc6', '51.7%', '34.25%'], ['st36', '46%', '41%'], ['lr3', '36%', '54%']]) {
  const card = home.split(`href="/tsubo/${code}#acupoint-diagram"`)[1]?.split('</a>')[0];
  assert(card?.includes(`data-portrait="${code}"`) && card.includes(`style="left:${x};top:${y}"`),
    code + ': the home marker stays registered to its own drawing');
}
const collection = JSON.parse(home.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
assert.equal(collection.name, 'はり太郎の東洋医学');
assert.match(load('src/config/seo').SITE_TITLE, /^はり太郎の東洋医学｜/);
for (const service of ['361のツボ', '講義', '模擬症例']) assert(collection.description.includes(service));
assert.equal(collection.description, load('src/config/series').PLATFORM_DESCRIPTION, 'The collection keeps the existing site description');
assert.equal(collection.isPartOf['@id'], 'https://www.haritaro.jp/#website');
assert.deepEqual(collection.mainEntity.itemListElement.map(item => [new URL(item.url).pathname, item.name]), destinationPairs);
assert(!home.includes('学習履歴を確認中') && !home.includes('href="/pricing"') && !home.includes('href="/notes"'));

const reading = renderToStaticMarkup(React.createElement(load('src/app/learn/page').default));
const { getPublicLectureGroups } = load('src/data/publicLectures');
const { readingUnits, getLectureIndexGroups, readingPartHref, readingLinkHref } = load('src/data/publicLectures/readingUnits');
const { readingLectureMerges } = load('src/data/publicLectures/readingLectureMerges');
for (const href of [readingUnits[0].href, '/learn/acupuncture', '/diagnosis', '/articles', '/clinical']) assert(reading.includes('href="' + href + '"'), href);
assert.match(reading, /href="#reading-topics"[^>]*>全16講から選ぶ/);
assert.match(reading, /<details class="more"><summary><span>図解記事・文献・関連演習<\/span>/);
assert(reading.indexOf('id="reading-topics"') < reading.indexOf('<details class="more"'));
assert(reading.includes('href="/learn/review"'), 'Review remains accessible from the learning hub');
assert(reading.includes('href="/learn/essentials"'), 'The illustrated recap remains available under More');
assert(reading.includes(`全${readingUnits.length}講`) && reading.includes('要点まとめと確認問題'));
assert(!reading.includes('href="/curriculum"') && !reading.includes('href="/learn/courses'));
const readingChapters = getLectureIndexGroups('reading');
const sourceChapters = getPublicLectureGroups('reading');
const readingOrder = readingChapters.flatMap(group => group.entries.map(entry => entry.href));
assert.equal(readingUnits.length + readingLectureMerges.length, 24, 'The previous 24 addresses remain accounted for');
for (const [former, current] of readingLectureMerges) {
  assert(!readingUnits.some(unit => unit.slug === former), former + ' is no longer a separate lecture');
  assert(readingUnits.some(unit => unit.slug === current), current + ' is a current lecture');
}
assert.equal(readingOrder.join('|'), readingUnits.map(unit => unit.href).join('|'));
assert.equal(new Set(readingOrder).size, readingOrder.length);
for (const href of readingOrder) assert(reading.includes(`href="${href}"`), href);
for (const chapter of sourceChapters) {
  const contained = readingUnits.filter(unit => unit.chapter === chapter.id).flatMap(unit => unit.parts.map(part => part.lectureId));
  assert.equal([...contained].sort().join('|'), chapter.entries.map(entry => entry.id).sort().join('|'), chapter.id + ' contains each original part once');
}
for (const unit of readingUnits) {
  for (const part of unit.parts) {
    assert.equal(readingPartHref(part.lectureId), unit.href + '#' + part.anchor);
    assert.equal(readingLinkHref('/curriculum/' + part.lectureId, unit.href), '#' + part.anchor);
  }
}
const contentsStart = reading.indexOf('<section id="learn-courses-heading"');
const contentsEnd = reading.indexOf('<details class="more"', contentsStart);
assert(contentsStart >= 0 && contentsEnd > contentsStart, 'Lecture contents are the first group after the introduction');
const contents = reading.slice(contentsStart, contentsEnd);
assert.equal((reading.match(/id="learn-courses-heading"/g) || []).length, 1, 'The hub has one lecture index');
assert(contents.includes('id="learning-path-title"') && contents.includes('id="reading-topics"'), 'Existing lecture index bookmarks reach the same section');
assert(!contents.includes('href="/curriculum/lecture-'), 'The reading index uses the consolidated URLs; original exercise addresses have their own index');
const exerciseStart = reading.indexOf('aria-labelledby="exercise-topics"', contentsEnd);
const exerciseEnd = reading.indexOf('aria-labelledby="mini-case-topics"', exerciseStart);
assert(exerciseStart > contentsEnd && exerciseEnd > exerciseStart, 'The exercise index precedes the mini cases');
const miniCase = load('src/data/courseMiniCases').COURSE_MINI_CASES.intro;
assert(reading.includes('id="mini-case-topics"') && reading.includes(miniCase.presentation) && reading.includes(miniCase.answer),
  'The full mini case remains available in the lecture hub');
const exercises = reading.slice(exerciseStart, exerciseEnd);
const exerciseOrder = getLectureIndexGroups().flatMap(group => group.entries).map(entry => entry.href).filter(href => !readingOrder.includes(href));
assert(exerciseOrder.length > 0);
const exerciseLinks = Array.from(exercises.matchAll(/href="([^"]+)"/g), match => match[1]);
assert.equal(exerciseLinks.join('|'), exerciseOrder.join('|'), 'The exercise section links every original exercise once');
const chapterAnchors = Array.from(contents.matchAll(/<section id="chapter-([^"]+)"/g), match => match[1]);
assert.equal(chapterAnchors.join('|'), readingChapters.map(chapter => chapter.id).join('|'), 'All chapter anchors remain in the published order');
const contentsLinks = Array.from(contents.matchAll(/href="(\/learn\/lectures\/[a-z0-9-]+)"/g), match => match[1]);
assert.equal(contentsLinks.join('|'), readingOrder.join('|'), 'The index links to all 16 lectures once in reading order');
const chapterContents = new Map(Array.from(contents.matchAll(/<section id="chapter-([^"]+)">([\s\S]*?)<\/section>/g), match => [match[1], match[2]]));
for (const chapter of readingChapters) {
  const row = chapterContents.get(chapter.id);
  assert(row.includes(chapter.label), chapter.id + ' retains its category name');
  for (const lecture of chapter.entries) {
    assert(row.includes(`href="${lecture.href}"`) && row.includes(lecture.title) && row.includes(`約${lecture.minutes}分`));
  }
}
assert.equal((contents.match(/<details\b/g) ?? []).length, 4);
assert(!/<details[^>]*\bopen\b/.test(reading), 'All chapters, exercises and mini-cases start closed');
assert(reading.includes('第1講を読む'));
progress.isMounted = true;
progress.lastVisitedLectureId = readingUnits[2].parts[1].lectureId;
const resumed = renderToStaticMarkup(React.createElement(load('src/app/learn/page').default));
assert(resumed.includes('続きから読む') && resumed.includes(`href="${readingPartHref(progress.lastVisitedLectureId)}"`));
assert(!reading.includes('学習履歴を確認中') && !reading.includes('href="/notes"'));
const essentials = renderToStaticMarkup(React.createElement(load('src/app/learn/essentials/page').default));
const essentialTopics = [...essentials.matchAll(/<article[^>]*class="essentials-topic(?: [^"]*)?"[^>]*>/g)];
assert.equal(essentialTopics.length, 12);
const terms = JSON.parse(essentials.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
assert.equal(terms['@type'], 'DefinedTermSet');
assert.equal(terms.hasDefinedTerm.length, essentialTopics.length);
for (const term of terms.hasDefinedTerm) {
  const id = new URL(term['@id']).hash.slice(1);
  assert(essentialTopics.some(([opening]) => opening.includes(`id="${id}"`)));
  assert(essentials.includes(`<p>${term.description}</p>`), term.name);
}
for (const [, anchor] of essentials.matchAll(/href="#([^"]+)"/g)) {
  assert(essentials.includes(`id="${anchor}"`), anchor + ' is a live topic group');
}
const deepLinks = [...essentials.matchAll(/href="(\/learn\/lectures\/[^"]+#[^"]+)"/g)];
assert.equal(deepLinks.length, 12);
const partHrefs = new Set(readingUnits.flatMap(unit => unit.parts.map(part => readingPartHref(part.lectureId))));
for (const [, href] of deepLinks) assert(partHrefs.has(href), href + ' is a real section in a consolidated lecture');
assert.equal((essentials.match(/class="essentials-example"/g) || []).length, 12);
const diagrams = [...essentials.matchAll(/<details class="essentials-diagram"([^>]*)>([\s\S]*?)<\/details>/g)];
assert.equal(diagrams.length, 12);
assert(diagrams[0][2].includes('夕方に脚がだるい。'), 'The first diagram is the introductory example');
diagrams.forEach(([, attributes], index) => {
  assert.equal(attributes.includes(' open=""'), index === 0, 'Only the first example starts open');
});
assert.equal((essentials.match(/data-study-diagram="/g) || []).length, 12);
console.log(`Passed: three public series, the single reading index and legacy bookmarks, 12 examples, diagrams and section links, and ${readingOrder.length} consolidated lectures in index order.`);

// Exercise real HomeEntryNavigation effect and event props without a browser or persistent storage.
const homeNavigationCode = ts.transpileModule(fs.readFileSync(path.join(root, 'src/components/home/HomeEntryNavigation.tsx'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
function homeNavigationMock(saved, { active = 'body', hidden = false } = {}) {
  let focusCount = 0;
  const listeners = new Map();
  const body = { id: 'body' };
  const doc = { body, activeElement: body };
  class Element {
    closest() { return null; }
    getClientRects() { return hidden ? [] : [{}]; }
    focus(options) { assert.equal(options.preventScroll, true); doc.activeElement = this; focusCount++; }
  }
  class HTMLElement extends Element {}
  class HTMLInputElement extends HTMLElement { constructor() { super(); this.type = 'search'; this.value = '合谷'; } closest(s) { return s === 'form.platform-search' ? form : null; } }
  class HTMLButtonElement extends HTMLElement { constructor() { super(); this.type = 'submit'; } closest(s) { return s === 'form.platform-search' ? form : null; } }
  class HTMLFormElement extends HTMLElement {
    classList = { contains: s => s === 'platform-search' };
    querySelector(s) { return s.includes('input') ? input : button; }
  }
  const form = new HTMLFormElement(), input = new HTMLInputElement(), button = new HTMLButtonElement();
  const details = { open: false }, link = new HTMLElement();
  link.getAttribute = () => '/learn';
  link.closest = () => details;
  const radio = [{ value: '学ぶ', checked: false }, { value: 'pc6', checked: false }];
  const home = {
    querySelectorAll: s => s === 'a[href]' ? [link] : radio,
    querySelector: s => s.includes('cover-mode') ? radio[0] : s.includes('cover-point') ? radio[1] : s.includes('input') ? input : button,
  };
  const window = {
    history: { state: { router: true, ...(saved ? { homeEntry: saved } : {}) }, replaceState(state) { this.state = state; } },
    addEventListener(type, handler) { listeners.set(type, handler); },
    removeEventListener(type, handler) { assert.equal(listeners.get(type), handler); listeners.delete(type); },
  };
  doc.activeElement = { body, input, button, link }[active];
  const effects = [];
  let refCount = 0;
  const exports = {};
  vm.runInNewContext(homeNavigationCode, { exports, window, document: doc, HTMLElement, HTMLInputElement, HTMLButtonElement, HTMLFormElement, Element,
    require: id => id === 'react' ? { useRef: initial => ({ current: refCount++ ? initial : home }), useEffect: f => effects.push(f) } : require(id) });
  const props = exports.default({ children: null }).props;
  const cleanup = effects[0]();
  const prepare = () => { focusCount = 0; doc.activeElement = body; };
  const key = (target, key, extra = {}) => props.onKeyDownCapture({ target, key, nativeEvent: {}, ...extra });
  const submit = () => props.onSubmitCapture({ target: form, currentTarget: home });
  return { doc, window, props, form, input, button, body, link, details, radio, key, submit, prepare, cleanup,
    restore: () => listeners.get('pageshow')?.(), focusCount: () => focusCount };
}
const searchReturn = { index: -1, href: '/search', mode: '学ぶ', point: 'pc6', keyboard: false, searchControl: 'input' };
for (const [control, active, hidden, expected] of [
  ['input','body',false,'input'], ['button','body',false,'button'],
  ['input','link',false,'link'], ['input','body',true,'body'],
  [undefined,'body',false,'body'], ['unknown','body',false,'body'],
]) {
  const mock = homeNavigationMock({ ...searchReturn, searchControl: control }, { active, hidden });
  assert.equal(mock.doc.activeElement, mock[expected]);
  assert(mock.radio.every(r => r.checked), 'Mode and point survive a search');
  assert.equal(mock.window.history.state.homeEntry, undefined);
  assert.equal(mock.window.history.state.router, true);
  const count = mock.focusCount(); mock.restore(); assert.equal(mock.focusCount(), count, 'Marker consumed once');
  mock.cleanup();
}
for (const [control, key, pointer, composing, expected] of [
  ['input','Enter',false,false,'input'], ['button','Enter',false,false,'button'], ['button',' ',false,false,'button'],
  ['input','Enter',true,false,undefined], ['input','Enter',false,true,undefined],
  ['input','Tab',false,false,undefined], ['button','Tab',false,false,undefined],
]) {
  const mock = homeNavigationMock();
  mock.doc.activeElement = mock[control];
  mock.key(mock[control], key, { nativeEvent: { isComposing: composing } });
  if (pointer) mock.props.onPointerDownCapture();
  mock.submit();
  assert.equal(mock.window.history.state.homeEntry.searchControl, expected);
  assert(!JSON.stringify(mock.window.history.state).includes('合谷'), 'No query stored in history state');
  mock.prepare(); mock.restore();
  assert.equal(mock.doc.activeElement, expected ? mock[expected] : mock.body, 'Cache restore respects input modality');
  mock.cleanup();
}
const linkReturn = homeNavigationMock({ index: 0, href: '/learn', mode: '学ぶ', point: 'pc6', keyboard: true });
assert.equal(linkReturn.doc.activeElement, linkReturn.link);
assert.equal(linkReturn.details.open, true);
linkReturn.cleanup();
console.log('Home keyboard search return: 14 real-component mock conditions; remount/cache restore, pointer, IME, visible focus, no query retention and link restoration passed.');
