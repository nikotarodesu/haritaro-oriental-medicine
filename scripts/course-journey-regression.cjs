/* eslint-disable @typescript-eslint/no-require-imports -- Offline course navigation checks. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const cache = new Map();

function load(relative) {
  let file = path.resolve(root, relative);
  if (!path.extname(file)) file += fs.existsSync(file + '.tsx') ? '.tsx' : '.ts';
  if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const localRequire = id => {
    if (id === 'next/link') return ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children);
    if (id === 'next/navigation') return { useRouter: () => ({ push() {} }), useSearchParams: () => new URLSearchParams() };
    if (id.startsWith('@/')) return load('src/' + id.slice(2));
    if (id.startsWith('.')) return load(path.resolve(path.dirname(file), id));
    return require(id);
  };
  vm.runInNewContext(js, { exports, require: localRequire, URL, URLSearchParams, console, process, TextEncoder }, { filename: file });
  return exports;
}

const expectedCourseRedirects = new Map([
  ['/learn/courses', '/learn'],
  ['/learn/courses/oriental-medicine-introduction', '/learn/lectures/getting-started'],
  ['/learn/courses/yinyang-foundations', '/learn/lectures/yin-yang-basics'],
  ['/learn/courses/five-elements-relations', '/learn/lectures/five-elements'],
  ['/learn/courses/qi-blood-fluid', '/learn/lectures/qi-blood-fluids'],
  ['/learn/courses/zangfu-foundations', '/learn/lectures/zangfu-basics'],
  ['/learn/courses/life-functions-foundations', '/learn/lectures/body-functions'],
  ['/learn/courses/meridians-foundations', '/learn/lectures/meridians-and-points'],
  ['/learn/courses/pathomechanism-foundations', '/learn/lectures/pathomechanism-basics'],
  ['/learn/courses/diagnosis-foundations', '/learn/lectures/assessment-basics'],
  ['/learn/courses/treatment-foundations', '/learn/lectures/principles-and-goals'],
  ['/learn/courses/clinical-process-foundations', '/clinical'],
]);

async function checkCourseRedirects() {
  const { readingUnits } = load('src/data/publicLectures/readingUnitCatalog');
  const current = new Set(['/learn', '/clinical', ...readingUnits.map(unit => unit.href)]);
  const redirects = await load('next.config.ts').default.redirects();
  const retiring = redirects.filter(({ source }) => source === '/learn/courses' || source.startsWith('/learn/courses/'));
  assert.equal(retiring.length, expectedCourseRedirects.size, 'Every public former course has one explicit migration');
  for (const [source, destination] of expectedCourseRedirects) {
    const matching = retiring.filter(redirect => redirect.source === source);
    assert.equal(matching.length, 1, source);
    assert.equal(matching[0].destination, destination, source + ': preserve the corresponding topic');
    assert.equal(matching[0].permanent, true, source);
    assert(current.has(destination), destination + ': destination is a current public route');
    assert(!retiring.some(redirect => redirect.source === destination), destination + ': no retired-course redirect chain');
  }
}
const { LEARNING_DISCOVERY } = load('src/data/learningDiscovery');
const { ARTICLES } = load('src/data/articleData');
const { CURRICULUM_DATA } = load('src/data/curriculumData');
const { ARTICLE_READING_GUIDES } = load('src/data/articleReadingGuides');
const { parseMarkdownBlocks } = load('src/utils/markdownParser');
const Discovery = load('src/components/learning/LearningDiscovery').default;
const discoveryHtml = renderToStaticMarkup(React.createElement(Discovery));
for (const item of LEARNING_DISCOVERY) {
  const article = item.articleId ? ARTICLES.find(article => article.id === item.articleId) : null;
  const lecture = item.lectureId ? CURRICULUM_DATA.flatMap(stage => stage.lectures).find(lecture => lecture.id === item.lectureId) : null;
  assert(article || lecture);
  let anchor;
  if (item.anchor) {
    assert(ARTICLE_READING_GUIDES[item.articleId].inserts.some(insert => `reading-figure-${insert.figure.id}` === item.anchor));
    anchor = item.anchor;
  } else {
    const index = parseMarkdownBlocks((article || lecture).contentMarkdown).findIndex(block => block.type === 'h2' && block.content === item.heading);
    assert(index >= 0, item.id + ' heading exists');
    anchor = `${article ? 'article' : 'curriculum'}-heading-${index}`;
  }
  assert(discoveryHtml.includes(`#${anchor}`), item.id + ' resolves to a real rendered anchor');
}
const { ALL_NAV_ITEMS } = load('src/config/navigationItems');
assert.equal(ALL_NAV_ITEMS.curriculum.href, '/learn');
assert.equal(ALL_NAV_ITEMS.review.href, '/learn/review#learning-review');
checkCourseRedirects().then(() => {
  console.log('Passed: all ' + expectedCourseRedirects.size + ' retired course routes, learning discovery anchors, and mobile navigation destinations.');
}).catch(error => { console.error(error); process.exitCode = 1; });
