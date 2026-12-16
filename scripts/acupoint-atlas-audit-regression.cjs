const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createDataLoader } = require("./data-loader.cjs");
const load = createDataLoader();
const { ACUPOINTS_MASTER } = load("src/data/tsubo/acupointsMaster");
const { EXTRA_POINTS } = load("src/data/tsubo/extraPoints");
const { ATLAS_ARTICLES } = load("src/data/tsubo/atlas/articles");
const { ACUPOINT_SEARCH_COPY } = load("src/data/tsubo/atlas/searchCopy");
const { SELF_PRESS_GUIDES } = load("src/data/tsubo/selfPress");
const { ATLAS_SELF_CARE } = load("src/data/tsubo/atlas/selfCare");
const { POINT_GUIDES } = load("src/data/tsubo/pointGuides");
const { whoAtlasPages, WHO_ATLAS_PDF } = load("src/data/tsubo/atlas/whoAtlasPages");

assert.equal(ACUPOINTS_MASTER.length, 361);
assert.equal(EXTRA_POINTS.length, 48);
assert.equal(new Set(ACUPOINTS_MASTER.map(p => p.codeLower)).size, 361);
for (const point of ACUPOINTS_MASTER) {
  const code = point.codeLower;
  assert.ok(Number.isInteger(whoAtlasPages[code]), code);
  if (code === "li4") continue; // Dedicated article renderer and manual references.
  const article = ATLAS_ARTICLES[code];
  assert.ok(article, code);
  const whoUrl = WHO_ATLAS_PDF + "#page=" + whoAtlasPages[code];
  assert.ok(article.sources.some(s => s.url === whoUrl), code + " retains the linked WHO page");
  assert.ok(article.illustration.closeUpAlt.includes(point.name), code + " diagram alt identifies the point");
  if (article.visualOnly) {
    assert.ok(!SELF_PRESS_GUIDES[code] || ATLAS_SELF_CARE[code]?.length, code + " should not show an uncited pressure guide");
  }
}
for (const code of ["gb22", "gb23", "sp21"]) {
  const article = ATLAS_ARTICLES[code];
  const guidance = [...article.selfCare, ...article.cautions, article.symptomWarning].join(" ");
  assert.match(guidance, /胸/);
  assert.doesNotMatch(guidance, /へそ|おなか|腹痛|吐血/);
}
for (const code of ["sp6", "cv12", "gv20"]) assert.equal(SELF_PRESS_GUIDES[code], undefined, code);
for (const code of ["li4", "pc6", "st36", "st40"]) assert.ok(ATLAS_SELF_CARE[code]?.length, code);
assert.ok(ATLAS_ARTICLES.gb21.sources.some(s => s.url.startsWith("https://safety.jsam.jp/")));
assert.match(JSON.stringify(POINT_GUIDES.lr9), /膝蓋骨|お皿/);
assert.doesNotMatch(JSON.stringify(POINT_GUIDES.lr9), /大腿骨内側上顆/);
assert.match(JSON.stringify(POINT_GUIDES.sp11), /長内転筋/);
assert.doesNotMatch(JSON.stringify(POINT_GUIDES.sp11), /拍動/);
for (const code of ["pc6", "lr3", "te21", "ki3"]) assert.ok(ACUPOINT_SEARCH_COPY[code]?.lead);
const page = fs.readFileSync("src/components/tsubo/AcupointAtlasArticle.tsx", "utf8");
assert.match(page, /article\.visualOnly \? "図での確認"/);
assert.match(page, /!article\.visualOnly && !citedSelfCare\?\.length/);
console.log("Atlas: 361 WHO pages and point diagrams, 48 extra points, scope-safe reading labels, and targeted safety regressions verified.");
