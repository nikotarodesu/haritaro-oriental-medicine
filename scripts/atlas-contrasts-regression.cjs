/* eslint-disable @typescript-eslint/no-require-imports -- Data checks run in CommonJS. */
const assert = require('node:assert/strict');
const load = require('./data-loader.cjs').createDataLoader();
const { ALL_ACUPOINTS } = load('src/data/tsubo/index');
const { ATLAS_ARTICLES } = load('src/data/tsubo/atlas/articles');
const { getNearbyComparisons } = load('src/data/tsubo/atlas/nearbyComparisons');
const { getAcupointStudies } = load('src/data/tsubo/atlas/evidence');
const { TRADITIONAL_POINT_USES } = load('src/data/tsubo/atlas/traditionalUses');
const { whoAtlasPages } = load('src/data/tsubo/atlas/whoAtlasPages');
const { whoLocations } = load('src/data/tsubo/atlas/whoLocations');
const { POINT_CONTRASTS, getPointContrast } = load('src/data/tsubo/atlas/pointContrasts');
const points = new Map(ALL_ACUPOINTS.map(point => [point.codeLower, point]));
const summaries = new Set();
const missingStudy = ALL_ACUPOINTS.filter(p => !getAcupointStudies(p.codeLower).length);
const sparse = ALL_ACUPOINTS.filter(p => getAcupointStudies(p.codeLower).length === 1 &&
  !TRADITIONAL_POINT_USES[p.codeLower]?.labels?.length);
for (const p of [...missingStudy, ...sparse]) {
  assert.ok(POINT_CONTRASTS[p.codeLower], p.code + ' needs a comparison based on landmarks');
}
for (const [code, [neighbor, text]] of Object.entries(POINT_CONTRASTS)) {
  const pair = code + ' / ' + neighbor;
  assert.notEqual(code, neighbor);
  const cards = ATLAS_ARTICLES[code].relatedPoints;
  assert.equal(cards.filter(card => card.code.toLowerCase() === neighbor).length, 1, pair + ' missing link');
  assert.ok(!getNearbyComparisons(code).some(group => group.points.some(p => p.code === neighbor)),
    pair + ' is already covered by a diagram and the text will not render');
  for (const key of [code, neighbor]) {
    assert.ok(whoLocations[key] && whoAtlasPages[key], key + ' missing location reference');
    assert.ok(text.includes(points.get(key).name), pair + ' must distinguish both names');
  }
  assert.ok(!summaries.has(text), pair + ' duplicate wording');
  summaries.add(text);
  assert.ok(text.length <= 72 && text.endsWith('。'), pair + ' should fit one short paragraph');
  assert.doesNotMatch(text, /効果|効く|改善|治療|押す|押し|刺激|刺鍼|深さ|必ず/);
  assert.equal(getPointContrast(code.toUpperCase(), neighbor.toUpperCase()), text);
  assert.equal(getPointContrast(code, code), undefined);
  for (const other of cards) {
    if (other.code.toLowerCase() !== neighbor) assert.equal(getPointContrast(code, other.code), undefined);
  }
}
assert.equal(getPointContrast('missing', 'missing'), undefined);
// WHO 2009 p.185: GB28 is inferomedial to ASIS, not anteroinferior.
const gb28=load('src/data/tsubo/acupointsMaster').ACUPOINTS_MASTER.find(p=>p.codeLower==='gb28');
assert.match(gb28.locationSimple,/中央寄りへ斜め下に0.5寸/);
assert.match(gb28.locationDetail,/内下方0.5寸（骨度法）。五枢（GB27）の内下方0.5寸/);
assert.match(whoLocations.gb28,/内下方へ0.5寸/);
assert.doesNotMatch(gb28.locationDetail,/前下方/);

console.log('Atlas contrasts:', summaries.size, 'cards;', missingStudy.length, 'articles without a study;', sparse.length, 'articles with one study and no traditional use label covered.');
