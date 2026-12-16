const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createDataLoader } = require("./data-loader.cjs");
const load = createDataLoader();
const { ACUPOINTS_MASTER } = load("src/data/tsubo/acupointsMaster");
const { EXTRA_POINTS, getExtraPointLocationImage } = load("src/data/tsubo/extraPoints");
const { getAcupointLocationImage } = load("src/data/tsubo/atlas/locationImages");

const origin = "https://www.haritaro.jp";
const expected = [
  ...ACUPOINTS_MASTER.map(point => ({
    image: getAcupointLocationImage(point), href: "/tsubo/" + point.codeLower, code: point.code,
    collection: "/tsubo", aliases: [point.kana],
  })),
  ...EXTRA_POINTS.map(point => ({
    image: getExtraPointLocationImage(point), href: point.href, code: point.code,
    collection: "/tsubo/extra-points", aliases: [point.kana, ...point.alternateCodes],
  })),
];
assert.equal(expected.length, 409);
assert.equal(new Set(expected.map(({ image }) => image?.src)).size, 409);
for (const { image, href, code } of expected) {
  assert.ok(image?.width > 0 && image?.height > 0 && image.alt, href);
  if (image.src.startsWith("/images/")) {
    const f = fs.readFileSync(path.join("public", image.src.slice(1)));
    if (image.src.endsWith(".svg")) {
      assert.match(f.toString(), new RegExp(`<title[^>]*>[^<]+${code}[^<]+</title>`));
      assert.match(f.toString(), /data-extra-point-marker/); // decorative attributes may be serialized with the export.
    } else assert.equal(f.toString("ascii", 8, 12), "WEBP", href);
  }
}
console.log("Atlas discoverability: 409 distinguishable image URLs and valid local assets.");
if (process.argv.includes("--build-output")) {
  const root = path.join(".next", "server", "app");
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml.body"), "utf8");
  const sitemapEntries = new Map([...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(m => [m[1], m[2]]));
  const titles = new Set();
  const descriptions = new Set();
  for (const { image, href, code, collection, aliases } of expected) {
    const html = fs.readFileSync(path.join(root, href.slice(1) + ".html"), "utf8");
    const url = origin + href;
    const canonical = html.matchAll(/<link rel="canonical" href="([^"]+)"/g);
    assert.deepEqual([...canonical].map(m => m[1]), [url], href + " canonical");
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, href + " H1");
    assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, href);
    const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap(m => { const d = JSON.parse(m[1]); return d["@graph"] ?? [d]; });
    const page = graph.find(p => p.url === url && p.mainEntity?.["@type"] === "DefinedTerm");
    assert.ok(page, href + " page term");
    assert.equal(page.mainEntity.termCode, code, href);
    assert.equal(page.mainEntity.inDefinedTermSet.url, origin + collection, href + " correct classification");
    for (const alias of aliases) assert.ok(page.mainEntity.alternateName.includes(alias), href + " search alias");
    const trail = graph.filter(p => p["@type"] === "BreadcrumbList");
    assert.equal(trail.length, 1, href + " breadcrumb graph");
    assert.equal(trail[0].itemListElement.at(-1).item, url, href + " breadcrumb last");
    assert.ok(trail[0].itemListElement.every(p => !p.item.includes("?")), href + " all items canonical");
    assert.ok(page.description && page.citation?.length, href + " source-backed description");
    const metaDescription = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.equal(metaDescription?.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'"), page.description, href + " meta and JSON-LD descriptions match");
    assert.equal(page.primaryImageOfPage.contentUrl, origin + image.src, href + " image ID");
    assert.match(html, new RegExp(`<img[^>]*src="${image.src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), href + " searchable HTML image");
    assert.ok(sitemapEntries.get(url)?.includes(origin + image.src), href + " image sitemap");
    assert.ok(!titles.has(page.name) && !descriptions.has(page.description), href + " distinct identity");
    titles.add(page.name);
    descriptions.add(page.description);
    if (image.src.startsWith("/illustrations/")) {
      const plate = fs.readFileSync(path.join(root, image.src.slice(1) + ".body"), "utf8");
      assert.ok(plate.includes("data-point-marker"), href + " point-specific marker");
      assert.ok(plate.includes(code), href + " standalone identity");
    }
  }
  console.log("Built atlas: all 409 canonical pages, unique titles/descriptions, attributed identities, breadcrumb and rendered/sitemap images checked.");
}
