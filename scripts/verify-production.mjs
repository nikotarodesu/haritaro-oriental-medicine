import assert from 'node:assert/strict';
const origin = 'https://www.haritaro.jp';
const apexOrigin = 'https://haritaro.jp';
const pages = [
  ['/', /はり太郎/], ['/tsubo', /ツボ/], ['/tsubo/li4', /合谷/],
  ['/tsubo/compare', /比較/], ['/search', /検索/],
  ['/robots.txt', /Sitemap: https:\/\/www\.haritaro\.jp\/sitemap\.xml/i],
  ['/sitemap.xml', /<loc>https:\/\/www\.haritaro\.jp\/tsubo\/li4<\/loc>/],
];
async function verifyPage(path, expected) {
  const response = await fetch(origin + path, {redirect:'manual', signal:AbortSignal.timeout(15000)});
  assert.equal(response.status, 200, path);
  const body = await response.text();
  assert.match(body, expected, path);
  if (!path.includes('.')) {
    const canonical = body.match(/<link\b(?=[^>]*\brel="canonical")[^>]*\bhref="([^"]+)"/i)?.[1];
    assert.ok(canonical, 'Canonical URL ' + path);
    assert.equal(new URL(canonical).href, origin + path);
    const robots = body.match(/<meta\b(?=[^>]*\bname="robots")[^>]*\bcontent="([^"]+)"/i)?.[1] ?? '';
    const directives = robots + ' ' + (response.headers.get('x-robots-tag') || '');
    assert.equal(/noindex/i.test(directives), path === '/search', 'Indexing policy ' + path);
  }
}

async function verifyApexRedirect(path) {
  const url = apexOrigin + path;
  const response = await fetch(url, {redirect:'manual', signal:AbortSignal.timeout(15000)});
  assert.ok([301, 308].includes(response.status), `${url} should redirect permanently (got ${response.status})`);
  assert.equal(response.headers.get('location'), origin + path, url);
}

async function runCheck(label, verify) {
  for (let attempt=0; ;attempt++) {
    try { await verify(); console.log('OK', label); return; }
    catch (error) {
      if (attempt >= 3) throw error;
      await new Promise(resolve=>setTimeout(resolve,5000));
    }
  }
}

for (const [path, expected] of pages) {
  await runCheck(path, () => verifyPage(path, expected));
}
for (const path of ['/', '/tsubo/li4?source=redirect-check']) {
  await runCheck(apexOrigin + path, () => verifyApexRedirect(path));
}
