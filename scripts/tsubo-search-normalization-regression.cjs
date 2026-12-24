/* eslint-disable @typescript-eslint/no-require-imports -- Verify the real dictionary filter and input handlers. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { createDataLoader } = require('./data-loader.cjs');
const load = createDataLoader();
const data = load('src/data/tsubo/index');
const { getPointSearchTopic, normalizeSearchText } = load('src/utils/search');
const { preparePurposeSearchQuery } = load('src/utils/searchPurpose');
const { prepareAcupointSearch, getAcupointMatchReason } = load('src/utils/acupointSearch');
const { meridianReadings } = load('src/data/tsubo/meridianReadings');
const { belongsToAtlasClassification, getAtlasClassification } = load('src/utils/atlasClassificationSearch');
const points = Array.from(data.getAllAcupoints());
const { ATLAS_SEARCH_POINTS } = load('src/data/tsubo/directorySearch');
assert.equal(ATLAS_SEARCH_POINTS.length, points.length);
for (const [i, point] of points.entries()) {
  const slim = ATLAS_SEARCH_POINTS[i];
  assert.equal(slim.code, point.code);
  // Normalize array prototypes from the independent data-loader VM contexts.
  assert.deepEqual(structuredClone(prepareAcupointSearch(slim)), structuredClone(prepareAcupointSearch(point)), point.code + ' preserves all search fields');
  assert(!('punctureMethod' in slim || 'crossSection' in slim));
}
const { resultThumbnail } = load('src/data/tsubo/atlas/resultThumbnail');
const { ATLAS_POINT_MARKERS } = load('src/data/tsubo/atlas/markers');
const { ATLAS_ARTICLES } = load('src/data/tsubo/atlas/articles');
const { getAnnotatedCloseUp } = load('src/data/tsubo/atlas/closeUpMeasurements');
const portraits = new Set(['li4', 'pc6', 'st36', 'lr3']);
const illustrated = points.filter(point => !portraits.has(point.codeLower));
assert.equal(illustrated.length, 357, '357 outline images complement the four dedicated portraits');
for (const { codeLower } of illustrated) {
  const thumb = resultThumbnail(codeLower);
  const { marker } = getAnnotatedCloseUp(codeLower, ATLAS_POINT_MARKERS[codeLower], ATLAS_ARTICLES[codeLower].illustration.region);
  assert.deepEqual([thumb.x, thumb.y], [marker.x, marker.y], codeLower + ': card uses the position shown in the detailed location figure');
  assert(thumb.outline.startsWith('M'), codeLower + ': local outline available');
  const [left, top, width, height] = thumb.viewBox.split(' ').map(Number);
  assert(thumb.x >= left && thumb.x <= left + width && thumb.y >= top && thumb.y <= top + height, codeLower + ': the registered dot fits the image');
}
const indices = points.map(point => ({ point, search: prepareAcupointSearch(point) }));
const codes = query => indices.filter(({ search }) => getAcupointMatchReason(search, getPointSearchTopic(normalizeSearchText(query)))).map(({ point }) => point.code);
const toKatakana = value => value.replace(/[ぁ-ゖ]/g, character => String.fromCharCode(character.charCodeAt(0) + 0x60));
for (const point of points) {
  for (const query of [point.code, point.code.toLowerCase(), point.code.replace(/[A-Z0-9]/g, character => String.fromCharCode(character.charCodeAt(0) + 0xfee0)), point.name, point.kana, toKatakana(point.kana)]) {
    assert(codes(query).includes(point.code), point.code + ': lookup failed for ' + query);
  }
}
for (const variants of [['ごうこく', 'ゴウコク', 'ｺﾞｳｺｸ'], ['たいしょう', 'タイショウ', 'ﾀｲｼｮｳ'], ['LI4', 'ｌｉ４', 'ＬＩ ４', 'LI-4', 'ＬＩ－４'], ['太谿', '太渓'], ['頭痛', 'ずつう']]) {
  for (const query of variants) assert.deepEqual(codes(query), codes(variants[0]), query + ': spellings must return the same results');
}
for (const query of ['列缺', '列欠', 'れっけつ']) assert(codes(query).includes('LU7'), query);
const li4 = indices.find(({ point }) => point.code === 'LI4');
assert.equal(getAcupointMatchReason(li4.search, normalizeSearchText('ｺﾞｳｺｸ')), '読み方に含まれる');
assert.equal(getAcupointMatchReason(li4.search, normalizeSearchText('ＬＩ ４')), '番号が一致');
assert.equal(getAcupointMatchReason(li4.search, normalizeSearchText('合谷')), 'ツボの名前が一致');
assert.deepEqual(codes('存在しない検索語xyz'), []);
assert.equal(getAcupointMatchReason(li4.search, ''), null);
for (const query of ['手首のツボ', '手首にあるつぼはどこ？', '手首の近くの経穴']) {
  assert.deepEqual(codes(query), codes('手首'), query);
  assert.equal(preparePurposeSearchQuery(query).query.normalized, '手首', 'Global and dictionary search use the same topic');
}

function nodes(node, output = []) {
  if (Array.isArray(node)) node.forEach(child => nodes(child, output));
  else if (node && typeof node === 'object') { output.push(node); nodes(node.props?.children, output); }
  return output;
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  return node && typeof node === 'object' ? text(node.props?.children) : '';
}
const filename = path.resolve(__dirname, '../src/components/tsubo/TsuboInteractiveClient.tsx');
const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
function dictionary(params = '') {
  let cursor = 0;
  let location = new URL('https://www.haritaro.jp/tsubo' + (params ? '?' + params : ''));
  const browser = {
    get location() { return location; },
    requestAnimationFrame(callback) { callback(); },
    history: { replaceState(_state, _unused, target) { location = new URL(target, location); } },
  };
  const slots = [];
  const hooks = { ...React,
    useState(initial) { const index = cursor++; if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial; return [slots[index], next => { slots[index] = typeof next === 'function' ? next(slots[index]) : next; }]; },
    useRef(initial) { const index = cursor++; if (!(index in slots)) slots[index] = { current: initial }; return slots[index]; },
    useMemo(compute) { cursor++; return compute(); },
    useCallback(callback) { cursor++; return callback; },
    useEffect() { cursor++; },
  };
  const exported = {};
  const stub = () => null;
  vm.runInNewContext(compiled, { exports: exported, URL, URLSearchParams, window: browser, console, require: id => {
    if (id === 'react') return hooks;
    if (id === 'next/navigation') return { useSearchParams() { throw new Error('The visible dictionary must render without reading the router query'); } };
    if (id === 'next/link') return 'a';
    if (id === '@/data/tsubo') return data;
    if (id === '@/contexts/ClinicalMemoContext') return { useClinicalMemo: () => ({ memos: [] }) };
    if (id.startsWith('@/components/')) return stub;
    if (id.startsWith('@/')) return load('src/' + id.slice(2));
    return require(id);
  } }, { filename });
  let tree;
  const nearbyComparisons = React.createElement('section', { id: 'nearby-comparisons' });
  const indexLinks = React.createElement('nav', { 'aria-label': 'ツボ図鑑の索引' }, React.createElement('a', { href: '/symptoms' }, '症状別ガイド'));
  function render() { cursor = 0; tree = exported.default({ nearbyComparisons, indexLinks, bodyMapChoices: [{ id: 'lower-limb', name: '足・脚', count: 81, examples: [] }] }); return tree; }
  function restore() {
    nodes(tree).find(node => typeof node.props?.restore === 'function').props.restore(location.searchParams.toString());
    render();
  }
  render();
  if (params) restore();
  return {
    navigate(target) { location = new URL(target, location); restore(); },
    change(value) { const input = nodes(tree).find(node => node.props?.id === 'tsubo-search'); input.props.onChange({ target: { value } }); render(); },
    click(label) { nodes(tree).find(node => node.type === 'button' && text(node) === label).props.onClick(); render(); },
    selectPage(page) { nodes(tree).find(node => node.props?.['aria-label'] === 'ページを選ぶ').props.onChange({ target: { value: String(page) } }); render(); },
    bodyMapOpen: () => !nodes(tree).find(node => node.props?.id === 'tsubo-body-filter').props.hidden,
    selectRegion(part) { nodes(tree).find(node => typeof node.props?.onSelectBodyPart === 'function').props.onSelectBodyPart(part); render(); },
    resultsOpen() { return nodes(tree).find(node => String(node.props?.className || '').includes('dictionary-result-disclosure')).props.open; },
    resultCodes() { return nodes(tree).filter(node => String(node.props?.id || '').startsWith('tsubo-card-')).map(node => node.props.id.slice('tsubo-card-'.length).toUpperCase()); },
    similarCodes() {
      const disclosure = nodes(tree).find(node => node.type === 'details' && node.props['data-atlas-similar-codes']);
      if (!disclosure) return [];
      assert(!disclosure.props.open, 'Similar codes start collapsed');
      return nodes(disclosure).filter(node => node.type === 'a').map(node => {
        const code = node.props['data-atlas-point'];
        assert.equal(node.props.href, '/tsubo/' + code + '#acupoint-location');
        return code.toUpperCase();
      });
    },
    tableCodes() {
      const body = nodes(tree).find(node => node.type === 'tbody');
      return nodes(body).filter(node => node.type === 'a').map(node => node.props.href.split('/').at(-1).split('#')[0].toUpperCase());
    },
    firstTableRow() { return nodes(nodes(tree).find(node => node.type === 'tbody')).find(node => node.type === 'tr'); },
    locationPreview() { return text(nodes(tree).find(node => node.props?.className === 'atlas-result-location')); },
    url: () => location.href,
    hasSearchForm: () => nodes(tree).some(node => node.type === 'form' && node.props.action === '/search'),
    searchLinks: () => nodes(nodes(tree).find(node => node.type === 'form')).filter(node => node.type === 'a').map(node => node.props.href),
    browseLinks: () => nodes(nodes(tree).find(node => node.type === 'nav' && node.props['data-atlas-browse-tools'])).filter(node => node.type === 'a').map(node => node.props.href),
    browseToolsFollowResults() {
      const elements = nodes(tree);
      const nav = elements.findIndex(node => node.type === 'nav' && node.props['data-atlas-browse-tools']);
      const results = elements.findIndex(node => node.props?.id === 'tsubo-list');
      assert(nav >= 0 && results >= 0);
      return nav > results;
    },
    indexLinks: () => nodes(nodes(tree).find(node => node.props?.['aria-label'] === 'ツボ図鑑の索引')).filter(node => node.type === 'a').map(node => node.props.href),
    comparisonFollowsResults() {
      const elements = nodes(tree);
      assert.equal(elements.filter(node => node.props?.id === 'nearby-comparisons').length, 1);
      return elements.findIndex(node => node.props?.id === 'nearby-comparisons') > elements.findIndex(node => node.props?.id === 'tsubo-list');
    },
    text: () => text(tree),
    emptyPanel: () => nodes(tree).find(node => node.props?.['data-empty-results']),
  };
}

const bodySelection = dictionary();
assert(bodySelection.bodyMapOpen());
bodySelection.selectRegion('手・腕');
assert(!bodySelection.bodyMapOpen());
assert(bodySelection.resultsOpen());
assert(bodySelection.browseToolsFollowResults());
bodySelection.click('条件を解除');
assert(bodySelection.bodyMapOpen());
const initial = dictionary();
assert(!initial.resultsOpen(), 'The full directory starts folded before a reader asks to see it');
const locationResults = dictionary();
for (const [query, expected] of [
  ['ひざの下', ['ST36', 'SP9']], ['膝の下', ['ST36', 'SP9']], ['手首の近く', ['PC6']],
  ['足の甲', ['LR3', 'ST42', 'ST43']], ['足裏', ['KI1', 'SP4']], ['足の裏', ['KI1', 'SP4']],
  ['親指と人差し指の骨の間', ['LI4']],
]) {
  locationResults.change(query);
  const results = locationResults.resultCodes();
  assert.equal(results[0], expected[0], query + ' finds the illustrated location first');
  for (const code of expected) assert(results.includes(code), query + ' retains matching point ' + code);
}
locationResults.change('手首');
assert.deepEqual(locationResults.resultCodes().slice(0, 8), ['LU9', 'LI5', 'HT7', 'SI4', 'SI5', 'PC7', 'TE4', 'PC6'],
  'The wrist joints stay first, followed by the nearby illustrated forearm point');
const pagedDirectory = dictionary('page=8');
assert(pagedDirectory.text().includes('169〜192穴目'));
pagedDirectory.selectPage(1);
assert(pagedDirectory.resultsOpen(), 'Returning to page one keeps the full directory open');
assert(pagedDirectory.text().includes('1〜24穴目'));
assert.equal(new URL(pagedDirectory.url()).search, '', 'Page one retains the canonical dictionary URL');
assert.deepEqual(pagedDirectory.resultCodes(), points.slice(0, 24).map(point => point.code));
const pagedRegion = dictionary('bodyPart=' + encodeURIComponent('手・腕'));
assert(!pagedRegion.bodyMapOpen());
assert(pagedRegion.browseToolsFollowResults());
pagedRegion.selectPage(3);
assert.equal(new URL(pagedRegion.url()).searchParams.get('bodyPart'), '手・腕');
assert(pagedRegion.text().includes('49〜61穴目'));
for (const { id, name, shortName, codePrefix, englishName } of data.MERIDIANS) {
  const expected = points.filter(point => point.meridianId === id).map(point => point.code);
  for (const term of [shortName, name, toKatakana(meridianReadings[id]), codePrefix.toLowerCase(), englishName]) {
    const category = getAtlasClassification(term);
    assert.deepEqual(points.filter(point => belongsToAtlasClassification(point, category)).map(point => point.code), expected, term);
  }
  initial.change(shortName);
  assert.deepEqual(initial.resultCodes(), expected.slice(0, 24), shortName + ' returns the directory members in order');
  assert(initial.text().includes(shortName + '　' + expected.length + '穴'));
}
for (const { name, totalPoints } of data.BODY_REGIONS) {
  const expected = points.filter(point => point.bodyPart === name).map(point => point.code);
  assert.equal(totalPoints, expected.length, name + ' has the correct count on its selector');
  initial.change(name);
  assert.deepEqual(initial.resultCodes(), expected.slice(0, 24), name);
  assert(initial.text().includes(name + '　' + expected.length + '穴'));
}
initial.change('ぼうこうけいのツボ');
assert.equal(initial.resultCodes()[0], 'BL1');
initial.navigate('/tsubo?q=' + encodeURIComponent('肺経') + '&bodyPart=' + encodeURIComponent('手・腕'));
assert.deepEqual(initial.resultCodes(), points.filter(point => point.meridianShort === '肺経' && point.bodyPart === '手・腕').map(point => point.code));
initial.navigate('/tsubo');
assert.equal(initial.resultCodes().length, 24, 'The initial card list renders independently of the URL observer');
assert(initial.hasSearchForm(), 'Native search remains available before JavaScript starts');
for (const href of ['#tsubo-list', '#nearby-comparisons', '/tsubo/compare?empty=1']) {
  assert(initial.browseLinks().includes(href), href);
  assert(initial.searchLinks().includes(href), href + ' retains the desktop browsing shortcut');
}
assert(!initial.browseToolsFollowResults(), 'Browsing shortcuts are available before the unopened directory');
assert(initial.indexLinks().includes('/symptoms') && !initial.searchLinks().includes('/symptoms'), 'Symptom guides have one entry in the secondary index navigation');
assert(!initial.comparisonFollowsResults(), 'The comparison index is near the search form while browsing');
const firstPoint = points.find(point => point.code === initial.resultCodes()[0]);
const firstStop = firstPoint.locationSimple.indexOf('。');
assert(firstStop >= 0 && firstStop < firstPoint.locationSimple.length - 1, 'The reference card has multiple location sentences');
assert.equal(initial.locationPreview(), firstPoint.locationSimple.slice(0, firstStop + 1), 'Cards show the first location sentence');
for (const params of ['', 'meridian=肺経', 'bodyPart=胸・腹', 'meridian=肺経&bodyPart=胸・腹']) {
  const row = dictionary('view=table&' + params).firstTableRow();
  const cells = nodes(row).filter(node => node.type === 'th' || node.type === 'td');
  const identity = cells.find(cell => cell.props.scope === 'row');
  const link = nodes(identity).find(node => node.type === 'a');
  assert.equal(link.props.href, '/tsubo/' + firstPoint.codeLower + '#acupoint-location');
  for (const item of [firstPoint.name, firstPoint.kana, firstPoint.code]) assert(text(link).includes(item));
  const location = cells.at(-1);
  assert(text(location).startsWith(data.atlasLocationWithoutUnitNote(firstPoint.locationSimple)), 'The table preserves the position without repeating the unit definition in each row');
  assert(!text(location).includes('寸は体の区間'));
  const context = text(nodes(location).find(node => node.type === 'small'));
  assert.equal(context.includes(firstPoint.bodyPart), !params.includes('bodyPart'), 'Repeat only the region still needed to distinguish rows');
  assert.equal(context.includes(firstPoint.meridianShort), !params.includes('meridian'), 'Repeat only the meridian still needed to distinguish rows');
}
assert(dictionary('view=table&q=LU1').text().includes('寸の測り方'));
assert(!dictionary('view=table&q=BL1').text().includes('寸の測り方'));
const gv26Row = dictionary('view=table&q=GV26').firstTableRow();
assert(text(gv26Row).includes('WHOの代替位置'), 'Keep the WHO alternative position in the table');
for (const query of ['ゴウコク', 'ｺﾞｳｺｸ', 'ＬＩ ４', 'ごうこく']) {
  const view = dictionary(); view.change(query);
  assert.deepEqual(view.resultCodes(), ['LI4'], 'Actual dictionary onChange: ' + query);
  assert(view.text().includes(query), 'Keep the user’s original spelling in the input status');
  assert(view.text().includes(query.includes('Ｌ') ? '完全一致 1穴' : '読み方に含まれる'));
}
const codeResults = dictionary();
const blAlternatives = Array.from({ length: 8 }, (_, index) => 'BL' + (index + 60));
for (const query of ['BL6', 'bl6', 'ＢＬ－６', 'ＢＬ ６', 'BL6のツボ']) {
  codeResults.change(query);
  assert.deepEqual(codeResults.resultCodes(), ['BL6'], query + ': only the exact point appears in the main list');
  assert.deepEqual(codeResults.similarCodes(), blAlternatives, query + ': the remaining numbers form a separate list');
}
codeResults.navigate('/tsubo?q=BL6&view=table&sort=kana&page=3');
assert.deepEqual(codeResults.tableCodes(), ['BL6'], 'Sorting and an old page parameter do not displace the exact result');
assert.deepEqual(codeResults.similarCodes(), blAlternatives);
codeResults.navigate('/tsubo?q=BL6&bodyPart=' + encodeURIComponent('足・脚'));
assert.deepEqual(codeResults.resultCodes(), [], 'A named code cannot bypass the selected body region');
assert(text(codeResults.emptyPanel()).includes('「BL6」と「足・脚」に該当するツボは0件です'));
assert.deepEqual(codeResults.similarCodes(), blAlternatives);
codeResults.change('BL67');
assert.deepEqual(codeResults.resultCodes(), ['BL67']);
assert.deepEqual(codeResults.similarCodes(), []);
codeResults.navigate('/tsubo?q=BL68');
assert.deepEqual(codeResults.resultCodes(), []);
assert.deepEqual(codeResults.similarCodes(), []);
const restored = dictionary('q=' + encodeURIComponent('ﾀｲｼｮｳ'));
assert.deepEqual(restored.resultCodes(), ['LR3'], 'An existing search bookmark accepts half-width kana');
assert(restored.comparisonFollowsResults(), 'A filtered list shows results before the comparison index');
assert(restored.browseLinks().includes('#nearby-comparisons'), 'The comparison link still works after a search');
assert(restored.browseToolsFollowResults(), 'Search results are shown before secondary browsing shortcuts');
const filtered = dictionary('meridian=' + encodeURIComponent('肝経'));
filtered.change('ｺﾞｳｺｸ'); assert.deepEqual(filtered.resultCodes(), [], 'A reading match must not bypass a selected meridian');
assert(nodes(filtered.emptyPanel()).some(node => node.props?.href === '/tsubo/li4#acupoint-diagram' && text(node) === '経絡の指定を外して合谷を見る'));
filtered.change('存在しない検索語xyz');
filtered.click('「手首」で探す');
assert.equal(filtered.resultCodes()[0], 'LU9', 'A search example clears conflicting conditions');
assert(!new URL(filtered.url()).searchParams.has('meridian'));
const secondPage = dictionary('meridian=' + encodeURIComponent('胃経') + '&page=2');
assert.equal(secondPage.resultCodes()[0], 'ST25', 'A bookmarked filtered page opens on the chosen page');
secondPage.navigate('/tsubo?q=' + encodeURIComponent('ごうこく') + '&from=terms#tsubo-list');
assert.deepEqual(secondPage.resultCodes(), ['LI4'], 'A new router URL updates the same dictionary');
secondPage.change('足三里');
const sharedUrl = new URL(secondPage.url());
assert.equal(sharedUrl.searchParams.get('q'), '足三里');
assert.equal(sharedUrl.searchParams.get('from'), 'terms');
assert.equal(sharedUrl.hash, '#tsubo-list');
const noResults = dictionary(); noResults.change('存在しない検索語xyz'); assert.deepEqual(noResults.resultCodes(), []);
assert(!text(noResults.emptyPanel()).includes('の指定を外して'), 'A query with no match anywhere must not promise a recovery');
noResults.click('検索語をクリア');
assert.equal(noResults.resultCodes().length, 24, 'Clearing zero results restores the complete first page');
noResults.change('存在しない検索語xyz');
noResults.click('「手首」で探す');
assert.equal(new URL(noResults.url()).searchParams.get('q'), '手首');
assert.equal(noResults.resultCodes()[0], 'LU9', 'Wrist locations come before points that only use the wrist to measure distance');
noResults.change('手首のツボ');
assert.equal(noResults.resultCodes()[0], 'LU9');
assert.equal(new URL(noResults.url()).searchParams.get('q'), '手首のツボ', 'The shareable URL preserves the original question');
assert(noResults.text().includes('「手首」で検索'));
noResults.change('ｺﾞｳｺｸ'); assert.deepEqual(noResults.resultCodes(), ['LI4'], 'Changing a failed query recovers actual results');
const conflictingCode = dictionary('q=LI4&bodyPart=足・脚&meridian=大腸経&view=table');
const emptyActions = nodes(conflictingCode.emptyPanel()).filter(node => node.type === 'a');
assert.deepEqual(emptyActions.map(node => node.props.href), ['/tsubo/li4#acupoint-diagram', '#atlas-group-region-lower-limb']);
assert.equal(text(emptyActions[0]), '部位の指定を外して合谷を見る', 'Compatible filters are preserved');
assert(!conflictingCode.searchLinks().includes('#tsubo-list'), 'Zero results do not link to an empty list');
const twoConflicts = dictionary('q=LI4&bodyPart=足・脚&meridian=肺経');
assert(text(twoConflicts.emptyPanel()).includes('部位・経絡の指定を外して合谷を見る'));
const keepCategory = dictionary('q=LI4&category=原穴&bodyPart=足・脚&published=true');
assert(text(keepCategory.emptyPanel()).includes('部位の指定を外して合谷を見る'));
const changeCategory = dictionary('q=LI4&category=絡穴&published=true');
assert(text(changeCategory.emptyPanel()).includes('要穴の指定を外して合谷を見る'));
const ordinary = points.find(point => point.status !== 'published');
const majorOnly = dictionary('q=' + ordinary.code + '&published=true');
assert(text(majorOnly.emptyPanel()).includes('主要経穴の指定を外して' + ordinary.name + 'を見る'));
const broad = dictionary('q=肺経&bodyPart=足・脚&sort=kana&from=guide#tsubo-list');
assert(text(broad.emptyPanel()).includes('部位の指定を外して11穴を見る'));
broad.click('部位の指定を外して11穴を見る');
assert.equal(broad.resultCodes().length, 11);
assert.equal(new URL(broad.url()).searchParams.get('q'), '肺経');
assert.equal(new URL(broad.url()).searchParams.has('bodyPart'), false);
assert.equal(new URL(broad.url()).searchParams.get('sort'), 'kana');
assert.equal(new URL(broad.url()).searchParams.get('from'), 'guide');
assert.equal(new URL(broad.url()).hash, '#tsubo-list');
const related = dictionary('q=合谷&bodyPart=足・脚');
assert.deepEqual(related.resultCodes(), ['LR3'], 'Keep the existing text match outside the named point’s region');
assert.equal(related.emptyPanel(), undefined);
for (const [query, slug, name] of [['印堂', 'yintang', '印堂'], ['EX-HN5', 'taiyang', '太陽']]) {
  const extra = dictionary('q=' + query);
  assert(text(extra.emptyPanel()).includes(name + 'は奇穴です'));
  assert(nodes(extra.emptyPanel()).some(node => node.props?.href === '/tsubo/extra-points/' + slug + '#extra-point-location'));
}
const { EXTRA_POINTS } = load('src/data/tsubo/extraPoints');
for (const [query, code] of [
  ['球後', 'EX-HN7'], ['球后', 'EX-HN7'], ['ＥＸ－ＨＮ７', 'EX-HN7'],
  ['EX-B2', 'EX-B2'], ['華佗夾脊', 'EX-B2'], ['鼻通', 'EX-HN8'],
]) {
  const match = EXTRA_POINTS.find(point => point.code === code);
  assert(match, code + ': canonical point exists');
  const extra = dictionary('q=' + encodeURIComponent(query));
  assert.deepEqual(extra.resultCodes(), [], query + ': not a standard acupoint');
  assert(nodes(extra.emptyPanel()).some(node => node.props?.href === match.href + '#extra-point-location'), query + ': link to canonical extra-point diagram');
}
const crossStandardTerm = dictionary('q=' + encodeURIComponent('百虫窩'));
assert(!nodes(crossStandardTerm.emptyPanel()).some(node => node.props?.href?.endsWith('#extra-point-location')), 'Cross-standard term remains scoped to the extra-point directory');
console.log('Dictionary search passed: 361 names/codes/readings, width and kana variants, match reasons, real inputs, bookmarked searches and retained filters.');
