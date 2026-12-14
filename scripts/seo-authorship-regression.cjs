/* eslint-disable @typescript-eslint/no-require-imports -- Checks structured data in published HTML. */
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const canonical = 'https://www.haritaro.jp';
const origin = process.argv[2];

async function readPage(route) {
  if (!origin) return readFile(path.join(__dirname, '../.next/server/app', `${route.slice(1)}.html`), 'utf8');
  const response = await fetch(new URL(route, origin), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, route);
  return response.text();
}

function structuredData(html) {
  return [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => {
      const node = JSON.parse(json);
      return node['@graph'] ?? [node];
    });
}

(async () => {
  const authorHtml = await readPage('/about');
  const profile = structuredData(authorHtml).find(node => node['@type'] === 'ProfilePage');
  assert.equal(profile?.url, `${canonical}/about`);
  assert.equal(profile.mainEntity['@type'], 'Person');
  assert.equal(profile.mainEntity.name, 'はり太郎');
  assert.equal(profile.mainEntity['@id'], `${canonical}/about#about-operator`);
  assert(authorHtml.includes('id="about-operator"'), 'Author entity points to the visible byline section');

  const articleHtml = await readPage('/articles/science-of-acupoints-mechanotransduction');
  const article = structuredData(articleHtml).find(node => node['@type'] === 'Article');
  assert.equal(article?.author['@id'], profile.mainEntity['@id']);
  assert.equal(article.author.url, profile.url);
  assert.match(articleHtml, /class="article-byline">[^]*?<a\b[^>]*\bhref="\/about"[^>]*>はり太郎<\/a>/);
  assert(articleHtml.includes(`dateTime="${article.datePublished}"`) || articleHtml.includes(`datetime="${article.datePublished}"`));

  for (const code of ['li4', 'st36', 'lu1']) {
    const html = await readPage(`/tsubo/${code}`);
    const point = structuredData(html).find(node => node['@type']?.includes('MedicalWebPage'));
    assert.equal(point?.author['@id'], profile.mainEntity['@id'], code);
    assert.equal(point.author.url, profile.url, code);
    assert(!Object.hasOwn(point, 'datePublished'), `${code}: the first publication date is unknown`);
    assert.match(point.dateModified, /^\d{4}-\d{2}-\d{2}$/, code);
    assert.match(html, new RegExp(`<time\\b[^>]*datetime="${point.dateModified}"`, 'i'), code);
  }
  console.log('Passed: author profile, linked article byline, and real revision dates on three atlas pages.');
})().catch(error => { console.error(error); process.exitCode = 1; });
