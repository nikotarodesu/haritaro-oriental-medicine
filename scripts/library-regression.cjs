/* eslint-disable @typescript-eslint/no-require-imports -- Run with node scripts/library-regression.cjs. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createDataLoader } = require('./data-loader.cjs');
const load = createDataLoader();
const { VERIFIED_PAPERS, PAPERS_DATABASE } = load('src/data/references/papersData');
const { CLASSICAL_TEXTS } = load('src/data/classicalTextsData');
const { CLINICAL_CASES } = load('src/data/clinicalCasesData');
const { getLibraryGroups } = load('src/app/library/LibraryRecords');
const { prepareSearchQuery } = load('src/utils/search');
const { default: Page } = load('src/app/library/page');
const html = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replaceAll('<!-- -->', '')
  : renderToStaticMarkup(React.createElement(Page));

const escape = text => renderToStaticMarkup(React.createElement(React.Fragment, null, text));
function article(id) {
  const marker = 'id="' + id + '"';
  assert.equal(html.split(marker).length, 2, 'expected one anchor for ' + id);
  const start = html.indexOf(marker);
  const body = html.slice(start, html.indexOf('</article>', start));
  assert(!body.split('>')[0].includes('hidden'), id + ' initially visible');
  assert(body.includes('href="#' + id + '"'), id + ' permanent link');
  assert(body.includes('data-library-detail'), id + ' native disclosure');
  return body;
}

for (const paper of VERIFIED_PAPERS) {
  const body = article('paper-' + paper.id);
  for (const field of [paper.title, paper.japaneseTitle, ...paper.authors, paper.journal, String(paper.year)]) {
    assert(body.includes(escape(field)), paper.id + ' ' + field);
  }
  if (paper.doi) assert(body.includes('href="https://doi.org/' + paper.doi + '"'));
  if (paper.pmid) assert(body.includes('href="https://pubmed.ncbi.nlm.nih.gov/' + paper.pmid + '/"'));
  if (paper.claimsStatus === 'source-checked') {
    assert(body.includes(escape(paper.sourceLocator)), paper.id + ' source locator');
    for (const note of [...paper.keyFindings, ...paper.clinicalTakeaways]) assert(body.includes(escape(note)), paper.id);
  }
}
for (const paper of PAPERS_DATABASE.filter(item => item.bibliographyStatus !== 'matched')) {
  assert(!html.includes('id="paper-' + paper.id + '"'), paper.id + ' excluded from publication');
}
for (const classic of CLASSICAL_TEXTS) {
  const body = article('classic-' + classic.id);
  const source = classic.verifiedQuotation;
  for (const field of [classic.book, classic.chapter, classic.theme, classic.translation, classic.clinicalApplication,
    source.text, source.sourceTitle, source.sourceUrl, source.section, source.limitation]) {
    assert(body.includes(escape(field)), classic.id + ' ' + field);
  }
}
for (const item of CLINICAL_CASES) assert(html.includes('href="/cases/' + item.id + '"'), item.id);
for (const link of ['/articles/science-of-meridians-network', '/articles/four-command-points-review', '/tsubo/basics/key-point-types#five-transport', '/kikei']) {
  assert(html.includes('href="' + link + '"'), link);
}
const groups = getLibraryGroups();
const matches = query => {
  const { tokens } = prepareSearchQuery(query);
  return groups.flatMap(group => group.records.filter(record => tokens.every(token => record.search.includes(token))).map(record => record.id));
};
const entry = 'paper-langevin-connective-tissue-2002';
for (const query of ['Langevin 2002', 'PMID 12467083', '10.1002/ar.10185']) assert.equal(matches(query).join(), entry);
for (const query of ['合谷', 'ごうこく', 'ＬＩ－４', '鍼灸大成 四総穴']) assert(matches(query).includes('classic-classic-taisei-shisou'), query);
const client = fs.readFileSync('src/app/library/LibraryClient.tsx', 'utf8');
assert.doesNotMatch(client, /@\/data\//, 'full paper, classical and clinical datasets stay on the server');
console.log('Passed library HTML, citations, anchors, search terms:', VERIFIED_PAPERS.length, 'papers,', CLASSICAL_TEXTS.length, 'classics,', CLINICAL_CASES.length, 'cases');
