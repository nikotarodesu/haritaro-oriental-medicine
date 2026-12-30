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
assert.match(get("B9").sources[1].href, /aike\.smu\.edu\.cn.*#page=44$/);
assert.match(get("UE5").position, /MP関節/);
assert.match(get("UE5").caution, /IP関節/);
assert.match(get("UE5").sources[2].href, /aike\.smu\.edu\.cn.*#page=44$/);
assert.match(get("UE5").sources[2].title, /第5\.4\.5項/);
for (const code of ["UE4","UE6"]) {
  assert.match(get(code).position, /PIP関節/);
  assert.match(get(code).position, /左右の手に1か所ずつ/);
}
assert.match(get("UE7").position, /遠位手背側横紋/);
assert.match(get("UE7").position, /片手に2か所、両手で4か所/);
assert.ok(get("UE7").nearby.some(n => n.code === "EX-UE8"));
assert.ok(get("UE7").nearby.some(n => n.code === "TE3"));
assert.match(get("UE8").position, /0\.5寸（指寸）/);
assert.match(get("UE8").nearby.find(n => n.code === "PC8").distinction, /第3・第4中手骨間の別位置/);
assert.ok(get("UE8").nearby.some(n => n.code === "EX-UE7"));
assert.match(get("UE9").caution, /液門と同じ位置/);
assert.match(get("UE9").nameNote.text, /中都＝液門/);
assert.ok(get("UE9").nearby.some(n => n.code === "EX-UE10"));
assert.ok(get("UE9").nearby.some(n => n.code === "EX-LE10"));
assert.match(get("UE10").position, /PIP関節/);
assert.match(get("UE10").position, /両手で8か所/);
assert.ok(get("UE10").nearby.some(n => n.code === "EX-UE4"));
assert.match(get("UE11").position, /自由縁から0.1寸（指寸）/);
assert.match(get("UE11").nearby.find(n => n.code === "PC9").distinction, /別位置/);
assert.match(get("LE1").position, /各1.5寸（骨度法）/);
assert.match(get("LE1").landmark, /外側広筋と大腿直筋腱/);
assert.match(get("LE1").nameNote.href, /#page=21$/);
assert.ok(get("LE1").nearby.some(n => n.code === "GB12"));
assert.match(get("LE2").position, /膝蓋骨底.*中央のすぐ上/);
assert.ok(get("LE2").nearby.some(n => n.code === "ST34"));
assert.match(get("LE3").position, /3寸（骨度法）/);
assert.match(get("LE3").landmark, /血海（SP10）からさらに上へ1寸（骨度法）/);
assert.match(get("LE3").nameNote.href, /#page=21$/);
assert.ok(!get("LE3").aliases.includes("百虫窩"), "Cross-standard name is not a simple variant");
assert.match(get("LE4").position, /片膝に1点、左右で2点/);
assert.ok(get("LE4").nearby.some(n => n.code === "EX-LE5"));
assert.match(get("LE5").position, /片膝に2点、左右で4点/);
assert.ok(get("LE5").nearby.some(n => n.code === "EX-LE4"));
for (const code of ["LE2", "LE3", "LE4", "LE5"]) {
  assert.equal(get(code).sources[1].checkedAt, "2026-12-26");
}
assert.match(get("LE6").position, /2寸（骨度法）/);
assert.match(get("LE7").position, /5寸（骨度法）.*中指1本の横幅/);
assert.ok(get("LE7").nearby.some(n => n.code === "ST37"));
assert.ok(get("LE8").nearby.some(n => n.code === "EX-LE9"));
assert.ok(get("LE9").nearby.some(n => n.code === "EX-LE8"));
assert.match(get("LE10").position, /水かきの縁より後方.*両足で8か所/);
assert.match(get("LE11").location ?? get("LE11").position, /第2趾.*遠位|第2趾.*爪に近い/);
assert.match(get("LE12").position, /0\.1寸（指寸）.*両足で10か所/);
for (const code of ["LE6","LE7","LE8","LE9","LE10","LE11","LE12"]) {
  assert.equal(get(code).sources[1].checkedAt, "2026-12-26");
  assert.match(get(code).nameNote.href, /#page=21$/);
}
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
  for (const nearby of point.nearby.filter(n => n.href.startsWith("/tsubo/extra-points/"))) {
    assert.ok(EXTRA_POINTS.some(p => p.href === nearby.href && p.code === nearby.code), point.code + " linked extra point " + nearby.code);
  }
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
