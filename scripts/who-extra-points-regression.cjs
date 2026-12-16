const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createDataLoader } = require("./data-loader.cjs");
const load = createDataLoader();
const { EXTRA_POINTS, getExtraPointFigure, getExtraPointLocationImage } = load("src/data/tsubo/extraPoints");
const counts = { HN: 15, CA: 1, B: 9, UE: 11, LE: 12 };
assert.deepEqual(Array.from(EXTRA_POINTS, point => point.code), Object.entries(counts).flatMap(([group, n]) =>
  Array.from({ length: n }, (_, i) => `EX-${group}${i + 1}`)));
assert.equal(new Set(EXTRA_POINTS.map(point => point.slug)).size, 48);
const get = code => EXTRA_POINTS.find(point => point.code === "EX-" + code);
assert.equal(get("B5").name, "下志室");
assert.match(get("B5").classification, /下極兪/);
assert.equal(get("LE3").name, "膝内");
assert.match(get("LE3").classification, /百虫窩/);
assert.equal(get("HN3").slug, "yintang");
assert.equal(get("HN5").slug, "taiyang");
assert.equal(get("HN12").name, "金津");
assert.equal(get("HN13").name, "玉液");
assert.match(get("HN12").position, /左/);
assert.match(get("HN13").position, /右/);
const { SEARCH_CATALOG } = load("src/data/searchCatalog");
for (const point of EXTRA_POINTS) {
  assert.match(point.slug, /^[a-z]+$/);
  assert.ok(point.position && point.landmark && point.caution, point.code + " body location and limitations");
  assert.ok(point.distinction || point.nearby.length, point.code + " differentiation");
  assert.match(point.sources[0].href, /#page=2[12]$/);
  assert.ok(point.sources[1].href.startsWith("https://") && point.sources[1].href !== point.sources[0].href, point.code + " distinct positional source");
  const search = SEARCH_CATALOG.find(item => item.url === point.href);
  assert.ok(search && search.exactCode === point.code && search.exactTerms.includes(point.kana), point.code + " site search");
  for (const nearby of point.nearby) assert.ok(nearby.href.startsWith("/tsubo/") && nearby.href !== point.href, point.code + " nearby route");
  const asset = fs.readFileSync("public" + getExtraPointLocationImage(point).src, "utf8");
  if (!["HN3", "HN5"].includes(point.code.slice(3))) {
    const figure = getExtraPointFigure(point.code);
    assert.ok(figure?.marks.length && figure.view, point.code + " calibrated view");
    assert.equal((asset.match(/data-extra-point-marker/g) ?? []).length, figure.marks.length, point.code + " identical archive figure");
    const knownCount = { "EX-HN1": 4, "EX-B2": 34, "EX-UE2": 2, "EX-UE9": 4, "EX-UE10": 4, "EX-UE11": 5, "EX-LE5": 2, "EX-LE10": 4, "EX-LE12": 5 }[point.code];
    if (knownCount) assert.equal(figure.marks.length, knownCount, point.code + " correct displayed count");
  }
}
console.log("WHO extra points: 48 unique names, five groups, original links, position/classification sources, marker counts, and search entries checked.");
