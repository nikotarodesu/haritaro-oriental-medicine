/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS regression runner. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(relative) {
  const candidate = path.resolve(root, relative);
  const file = ['.ts', '.tsx'].map(extension => candidate + extension).find(fs.existsSync) || (fs.existsSync(path.join(candidate, 'index.ts')) ? path.join(candidate, 'index.ts') : candidate);
  if (cache.has(file)) return cache.get(file);
  if (file.endsWith('.json')) {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    cache.set(file, json);
    return json;
  }
  const exports = {};
  cache.set(file, exports);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  const localRequire = id => {
    if (id.endsWith('.module.css')) return {};
    if (id === 'next/navigation') return { useRouter: () => ({ push() {} }) };
    // Next-specific props are removed from the rendered HTML in this test shim.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    if (id === 'next/link') return { __esModule: true, default: React.forwardRef(function TestLink({ children, prefetch, onNavigate, ...props }, ref) { return React.createElement('a', { ...props, ref }, children); }) };
    if (id.startsWith('@/')) return load('src/' + id.slice(2));
    if (id.startsWith('.')) return load(path.resolve(path.dirname(file), id));
    return require(id);
  };
  vm.runInNewContext(js, { exports, require: localRequire, URL, URLSearchParams, process, console }, { filename: file });
  return exports;
}

const { normalizeSearchText, prepareSearchItem, prepareSearchQuery, scoreSearchItem, matchesSearchCategory, nextSearchResultIndex, SEARCH_CATEGORIES, searchMatchHint } = load('src/utils/search');
const { preparePurposeSearchQuery, rankPurposeSearchResults } = load('src/utils/searchPurpose');
const { ACUPOINTS_MASTER } = load('src/data/tsubo/acupointsMaster');
const pointIndex = ACUPOINTS_MASTER.map(point => prepareSearchItem({ title: `${point.name} (${point.code})`, exactCode: point.code, tags: [point.kana, point.code, ...(point.aliases || []), ...(point.indications || [])] }));
function best(query) { return pointIndex.map(index => ({ index, score: scoreSearchItem(index, prepareSearchQuery(query)) })).filter(result => result.score > 0).sort((a, b) => b.score - a.score)[0]?.index.item; }
for (const point of ACUPOINTS_MASTER) {
  for (const query of [point.code, point.code.toLowerCase(), point.code.replace(/(\d)/, ' $1')]) assert.equal(best(query)?.exactCode, point.code, query);
}
const fixture = prepareSearchItem({ title: '陰陽の比較', subtitle: '条件をそろえて考える', tags: ['診断の根拠'] });
for (const query of ['陰陽', '陰陽 根拠', ' 陰陽　根拠 ', '陰陽 根拠 根拠', '', '無関係']) {
  assert.equal(scoreSearchItem(fixture, query), scoreSearchItem(fixture, prepareSearchQuery(query)), query + ' prepared query parity');
}
assert.equal(scoreSearchItem(fixture, '陰陽 根拠 根拠'), scoreSearchItem(fixture, '陰陽 根拠'), 'Repeating a token must not change relevance');
assert.equal(scoreSearchItem(fixture, '陰陽 未収録語'), 0, 'All terms must match');
assert.equal(searchMatchHint(fixture, prepareSearchQuery('陰陽')), null);
assert.equal(searchMatchHint(fixture, prepareSearchQuery('陰陽 根拠')), '索引語「診断の根拠」に一致');
assert.equal(searchMatchHint(prepareSearchItem({ title: '合谷（LI4）', exactCode: 'LI4' }), prepareSearchQuery('ＬＩ ４')), '経穴コードが一致「LI4」');

const types = ['article', 'acupoint', 'lecture', 'case', 'tool', 'glossary', 'classic', 'paper', 'symptom'];
assert.equal(new Set(SEARCH_CATEGORIES.map(category => category.id)).size, SEARCH_CATEGORIES.length);
assert(!SEARCH_CATEGORIES.some(category => category.id === 'kokushi' || /国試|国家試験/.test(category.label)), 'Retired exam practice has no public search filter');
for (const type of types) {
  assert(matchesSearchCategory({ type, url: '/test' }, 'all'));
  const partitions = SEARCH_CATEGORIES.filter(category => category.id !== 'all' && matchesSearchCategory(type, category.id));
  assert.equal(partitions.length, 1, type + ' has one specific filter');
}
assert(matchesSearchCategory({type:'glossary',url:'/glossary'}, 'reading'));
assert(!matchesSearchCategory({type:'glossary',url:'/glossary'}, 'symptom'));
assert(matchesSearchCategory({type:'paper',url:'/library#paper-example'}, 'reading'));
assert(matchesSearchCategory({type:'classic',url:'/library#classic-example'}, 'reading'));
assert.equal(nextSearchResultIndex(-1, 'next', 25), 0);
assert.equal(nextSearchResultIndex(-1, 'previous', 25), 24);
assert.equal(nextSearchResultIndex(0, 'previous', 25), 0);
assert.equal(nextSearchResultIndex(24, 'next', 25), 24);
assert.equal(nextSearchResultIndex(24, 'next', 50), 25, 'Expanded results can be reached');
assert.equal(nextSearchResultIndex(0, 'next', 0), -1);
assert.equal(nextSearchResultIndex(30, 'next', 2), 0, 'Stale selection recovers to a valid result');

const purposeFixtures = [
  { id: 'unreviewed-paper', type: 'paper', title: '肩こり', reviewStatus: 'needs-review' },
  { id: 'checked-paper', type: 'paper', title: '肩こりに関する研究', reviewStatus: 'source-checked' },
  { id: 'withdrawn-paper', type: 'paper', title: '肩こり', reviewStatus: 'do-not-use' },
  { id: 'point', type: 'acupoint', title: '合谷（LI4）', exactCode: 'LI4', exactTerms: ['合谷', 'ごうこく'], tags: ['肩こり', '合谷', 'ごうこく'] },
  { id: 'professional', type: 'tool', searchRole: 'professional-guide', title: '首・肩こり｜鍼灸師の確認ガイド' },
  { id: 'public-guide', type: 'symptom', title: '頭痛・首肩こりの受診目安' },
].map(prepareSearchItem);
function rankedFixture(query, purpose) { return rankPurposeSearchResults(purposeFixtures, preparePurposeSearchQuery(query, purpose)).map(result => result.item.id); }
assert.deepEqual(rankedFixture('肩こり'), ['public-guide', 'professional', 'point', 'unreviewed-paper', 'checked-paper'], 'Plain symptom searches start with guides and points, even when an unreviewed paper has an exact title');
assert.deepEqual(rankedFixture('肩こり', 'research'), ['checked-paper', 'unreviewed-paper', 'professional', 'public-guide', 'point'], 'Research readers see checked interpretation before unreviewed matching papers');
assert.equal(rankedFixture('肩こり 論文')[0], 'checked-paper', 'Research modifiers change purpose without hiding condition matches');
assert.equal(rankedFixture('肩こり エビデンス')[0], 'checked-paper', 'Japanese script normalization preserves research intent');
assert.equal(rankedFixture('肩こり 論文', 'guide')[0], 'public-guide', 'The reader can override inferred research intent');
assert.equal(rankedFixture('肩こり に 効く ツボ 論文')[0], 'checked-paper', 'A question about points can still specify research intent');
for (const query of ['LI4', 'ＬＩ ４', '合谷', 'ごうこく']) {
  for (const purpose of ['auto', 'guide', 'research']) assert.equal(rankedFixture(query, purpose)[0], 'point', query + ' direct point lookup in ' + purpose);
}
assert(!rankedFixture('肩こり', 'research').includes('withdrawn-paper'), 'Do-not-use evidence is not a navigable search recommendation');
assert.equal(preparePurposeSearchQuery('論文').query.normalized, '論文', 'An intent-only query still searches the catalog');
assert.equal(preparePurposeSearchQuery('陰陽').purpose, 'guide', 'Ordinary study queries use guide ordering');
const learningFixtures = [
  { id: 'article', type: 'article', title: '陰陽', tags: ['陰陽'] },
  { id: 'lecture', type: 'lecture', title: '陰陽論 レッスン1：陰陽とは何か' },
  { id: 'definition', type: 'glossary', title: '陰陽（いんよう）', exactTerms: ['陰陽', 'いんよう'] },
  { id: 'research', type: 'paper', title: '陰陽を扱う研究', reviewStatus: 'source-checked' },
].map(prepareSearchItem);
for (const query of ['陰陽', 'いんよう', '陰陽とは', '陰陽 意味', '陰陽 定義']) {
  assert.deepEqual(rankPurposeSearchResults(learningFixtures, preparePurposeSearchQuery(query)).slice(0, 3).map(result => result.item.id),
    ['definition', 'lecture', 'article'], query + ': define the term, then teach it, then expand it');
}
assert.equal(rankPurposeSearchResults(learningFixtures, preparePurposeSearchQuery('陰陽 論文'))[0].item.id, 'research', 'Explicit research intent keeps precedence over term definitions');

const publicIndex = load('src/data/searchCatalog').SEARCH_CATALOG.map(prepareSearchItem);
for (const point of ACUPOINTS_MASTER) {
  for (const query of [point.name + ' ツボ', 'ツボ ' + point.name, point.name + '　経穴', '経穴 ' + point.name]) {
    const ranked = rankPurposeSearchResults(publicIndex, preparePurposeSearchQuery(query));
    assert.equal(ranked[0]?.item.url, '/tsubo/' + point.codeLower, query);
  }
}
for (const [query, href] of [
  ['LI-4', '/tsubo/li4'],
  ['ＬＩ－４', '/tsubo/li4'],
  ['LI-4の目印', '/tsubo/li4'],
  ['列缺', '/tsubo/lu7'],
  ['列欠', '/tsubo/lu7'],
  ['れっけつ', '/tsubo/lu7'],
  ['印堂', '/tsubo/extra-points/yintang'],
  ['EX-HN3', '/tsubo/extra-points/yintang'],
  ['GV24+', '/tsubo/extra-points/yintang'],
  ['GV24', '/tsubo/gv24'],
  ['頭痛', '/symptoms/headache-stiff-neck'],
  ['ずつう', '/symptoms/headache-stiff-neck'],
  ['合谷 場所', '/tsubo/li4'],
  ['ごうこくの位置はどこですか？', '/tsubo/li4'],
  ['ＬＩ ４ の目印', '/tsubo/li4'],
  ['内関と間使の違い', '/tsubo/compare/pc6-pc5-pc4'],
  ['ないかん と かんしのちがい', '/tsubo/compare/pc6-pc5-pc4'],
  ['ＰＣ ５ ＰＣ ４ 比較', '/tsubo/compare/pc6-pc5-pc4'],
  ['足三里 上巨虚 条口', '/tsubo/compare/st36-st37-st38'],
  ['条口・足三里の位置の違い', '/tsubo/compare/st36-st37-st38'],
  ['合谷と太衝の違い', '/tsubo/compare?a=li4&b=lr3'],
  ['耳門 聴宮 聴会の違い', '/tsubo/compare/te21-si19-gb2'],
  ['太谿 照海 中封 比較', '/tsubo/compare/ki3-ki6-lr4'],
  ['肩髃と肩髎の違い', '/tsubo/compare/li15-te14'],
  ['曲池 尺沢 曲沢 比較', '/tsubo/compare/li11-lu5-pc3'],
]) {
  const ranked = rankPurposeSearchResults(publicIndex, preparePurposeSearchQuery(query));
  assert.equal(ranked[0]?.item.url, href, query);
  assert.equal(ranked.filter(result => result.item.url === href).length, 1, query + ' produces one direct result');
}
assert.equal(preparePurposeSearchQuery('学習').query.normalized, '学習', 'An intent-only learning word remains searchable');

const GlobalSearchModal = load('src/components/search/GlobalSearchModal').default;
function checkModalInteractions() {
  // Capture the real JSX handlers during a server render, before converting to HTML.
  const nodes = [];
  function collect(element) {
    if (!React.isValidElement(element)) return;
    nodes.push(element);
    React.Children.forEach(element.props.children, collect);
  }
  function Probe() {
    collect(GlobalSearchModal({ isOpen: true, initialQuery: '合谷', onClose() {} }));
    return null;
  }
  renderToStaticMarkup(React.createElement(Probe));
  const outer = nodes.find(node => node.props.role === 'dialog').props.ref;
  const inner = nodes.find(node => node.props.className?.includes('search-results-scroll')).props.ref;
  const input = nodes.find(node => node.props.role === 'combobox');
  const category = nodes.find(node => node.type === 'button' && node.key === 'atlas');
  const order = nodes.find(node => node.type === 'button' && node.key === 'guide');
  for (const change of [() => input.props.onChange({ target: { value: '腰痛' } }), category.props.onClick, order.props.onClick]) {
    outer.current = { scrollTop: 173 };
    inner.current = { scrollTop: 92 };
    change();
    assert.equal(outer.current.scrollTop, 0, 'Reset the dialog when a small keyboard viewport scrolls the outer panel');
    assert.equal(inner.current.scrollTop, 0, 'Reset the inner scrollable results in taller viewports');
  }
  const full = nodes.find(node => node.props.href?.startsWith('/search?q='));
  assert.equal(full.type, 'a', 'The full results URL must load a fresh document to isolate analytics');
  assert.equal(full.props.onNavigate, undefined);
}
checkModalInteractions();
function render(query, isOpen = true) { return renderToStaticMarkup(React.createElement(GlobalSearchModal, { isOpen, initialQuery: query, onClose() {} })); }
assert.equal(render('陰陽', false), '');
const empty = render('');
assert(empty.includes('role="dialog"'));
assert(empty.includes('role="combobox"'));
assert(empty.includes('aria-expanded="false"'));
assert(!empty.includes('role="listbox"'));
const points = render('ＬＩ ４');
assert(points.includes('aria-expanded="true"'));
assert(points.includes('href="/tsubo/li4"'));
assert(points.includes('経穴コードが一致'));
const controls = points.match(/aria-controls="([^"]+)"/)?.[1];
assert(controls && points.includes(`id="${controls}" role="listbox"`), 'Combobox controls a rendered result list');
const options = Array.from(points.matchAll(/<a[^>]+role="option"[^>]*>/g), match => match[0]);
assert(options.length > 0);
for (const option of options) {
  assert(option.includes('tabindex="-1"'), 'Options use input arrows rather than a long Tab sequence');
  assert(option.includes('aria-selected="false"'), 'Typing alone does not imply a chosen result');
  assert(option.includes('aria-posinset='));
  assert(option.includes('aria-setsize='));
}
assert(!render('学習ノート').includes('href="/notes'), 'Retired notebook destinations stay out of public search results');
const lectureReview = render('講義の復習');
assert(lectureReview.includes('href="/learn/review"'), 'Lecture review remains searchable after exam practice is retired');
assert(!render('国家試験').includes('href="/kokushi') && !render('国試').includes('href="/kokushi'), 'Retired exam destinations cannot reappear through an old search term');
function optionUrls(html) { return Array.from(html.matchAll(/<a(?=[^>]*role="option")[^>]*href="([^"]+)"/g), match => match[1]); }
const { ACUPUNCTURE_GUIDE, NINE_NEEDLES_GUIDE } = load('src/config/acupunctureLearning');
for (const query of ['鍼灸とは', '鍼灸とは？', 'はりとは', 'お灸とは', 'はりきゅう', '鍼灸入門']) {
  assert.equal(optionUrls(render(query))[0], ACUPUNCTURE_GUIDE.href, `${query}: the beginner guide is the first result`);
}
for (const query of ['九鍼', '九針', 'きゅうしん', '古代きゅうしん', '九鍼十二原']) {
  assert.equal(optionUrls(render(query))[0], NINE_NEEDLES_GUIDE.href, `${query}: open the nine-needle figure directly`);
}
assert.equal(optionUrls(render('鍼灸の歴史'))[0], '/articles/' + NINE_NEEDLES_GUIDE.articleId);
for (const [canonical, aliases] of [
  ['肝気鬱結', ['肝気郁結', '肝気欝結', 'かんきうっけつ', 'カンキウッケツ']],
  ['瘀血', ['お血', 'おけつ', 'オケツ']],
  ['肩こり', ['肩凝り', 'かたこり']],
  ['頭痛', ['ずつう', 'ズツウ']],
  ['膝の内側', ['ひざの内側']],
  ['膝の下', ['ひざの下']],
  ['足裏', ['足の裏']],
  ['胃もたれ', ['胃がもたれる']],
  ['陰陽', ['いんよう', 'インヨウ']],
  ['相克', ['相剋', 'そうこく']],
]) {
  const expected = optionUrls(render(canonical));
  assert(expected.length > 0, canonical + ': the canonical query finds actual catalog content');
  for (const alias of aliases) {
    assert.equal(normalizeSearchText(alias), normalizeSearchText(canonical), alias);
    assert.deepEqual(optionUrls(render(alias)), expected, alias + ': the same term returns the same ordered public destinations');
    assert.deepEqual(optionUrls(render(alias + ' 論文')), optionUrls(render(canonical + ' 論文')), alias + ': research intent is preserved');
  }
}
assert.equal(normalizeSearchText('郁子'), '郁子', 'Do not replace unrelated characters in names');
for (const unchanged of ['li-99', 'ab-4', 'ab 4', '2026-11-25', 'li-4 研究', 'ex-hn3', 'gv24+']) {
  assert.equal(normalizeSearchText(unchanged), unchanged, 'Preserve punctuation and boundaries for ' + unchanged);
}
assert.notEqual(normalizeSearchText('うつ病'), normalizeSearchText('肝気鬱結'), 'A medical diagnosis is not a traditional term alias');
assert.notEqual(normalizeSearchText('血栓'), normalizeSearchText('瘀血'), 'No aliases from medical findings to traditional patterns');
const kneeUrls = optionUrls(render('膝の内側'));
assert(kneeUrls.includes('/tsubo/sp10#acupoint-nearby'), 'Knee location searches find the diagram');
assert(kneeUrls.includes('/cases/case-14-knee-osteoarthritis'), 'Knee location searches also find the related case');
assert.equal(optionUrls(render('胃がもたれる'))[0], '/symptoms/stomach-fatigue', 'Everyday wording opens the public stomach symptom guide first');
const shoulder = render('肩こり');
const shoulderUrls = optionUrls(shoulder);
assert.equal(shoulderUrls[0], '/symptoms/headache-stiff-neck', 'Symptom lookup opens the individual public guide first');
assert.equal(shoulderUrls[1], '/clinical/symptoms/shoulder', 'The professional confirmation guide follows the public guide');
for (const term of ['肩こりに効くツボ', '肩こりのつぼはどこ？', '頭痛のツボ', '首がこる']) {
  assert.equal(optionUrls(render(term))[0], '/symptoms/headache-stiff-neck', term + ': open the public symptom guide first');
}
for (const term of ['不眠のツボ', '眠れない']) {
  assert.equal(optionUrls(render(term))[0], '/symptoms/stress-insomnia', term + ': open the sleep guide first');
}
const firstPoint = shoulderUrls.findIndex(url => url.startsWith('/tsubo/'));
const firstPaper = shoulderUrls.findIndex(url => url.startsWith('/library#paper-'));
assert(firstPoint >= 0 && (firstPaper === -1 || firstPoint < firstPaper), 'Points appear before specialized papers for a symptom query');
assert.equal(optionUrls(render('合谷'))[0], '/tsubo/li4', 'The whole catalog retains exact point-name lookup');
assert.equal(optionUrls(render('虎口'))[0], '/tsubo/li4', 'An exact alternate point name resolves to its canonical point first');
assert.equal(optionUrls(render('合谷とは'))[0], '/tsubo/li4', 'A definition question about a point retains direct lookup');
for (const query of ['陰陽', '陰陽とは', '陰陽 意味', 'いんよう']) {
  const urls = optionUrls(render(query));
  assert.equal(urls[0], '/glossary#term-%E9%99%B0%E9%99%BD', query + ': the public definition is first');
  const lecturePosition = urls.findIndex(url => url.startsWith('/learn/lectures/'));
  const articlePosition = urls.findIndex(url => url.startsWith('/articles/'));
  assert(lecturePosition >= 0 && (articlePosition < 0 || lecturePosition < articlePosition), query + ': a focused lecture precedes an article');
}
assert.equal(optionUrls(points)[0], '/tsubo/li4', 'The whole catalog retains exact point-code lookup');
const research = render('肩こり 論文');
assert(optionUrls(research)[0]?.startsWith('/library#paper-'), 'Explicit research intent promotes a relevant paper: ' + optionUrls(research).slice(0, 3).join(', '));
assert(research.includes('論文：原典要約を確認済み'), 'Checked interpretations show their source-review status');
assert(!research.includes('書誌を確認済み（解釈の確認はまだ）'), 'All published shoulder summaries have been checked');
assert.equal(preparePurposeSearchQuery('眠れない').matchedTopic, '不眠');
assert.equal(preparePurposeSearchQuery('ずつう').matchedTopic, '頭痛');
assert(shoulder.includes('検索の目的に合わせて表示順を変える'));
assert(shoulder.includes('論文・原典'));
const { REFLECTION_CASES } = load('src/data/learningReflectionCatalog');
for (const caseItem of REFLECTION_CASES) assert(render(caseItem.title).includes(`href="/simulator?case=${caseItem.id}#case-training"`), caseItem.id + ' exact public training link');
const many = render('気');
assert((many.match(/role="option"/g) || []).length === 25, 'Long result sets retain the first page');
assert(many.includes('さらに表示'));
assert(many.includes('一般向けガイド'));
assert(many.includes('講義・研究'));
const absent = render('zzzz-not-found-2026');
assert(absent.includes('一致する候補はありません'));
assert(absent.includes('href="/search?q=zzzz-not-found-2026"'));
assert(!absent.includes('role="option"'));
const { findPublicReadingResults } = load('src/data/publicReadingSearch');
for (const [query, href] of [
  ['合谷 ツボ', '/tsubo/li4'], ['ツボ 合谷', '/tsubo/li4'], ['ＬＩ－４ 経穴', '/tsubo/li4'],
  ['ツボ 腰痛', '/symptoms/lower-back-pain-sciatica'], ['肩こり ツボ', '/symptoms/headache-stiff-neck'],
  ['膝の痛み ツボ', '/symptoms/knee-joint-pain'], ['腰痛 尿が出ない ツボ', '/symptoms/lower-back-pain-sciatica#safety'],
  ['講義目次', '/learn#reading-topics'], ['講義の目次', '/learn#reading-topics'], ['演習目次', '/learn#exercise-topics'],
  ['ミニケース', '/learn#mini-case-topics'], ['ツボの復習', '/tsubo/practice'], ['ツボ 復習', '/tsubo/practice'],
  ['経穴 比較', '/tsubo/compare'], ['お問い合わせ', '/contact'], ['編集方針', '/editorial-policy'],
  ['受診の目安', '/safety'], ['更新履歴', '/updates'], ['プライバシーポリシー', '/privacy'],
  ['ツボの一覧', '/tsubo'], ['経穴の一覧', '/tsubo'],
  ['CET', '/research/chronic-cough-acupuncture-depth'],
  ['VAS 炎症', '/research/acute-cholecystitis-gb34-pilot'],
]) {
  assert.equal(findPublicReadingResults(query)[0]?.href, href, query + ' full results');
  assert.equal(optionUrls(render(query))[0], href, query + ' quick results');
}
for (const query of ['PSQI', 'ｐｓｑｉ']) {
  assert.match(render(query), /研究の概要と結果に「PSQI」を掲載/);
  for (const urls of [optionUrls(render(query)), findPublicReadingResults(query).map(item => item.href)]) {
    const analyses = ['/research/insomnia-acupuncture-dose-response', '/research/insomnia-acupuncture-autonomic-meta-analysis'];
    const dedicated = analyses.map(url => urls.indexOf(url));
    const secondary = urls.indexOf('/research/insomnia-acupuncture-course-duration');
    assert(analyses.includes(urls[0]), 'A dedicated PSQI analysis ranks first');
    assert(dedicated.every(position => position >= 0 && secondary > position), 'Keep both dedicated analyses and the secondary outcome discoverable');
  }
}
assert.equal(findPublicReadingResults('合谷 ツボ 未収録語').length, 0, 'Unrelated terms retain AND matching');
assert.equal(findPublicReadingResults('腰痛 ツボ').length, findPublicReadingResults('腰痛のツボ').length);
const { RESEARCH_ARTICLES } = load('src/data/researchData');
for (const article of RESEARCH_ARTICLES) {
  const url = '/research/' + article.slug;
  assert(article.paperTitle.length <= load('src/utils/search').SEARCH_QUERY_LIMIT);
  for (const term of [article.paperTitle, article.pmid, article.doi, 'PMID: ' + article.pmid, 'DOI：' + article.doi,
    'https://pubmed.ncbi.nlm.nih.gov/' + article.pmid + '/', 'https://doi.org/' + article.doi]) {
    assert.equal(findPublicReadingResults(term)[0]?.href, url, term + ' public research page');
    assert.equal(rankPurposeSearchResults(publicIndex, preparePurposeSearchQuery(term))[0]?.item.url, url, term + ' quick index');
  }
  const bodyTerm = article.limitations[0].slice(0, 23);
  assert.equal(findPublicReadingResults(bodyTerm)[0]?.href, url + '#' + article.slug + '-limitations');
}
const researchModal = renderToStaticMarkup(React.createElement(GlobalSearchModal, {
  isOpen: true, initialQuery: '肩こり', initialCategory: 'reading', initialPurpose: 'research', onClose() {},
}));
assert.match(researchModal, /href="[^"]*category=reading&amp;purpose=research"/);
assert(findPublicReadingResults('肩こり', 'research')[0].href.startsWith('/library#paper-'));
assert.equal(findPublicReadingResults('肩こり 論文', 'guide')[0].href, '/symptoms/headache-stiff-neck');
for (const query of ['あしのさんり', 'あしさんり', 'アシノサンリ']) {
  const results = findPublicReadingResults(query);
  assert.equal(results[0].href, '/tsubo/st36', query + ' opens the same atlas point');
  assert(results.some(result => result.item.id === 'glossary-足三里'), query + ' also finds the glossary');
  assert.equal(optionUrls(render(query))[0], '/tsubo/st36', query + ' ranks the point first in quick search');
}
for (const [query, slug] of [
  ['突然の頭痛', 'headache-stiff-neck'], ['突然 激しい 頭痛', 'headache-stiff-neck'], ['急に頭が痛い？', 'headache-stiff-neck'],
  ['突然の激しい腹痛', 'stomach-fatigue'], ['腰痛 尿が出ない', 'lower-back-pain-sciatica'],
  ['急に目が強く痛む', 'eye-strain-fatigue'], ['めまいで歩けない', 'dizziness-tinnitus'],
]) {
  const href = '/symptoms/' + slug + '#safety';
  assert.equal(findPublicReadingResults(query)[0].href, href, query + ' opens the existing safety section');
  assert.equal(optionUrls(render(query))[0], href, query + ' opens the same section from quick search');
}
for (const query of ['頭痛', '頭が痛い', '肩こり', '腰痛']) {
  assert(!findPublicReadingResults(query).some(({ item }) => item.searchRole === 'symptom-safety'),
    query + ' retains general topic results');
}
for (const [query, code] of [
  ['ひざの下', 'st36'], ['膝の下', 'st36'], ['手首の近く', 'pc6'], ['足の甲', 'lr3'],
  ['足裏', 'ki1'], ['足の裏', 'ki1'], ['親指と人差し指の骨の間', 'li4'], ['手の甲', 'li4'],
]) {
  const href = '/tsubo/' + code;
  assert.equal(optionUrls(render(query))[0], href, query + ' finds the illustrated location in quick search');
  assert.equal(findPublicReadingResults(query)[0].href, href, query + ' finds the same location from the homepage search');
}
const wristResults = findPublicReadingResults('手首');
assert.equal(wristResults[0].item.id, 'atlas-comparison-wrist');
assert.equal(wristResults.find(({ item }) => item.type === 'acupoint').href, '/tsubo/pc6');
const { BODY_REGIONS } = load('src/data/tsubo/regionsData');
const { MERIDIANS } = load('src/data/tsubo/meridiansData');
const { meridianReadings } = load('src/data/tsubo/meridianReadings');
const { atlasClassificationHref } = load('src/utils/atlasClassificationSearch');
for (const { name, aliases, members } of [
  ...BODY_REGIONS.map(region => ({ name: region.name, aliases: [region.name, region.id], members: ACUPOINTS_MASTER.filter(point => point.bodyPart === region.name) })),
  ...MERIDIANS.map(meridian => ({
    name: meridian.shortName, aliases: [meridian.shortName, meridian.name, meridian.codePrefix, meridianReadings[meridian.id]],
    members: ACUPOINTS_MASTER.filter(point => point.meridianId === meridian.id),
  })),
]) {
  for (const alias of aliases) {
    const context = preparePurposeSearchQuery(alias);
    assert.equal(context.classification?.name, name, alias);
    assert.equal(context.classification.count, members.length, alias);
    const expected = Array.from(members, point => point.codeLower);
    const entries = rankPurposeSearchResults(publicIndex, context).filter(result => result.item.type === 'acupoint');
    assert.deepEqual(Array.from(entries, row => row.item.exactCode), expected, alias + ' returns exactly the atlas group in directory order');
  }
}
const lungHref = atlasClassificationHref(preparePurposeSearchQuery('はいけい').classification);
assert.equal(lungHref, '/tsubo?' + new URLSearchParams({ meridian: '肺経' }) + '#tsubo-list');
for (const q of ['肺経', 'はいけい', 'ハイケイ', 'ﾊｲｹｲ', 'ＬＵ', 'はいけいのツボはどこ？']) {
  const modal = render(q);
  assert.equal(modal.split('href="' + lungHref + '"').length - 1, 1, q + ' offers one link to the exact atlas listing');
  assert(modal.indexOf('href="' + lungHref + '"') < modal.indexOf('role="listbox"'), q + ' offers the group before individual points');
  assert.deepEqual(Array.from(findPublicReadingResults(q).filter(({ item }) => item.type === 'acupoint'), ({ href }) => href),
    Array.from({ length: 11 }, (_, index) => '/tsubo/lu' + (index + 1)), q + ' same 11 points on the full results page');
}
for (const props of [{ initialCategory: 'reading' }, { initialPurpose: 'research' }]) {
  const modal = renderToStaticMarkup(React.createElement(GlobalSearchModal, { isOpen: true, initialQuery: '肺経', onClose() {}, ...props }));
  assert(!modal.includes('href="' + lungHref + '"'), 'Atlas links respect the selected search scope');
}
assert.equal(findPublicReadingResults('？？').length, 0);
assert(findPublicReadingResults('13,447,563').some(result =>
  result.href === '/learn/acupuncture/research/anticoagulants-and-bleeding#insurance-claims'));
assert(findPublicReadingResults('30分の会議').some(result =>
  result.href === '/learn/lectures/getting-started#part-lecture-intro-2-section-1'));
assert.equal(findPublicReadingResults('LI4')[0].href, '/tsubo/li4');
async function checkSearchPage() {
  const SearchPage = load('src/app/search/page').default;
  const page = async params => renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve(params) }));
  const result = await page({ q: '合谷 ツボ', category: 'atlas', purpose: 'guide' });
  assert.match(result, /<details class="platform-search-filters"><summary>.+図鑑.+学習・症状ガイド.+\d+件.+<\/summary>/);
  assert.equal((result.match(/aria-current="true"/g) || []).length, 2);
  assert.match(result, /href="\/tsubo\/li4#acupoint-diagram"[^>]+data-result-type="acupoint"/);
  assert.match(result, /name="category" value="atlas"/);
  assert.match(result, /name="purpose" value="guide"/);
  for (const q of ['胸痛', '胸が痛い', '息苦しい', 'ろれつが回らない', '突然の激しい頭痛']) {
    const urgent = await page({ q });
    assert(urgent.includes('119番') && urgent.includes('href="/safety#emergency"'));
    assert(!urgent.includes('#acupoint-diagram'));
  }
  const pregnancy = await page({ q: '妊娠中 合谷' });
  assert(pregnancy.includes('href="/tsubo/li4"') && !pregnancy.includes('#acupoint-diagram'));
  for (const q of ['寝れない', '寝つきが悪い']) assert((await page({ q })).includes('/symptoms/stress-insomnia'));
  for (const q of ['列欠', '列缺']) assert((await page({ q })).includes('/tsubo/lu7#acupoint-diagram'));
  assert((await page({ q: 'PC6' })).includes('href="/tsubo/compare/pc6-pc5-pc4"'));
  assert((await page({ q: 'はり太郎SOLO' })).includes('href="/note#'));
  const fewer = await page({ q: 'お問い合わせ', category: 'atlas' });
  assert(fewer.includes('この種類には該当するページがありません。') && fewer.includes('「お問い合わせ」の全1件を見る'));
  const none = await page({ q: 'zzzz-not-found-2026' });
  assert(none.includes('0件') && none.includes('一致するページが見つかりませんでした。'));
  assert(!none.includes('data-result-type'));
  // An unsuccessful search should return to the existing input, not discard the query.
  assert.match(none, /href="#platform-query"[^>]*>別の言葉で検索する/);
  assert.match(none, /id="platform-query"[^>]*value="zzzz-not-found-2026"/);
  assert(!none.includes('href="/search#platform-query"'));

  assert(!(await page({})).includes('platform-search-filters'));
}
checkSearchPage().then(() => {
  console.log('Search passed: 361 codes and both qualifier orders, symptom and safety ranking, research titles and identifiers, navigation, filters, public reading and quick search.');
}).catch(error => { console.error(error); process.exitCode = 1; });
