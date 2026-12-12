/* eslint-disable @typescript-eslint/no-require-imports -- Same runner as the other regression suites. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createDataLoader } = require('./data-loader.cjs');

const root = path.resolve(__dirname, '..');
const load = createDataLoader();
const { readingUnits, getReadingUnitForLecture } = load('src/data/publicLectures/readingUnitCatalog');
const { getPrescriptionCountLabel } = load('src/utils/prescriptionScorePresentation');

const retiredCourses = [
  ['/learn/courses', '/learn'],
  ['/learn/courses/oriental-medicine-introduction', '/learn/lectures/getting-started'],
  ['/learn/courses/yinyang-foundations', '/learn/lectures/yin-yang-basics'],
  ['/learn/courses/five-elements-relations', '/learn/lectures/five-elements'],
  ['/learn/courses/qi-blood-fluid', '/learn/lectures/qi-blood-fluids'],
  ['/learn/courses/zangfu-foundations', '/learn/lectures/zangfu-basics'],
  ['/learn/courses/life-functions-foundations', '/learn/lectures/body-functions'],
  ['/learn/courses/meridians-foundations', '/learn/lectures/meridians-and-points'],
  ['/learn/courses/pathomechanism-foundations', '/learn/lectures/pathomechanism-basics'],
  ['/learn/courses/diagnosis-foundations', '/learn/lectures/assessment-basics'],
  ['/learn/courses/treatment-foundations', '/learn/lectures/principles-and-goals'],
  ['/learn/courses/clinical-process-foundations', '/clinical'],
];

async function main() {
  const redirects = (await load('next.config').default.redirects()).filter(({ source }) => /^\/learn\/courses(?:\/|$)/.test(source));
  assert.equal(redirects.length, retiredCourses.length);
  for (const [source, destination] of retiredCourses) {
    const redirect = redirects.find(route => route.source === source);
    assert(redirect?.permanent, source + ' keeps its permanent redirect');
    assert.equal(redirect.destination, destination, source + ' redirects directly to the current public guide');
    if (destination.startsWith('/learn/lectures/')) assert(readingUnits.some(unit => unit.href === destination), destination);
  }

  for (const unit of readingUnits) {
    assert(Number.isInteger(unit.minutes) && unit.minutes > 0, unit.slug + ' has a positive reading estimate');
    assert(unit.parts.length > 0, unit.slug + ' has at least one section');
    for (const part of unit.parts) assert.equal(getReadingUnitForLecture(part.lectureId), unit, part.lectureId + ' belongs to one current lecture');
  }
  for (const [count, expected] of [[0, '未選択'], [1, '穴数による減点なし'], [4, '穴数による減点なし'], [5, '穴数による減点：15点'], [6, '穴数による減点：15点'], [7, '穴数による減点：30点']]) {
    assert.equal(getPrescriptionCountLabel(count), expected);
  }

  if (process.argv.includes('--build-output')) {
    const html = route => fs.readFileSync(path.join(root, '.next/server/app', `${route}.html`), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    const reading = html('learn');
    for (const { href, minutes, parts } of readingUnits) {
      const row = reading.split(`href="${href}"`)[1]?.split('</a>')[0];
      assert(row?.includes(`約${minutes}分・全${parts.length}節`), href + ' serves its published time estimate and section count');
    }
    assert(html('index').includes('action="/search"'), 'The homepage provides cross-series search');
    assert.match(html('learn/lectures/pathomechanism-basics'), /id="part-lecture-pathomechanism-1-section-1"/);
    const score = html('practice/haiketsu');
    assert(score.includes('選んだツボを見直すポイント') && score.includes('見直す項目の表示条件'));
    assert(score.includes('例として2穴を選択済み（合谷・太衝）') && score.includes('最初から選ぶ'));
    assert(!score.includes('穴数による減点') && !score.includes('点数を引き'));
    assert(!score.includes('黄金比（2〜4穴）') && !score.includes('理想は40〜60%') && !score.includes('相殺のない秀逸な最小構成'));
    console.log('Built HTML passed: reading estimates, the shared-case lecture, homepage search, and ungraded prescription review.');
  }

  console.log(`Passed: ${retiredCourses.length} permanent course redirects, ${readingUnits.length} public reading estimates, and prescription count boundaries.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
