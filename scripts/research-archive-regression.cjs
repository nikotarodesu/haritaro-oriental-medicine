/* eslint-disable @typescript-eslint/no-require-imports -- Standalone archive and citation checks. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { renderToStaticMarkup } = require('react-dom/server');
const { createDataLoader } = require('./data-loader.cjs');
const { generateFullGuide, generateShortGuide } = require('./generate-llms.cjs');
const load = createDataLoader();
const { PAGE_REVISIONS, SITE_UPDATES } = load('src/config/contentUpdates');
const { SITE_ORIGIN } = load('src/config/seo');
const { getResearchArticlesNewestFirst } = load('src/data/researchData');
const articles = getResearchArticlesNewestFirst();
const detail = load('src/app/research/[slug]/page');
const index = renderToStaticMarkup(load('src/app/research/page').default());
const updates = renderToStaticMarkup(load('src/app/updates/page').default());
const short = generateShortGuide();
const full = generateFullGuide();

function structuredData(html, type) {
  const entries = [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)];
  const entry = entries.map(match => JSON.parse(match[1])).find(node => node['@type'] === type);
  assert(entry, type);
  return entry;
}

async function run() {
  const collection = structuredData(index, 'CollectionPage');
  assert.equal(collection.dateModified, PAGE_REVISIONS['/research']);
  assert(index.includes('aria-live="polite"'));
  assert.equal(new Set(articles.map(article => article.slug)).size, articles.length);
  assert.deepEqual([...(await detail.generateStaticParams())].map(item => item.slug).sort(), [...articles].map(article => article.slug).sort());
  for (const route of ['opengraph-image', 'twitter-image']) {
    assert(fs.existsSync('src/app/research/[slug]/' + route + '.tsx'));
  }
  const rendered = new Map();
  for (const [position, article] of articles.entries()) {
    const path = '/research/' + article.slug;
    const params = Promise.resolve({ slug: article.slug });
    const meta = await detail.generateMetadata({ params });
    const html = renderToStaticMarkup(await detail.default({ params }));
    const data = structuredData(html, 'Article');
    const modified = article.updatedAt ?? article.publishedAt;
    assert.equal(PAGE_REVISIONS[path], modified);
    assert(modified <= collection.dateModified);
    assert(article.paperPublishedAt <= article.abstractCheckedAt);
    if (article.paperIssueMonth) {
      assert(article.paperPublishedAt.slice(0, 7) <= article.paperIssueMonth);
      assert(html.includes('原著の先行公開日') && html.includes(article.paperIssueMonth));
    }
    assert(article.abstractCheckedAt <= modified);
    assert.equal(meta.alternates.canonical, path);
    assert.equal(meta.openGraph.url, SITE_ORIGIN + path);
    assert.equal(meta.openGraph.modifiedTime, modified);
    assert.equal(meta.openGraph.publishedTime, article.publishedAt);
    assert.equal(meta.description, article.summary);
    assert.equal(data.dateModified, modified);
    assert.equal(data.datePublished, article.publishedAt);
    assert.equal(data.url, meta.openGraph.url);
    assert.equal(data.image, data.url + '/opengraph-image');
    assert.equal(data.description, article.summary);
    assert.equal(data.citation.datePublished, article.paperPublishedAt);
    assert.equal(data.citation.identifier.find(item => item.propertyID === 'PMID').value, article.pmid);
    assert.equal(data.citation.identifier.find(item => item.propertyID === 'DOI').value, article.doi);
    for (const target of ['results', 'limitations', 'source']) {
      const id = article.slug + '-' + target;
      assert(index.includes('href="' + path + '#' + id + '"') && html.includes('id="' + id + '"'), id);
    }
    assert.equal(data.citation.name, article.paperTitle);
    assert.equal(data.citation.url, 'https://pubmed.ncbi.nlm.nih.gov/' + article.pmid + '/');
    assert.equal(data.citation.sameAs, 'https://doi.org/' + article.doi);
    assert(html.includes('原著の書誌情報をコピー') && html.includes('はり太郎の解説の出典をコピー'));
    assert(html.includes('PMID: ' + article.pmid) && html.includes('href="/learn/lectures/reading-evidence"'));
    assert(html.includes('href="' + data.citation.url + '"') && html.includes('href="' + data.citation.sameAs + '"'));
    assert(html.includes(article.paperIssueMonth ? '原著の先行公開日' : '原著の掲載日') && html.includes('記事の公開日') && html.includes('抄録を確認'));
    assert(index.includes('href="' + path + '"'));
    assert.equal(full.split('](' + data.url + ')').length, 2, 'Each article is indexed once');
    assert.equal(short.includes('](' + data.url + ')'), position < 3);
    assert(full.includes(article.summary) && full.includes(data.citation.url));
    const estimates = (article.metaFigure ?? article.doseFigure)?.estimates;
    if (estimates) {
      const plots = html.match(/viewBox="0 0 300 49"/g) ?? [];
      assert.equal(plots.length, estimates.length, path + ' interval plots');
      for (const estimate of estimates) assert(html.includes(estimate.interval), path);
    } else {
      assert(html.includes('rf-diagram'), path + ' study flow');
    }
    rendered.set(article.pmid, html);
  }
  const { timelineLabelRanges } = load('src/components/research/TimelineFigure');
  const breastPainTimeline = articles.find(article => article.slug === 'cyclical-mastalgia-acupuncture').timelineFigure;
  assert.deepEqual(Array.from(breastPainTimeline.points, point => point.pct), [0, 33, 100]);
  for (const points of [breastPainTimeline.points, [{ pct: 0 }, { pct: 15 }, { pct: 45 }, { pct: 100 }]]) {
    const ranges = timelineLabelRanges(points);
    for (const [index, range] of ranges.entries()) {
      const pct = points[index].pct;
      assert(range.start >= 0 && range.end <= 100 && range.end > range.start);
      assert(index === 0 || range.start >= ranges[index - 1].end);
      assert.equal(range.align === 'left' ? range.start : range.align === 'right' ? range.end : (range.start + range.end) / 2, pct);
    }
  }
  const breastPain = rendered.get('43224328');
  assert.match(breastPain, /left:33%/);
  assert.match(breastPain, /width:33%;margin-left:0%;text-align:center/);
  assert.match(breastPain, /12週.*治療終了・主な測定/);
  assert.match(breastPain, /class="sr-only"/);
  const cancerPain = rendered.get('43217484');
  assert.match(cancerPain, /抄録と本文の表・図を照合/);
  assert.match(cancerPain, /抄録では標準化平均差とも表記/);
  assert.match(cancerPain, /図4の平均差の表記/);
  const insomnia = rendered.get('43162217');
  assert.match(insomnia, /20回.*週5回.*29分/);
  assert.match(insomnia, /95%信頼区間/);
  assert.doesNotMatch(insomnia, /回数の上限の目安|dr-curve/);
  const autonomicInsomnia = rendered.get('43240722');
  assert.match(autonomicInsomnia, /11試験・762人/);
  assert.match(autonomicInsomnia, /LF\/HF比だけで交感・副交感神経のバランスや自律神経全体の改善を断定できません/);
  assert.match(autonomicInsomnia, /総有効率.*治癒率ではありません/);
  assert.match(autonomicInsomnia, /長期効果、有害事象の収集方法は抄録から確認できません/);
  assert.match(autonomicInsomnia, /10\.1152\/ajpheart\.00041\.2026/);
  const pilot = rendered.get('43159559');
  assert.match(pilot, /p=0\.002/);
  assert.match(pilot, /p=0\.201/);
  assert.doesNotMatch(pilot, /総量では差がなく/);
  const cough = rendered.get('43162204');
  assert.match(cough, /2〜3mm/);
  assert.match(cough, /盲検/);
  assert.doesNotMatch(cough, /10〜25mm|rd-mm/);
  for (const id of ['membership-ended', 'notes-ended', 'earlier-updates']) assert(updates.includes('id="' + id + '"'));
  assert(updates.indexOf(SITE_UPDATES[0].label) < updates.indexOf('id="membership-ended"'));
  assert.equal(PAGE_REVISIONS['/updates'], SITE_UPDATES[0].date);
  assert(SITE_UPDATES.every((update, i) => !i || SITE_UPDATES[i - 1].date >= update.date));
  console.log('Passed: research summaries, limitations, sources, dates, images, linked AI guides and updates.');
}

run().catch(error => { console.error(error); process.exitCode = 1; });
