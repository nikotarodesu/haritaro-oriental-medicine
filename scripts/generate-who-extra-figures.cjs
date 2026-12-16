const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createDataLoader } = require("./data-loader.cjs");
const { EXTRA_POINTS, getExtraPointFigure, getExtraPointLocationImage } = createDataLoader()("src/data/tsubo/extraPoints");
const escape = value => value.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[ch]);
for (const point of EXTRA_POINTS) {
  const figure = getExtraPointFigure(point.code);
  if (["yintang", "taiyang"].includes(point.slug)) continue;
  assert.ok(figure?.outline && figure.details && figure.marks.length, point.code + " schematic");
  assert.equal(new Set(figure.marks.map(String)).size, figure.marks.length, point.code + " marker uniqueness");
  for (const [x, y] of [...figure.marks, ...(figure.anchors ?? [])]) assert.ok(x >= 12 && x <= 280 && y >= 12 && y <= 214, point.code + " bounds");
  const dense = figure.marks.length > 12;
  const output = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 292 242" width="292" height="242" role="img" aria-labelledby="title desc">
<title id="title">${escape(point.name)}（${point.code}）の位置</title><desc id="desc">${escape(point.figureDescription)}</desc>
<rect width="292" height="242" fill="#fffcf6"/>
<path d="${escape(figure.outline)}" fill="#ead1bc" stroke="#8c6652" stroke-width="1.7"/>
<path d="${escape(figure.details)}" fill="none" stroke="#8c6652" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
${(figure.anchors ?? []).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff8f1" stroke="#543d32"/>`).join("")}
${figure.marks.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="${dense ? 3.8 : 7.7}" fill="#fff8f1"/><circle data-extra-point-marker="" cx="${x}" cy="${y}" r="${dense ? 2.5 : 4.2}" fill="#9e4b20" stroke="#763312"/>`).join("")}
<text x="146" y="234" text-anchor="middle" fill="#3f322a" font-family="sans-serif" font-size="15" font-weight="600">${escape(point.name)} · ${point.code}</text>
</svg>\n`;
  const image = "public" + getExtraPointLocationImage(point).src;
  if (process.argv.includes("--check")) assert.equal(fs.readFileSync(image,"utf8"), output, image + " stale");
  else fs.writeFileSync(image, output);
}
