const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createDataLoader } = require("./data-loader.cjs");
const { EXTRA_POINTS } = createDataLoader()("src/data/tsubo/extraPoints");
const html = slug => fs.readFileSync(".next/server/app/tsubo/extra-points"+(slug ? "/"+slug : "")+".html","utf8").split("<script>(self.__next_f",1)[0];
const getLinkPosition = text => text.indexOf('id="extra-point-location-heading"');
const index = html();
assert.equal(new Set([...index.matchAll(/href="(\/tsubo\/extra-points\/[a-z]+)"/g)].map(x => x[1])).size, 48);
for (const id of ["ex-hn","ex-ca","ex-b","ex-ue","ex-le"]) assert.ok(index.includes('id="'+id+'"'));
assert.match(index, /奇穴を絞り込む/);
const guided = ["sishencong", "jiaji", "xiyan"];
const high = ["yintang","yuyao","qiuhou","shangyingxiang","neiyingxiang","juquan","haiquan","jinjin","yuye"];
for (const p of EXTRA_POINTS) {
 const text = html(p.slug);
 const at = getLinkPosition(text);
 assert.ok(at > 0, p.slug + " figure");
 assert.equal(text.includes("data-extra-point-guide-button"), guided.includes(p.slug), p.slug + " optional guide only where useful");
 if (!["yintang", "taiyang"].includes(p.slug)) assert.ok(text.includes("data-figure-landmark"), p.slug + " labelled schematic");
 assert.ok(text.includes("位置の出典を読む"), p.slug + " direct source");
 if (high.includes(p.slug)) assert.ok(text.indexOf("data-figure-caution") > 0 && text.indexOf("data-figure-caution") < at, p.slug + " near-diagram caution");
 if (["yintang","jinjin","yuye","xiazhishi","yaoqi","dagukong","xinei","xiyan"].includes(p.slug)) {
  assert.ok(text.indexOf("data-edition-summary") > 0 && text.indexOf("data-edition-summary") < at, p.slug + " prominent edition note");
 }
}
const weak = html("qiuhou");
assert.ok(weak.includes("伝統資料と研究の掲載状況"));
const strong = html("sishencong");
assert.doesNotMatch(strong,/伝統資料と研究の掲載状況/);
assert.ok(strong.includes('id="acupoint-study-overview"'));
console.log("Extra atlas UI: 48 crawlable links, five regions, visible safety and version notes, direct position sources, and evidence disclosure.");
