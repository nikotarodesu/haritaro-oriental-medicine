/* eslint-disable @typescript-eslint/no-require-imports -- Offline source and data-consumer verification. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createDataLoader } = require('./data-loader.cjs');
const load = createDataLoader();
const points = load('src/data/tsubo/index');
const friendly = load('src/data/tsubo/friendlyLocations');
const { ATLAS_ARTICLES } = load('src/data/tsubo/atlas/articles');
const { formatPublicAtlasLocation } = load('src/data/tsubo/atlas/expanded/profiles');
const { getAcupointName } = load('src/data/tsubo/names/index');
const { STANDARD_NAMES } = load('src/data/tsubo/names/standardNames');
const { NAME_READINGS } = load('src/data/tsubo/names/nameReadings');
const { CHARACTER_MEANINGS } = load('src/data/tsubo/names/characterMeanings');
const { getAcupointNameCharacter, acupointNameIndexHref, NAME_INDEX_EXAMPLES } = load('src/data/tsubo/names/characterIndex');
const { NEARBY_COMPARISONS, findNearbyComparison, getNearbyComparisons, nearbyComparisonAnchor, comparisonSize, comparisonTransforms } = load('src/data/tsubo/atlas/nearbyComparisons');
const { ATLAS_COMPARISON_GUIDES, getAtlasComparisonGuide } = load('src/data/tsubo/atlas/nearbyComparisonGuides');
const { nearbyPracticeReview } = load('src/data/tsubo/atlas/practiceReviews');
const { WHO_ATLAS_PDF, whoAtlasPages } = load('src/data/tsubo/atlas/whoAtlasPages');
const { ATLAS_POINT_MARKERS, shinEndpoints, volarForearmGeometry } = load('src/data/tsubo/atlas/markers');
const { getAcupointStudies, getClassicalCombinations } = load('src/data/tsubo/atlas/evidence');
const { ACUPOINT_PAIRS_PATH, featuredPairAnchor, getFeaturedPairs } = load('src/data/tsubo/atlas/featuredPairs');
const { getAtlasSafetyNotices } = load('src/data/tsubo/atlas/safetyNotices');
const { getTraditionalUseSource, TRADITIONAL_POINT_USES } = load('src/data/tsubo/atlas/traditionalUses');
const { getTraditionalSymptom, CONSOLIDATED_SYMPTOMS, traditionalSymptomPath, TRADITIONAL_SYMPTOMS, TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } = load('src/data/tsubo/atlas/traditionalSymptomIndex');
const { findSymptomsInDirectory, groupSymptomDirectory } = load('src/app/tsubo/symptoms/directoryEntries');
const { EXTRA_POINTS } = load('src/data/tsubo/extraPoints');
const { getAcupointKeyPointTypes, KEY_POINT_TYPES_GUIDE } = load('src/data/tsubo/keyPointTypes');
const { regionalSectionGroups, getRegionalSection, createRegionalSectionModel } = load('src/data/tsubo/regionalSections/index');
const readingLinkSource = fs.readFileSync(path.join(__dirname, '../src/components/tsubo/AcupointArticleLinks.tsx'), 'utf8');
assert(readingLinkSource.includes('<HashTargetDetails id="acupoint-related-reading"'), 'Related lecture and case hash opens its disclosure');
const dimensions = text => Array.from(text.matchAll(/\d+(?:\.\d+)?寸/g), match => match[0]);

assert.equal(points.ALL_ACUPOINTS.length, 361);
assert.deepEqual(Array.from(TRADITIONAL_POINT_USES.pc6.labels), ['吐き気', '嘔吐', '胸のつかえ'], 'Neiguan links to each of its three individually sourced symptoms');
assert.deepEqual(Array.from(CONSOLIDATED_SYMPTOMS.find(item => item.slug === 'nausea').points, point => point.code), ['PC6'], 'Curated nausea requires a record for nausea itself');
assert.deepEqual(Array.from(getTraditionalSymptom('vomiting').points, point => point.code), ['KI20', 'KI25', 'KI27', 'PC3', 'PC6']);
assert.deepEqual(Array.from(CONSOLIDATED_SYMPTOMS.find(item => item.slug === 'chest-tightness').points, point => point.code), ['PC6'], 'Chest tightness does not expand to swelling or chest pain');
assert.equal(getTraditionalSymptom('unknown-symptom'), undefined, 'Unknown symptoms have no route');
assert.equal(new Set(TRADITIONAL_SYMPTOMS.map(({ slug }) => slug)).size, TRADITIONAL_SYMPTOMS.length, 'Each symptom has a distinct slug');
const directoryEntries = TRADITIONAL_SYMPTOMS.map(({ slug, label, href, points }) => ({ slug, label, href, count: points.length }));
const symptomGroups = groupSymptomDirectory(directoryEntries);
assert.equal(symptomGroups.length, 8, 'The symptom directory groups the published index without a catch-all');
assert.deepEqual(Array.from(symptomGroups.flatMap(({ entries }) => entries.map(({ slug }) => slug))).sort(),
  Array.from(directoryEntries, ({ slug }) => slug).sort(), 'Every original symptom is in exactly one directory category');
const searchSymptomSlugs = query => Array.from(findSymptomsInDirectory(directoryEntries, query), entry => entry.slug);
assert.deepEqual(searchSymptomSlugs('食欲不振'), ['reduced-appetite']);
assert.deepEqual(searchSymptomSlugs('ズツウ'), ['headache']);
assert.deepEqual(searchSymptomSlugs('はきけ'), ['nausea']);
assert.deepEqual(searchSymptomSlugs('おうと'), ['vomiting']);
assert(searchSymptomSlugs('肘').length >= 5);
assert.deepEqual(searchSymptomSlugs('肘'), searchSymptomSlugs('ひじ'));
for (const { label, slug, href, points: matches } of TRADITIONAL_SYMPTOMS) {
  assert(matches.length > 0 && new Set(matches.map(({ code }) => code)).size === matches.length, `${label}: only distinct, recorded points`);
  assert.match(slug, /^[a-z]+(?:-[a-z]+)*$/, `${label}: stable readable ASCII slug`);
  assert.equal(getTraditionalSymptom(slug)?.href, matches.length === 1 ? undefined : href);
  assert.equal(href, TSUBO_SYMPTOM_INDEX_PATH + (matches.length === 1 ? '#symptom-' : '/') + slug, `${label}: one canonical path`);
}
for (const [code, use] of Object.entries(TRADITIONAL_POINT_USES)) {
  for (const label of use.labels) {
    const symptom = TRADITIONAL_SYMPTOMS.find(item => item.href === traditionalSymptomPath(label));
    const match = symptom.points.find(point => point.code.toLowerCase() === code);
    assert.equal(match.source.url, getTraditionalUseSource(use, label).url, `${code} ${label}: reverse lookup leads back to the point and its source`);
  }
}
assert.equal(new Set(points.ALL_ACUPOINTS.map(point => point.code)).size, 361);
const allCodes = Array.from(points.ALL_ACUPOINTS, point => point.codeLower).sort();
for (const code of allCodes.filter(code => code !== 'li4')) {
  const article = ATLAS_ARTICLES[code];
  assert(article && ATLAS_POINT_MARKERS[code], `${code}: the shared article and marker are both available`);
  assert(article.location.length && article.cautions.length && article.sources.length, `${code}: position, safety and source content exists`);
  const related = Array.from(article.relatedPoints, point => points.getAcupointByCode(point.code)?.codeLower);
  assert(related.length && related.every(other => other && other !== code), `${code}: position comparisons use valid other points`);
  assert.equal(new Set(related).size, related.length, `${code}: position comparisons do not repeat a point`);
}
const anatomyCodes = [...allCodes, ...Array.from(EXTRA_POINTS.filter(point => point.slug === 'yintang' || point.slug === 'taiyang'), point => point.code.toLowerCase())].sort();
const regionalCodes = Array.from(regionalSectionGroups).flatMap(({ codes }) => codes.trim().split(/\s+/)).sort();
assert.deepEqual(regionalCodes, anatomyCodes, 'Every standard or extra point has one regional anatomy assignment');
assert.equal(new Set(regionalSectionGroups.map(({ section }) => section.name)).size, regionalSectionGroups.length);
for (const { codes, section } of regionalSectionGroups) {
  const code = codes.trim().split(/\s+/)[0];
  assert.equal(getRegionalSection(code), section);
  assert(section.structures.length >= 2 && section.structures.length <= 6, section.name);
  assert(section.sources.length >= 1 && section.sources.every(source => /^https:\/\//.test(source.url) && source.scope), section.name);
  const { model, landmarks } = createRegionalSectionModel(code, section);
  assert.equal(landmarks.length, section.structures.length, section.name);
  assert.equal(model.surfacePoint, undefined, 'A shared regional section has no individual point coordinate');
  assert(model.svgElements.every(element => element.layerId !== 'needle-indicator'));
}
assert.deepEqual(Object.keys(STANDARD_NAMES).sort(), allCodes);
assert.deepEqual(Object.keys(NAME_READINGS).sort(), allCodes);
assert.equal(new Set(Object.values(NAME_READINGS)).size, allCodes.length, 'Each point has its own name explanation');
assert.deepEqual(
  Object.keys(CHARACTER_MEANINGS).sort(),
  [...new Set(Object.values(STANDARD_NAMES).flatMap(([chinese]) => [...chinese]))].sort(),
);
for (const code of allCodes) {
  const name = getAcupointName(code);
  assert.match(name.chinese, /^\p{Script=Han}{2,4}$/u, code);
  assert.match(name.pinyin.normalize('NFD'), /[\u0300-\u0304\u030C]/u, code + ' has a tone mark');
  assert(name.characters.every(({ meaning }) => meaning?.length > 0), code + ' has a gloss for each character');
  assert.match(name.standardUrl, /202306192125376309\.pdf#page=\d+$/, code);
  assert.match(name.nomenclatureUrl, /s7143e\.pdf#page=\d+$/, code);
}
assert.equal(getAcupointName('li4').pinyin, 'Hégǔ');
assert.match(getAcupointName('li4').history.text, /虎口/);
assert.match(getAcupointName('st36').reading, /里.*寸/);
assert.equal(getAcupointName('lr3').chinese, '太冲');
assert.equal(getAcupointName('pc6').pinyin, 'Nèiguān');
assert.deepEqual(Array.from(getAcupointName('te22').characters, ({ character }) => character), ['耳', '和', '髎']);
assert.equal(getAcupointName('gv20').pinyin, 'Bǎihuì');
assert.equal(getAcupointName('cv17').pinyin, 'Dànzhōng');
const indexedCodes = character => Array.from(getAcupointNameCharacter(character).points, point => point.codeLower);
assert(['li4', 'st43', 'ki10'].every(code => indexedCodes('谷').includes(code)));
assert.deepEqual(indexedCodes('沢'), indexedCodes('泽'));
assert.deepEqual(indexedCodes('溪'), indexedCodes('渓'));
assert.deepEqual(indexedCodes('溪'), indexedCodes('谿'));
assert(indexedCodes('耳').includes('te22'), 'Chinese-only leading character remains searchable');
assert(new Set(indexedCodes('髎')).size === indexedCodes('髎').length);
assert.equal(getAcupointNameCharacter('合谷'), undefined);
assert.equal(getAcupointNameCharacter(''), undefined);
assert.equal(acupointNameIndexHref('谷'), '/tsubo/names?kanji=%E8%B0%B7');
for (const character of NAME_INDEX_EXAMPLES) assert(indexedCodes(character).length > 1, character);
const compared = new Set();
for (const group of NEARBY_COMPARISONS) {
  assert(group.points.length >= 2, group.id);
  assert.equal(new Set(group.points.map(point => point.code)).size, group.points.length, group.id + ' has distinct choices');
  if (group.question) assert(group.points.some(point => point.code === group.question.answerCode), group.id + ' offers its correct answer');
  const { width, height } = group.size ?? comparisonSize;
  for (const point of group.points) {
    assert(ATLAS_ARTICLES[point.code], point.code + ' has a public atlas article');
    assert(getNearbyComparisons(point.code).includes(group), point.code + ' displays this comparison');
    assert(point.difference.length > 0, point.code + ' has a short distinguishing landmark');
    assert.match(point.contrast, /^[^。]+。$/, point.code + ' has one sentence below its selected dot');
    assert(group.points.some(other => other.code !== point.code && point.contrast.includes(points.getAcupointByCode(other.code).name)),
      point.code + ' distinguishes the selected point from a named neighbour in this diagram');
    for (const [x, y] of [point.position, point.button, point.leader]) {
      assert(x > 0 && x < width && y > 0 && y < height, point.code + ' is inside the figure');
    }
    compared.add(point.code);
  }
}
assert.deepEqual(Array.from(getNearbyComparisons('te21')[0].points, point => point.code), ['te21', 'si19', 'gb2']);
assert.equal(getNearbyComparisons('li4').length, 0);
assert.equal(findNearbyComparison(['st35', 'st36']), undefined, 'A landmark is not a selectable marker');
assert.equal(findNearbyComparison(['pc6', 'pc5', 'st36']), undefined, 'Never drop the third point of a mixed selection');
const shin = getNearbyComparisons('st35')[0];
assert.equal(shin.id, 'shin');
assert.equal(getNearbyComparisons('st41')[0].id, shin.id);
assert.deepEqual(Array.from(shin.points, point => point.code), ['st36', 'st37', 'st38'], 'The two references are not selectable comparison points');
for (const [index, point] of shin.points.entries()) {
  const amount = [3, 6, 8][index];
  const { x, y, boneCun } = ATLAS_POINT_MARKERS[point.code];
  const transform = comparisonTransforms.shin;
  assert.equal(boneCun, amount, point.code);
  assert.deepEqual(Array.from(point.position), [transform.x + x * transform.scaleX, transform.y + y * transform.scaleY]);
  assert.equal((y - shinEndpoints.knee.y) / (shinEndpoints.ankle.y - shinEndpoints.knee.y), amount / 16);
  assert(point.difference.includes(`下へ${amount}寸`), point.code + ' agrees with its verified atlas position');
}
assert.deepEqual(Array.from(getNearbyComparisons('pc6'), group => group.id), ['wrist', 'forearm']);
const forearm = getNearbyComparisons('pc4')[0];
assert.deepEqual(Array.from(forearm.points, point => point.code), ['pc6', 'pc5', 'pc4']);
for (const guide of ATLAS_COMPARISON_GUIDES) {
  const { points } = NEARBY_COMPARISONS.find(({ id }) => id === guide.id);
  const codes = Array.from(points, ({ code }) => code.toUpperCase()).reverse();
  assert.equal(findNearbyComparison(codes)?.id, guide.id, `${guide.id}: all selected points in any order use the dedicated figure`);
  for (const omitted of codes) {
    const subset = codes.filter(code => code !== omitted);
    const diagram = findNearbyComparison(subset);
    if (subset.length < 2) assert.equal(diagram, undefined);
    else {
      assert.equal(diagram?.id, guide.id);
      assert.equal(diagram.isSubset, true);
      assert.deepEqual(Array.from(diagram.points, point => point.code.toUpperCase()).sort(), subset.sort(), 'Only selected markers are present');
    }
  }
  assert.equal(findNearbyComparison([...codes, codes[0]]), undefined, `${guide.id}: the comparison must be an exact match`);
}
for (const [id, slug, codes, cue, correct] of [
  ['ear', 'te21-si19-gb2', ['te21', 'si19', 'gb2'], /上が耳門、中央が聴宮、下が聴会/, 'si19'],
  ['ankle', 'ki3-ki6-lr4', ['ki3', 'ki6', 'lr4'], /後ろが太谿、1寸下が照海、前が中封/, 'ki6'],
  ['shoulder', 'li15-te14', ['li15', 'te14'], /胸側のくぼみが肩髃、背中側が肩髎/, 'te14'],
]) {
  const guide = getAtlasComparisonGuide(id);
  const group = getNearbyComparisons(codes[0]).find(entry => entry.id === id);
  assert.equal(guide.href, `/tsubo/compare/${slug}`);
  assert.match(guide.cardSummary, cue);
  assert.deepEqual(Array.from(group.points, ({ code }) => code), codes);
  assert.equal(group.question.answerCode, correct);
  assert(guide.practice, `${id}: includes a one-question exercise`);
  assert(nearbyPracticeReview(group).href.startsWith(`/tsubo/${codes[0]}#`));
}
const { wristY, elbowY, units } = volarForearmGeometry;
for (const [index, point] of forearm.points.entries()) {
  const amount = [2, 3, 5][index];
  const { x, y, boneCun } = ATLAS_POINT_MARKERS[point.code];
  assert.equal(boneCun, amount, point.code);
  assert.equal((wristY - y) / (wristY - elbowY), amount / units);
  assert.deepEqual(Array.from(point.position), [x + comparisonTransforms.forearm.x, y + comparisonTransforms.forearm.y]);
  assert(point.difference.includes(`ひじへ${amount}寸`), point.code);
}
for (const { id, view, codes } of [
  { id: 'shoulder', view: 'shoulderSide', codes: ['li15', 'te14'] },
  { id: 'elbow', view: 'forearmPalm', codes: ['li11', 'lu5', 'pc3'] },
]) {
  const group = getNearbyComparisons(codes[0]).find(entry => entry.id === id);
  assert.deepEqual(Array.from(group.points, point => point.code), codes);
  const { x: offsetX, y: offsetY, scaleX, scaleY } = comparisonTransforms[id];
  for (const [index, point] of group.points.entries()) {
    const { x, y, expanded } = ATLAS_POINT_MARKERS[point.code];
    assert.equal(expanded.view, view, point.code + ' uses the same atlas view as its comparison');
    assert.deepEqual(Array.from(point.position), [offsetX + x * scaleX, offsetY + y * scaleY]);
    if (index) assert(point.position[0] > group.points[index - 1].position[0], id + ' reads left to right');
  }
}
const { ATLAS_LEARNING_PAIRS } = load('src/data/tsubo/atlas/learningPairs');
for (const pair of ATLAS_LEARNING_PAIRS) assert(pair.codes.includes(pair.question.answerCode), pair.codes.join(', '));
for (const point of points.ALL_ACUPOINTS) {
  for (const character of new Set(point.name + getAcupointName(point.codeLower).chinese)) {
    assert(indexedCodes(character).includes(point.codeLower), point.code + ' is indexed under ' + character);
  }
  const generated = friendly.simplifyLocationText(point.locationDetail);
  assert.deepEqual(dimensions(generated), dimensions(point.locationDetail), `${point.code}: preserve every original cun value, including decimals`);
  assert(!/乳頭のライン|胸と肩の境目近く|腕（またはすね）|約半分強|\d\.指/.test(generated), `${point.code}: no unit-derived anatomical substitution`);
  const detail = points.getAcupointDetail(point.code);
  assert(detail?.locationSimple, `${point.code}: final detail consumer returns location text`);
  const summary = formatPublicAtlasLocation(point.codeLower) ?? ATLAS_ARTICLES[point.codeLower]?.locationSummary;
  if (point.code !== 'LI4') assert(summary, `${point.code}: authored public atlas location`);
  const publicLocation = friendly.getAtlasLocationSimple(point.code);
  assert.equal(publicLocation, summary ?? point.locationSimple);
  assert.equal(detail.locationSimple, publicLocation);
  assert.equal(points.getAcupointByCode(point.code).locationSimple, publicLocation);
  assert.equal(point.locationSimple, publicLocation, `${point.code}: dictionary view uses the same atlas location`);
  assert.equal(detail.procedureReviewStatus, 'pending_expert_review');
}
assert.match(friendly.getAtlasLocationSimple('li4'), /人差し指につながる骨の真ん中より、少し親指側/);
assert.match(friendly.getAtlasLocationSimple('pc6'), /手首のしわ.*ひじまでの長さの6分の1/);
assert.match(friendly.getAtlasLocationSimple('st36'), /結ぶ線上で、ひざ側から3寸/);
assert.match(friendly.getAtlasLocationSimple('st37'), /結ぶ線上で、ひざ側から6寸/);
assert.match(friendly.getAtlasLocationSimple('sp6'), /内くるぶしから上へ3寸/);
assert.match(friendly.getAtlasLocationSimple('lr3'), /足首側で近づくところより少し指先側/);
assert.doesNotMatch(friendly.getAtlasLocationSimple('lr3'), /脈|拍動/);
assert.match(ATLAS_ARTICLES.pc6.location.join(' '), /12等分.*手首からひじへ二つ分/);
assert.match(ATLAS_ARTICLES.st36.location.join(' '), /16等分.*ひざのくぼみから足首側へ3寸/);
assert.match(ATLAS_ARTICLES.sp6.location.join(' '), /13等分.*内くるぶしから上へ3つ分/);
for (const code of ['pc6', 'st36', 'st37', 'sp6']) {
  const article = ATLAS_ARTICLES[code];
  assert.doesNotMatch([friendly.getAtlasLocationSimple(code), ...article.location, article.illustration.closeUpCaption].join(' '),
    /[34]本(?:分|の幅|をそろ)/, `${code}: proportional units must not become a fixed finger count`);
}
assert.equal(friendly.getFriendlyLocationSimple({
  codeLower: 'unlisted', locationDetail: '手背、中指へ向かう骨の中央。',
}), '手の甲、中指へ向かう骨の中央。');
assert.match(points.getAcupointDetail('li8').locationSimple, /ひじのしわ.*4寸.*寸は体の区間/);
assert.match(points.getAcupointDetail('sp13').locationSimple, /おへその中心から下へ4\.3寸.*横へ4寸/);
assert.match(points.getAcupointDetail('sp8').locationSimple, /陰陵泉.*下へ3寸/);
assert.match(points.getAcupointDetail('gb30').locationSimple, /外側から3分の1.*代替位置/);
assert.match(points.getAcupointDetail('gv26').locationSimple, /溝の中央.*代替位置/);
assert.match(points.getAcupointDetail('lu2').locationSimple, /横へ6寸.*肩甲骨の前の突起より内側/);
assert.match(points.getAcupointDetail('si4').locationSimple, /甲と手のひらの境の小指側.*骨の根元と手首の小さな骨の間/);
assert.match(points.getAcupointDetail('gv15').locationSimple, /第2頸椎.*突起より上/);
assert.match(points.getAcupointDetail('gv27').locationSimple, /上唇の中央.*ふくらみの上縁/);
assert(ATLAS_ARTICLES.gv27.sources.some(({ url }) => url === 'https://www.idononippon.com/book/errata/3419/'));
for (const [code, standard, alternative] of [
  ['li19', /人中の中ほど/, /代替位置.*上から3等分した最初の境目/],
  ['li20', /小鼻の外のふくらみの中ほど/, /代替位置.*小鼻の下端/],
  ['pc8', /人差し指と中指/, /代替位置.*中指と薬指/],
]) {
  assert.match(friendly.getAtlasLocationSimple(code), standard);
  assert.match(ATLAS_ARTICLES[code].expert.join(' '), alternative);
  assert.match(ATLAS_ARTICLES[code].illustration.closeUpAlt, standard);
  assert.doesNotMatch(ATLAS_ARTICLES[code].illustration.closeUpAlt, /代替位置/);
}
for (const [code, romaji] of Object.entries({
  ST15: 'Wuyi', ST19: 'Burong', BL2: 'Cuanzhu', BL18: 'Ganshu', BL20: 'Pishu', BL30: 'Baihuanshu',
  BL61: 'Pucan', TE11: 'Qinglengyuan', TE18: 'Chimai', TE22: 'Erheliao', GB16: 'Muchuang', GB18: 'Chengling',
})) assert.equal(points.getAcupointByCode(code).romaji, romaji);
assert(points.getAcupointByCode('bl61').aliases.includes('Pushen'));
assert(points.getAcupointByCode('te18').aliases.includes('Qimai'));
assert(points.getAcupointByCode('te22').aliases.includes('耳和髎'));
assert.match(friendly.simplifyLocationText('頭部、百会の後方1.5寸、後正中線上。'), /頭の正中線上/);
assert(!friendly.simplifyLocationText('頭部、百会の後方1.5寸、後正中線上。').includes('背骨'));
assert.match(friendly.simplifyLocationText('前頸部、小鎖骨上窩、胸鎖乳突筋の両頭間。'), /小鎖骨上窩（/);
assert(!friendly.simplifyLocationText('前頸部、小鎖骨上窩、胸鎖乳突筋の両頭間。').includes('小鎖骨の上'));
assert.match(friendly.simplifyLocationText('顔面部、上唇結節の中央。'), /上唇の中央のふくらみ/);
assert(!friendly.simplifyLocationText('顔面部、上唇結節の中央。').includes('骨のでっぱり'));
const foot = friendly.simplifyLocationText('足母趾内側、第1中足趾節関節の遠位陥凹部、赤白肉際。');
assert.match(foot, /足の甲側と足の裏側/);
assert(!foot.includes('手のひら'));

const pc6 = points.getAcupointDetail('pc6').researchEvidence;
assert(pc6.sources.some(source => source.pmid === '40938065'));
assert.match(pc6.findings, /77試験・9,847人/);
assert.match(pc6.findings, /0\.67.*0\.58/);
assert.match(pc6.limitations, /他の経穴.*対象外/);
const st25 = points.getAcupointDetail('st25').researchEvidence;
assert(st25.sources.some(source => source.pmid === '27618593'));
assert.match(st25.findings, /1,075人.*8週間・28回/);
assert.match(st25.findings, /群間差0\.90回.*0\.74〜1\.10/);
assert.match(st25.mechanisms.join(' '), /腹結.*上巨虚/);
assert.match(st25.limitations, /天枢単独.*過敏性腸症候群/);
assert.match(points.getAcupointDetail('st25').clinicalNote, /個人への治療効果・適応・施術方法は、この分類から判断できません/, 'Research section must not bypass the legacy clinical-note publication filter');
const researchSource = fs.readFileSync('src/components/tsubo/AcupointResearch.tsx', 'utf8');
assert.match(researchSource, /study\.sources\.map\(source => .*<a href=\{source\.url\}/, 'Research sources must be displayed as links');
const kikei = load('src/data/kikeiData');
assert.equal(kikei.KIKEI_VESSELS.length, 8);
assert.equal(kikei.HACHIMYAKU_PAIRS.length, 4);
assert(!/即効性があります|絶大な効果|自律神経をリセット|素晴らしい効果|第一選択です/.test(JSON.stringify(kikei)));
console.log(`Acupoint language: 361 sourced explanations and index entries, ${compared.size} points in ${NEARBY_COMPARISONS.length} comparisons, preserved cun values, WHO positions, and scoped evidence and procedure filters.`);

function readContainers(markup, tagName, keyAttribute) {
  const containers = new Map();
  const stack = [];
  const tags = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'g');
  const attribute = new RegExp(`\\b${keyAttribute}="([^"]+)"`);
  for (const tag of markup.matchAll(tags)) {
    if (tag[0].startsWith('</')) {
      const start = stack.pop();
      if (start?.key) containers.get(start.key).markup = markup.slice(start.index, tag.index + tag[0].length);
      continue;
    }
    const key = tag[0].match(attribute)?.[1];
    stack.push({ key, index: tag.index });
    if (key) {
      assert(!containers.has(key), `Duplicate ${tagName} target ${key}`);
      containers.set(key, { opening: tag[0], index: tag.index });
    }
  }
  return containers;
}

function publishedPairStudies(code) {
  return getAcupointStudies(code).filter(study => study.kind === 'combination' && study.points.length > 1 && study.points.includes(code));
}

function hasPublishedPairs(code) {
  return getFeaturedPairs(code).some(pair => pair.kind !== 'name')
    || getClassicalCombinations(code).length > 0
    || publishedPairStudies(code).length > 0;
}

function checkBuiltPointPages(buildDir) {
  const lectureHref = /href="\/(?:learn\/lectures\/|curriculum\/|tsubo\/basics\/key-point-types#)/;
  const caseHref = /href="\/cases(?:[/#"])/;
  const routes = [
    ...allCodes.map(code => ({ code, name: points.getAcupointByCode(code).name, route: `/tsubo/${code}` })),
    ...Array.from(EXTRA_POINTS, point => ({ code: point.code.toLowerCase(), name: point.name, route: point.href, positionSource: point.sources[1].href })),
  ];
  let paired = 0;
  const { FIGURE_QUICK_CONTRASTS, POINT_CONTRASTS } = load('src/data/tsubo/atlas/pointContrasts');
  for (const { code, name: pointName, route, positionSource } of routes) {
    const extra = Boolean(positionSource);
    const extraSchematic = extra && !getRegionalSection(code);
    const raw = fs.readFileSync(path.join(buildDir, 'server', 'app', route.slice(1) + '.html'), 'utf8');
    const markup = raw.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    assert.equal((markup.match(/<h1\b/g) ?? []).length, 1, `${route}: one page heading`);
    if (!extra) assert(markup.includes(`href="/tsubo#atlas-meridian-${code}"`), `${route}: the meridian index link lands on this point`);
    const sectionIds = new Map();
    for (const [, id] of markup.matchAll(/<[^>]*\sid="([^"]+)"/g)) sectionIds.set(id, (sectionIds.get(id) ?? 0) + 1);
    const topics = readContainers(markup, 'section', 'data-point-topic');
    const contrast = FIGURE_QUICK_CONTRASTS[code] ?? POINT_CONTRASTS[code];
    if (contrast) {
      const location = topics.get('location')?.markup;
      assert(location?.includes('atlas-quick-contrast') && location.includes(contrast[1]), `${route}: the existing landmark contrast is next to the position figure`);
      assert(location.includes(`/tsubo/compare?a=${code}&amp;b=${contrast[0]}`), `${route}: the link opens the exact pair`);
      assert.equal(location.split('atlas-quick-contrast').length, 2, `${route}: at most one quick comparison link`);
    }
    const details = readContainers(markup, 'details', 'id');
    const name = details.get('acupoint-name');
    assert(!sectionIds.has('acupoint-basics'), `${route}: the basic information panel is removed`);
    assert(name && /\sopen(?:=|\s|>)/.test(name.opening), `${route}: the name disclosure starts open`);
    assert.match(name.markup, /<summary><h2 id="acupoint-name-heading">名前の由来<\/h2><\/summary>/, `${route}: one named, closable introduction with its original anchor`);
    const notation = details.get('acupoint-name-notation');
    assert(notation && name.markup.includes(notation.markup), `${route}: notation and sources are part of the name introduction`);
    assert(!/\sopen(?:=|\s|>)/.test(notation.opening), `${route}: notation and sources start closed`);
    assert.match(notation.markup, /<summary>表記と出典<\/summary>/, `${route}: notation names the additional details`);
    assert(notation.markup.includes('lang="zh-Latn-pinyin"') && notation.markup.includes('href="https://'), `${route}: pinyin and source links remain available`);
    assert(name.markup.indexOf('<p>') > 0 && name.markup.indexOf('<p>') < name.markup.indexOf(notation.markup), `${route}: the explanation is visible before the optional details`);
    const locationChapter = topics.get('location');
    assert(locationChapter.index + locationChapter.markup.length <= name.index, `${route}: the position diagram comes before the name history`);
    if (extra) {
      const location = locationChapter.markup;
      const sentence = location.indexOf(extraSchematic ? 'data-extra-location-copy=' : 'data-landmark-choice-name=');
      const figure = location.indexOf('<figure id="extra-point-location-heading"');
      const classification = location.indexOf('>奇穴 ');
      assert(sentence >= 0 && sentence < figure && figure < classification, `${route}: the plain location and diagram precede the classification`);
    } else {
      const header = markup.match(/<header\b[^>]*class="atlas-point-header[^"]*"[^>]*>[\s\S]*?<\/header>/)?.[0];
      assert(header, `${route}: the point introduction is present`);
      assert(header.indexOf('<h1>') >= 0 && header.indexOf('class="atlas-point-lead"') > header.indexOf('</h1>'), `${route}: the named introduction includes the plain location`);
      const classifications = markup.slice(locationChapter.index + locationChapter.markup.length, name.index);
      const meridianLink = `href="/tsubo#atlas-meridian-${code}"`;
      assert(!header.includes(meridianLink) && classifications.includes(meridianLink), `${route}: the meridian follows the complete location chapter`);
      const expectedTypes = getAcupointKeyPointTypes(code);
      assert.equal(sectionIds.get('acupoint-classifications') ?? 0, expectedTypes.length ? 1 : 0, `${route}: the applicable classification anchor is retained`);
      for (const type of expectedTypes) {
        assert(classifications.includes(`href="${KEY_POINT_TYPES_GUIDE}#${type.id}"`), `${route}: the ${type.label} guide follows the diagram`);
      }
      const hasPortrait = ['li4', 'st36', 'pc6', 'lr3'].includes(code);
      assert.equal(header.includes('data-portrait='), hasPortrait, `${route}: the header shows an original portrait when available`);
      assert.equal(header.includes('href="#acupoint-diagram"'), hasPortrait, `${route}: a portrait links directly to the single calibrated diagram`);
      if (hasPortrait) {
        assert(header.indexOf('data-portrait=') > header.indexOf('class="atlas-point-lead"'), `${route}: the portrait complements the location sentence`);
        assert.equal(header.split(`data-portrait="${code}"`).length, 2, `${route}: one portrait of the current point`);
        assert.match(header, /<img\b[^>]*alt="[^"]*朱の丸[^"]+"[^>]*>/, `${route}: the portrait identifies its marker without relying on colour alone`);
        if (code === 'li4') {
          const intro = markup.slice(0, locationChapter.index);
          assert.match(header, /href="#acupoint-diagram"[^>]*>詳しい位置図を見る/);
          assert.equal(intro.match(/href="#(?:acupoint-diagram|point-topic-location)"/g)?.length, 2, `${route}: direct hero link and one contents-navigation link to the diagram`);
          assert.match(locationChapter.markup, /data-point-marker[\s\S]*data-atlas-guide-choices=/, `${route}: show the diagram before its controls`);
        } else {
          assert(header.includes(code === 'pc6' ? '手首と腱の目印を見る' : '骨の目印を見る'), `${route}: the link names the landmarks in this drawing`);
        }
      }
      assert.equal(sectionIds.get('acupoint-diagram'), 1, `${route}: one shared diagram and print target`);
      assert.match(locationChapter.markup, /<div\b[^>]*id="acupoint-diagram"[^>]*tabindex="-1"[^>]*>/, `${route}: native fragment navigation can focus the diagram`);
    }
    const wantPairs = !extra && hasPublishedPairs(code);
    if (wantPairs) paired++;
    const traditionalUse = TRADITIONAL_POINT_USES[code];
    const hasTraditional = Boolean(traditionalUse) || Boolean(ATLAS_ARTICLES[code]?.traditional.length);
    const order = (hasTraditional || extra) ? ['location', 'uses', 'nearby'] : ['location', 'nearby'];
    if (wantPairs) order.push('pairs');
    assert.deepEqual([...topics.keys()], order, `${route}: complete ordered topics and no empty pairs chapter`);
    for (const [topic, { opening, markup: content }] of topics) {
      const id = `point-topic-${topic}`;
      assert.equal(sectionIds.get(id), 1, `${route}: one target for ${id}`);
      assert(opening.includes(`id="${id}"`) && opening.includes(`aria-labelledby="${id}-title"`) && opening.includes('tabindex="-1"'), `${route}: focusable, named ${topic} chapter`);
      assert(content.includes(`id="${id}-title"`), `${route}: heading for ${topic}`);
    }
    assert(!markup.includes('aria-label="このツボのページ内目次"'), `${route}: no front-loaded topic shortcuts`);
    assert(!markup.includes('aria-label="このツボを探す前に"') && !markup.includes('>症状がある場合の受診目安<'), `${route}: no separate warning at the top`);

    const location = topics.get('location').markup;
    assert(!location.includes('図を拡大する'), `${route}: location chapter has no zoom launcher`);
    const uses = topics.get('uses')?.markup ?? '';
    if (code === 'lu11') {
      assert.match(uses, /data-traditional-stimulation[^>]*>[^<]*刺絡（瀉血）[^<]*灸を用いる別の古典[^<]*現代の治療法の推奨や一律の禁忌を示すものではありません[^<]*刺絡は自分で行わないでください/);
      assert(uses.includes(TRADITIONAL_POINT_USES.lu11.source.url), `${route}: cites the actual historical text`);
      assert(markup.includes('id="acupoint-cautions"'), `${route}: preserves the current safety section`);
    } else {
      assert(!uses.includes('data-traditional-stimulation'), `${route}: no unsupported traditional stimulation note`);
    }
    assert.equal(sectionIds.get('point-topic-uses'), 1, `${route}: the existing uses bookmark has a single destination`);
    const nearby = topics.get('nearby').markup;
    const legacyTargets = extra
      ? ['extra-point-location', 'acupoint-anatomy', 'acupoint-traditional', 'acupoint-study-overview', 'extra-point-nearby-heading', 'extra-point-sources']
      : ['acupoint-location', 'acupoint-anatomy', 'acupoint-who-location', 'acupoint-traditional', 'acupoint-cautions', 'acupoint-research', 'acupoint-compare', 'acupoint-sources'];
    for (const id of [...legacyTargets, 'acupoint-anatomy-diagram', 'acupoint-location-resources'].filter(id => !extraSchematic || !id.startsWith('acupoint-anatomy'))) {
      assert.equal(sectionIds.get(id), 1, `${route}: reachable fragment #${id}`);
    }
    for (const id of [extra ? 'extra-point-location' : 'acupoint-location', ...(extraSchematic ? [] : ['acupoint-anatomy'])]) {
      assert(location.includes(`id="${id}"`), `${route}: ${id} belongs in the location chapter`);
    }
    const appendix = details.get('acupoint-location-resources');
    const anatomy = details.get('acupoint-anatomy');
    assert(appendix && location.includes(appendix.markup), `${route}: location sources follow the main diagram`);
    if (!extraSchematic) {
      assert(anatomy && location.includes(anatomy.markup), `${route}: anatomy has its own disclosure in the location chapter`);
      const pointLabels = [...anatomy.markup.matchAll(/<(text|strong)\b[^>]*\bdata-anatomy-point-name[^>]*>([\s\S]*?)<\/\1>/g)];
      assert.equal(pointLabels.length, 1, `${route}: one point label inside the anatomy disclosure`);
      assert(pointLabels[0][2].includes(pointName), `${route}: the anatomy label names this point`);
      if (anatomy.opening.includes('data-anatomy-kind="regional"')) {
        const surfaceFigure = anatomy.markup.match(/<div\b[^>]*\bdata-anatomy-surface-view[^>]*>[\s\S]*?<\/svg>/)?.[0];
        assert(surfaceFigure?.includes(extra ? 'data-extra-point-marker' : 'data-point-marker'), `${route}: the adjacent body-surface drawing marks the point`);
        assert(!anatomy.markup.includes('data-anatomy-surface-point'), `${route}: a shared section does not invent a point coordinate`);
      } else {
        assert.match(anatomy.opening, /data-anatomy-kind="individual"/, `${route}: recognized section type`);
        assert.match(anatomy.markup, /<circle\b[^>]*\bdata-anatomy-surface-point/, `${route}: the individual model marks the point on its surface`);
        assert.match(anatomy.markup, /<circle\b[^>]*\bdata-anatomy-point-ring/, `${route}: the point is differentiated from anatomical dots by an outer ring`);
      }
    }
    const primaryLocation = `id="${extra ? 'extra-point-location' : 'acupoint-location'}"`;
    const visiblePosition = location.slice(0, location.indexOf(appendix.markup));
    const structures = new Set([...visiblePosition.matchAll(/data-landmark-structure="([^"]+)"/g)].flatMap(match => match[1].split(/\s+/)));
    const selectable = new Set([...visiblePosition.matchAll(/data-landmark-choice="([^"]+)"/g)].map(match => match[1]));
    if (!extraSchematic) assert(selectable.size && visiblePosition.includes('data-landmark-viewer='), `${route}: the diagram exposes calibrated landmarks`);
    for (const key of selectable) assert(structures.has(key), `${route}: every interactive label points to a drawn structure (${key})`);
    for (const match of appendix.markup.matchAll(/<a\b[^>]+data-landmark-choice="([^"]+)"[^>]+data-landmark-passage=/g)) {
      assert(structures.has(match[1]), `${route}: cited landmarks resolve in the main position figure`);
    }
    if (code === 'pc6') {
      for (const key of ['palmarisLongus', 'flexorCarpiRadialis']) {
        assert.match(visiblePosition, new RegExp(`<path[^>]*data-landmark-structure="${key}"`), `${route}: each tendon uses its own anatomical stroke`);
        assert(appendix.markup.includes(`data-landmark-choice="${key}"`), `${route}: the existing reading links to each depicted tendon`);
      }
    }
    assert(visiblePosition.includes(primaryLocation) && !appendix.markup.includes(primaryLocation), `${route}: the main position remains outside and before the disclosure`);
    if (extra) {
      assert(visiblePosition.includes('id="extra-point-location-heading"') && visiblePosition.includes('<figcaption>'), `${route}: main figure and caption stay visible`);
    } else {
      assert(visiblePosition.includes('id="acupoint-diagram"') && visiblePosition.includes('data-point-marker') && visiblePosition.includes('atlas-location-key'), `${route}: main figure and marker key stay visible`);
    }
    for (const disclosure of [appendix, anatomy].filter(Boolean)) {
      assert(!/\sopen(?:=|\s|>)/.test(disclosure.opening), `${route}: both location disclosures start closed`);
    }
    if (anatomy) assert(appendix.index + appendix.markup.length <= anatomy.index, `${route}: anatomy follows location sources without being nested in them`);
    assert.match(appendix.markup, /<summary><h3>位置の資料<\/h3><\/summary>/, `${route}: location disclosure names its own content`);
    if (!extra) {
      assert(appendix.markup.includes('WHO標準の位置と出典'), `${route}: standard position and citation are grouped`);
      assert.doesNotMatch(appendix.markup, /ツボを探すときの補足|位置図の補足/, `${route}: location notes have distinct headings`);
    }
    if (anatomy) {
      assert(!anatomy.markup.includes('aria-label="位置の距離を示す図"'), `${route}: surface measurements are grouped with the position sources`);
      const anatomyLabel = anatomy.opening.includes('data-anatomy-kind="regional"') ? '断面図（部位の例）' : '断面図';
      assert(anatomy.markup.includes(`<summary><h3 id="acupoint-anatomy-title">${anatomyLabel}</h3></summary>`), `${route}: anatomy disclosure distinguishes regional examples`);
      assert(anatomy.markup.includes('id="acupoint-anatomy-diagram"'), `${route}: original anatomy anchor opens the separate anatomy row`);
    }
    assert(!lectureHref.test(location) && !caseHref.test(location), `${route}: study links do not interrupt the location chapter`);
    if (hasTraditional) {
      assert.match(uses, /id="point-topic-uses-title"[^>]*>伝統的な使われ方<\/h2>/, `${route}: traditional chapter names its content`);
      for (const id of ['acupoint-cautions', 'acupoint-self-care', 'acupoint-research', 'acupoint-study-overview']) {
        assert(!uses.includes(`id="${id}"`), `${route}: ${id} is independent of traditional uses`);
      }
    }
    if (traditionalUse) {
      assert(uses.includes('id="acupoint-traditional"'), `${route}: traditional use bookmark points to symptom tiles`);
      const chips = uses.match(/class="atlas-use-topics"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
      assert(chips, `${route}: traditional uses are linked symptom tiles`);
      for (const label of traditionalUse.labels) {
        assert(chips.includes(`href="${traditionalSymptomPath(label)}"`), `${route}: direct reverse lookup from ${label}`);
      }
    }
    if (!extra) {
      assert(appendix.markup.includes('id="acupoint-who-location"'), `${route}: WHO citation inside the same disclosure`);
      assert(appendix.markup.includes('atlas-figure--overview') && appendix.markup.includes('atlas-figure--meridian'), `${route}: body map and meridian view inside the same disclosure`);
      const sequence = appendix.markup.match(/<ol\b[^>]*aria-label="[^"]*経穴番号順"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
      assert(sequence, `${route}: meridian sequence is a reflowable ordered list`);
      const currentStops = [...sequence.matchAll(/<li\b[^>]*aria-current="true"[^>]*>([\s\S]*?)<\/li>/g)];
      assert.equal(currentStops.length, 1, `${route}: one current point in the sequence`);
      assert(currentStops[0][1].includes(`>${code.toUpperCase()}</span>`), `${route}: the current stop names the page's point`);
      assert(!currentStops[0][1].includes('<a '), `${route}: the current point does not link back to itself`);
      for (const [, stop] of sequence.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)) {
        const stopCode = stop.match(/>([A-Z]{2}\d+)<\/span>/)?.[1]?.toLowerCase();
        assert(allCodes.includes(stopCode), `${route}: every stop names a point in the atlas`);
        if (stopCode !== code) assert(stop.includes(`href="/tsubo/${stopCode}#acupoint-diagram"`), `${route}: the stop links to its own position diagram`);
      }
      const reading = details.get('acupoint-related-reading');
      assert(reading && reading.index > topics.get(order.at(-1)).index, `${route}: related reading follows the topic chapters`);
      assert(!/\sopen(?:=|\s|>)/.test(reading.opening), `${route}: related reading starts closed`);
      const readingLists = [...reading.markup.matchAll(/<ul\b[^>]*>([\s\S]*?)<\/ul>/g)];
      assert.equal(readingLists.length, 1, `${route}: one flat list under related reading`);
      assert(lectureHref.test(readingLists[0][1]) && caseHref.test(readingLists[0][1]), `${route}: lecture and case links remain available in that list`);
      const guide = getNearbyComparisons(code).map(({ id }) => getAtlasComparisonGuide(id)).find(Boolean);
      if (guide) {
        const href = `href="${guide.href}"`;
        assert(nearby.includes(href) && markup.split(href).length === 2, `${route}: one comparison guide link, inside the nearby chapter`);
      }
      if (TRADITIONAL_POINT_USES[code]) assert.equal(sectionIds.get('acupoint-study-overview'), 1, `${route}: legacy research overview fragment`);
      assert(nearby.includes('id="acupoint-compare"'), `${route}: position comparison belongs in the nearby chapter`);
      const caution = readContainers(markup, 'section', 'id').get('acupoint-cautions');
      assert(caution?.opening.includes('aria-labelledby="acupoint-safety-warning"'), `${route}: one named caution block`);
      assert(caution.index > (topics.get('uses') ?? topics.get('location')).index && caution.index < topics.get('nearby').index, `${route}: precautions follow the introductory chapters and precede nearby comparisons`);
      const foldedContentAt = caution.markup.indexOf('<details');
      assert(foldedContentAt > 0, `${route}: detailed precautions remain in a disclosure`);
      assert.doesNotMatch(caution.markup.slice(foldedContentAt).split('>')[0], /\sopen(?:=|\s|$)/, `${route}: details start closed`);
      assert(caution.markup.includes('href="/safety"'), `${route}: general safety link remains in the caution block`);
      const selfCareAt = markup.indexOf('id="acupoint-self-care"');
      if (selfCareAt >= 0) assert(caution.index < selfCareAt, `${route}: visible warnings precede self-care`);
      const notices = ATLAS_ARTICLES[code] && getAtlasSafetyNotices(ATLAS_ARTICLES[code]);
      const priorityCopy = code === 'li4'
        ? ['突然の激しい頭痛や、急に言葉が出にくくなった場合は、すぐに119番へ連絡してください。', '妊娠中は合谷の指圧を控え、産科の担当者にご相談ください。']
        : Array.from(new Set([notices?.symptomWarning, notices?.pointWarning ?? ATLAS_ARTICLES[code]?.cautions[0]].filter(Boolean)));
      if (priorityCopy.length) {
        assert.match(caution.markup.slice(0, foldedContentAt), /<h2 id="acupoint-safety-warning"[^>]*>注意事項<\/h2>/, `${route}: visible warnings live under the caution heading`);
        assert(caution.markup.includes('<summary>そのほかの注意を読む</summary>'), `${route}: additional advice opens separately within the block`);
      } else {
        assert(caution.markup.includes('<summary><h2 id="acupoint-safety-warning">注意事項</h2></summary>'), `${route}: the disclosure identifies its precautions in the absence of priority notices`);
      }
      for (const message of priorityCopy) {
        assert(caution.markup.slice(0, foldedContentAt).includes(message), `${route}: priority warning is readable without opening details`);
        assert.equal(caution.markup.split(message).length, 2, `${route}: each warning occurs once in precautions`);
        const priority = markup.match(/<aside[^>]*aria-label="先に確認する注意事項"[^>]*>([\s\S]*?)<\/aside>/)?.[1];
        assert(priority?.includes(message), `${route}: priority warnings are visible above the position controls`);
        assert(markup.indexOf('aria-label="先に確認する注意事項"') < markup.indexOf('id="point-contents"'), `${route}: warning precedes the contents navigation`);
        assert.equal(markup.split(message).length, 3, `${route}: only the header and precautions repeat priority warnings`);
      }
    } else {
      assert(appendix.markup.includes(`href="${positionSource}"`), `${route}: extra-point position source inside its location disclosure`);
      assert(markup.includes('id="acupoint-study-overview"'), `${route}: extra-point evidence has its own target`);
      if (extraSchematic) {
        assert(!anatomy, `${route}: surface source does not imply a validated cross-section`);
        assert(visiblePosition.includes('data-extra-point-marker'), `${route}: atlas surface shows a marked location`);
      }
      assert(nearby.includes('id="extra-point-nearby-heading"'), `${route}: preserve the old nearby heading fragment in its chapter`);
    }
    if (wantPairs) {
      const pairs = topics.get('pairs').markup;
      assert(pairs.includes('id="featured-acupoint-pairs"'), `${route}: existing combination fragment`);
      assert(pairs.includes('href="/tsubo/pairs"'), `${route}: combination directory remains reachable`);
      const pairStudies = publishedPairStudies(code);
      if (pairStudies.length) {
        assert.match(pairs, /<details[^>]*><summary>複数のツボを扱った研究/, `${route}: study combinations retain a discoverable count and disclosure`);
        assert.doesNotMatch(pairs, /<details[^>]*\sopen(?:=""|\s|>)[^>]*><summary>複数のツボを扱った研究/, `${route}: the research list remains collapsed by default`);
      }
      for (const [index, { id }] of getFeaturedPairs(code).filter(pair => pair.kind !== 'name').entries()) {
        const pair = details.get(featuredPairAnchor(id));
        assert(pair && /\sopen(?:=|\s|>)/.test(pair.opening) === (index === 0), `${route}: only the first featured combination starts open`);
      }
      for (const { id } of pairStudies) {
        assert(pairs.includes(`href="#${id}"`), `${route}: pair study links back to its evidence`);
        assert(markup.includes(`id="${id}"`), `${route}: pair study points to a real research target`);
      }
    }
    if (getFeaturedPairs(code).some(pair => pair.kind === 'name')) {
      assert(nearby.includes('id="featured-acupoint-pairs-names"'), `${route}: the names comparison is separate from combined applications`);
    }
    if (code === 'lr3') {
      assert(!nearby.includes('/tsubo/li4#acupoint-location'), 'Hegu is not a nearby foot point');
      assert.match(topics.get('pairs').markup, /四関穴/, 'Taichong retains its Four Gates combination');
    }
    if (code === 'st36') assert(nearby.includes('/tsubo/st37#acupoint-location'), 'A legitimate nearby comparison remains even when there is pairing evidence');
    if (code === 'pc6') {
      const illustratedComparison = readContainers(nearby, 'details', 'data-nearby-comparison');
      for (const [neighbor, region] of [['pc7', 'wrist'], ['pc5', 'forearm']]) {
        const compare = `href="/tsubo/compare?a=pc6&amp;b=${neighbor}"`;
        assert.equal(nearby.split(`href="/tsubo/${neighbor}#acupoint-location"`).length, 2, `PC6: ${neighbor} is described in one place`);
        assert.equal(nearby.split(compare).length, 2, `PC6: ${neighbor} has one side-by-side action`);
        assert(illustratedComparison.get(region)?.markup.includes(compare), `PC6: the ${neighbor} action is on the illustrated row`);
      }
    }
    if (code === 'gb44') {
      const locationComparison = readContainers(nearby, 'div', 'id');
      assert(!locationComparison.get('acupoint-compare').markup.includes('/tsubo/gb11'), 'An ear point does not belong in the foot location comparison');
      const byName = locationComparison.get('acupoint-similar-names').markup;
      assert(byName.includes('/tsubo/gb11#acupoint-location') && byName.includes('/tsubo/compare?a=gb44&amp;b=gb11'), 'The similar-name comparison keeps both location and comparison links');
    }
  }
  console.log(`Built acupoint HTML: ${routes.length} detail pages, ordered topics with direct navigation, separate closed location and anatomy disclosures, preserved study links and anchors, and ${paired} non-empty pair chapters.`);
}

function checkBuiltTraditionalSymptoms(buildDir) {
  const app = path.join(buildDir, 'server', 'app');
  const sitemap = fs.readFileSync(path.join(app, 'sitemap.xml.body'), 'utf8');
  const index = fs.readFileSync(path.join(app, TSUBO_SYMPTOM_INDEX_PATH.slice(1) + '.html'), 'utf8');
  const atlas = fs.readFileSync(path.join(app, 'tsubo.html'), 'utf8');
  const origin = 'https://www.haritaro.jp';
  assert(sitemap.includes(`<loc>${origin}${TSUBO_SYMPTOM_INDEX_PATH}</loc>`), 'The reverse index is in the sitemap');
  const shortcuts = atlas.match(/class="dictionary-search-shortcuts"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert(shortcuts?.includes(`href="${TSUBO_SYMPTOM_INDEX_PATH}"`), 'Symptom lookup is visible beside the dictionary search');
  assert(shortcuts.includes(`<span>${TSUBO_SYMPTOM_INDEX_TITLE}</span>`), 'The atlas link identifies the traditional-source index');
  const toolsPosition = atlas.indexOf('data-atlas-browse-tools');
  const searchPosition = atlas.indexOf('id="tsubo-search"');
  const mapPosition = atlas.indexOf('id="tsubo-body-filter"');
  const filterPosition = atlas.indexOf('class="atlas-other-filters"');
  assert(searchPosition > 0 && searchPosition < mapPosition && mapPosition < filterPosition && filterPosition < toolsPosition,
    'Atlas browse order starts with search and the body map, then advanced controls and secondary links');
  assert(atlas.includes('人体図から探す') && atlas.includes('aria-expanded="true" aria-controls="tsubo-body-filter"'),
    'The labeled body map is expanded on initial visit');
  assert(shortcuts.includes('href="#tsubo-list"') && shortcuts.includes('href="#nearby-comparisons"') &&
    shortcuts.includes('部位別の比較図') && shortcuts.includes('href="/tsubo/compare?empty=1"') &&
    shortcuts.includes('自分で選んで比べる<small>最大3穴</small>'), 'All points and both clearly labeled comparison options stay available');
  assert(index.includes(`<h1>${TSUBO_SYMPTOM_INDEX_TITLE}</h1>`), 'The destination heading matches the traditional-source link');
  assert(index.includes('href="/symptoms">今の症状で困っている方は、症状別ガイド（受診の目安）へ</a>'), 'Readers can reach the general symptom guide directly from the historical index');
  assert(atlas.includes('href="/symptoms">受診の目安を調べる</a>'), 'The medical guidance link describes its destination');
  const sections = readContainers(index, 'details', 'id');
  for (const { label, href, points: matches } of TRADITIONAL_SYMPTOMS) {
    const [route, anchor] = href.split('#');
    const page = anchor ? index : fs.readFileSync(path.join(app, route.slice(1) + '.html'), 'utf8');
    const html = anchor ? sections.get(anchor)?.markup : page;
    assert(html, label + ': published route or index section');
    if (anchor) assert(!sitemap.includes(`<loc>${origin}${href}</loc>`), label + ': no fragment in sitemap');
    const links = html.match(/aria-label="該当するツボ"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
    assert(index.includes(`href="${href}"`), `${label}: one direct link from the symptom index`);
    assert(sitemap.includes(`<loc>${origin}${route}</loc>`), `${label}: reverse lookup destination is in the sitemap`);
    assert(page.includes(`rel="canonical" href="${origin}${route}"`), `${label}: one canonical metadata URL`);
    assert(links, `${label}: result links are available in generated HTML`);
    const resultHrefs = Array.from(links.matchAll(/href="(\/tsubo\/[^"]+)"/g), match => match[1]);
    assert.deepEqual(resultHrefs, Array.from(matches, point => point.href), `${label}: no false matches in rendered results`);
    const resultRows = [...links.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)];
    matches.forEach(({ name, source }, rowIndex) => {
      const row = resultRows[rowIndex]?.[0];
      assert(row?.includes(`aria-label="${name}の出典"`), `${label}: ${name} has its own compact source disclosure`);
      assert(row.includes(`href="${source.url.replaceAll('&', '&amp;')}"`), `${label}: ${name} retains the exact source URL`);
    });
  }
  console.log(`Built symptom reverse lookup: ${TRADITIONAL_SYMPTOMS.length} linked pages and sections with exact results and canonical sitemap URLs.`);
}

function checkBuiltAtlasIndexes(buildDir) {
  const html = fs.readFileSync(path.join(buildDir, 'server', 'app', 'tsubo.html'), 'utf8');
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  const groups = readContainers(markup, 'details', 'data-atlas-group');
  const comparisons = readContainers(markup, 'section', 'id').get('nearby-comparisons');
  const cards = Array.from(comparisons.markup.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g));
  for (const guide of ATLAS_COMPARISON_GUIDES) {
    const card = cards.find(([, href]) => href === guide.href);
    const visibleText = card?.[2].replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '');
    assert(guide.cardSummary && visibleText?.includes(guide.cardSummary), `${guide.id}: the location differences are readable in the index card`);
    const comparison = NEARBY_COMPARISONS.find(entry => entry.id === guide.id);
    for (const { code } of comparison.points) {
      const distance = ATLAS_POINT_MARKERS[code]?.boneCun;
      if (distance !== undefined) assert(guide.cardSummary.includes(`${distance}寸`), `${code}: card distance agrees with the detailed diagram`);
    }
  }
  const expected = [
    ...Array.from(points.BODY_REGIONS, ({ id, name }) => ({ id, kind: 'region', members: points.ALL_ACUPOINTS.filter(point => point.bodyPart === name) })),
    ...Array.from(points.MERIDIANS, ({ id }) => ({ id, kind: 'meridian', members: points.ALL_ACUPOINTS.filter(point => point.meridianId === id) })),
  ];
  assert.equal(groups.size, expected.length, 'All six regions and fourteen meridians are rendered');
  const neck = groups.get('neck-shoulder').markup;
  const head = groups.get('head-face').markup;
  const relatedSection = neck.match(/href="#([^"]+)"[^>]*>後頭部・首の後ろも見る/)?.[1];
  assert(relatedSection, 'The neck and shoulder index points directly to the posterior neck');
  const posteriorGroup = head.match(new RegExp(`<h3 id="${relatedSection}"[^>]*>後頭部・首の後ろ</h3>[\\s\\S]*?</ul>`))?.[0];
  for (const code of ['bl10', 'gb20']) {
    assert(posteriorGroup?.includes(`data-atlas-point="${code}"`), `${code}: linked posterior neck group contains the named point`);
  }
  for (const { id, kind, members } of expected) {
    const group = groups.get(id);
    assert(group?.opening.includes(`data-atlas-index="${kind}"`), `${id}: public index with the correct type`);
    const anchors = readContainers(group.markup, 'a', 'data-atlas-point');
    assert.deepEqual([...anchors.keys()].sort(), Array.from(members, point => point.codeLower).sort(), `${id}: every point is present exactly once in its own group`);
    for (const [code, link] of anchors) {
      assert(link.opening.includes(`id="atlas-${kind}-${code}"`) && link.opening.includes(`href="/tsubo/${code}"`), `${id} ${code}: stable focus target and detail URL`);
    }
    if (kind === 'meridian') assert(group.markup.includes(`id="meridian-${id}"`), `${id}: existing shared links still have a target`);
  }
  console.log('Built atlas directory: all 361 points in both indexes, correct destinations and return targets.');
}

function checkBuiltComparisonGuides(buildDir) {
  for (const guide of ATLAS_COMPARISON_GUIDES) {
    const html = fs.readFileSync(path.join(buildDir, 'server', 'app', guide.href.slice(1) + '.html'), 'utf8');
    const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    const figure = content.match(/<svg\b[^>]*data-atlas-comparison-figure[^>]*>[\s\S]*?<\/svg>/)?.[0];
    const comparison = NEARBY_COMPARISONS.find(({ id }) => id === guide.id);
    assert(figure?.includes(`data-atlas-comparison-figure="${guide.id}"`), `${guide.id}: dedicated comparison has an initial SVG`);
    assert.equal([...figure.matchAll(/\bdata-comparison-point=/g)].length, comparison.points.length, `${guide.id}: one marker per compared point`);
    const choices = [...content.matchAll(/<input\b[^>]*type="radio"[^>]*>/g)].map(match => match[0]);
    for (const { code } of comparison.points) {
      const amount = ATLAS_POINT_MARKERS[code]?.boneCun;
      const marker = figure.match(new RegExp(`<g[^>]*data-comparison-point="${code}"[\\s\\S]*?</g>`))?.[0];
      assert(marker?.includes(`>${points.getAcupointByCode(code).name}</tspan>`), `${code}: the SVG marker identifies the point`);
      if (amount !== undefined) assert(marker.includes(`>${amount}寸</tspan>`), `${code}: the distance is labelled on the SVG`);
      const choice = choices.find(tag => tag.includes(`value="${code}"`));
      assert(choice, `${code}: a native keyboard choice is available before hydration`);
      const inputId = choice.match(/\bid="([^"]+)"/)?.[1];
      const noteId = choice.match(/\baria-describedby="([^"]+)"/)?.[1];
      assert(inputId && content.includes(`for="${inputId}"`), `${code}: the dot activates the same choice as its name`);
      assert(noteId && content.includes(`id="${noteId}"`) && content.includes(comparison.points.find(point => point.code === code).contrast),
        `${code}: the selected difference is part of the initial document`);
      assert(content.includes(`href="/tsubo/${code}#acupoint-location"`), `${code}: the full location diagram stays reachable`);
    }
    if (guide.id === 'elbow') assert(figure.includes('data-comparison-landmark="lateral-epicondyle"'), 'Elbow: the outer bone has a visible label');
    for (const { code } of comparison.points.concat((comparison.referenceCodes ?? []).map(code => ({ code })))) {
      assert(content.includes(`href="${WHO_ATLAS_PDF}#page=${whoAtlasPages[code]}"`), `${code}: exact WHO source retained`);
    }
    assert(guide.practice, `${guide.id}: reuses a location exercise`);
    const [practicePath, target] = nearbyPracticeReview(comparison).href.split('#');
    const practiceLink = `href="${practicePath}#${target}"`;
    assert.equal(content.split(practiceLink).length, 2, `${guide.id}: exactly one exercise link`);
    assert(content.indexOf(practiceLink) > content.indexOf(figure) && content.indexOf(practiceLink) < content.indexOf('id="compared-points"'),
      `${guide.id}: practice follows the diagram, before additional reading`);
    const practiceHtml = fs.readFileSync(path.join(buildDir, 'server', 'app', `${practicePath.slice(1)}.html`), 'utf8');
    assert(practiceHtml.includes(`id="${target}"`), `${guide.id}: exercise fragment has a real target`);
    for (const { code } of comparison.points) {
      const article = fs.readFileSync(path.join(buildDir, 'server', 'app', `tsubo/${code}.html`), 'utf8');
      const anchor = nearbyComparisonAnchor(code, guide.id);
      const toc = article.match(/<nav id="point-contents"[^>]*>[\s\S]*?<\/nav>/)?.[0];
      assert(toc?.includes(`href="#${anchor}">近くのツボを比較</a>`), `${code}: TOC jumps directly to the related guide`);
      const details = [...article.matchAll(/<details\b[^>]*>/g)].map(match => match[0]);
      assert(details.some(tag => tag.includes(`data-nearby-comparison="${guide.id}"`) && /\sopen(?=[=>\s])/.test(tag)),
        `${code}: the guide is open when starting cold`);
      assert(article.includes(`id="${anchor}" tabindex="-1"`), `${code}: the direct link has a focusable target`);
    }
    if (guide.referenceCode) {
      assert(content.includes(`href="/tsubo/${guide.referenceCode}#acupoint-location"`), `${guide.id}: points to a nearby but different landmark`);
      assert(content.includes(`href="${WHO_ATLAS_PDF}#page=${whoAtlasPages[guide.referenceCode]}"`), `${guide.id}: includes the exact WHO source for the separate landmark`);
    }
    assert(content.replaceAll("<!-- -->", "").includes(`この${comparison.points.length}穴の注意点・経絡を比べる`), `${guide.id}: the linked comparison has the right number of points`);
    const parameters = new URLSearchParams(comparison.points.map(({ code }, index) => [['a', 'b', 'c'][index], code]));
    assert(content.includes(`href="/tsubo/compare?${parameters.toString().replaceAll('&', '&amp;')}&amp;section=facts#tsubo-compare-facts-title"`), `${guide.id}: free comparison preserves the selected points`);
    for (const related of ATLAS_COMPARISON_GUIDES) {
      if (guide.id !== related.id) assert(content.includes(`href="${related.href}"`), `${guide.id}: another comparison is reachable in the article`);
    }
  }
}

function checkBuiltFiveTransportGuide(buildDir) {
  const { FIVE_TRANSPORT_STAGES, KEY_POINT_TYPES_GUIDE, keyPointFilterHref } = load('src/data/tsubo/keyPointTypes');
  const html = fs.readFileSync(path.join(buildDir, 'server', 'app', KEY_POINT_TYPES_GUIDE.slice(1) + '.html'), 'utf8');
  const content = html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  const guide = readContainers(content, 'section', 'id').get('five-transport').markup;
  const fig = guide.match(/<svg\b[^>]*role="img"[^>]*>[\s\S]*?<\/svg>/)?.[0];
  assert(fig?.includes('五輸穴の並びと水の流れのたとえ') && fig.includes('指先・足先') && fig.includes('ひじ・ひざ'), 'Accessible figure shows the direction from the digits to the elbow and knee');
  const stageLabels = [...fig.matchAll(/<text\b[^>]*>([^<]+穴)<\/text>/g)].map(match => match[1]);
  assert.deepEqual(stageLabels, Array.from(FIVE_TRANSPORT_STAGES, stage => stage.stem + '穴'));
  const rows = readContainers(guide, 'tr', 'id');
  assert.equal(rows.size, FIVE_TRANSPORT_STAGES.length, 'One linked table row for every original stage');
  for (const stage of FIVE_TRANSPORT_STAGES) {
    const row = rows.get(stage.id)?.markup;
    assert(row?.includes(`href="${keyPointFilterHref(stage.label)}"`) && row.includes(stage.reading), `${stage.id}: stage bookmark, reading and correct atlas filter`);
    assert(row.includes(`<td>${stage.yin}</td><td>${stage.yang}</td>`), `${stage.id}: elements stay in Yin and Yang order`);
  }
}

function checkBuiltPairDirectory(buildDir) {
  const html = fs.readFileSync(path.join(buildDir, 'server', 'app', ACUPOINT_PAIRS_PATH.slice(1) + '.html'), 'utf8');
  const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
  const cards = readContainers(content, 'article', 'id');
  const groupNavigation = content.match(/<nav\b[^>]*aria-label="分類から探す"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.equal((groupNavigation?.match(/href="#/g) ?? []).length, 4, 'All four categories are reachable near the search');
  for (const pair of getFeaturedPairs()) {
    const card = cards.get(featuredPairAnchor(pair.id));
    assert(card, `${pair.id}: its original card anchor is present`);
    const compareAt = card.markup.indexOf('>位置を並べて見る');
    const detailsAt = card.markup.indexOf('<details');
    assert(compareAt > 0 && compareAt < detailsAt, `${pair.id}: the figure comparison precedes the evidence details`);
    if (pair.limits) {
      const limitAt = card.markup.indexOf(pair.limits);
      assert(limitAt > compareAt && limitAt < detailsAt, `${pair.id}: the limits appear beside the findings while methods are closed`);
    }
    const sources = new Set(pair.details.flatMap(detail => detail.sources.map(source => source.url)));
    for (const source of sources) {
      const href = `href="${source.replaceAll('&', '&amp;')}"`;
      assert.equal(card.markup.indexOf(href), card.markup.lastIndexOf(href), `${pair.id}: each source link appears only once`);
      assert(card.markup.indexOf(href) > detailsAt, `${pair.id}: the original source is still available with the method`);
    }
  }
}

if (process.argv.includes('--build-output')) {
  const option = process.argv.find(arg => arg.startsWith('--build-dir='));
  const buildDir = path.resolve(__dirname, '..', option?.slice('--build-dir='.length) || '.next');
  checkBuiltPointPages(buildDir);
  checkBuiltAtlasIndexes(buildDir);
  checkBuiltFiveTransportGuide(buildDir);
  checkBuiltTraditionalSymptoms(buildDir);
  checkBuiltComparisonGuides(buildDir);
  checkBuiltPairDirectory(buildDir);
}
