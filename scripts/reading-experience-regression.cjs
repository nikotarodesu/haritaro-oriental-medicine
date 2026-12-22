/* eslint-disable @typescript-eslint/no-require-imports -- Offline rendering checks. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { NextRequest } = require('next/server');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(relative) {
  let file = path.resolve(root, relative);
  if (!path.extname(file)) {
    file = [file + '.tsx', file + '.ts', path.join(file, 'index.ts')].find(candidate => fs.existsSync(candidate)) ?? file + '.ts';
  }
  if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const localRequire = id => {
    if (id === 'next/link') return ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children);
    if (['@/components/CurriculumDiagram', '@/components/EastWestTermSwitch'].includes(id)) return () => null;
    if (id === './CitationBadge') return ({ displayNumber, targetAnchorId }) => React.createElement('sup', { 'data-reference': targetAnchorId }, displayNumber);
    if (id.startsWith('@/')) return load('src/' + id.slice(2));
    if (id.startsWith('.')) return load(path.resolve(path.dirname(file), id));
    return require(id);
  };
  vm.runInNewContext(js, { exports, require: localRequire, URL, URLSearchParams, console, process }, { filename: file });
  return exports;
}
const { parseMarkdownBlocks } = load('src/utils/markdownParser');
const { resolveConceptArtPlacement, resolveReadingInsertions } = load('src/utils/readingInserts');
const { ARTICLES, getArticlePreviews } = load('src/data/articleData');
const { ARTICLE_READING_GUIDES, getArticleReadingInserts } = load('src/data/articleReadingGuides');
const { ACUPUNCTURE_RESEARCH_ARTICLES } = load('src/data/acupunctureResearch/index');
const { ACUPUNCTURE_RESEARCH_FIGURES } = load('src/data/acupunctureResearch/figures');
const { CURRICULUM_DATA } = load('src/data/curriculumData');
const { CURRICULUM_READING_INSERTS, CURRICULUM_READING_QUESTIONS, createCurriculumReadingLinks, getCurriculumRelatedArticleIds } = load('src/data/curriculumReadingGuides');
const MarkdownBody = load('src/components/MarkdownBody').default;
const StudyDiagram = load('src/components/reading/StudyDiagram').default;
const InlineConceptFigure = load('src/components/reading/InlineConceptFigure').default;
const PublicLectureSections = load('src/components/curriculum/PublicLectureSections').default;
const { getPublicLectureGroups, getPublicLectureArticle } = load('src/data/publicLectures/index');
const { getPublicLectureDiagram, publicLectureDiagrams } = load('src/data/publicLectures/diagrams/index');
const { supportingLectureDiagrams } = load('src/data/publicLectures/diagrams/supporting');
const { readingUnits } = load('src/data/publicLectures/readingUnits');
const { proxy } = load('src/proxy');
const { originalLectureHref, restoreLegacyExerciseHref } = load('src/utils/curriculumLegacyPaths');
const { readingLectureMerges } = load('src/data/publicLectures/readingLectureMerges');
const { readingUnitRevisions } = load('src/data/publicLectures/revisions/index');
const { getReadingUnitQuestions } = load('src/data/publicLectures/readingUnitQuestions');
const { reviseLectureSections } = load('src/data/publicLectures/revisions/types');
const articleIds = new Set(ARTICLES.map(article => article.id));
const figureIds = new Set();
let checkedFigures = 0;

const publicLectures = getPublicLectureGroups().flatMap(group => group.entries.map(entry => entry.id));
assert.equal(Object.keys(publicLectureDiagrams).length, publicLectures.length);
for (const lectureId of publicLectures) {
  const diagram = getPublicLectureDiagram(lectureId);
  assert(diagram, lectureId + ' has a diagram');
  const count = 'rows' in diagram ? diagram.rows.length : diagram.items.length;
  assert(count >= 2 && count <= 6, lectureId + ' readable diagram size');
  assert((diagram.afterSection ?? 1) <= getPublicLectureArticle(lectureId).sections.length, lectureId + ' figure placement');
  const id = 'reading-figure-' + (diagram.anchor ?? lectureId);
  const html = renderToStaticMarkup(React.createElement(StudyDiagram, { diagram, id }));
  assert(html.includes('aria-labelledby="' + id + '-title"') && html.includes('<figcaption'), lectureId);
  assert(!/<text\b/.test(html), lectureId + ' renders labels as scalable HTML text');
  if (diagram.layout === 'matrix') {
    assert(diagram.columns.length >= 2 && diagram.columns.length <= 3, lectureId + ' readable matrix width');
    assert(diagram.columns.every(label => label.trim()), lectureId + ' names each column');
    assert(diagram.rows.every(row => row.label.trim() && row.cells.length === diagram.columns.length), lectureId + ' aligns each named row with the columns');
    assert(html.includes('<table') && html.includes('<thead role="rowgroup">') && html.includes('<tbody role="rowgroup">'), lectureId + ' renders a semantic table at narrow widths');
    assert.equal((html.match(/<td\b[^>]*headers="/g) || []).length, diagram.rows.length * diagram.columns.length, lectureId + ' keeps row and column labels associated when rows reflow');
    assert.equal((html.match(/<th\b[^>]*scope="col"/g) || []).length, diagram.columns.length, lectureId + ' semantic column headers');
    assert.equal((html.match(/<th\b[^>]*scope="row"/g) || []).length, diagram.rows.length, lectureId + ' semantic row headers');
  } else if (diagram.layout === 'bars') {
    assert(html.includes('class="study-diagram-bars" role="list"'), lectureId + ' names values in a list');
    assert.equal((html.match(/<svg class="study-diagram-bar-track"/g) || []).length, diagram.rows.length, lectureId + ' renders every SVG bar');
    for (const { label, percent } of diagram.rows) {
      assert(label.trim() && Number.isFinite(percent) && percent >= 0 && percent <= 100, lectureId + ' percentage uses the 0–100 scale');
      assert(html.includes(`>${percent.toFixed(1)}%</span>`) && html.includes(`class="study-diagram-bar-value" width="${percent}"`), lectureId + ' renders value as text and SVG width');
    }
  } else {
    assert(html.includes('<svg'), lectureId + ' has SVG connections or marks');
  }
  const paths = Array.from(html.matchAll(/<svg[^>]*class="study-diagram-flow-arrow"/g)).length;
  assert.equal(paths, diagram.layout === 'flow' ? diagram.items.length - 1 : 0, lectureId + ' flow connections');
  if (diagram.layout === 'relations') assert.equal((html.match(/class="study-diagram-relation-connector"/g) || []).length, diagram.items.length, lectureId);
  if (diagram.illustration) assert(html.includes('data-study-illustration="' + diagram.illustration + '"'), lectureId);
}
console.log(`Passed: ${publicLectures.length} public lectures have accessible diagrams, semantic matrix headers and valid percentage bars placed beside the explanation.`);

assert.equal(Object.keys(readingUnitRevisions).length, readingUnits.length, 'Every published unit has tailored copy and a recap');
for (const unit of readingUnits) {
  const revision = readingUnitRevisions[unit.slug];
  assert(revision, unit.slug);
  assert.equal(Object.keys(revision.copy).length, unit.parts.length, unit.slug);
  let before = 0;
  let after = 0;
  for (const { lectureId, anchor } of unit.parts) {
    const original = getPublicLectureArticle(lectureId);
    const copy = revision.copy[lectureId];
    assert(copy?.length > 0 && copy.length <= original.sections.length, lectureId + ' edited prose targets existing sections');
    const edited = reviseLectureSections(original.sections, copy);
    for (const [index, section] of original.sections.entries()) {
      const replacement = copy[index];
      const expected = replacement == null ? section.paragraphs : typeof replacement === 'string' ? [replacement] : replacement;
      assert.equal(JSON.stringify(edited[index].paragraphs), JSON.stringify(expected), lectureId + ' keeps authored prose for each section');
    }
    assert(edited.every(section => section.paragraphs.length && section.paragraphs.every(text => text.trim())), lectureId);
    assert.equal(JSON.stringify(edited.map(section => [section.heading, section.links])), JSON.stringify(original.sections.map(section => [section.heading, section.links])), lectureId);
    const html = renderToStaticMarkup(React.createElement(PublicLectureSections, { lectureId, sections: edited, partAnchor: anchor, unitHref: unit.href }));
    assert(html.includes(`id="${anchor}-diagram"`) && !html.includes('lecture-figure-details'), lectureId + ' primary figure is visible with its existing anchor');
    for (const supporting of supportingLectureDiagrams[lectureId] ?? []) {
      assert(edited[supporting.afterSection - 1], lectureId + ' supplemental figure has a section');
      const subsection = html.split(`id="${anchor}-section-${supporting.afterSection}"`)[1].split('</section>')[0];
      assert(subsection.includes(`id="reading-figure-${supporting.anchor}"`), lectureId + ' supplemental figure is shown near its explanation');
      if (supporting.illustration) {
        assert(subsection.includes(`data-study-illustration="${supporting.illustration}"`), lectureId + ' supplemental figure includes its illustration');
      }
    }
    before += original.lead.length + original.sections.flatMap(section => section.paragraphs).join('').length;
    after += edited.flatMap(section => section.paragraphs).join('').length;
  }
  assert(after < before, unit.slug + ' removes repeated introductory prose');
  assert.equal(new Set(revision.takeaways).size, 3, unit.slug);
  const mergedCount = readingLectureMerges.filter(([, target]) => target === unit.slug).length;
  assert.equal(revision.questions.length, 2 * (mergedCount + 1), unit.slug + ' retains every optional question');
  const questions = getReadingUnitQuestions(unit.slug);
  for (const [index, item] of revision.questions.entries()) {
    assert.equal(new Set(item.choices).size, 3, unit.slug + ' has three distinct choices');
    assert(item.question.trim() && item.choices[item.answer]?.trim() && item.explanation.trim(), unit.slug);
    const [lectureId, section] = item.reviewAt;
    const part = unit.parts.find(part => part.lectureId === lectureId);
    assert(part, unit.slug + ' links to a section of this lecture');
    if (section === 'diagram') {
      assert(getPublicLectureDiagram(lectureId), lectureId + ' links to a visible figure');
    } else {
      assert(getPublicLectureArticle(lectureId).sections[section - 1], lectureId + ' links to an existing section');
    }
    assert.equal(questions[index].reviewHref, '#' + part.anchor + (section === 'diagram' ? '-diagram' : '-section-' + section));
  }
}
console.log(`Passed: ${readingUnits.length} consolidated lectures preserve section anchors, source links, a three-point recap, and all optional questions.`);

const meridiansUnit = readingUnits.find(unit => unit.slug === 'meridians-and-points');
const meridiansPart = meridiansUnit.parts[0];
const meridiansSections = reviseLectureSections(
  getPublicLectureArticle(meridiansPart.lectureId).sections,
  readingUnitRevisions[meridiansUnit.slug].copy[meridiansPart.lectureId],
);
const meridiansMarkup = renderToStaticMarkup(React.createElement(PublicLectureSections, {
  lectureId: meridiansPart.lectureId, sections: meridiansSections, partAnchor: meridiansPart.anchor, unitHref: meridiansUnit.href,
}));
const pointLocationHref = '/tsubo/li4#acupoint-diagram';
const diagramExplanation = meridiansMarkup.split(`id="${meridiansPart.anchor}-section-2"`)[1].split('</section>')[0];
assert(diagramExplanation.includes(`href="${pointLocationHref}"`), 'The section about looking up LI4 links directly to its atlas diagram');
const pointLocationQuestion = getReadingUnitQuestions(meridiansUnit.slug).find(item => item.question.includes('合谷の場所'));
assert.equal(pointLocationQuestion?.explanationLink?.href, pointLocationHref, 'The location question includes the same atlas link in its explanation');
assert.equal(pointLocationQuestion.reviewHref, `#${meridiansPart.anchor}-section-2`, 'The atlas link preserves the jump back to the lecture');

const origin = 'https://www.haritaro.jp';
const legacyResponse = path => proxy(new NextRequest(new URL(path, origin)));
function expectLegacyRedirect(path, destination) {
  const response = legacyResponse(path);
  assert.equal(response.status, 308, path);
  assert.equal(response.headers.get('location'), origin + destination, path);
}
for (const unit of readingUnits) {
  for (const { lectureId, anchor } of unit.parts) {
    expectLegacyRedirect(`/curriculum/${lectureId}`, `${unit.href}#${anchor}`);
    expectLegacyRedirect(`/curriculum?lecture=${lectureId}`, `${unit.href}#${anchor}`);
    assert.equal(legacyResponse(originalLectureHref(lectureId)).headers.get('x-middleware-next'), '1');
  }
}
const mergedLectureIds = new Set(readingUnits.flatMap(unit => unit.parts.map(({ lectureId }) => lectureId)));
for (const lectureId of publicLectures.filter(id => !mergedLectureIds.has(id))) {
  expectLegacyRedirect(`/curriculum?lecture=${lectureId}`, `/curriculum/${lectureId}`);
}
expectLegacyRedirect('/curriculum?lecture=lecture-practice-1&view=full&ignored=%2Fnotes', '/curriculum/lecture-practice-1?view=full');
expectLegacyRedirect('/curriculum?lecture=lecture-meridians-3&view=unknown', '/curriculum/lecture-meridians-3');
expectLegacyRedirect('/curriculum?lecture=lecture-pathomechanism-8', '/learn/lectures/pathomechanism-basics#part-lecture-pathomechanism-8');
const legacyId = 'lecture-yinyang-1';
const legacyPath = `/curriculum/${legacyId}`;
const focused = '?focus=' + encodeURIComponent('陰陽');
expectLegacyRedirect('/curriculum/lecture-1', `/learn/lectures/yin-yang-basics#part-${legacyId}`);
expectLegacyRedirect(`/curriculum?lecture=lecture-1&${focused.slice(1)}`, legacyPath + focused);
expectLegacyRedirect('/curriculum/lecture-1?review=lecture-yinyang-1-q1&reviewSession=review-123', `${legacyPath}?review=lecture-yinyang-1-q1&reviewSession=review-123`);
for (const path of [legacyPath + focused, `${legacyPath}?course=yin-yang`, '/curriculum/lecture-treatment-9', '/curriculum?lecture=', '/curriculum?lecture=unknown', '/curriculum?lecture=lecture-99', '/curriculum?lecture=lecture-1&lecture=lecture-2']) {
  assert.equal(legacyResponse(path).headers.get('x-middleware-next'), '1', path);
}
for (const anchor of ['interactive-quiz-container', 'lecture-quiz', 'lecture-supplements']) {
  assert.equal(restoreLegacyExerciseHref(`${legacyPath}#${anchor}`), `${legacyPath}?view=full#${anchor}`);
}
console.log('Passed: direct reading redirects, original exercise access, focus and review aliases, and retained clinical routes.');

function checkInsertions(id, content, inserts) {
  const blocks = parseMarkdownBlocks(content);
  const original = JSON.stringify(blocks);
  const placements = resolveReadingInsertions(blocks, inserts);
  assert.equal(Array.from(placements.values()).flat().length, inserts.length, id + ' placement: heading or paragraph changed');
  assert.equal(JSON.stringify(blocks), original, id + ' source block preservation');
  const plain = renderToStaticMarkup(React.createElement(MarkdownBody, { contentMarkdown: content, idPrefix: 'test-heading' }));
  const illustrated = renderToStaticMarkup(React.createElement(MarkdownBody, { contentMarkdown: content, idPrefix: 'test-heading', readingInserts: inserts }));
  const headingIds = html => Array.from(html.matchAll(/<h[1-4][^>]*id="([^"]+)"/g), match => match[1]).join('|');
  assert.equal(headingIds(illustrated), headingIds(plain), id + ' stable heading anchors and TOC');
  assert.equal((illustrated.match(/data-reading-figure=/g) || []).length, inserts.length, id + ' figure rendering');
  for (const insert of inserts) {
    const figure = insert.figure;
    assert(!figureIds.has(figure.id), 'duplicate figure id ' + figure.id);
    figureIds.add(figure.id);
    assert(figure.items.length >= 2 && figure.items.length <= 3, id + ' readable concept count');
    assert(illustrated.includes(`id="reading-figure-${figure.id}"`), id + ' jump target');
    assert(illustrated.includes(`aria-labelledby="reading-figure-${figure.id}-title"`), id + ' accessible name');
    assert(illustrated.includes(figure.caption.replaceAll('&', '&amp;')), id + ' scope caption');
    for (const item of figure.items) assert(illustrated.includes(item.label.replaceAll('&', '&amp;')), id + ' HTML concept label');
    if (figure.graphic) checkGraphic(figure);
    if (figure.exercise) {
      assert(illustrated.includes(figure.exercise.prompt), id + ' example asks the reader to compare');
      const exercise = illustrated.match(new RegExp(`<details data-reading-exercise="${figure.id}"[^>]*>[\\s\\S]*?<\\/details>`))?.[0];
      assert(exercise && !/<details[^>]*\sopen(?:[\s=>])/.test(exercise), id + ' answer starts hidden until the reader asks');
      assert(exercise.includes(figure.exercise.answer), id + ' authored reasoning remains available');
    }
    checkedFigures += 1;
  }
  assert(!/<svg[^>]*>[\s\S]*?<text\b/.test(illustrated), id + ' labels must not shrink inside SVG');
}

function checkGraphic(figure) {
  const svg = renderToStaticMarkup(React.createElement(InlineConceptFigure, { figure }));
  assert(figure.caption.trim() && svg.includes('<svg') && svg.includes('data-reading-graphic='), figure.id + ' has an SVG with a caption');
  assert(!/<text\b/.test(svg), figure.id + ' preserves scalable HTML labels');
  for (const { label } of figure.items) assert(svg.includes(label.replaceAll('&', '&amp;')), figure.id + ' HTML label: ' + label);
  if (typeof figure.graphic === 'object') {
    const { maximum, values, unit } = figure.graphic;
    assert(Number.isFinite(maximum) && maximum > 0 && values.length === figure.items.length && unit.trim(), figure.id + ' valid graph scale');
    assert(values.every(value => Number.isFinite(value) && value >= 0 && value <= maximum), figure.id + ' uses the same scale for every value');
    assert.equal((svg.match(/<rect /g) || []).length, values.length, figure.id + ' draws a bar for each value');
  }
}

assert.equal(Object.keys(ARTICLE_READING_GUIDES).length, ARTICLES.length);
let addedArticleFigures = 0;
for (const article of ARTICLES) {
  const guide = ARTICLE_READING_GUIDES[article.id];
  const inserts = getArticleReadingInserts(article.id);
  assert(guide.inserts.every(old => inserts.some(next => next.figure.id === old.figure.id)), article.id + ' retains original figure links');
  addedArticleFigures += inserts.length - guide.inserts.length;
  checkInsertions(article.id, article.contentMarkdown, inserts);
  assert.equal(guide.nextArticles.length, 3);
  assert.equal(new Set(guide.nextArticles.map(link => link.articleId)).size, 3);
  for (const link of guide.nextArticles) {
    assert(articleIds.has(link.articleId) && link.articleId !== article.id, article.id + ' relevant article destination');
    assert(link.reason.length >= 24 && link.reason.length <= 45, article.id + ' reason explains what to read next');
  }
}
for (const [slug, figures] of Object.entries(ACUPUNCTURE_RESEARCH_FIGURES)) {
  const article = ACUPUNCTURE_RESEARCH_ARTICLES.find(article => article.slug === slug);
  assert(article, slug + ' is published');
  for (const { sectionId, afterParagraph, figure } of figures) {
    assert(article.sections.find(section => section.id === sectionId)?.paragraphs[afterParagraph - 1], figure.id + ' targets a published paragraph');
    assert(!figureIds.has(figure.id), 'duplicate research figure id ' + figure.id);
    figureIds.add(figure.id);
    checkGraphic(figure);
  }
}
const lectures = CURRICULUM_DATA.flatMap(series => series.lectures);
for (const [lectureId, inserts] of Object.entries(CURRICULUM_READING_INSERTS)) {
  const lecture = lectures.find(item => item.id === lectureId);
  assert(lecture, lectureId + ' exists');
  checkInsertions(lectureId, lecture.contentMarkdown, inserts);
}
for (const [lectureId, questions] of Object.entries(CURRICULUM_READING_QUESTIONS)) {
  const lecture = lectures.find(item => item.id === lectureId);
  assert(lecture, lectureId + ' question guide exists');
  const headings = parseMarkdownBlocks(lecture.contentMarkdown).filter(block => block.type === 'h2').map(block => block.content);
  assert(questions.length >= 2 && questions.length <= 3, lectureId + ' concise question guide');
  for (const question of questions) assert(headings.includes(question.heading), lectureId + ' question points to an existing heading');
}
for (const lecture of lectures) {
  const links = createCurriculumReadingLinks(lecture.id, getArticlePreviews(getCurriculumRelatedArticleIds(lecture.id)));
  assert(links.length <= 2, lecture.id + ' limited related reading');
  for (const link of links) assert(articleIds.has(link.href.split('/').pop()), lecture.id + ' live article destination');
}
for (const preview of getArticlePreviews(Array.from(articleIds))) assert(!('contentMarkdown' in preview), 'article list must not ship all bodies');

// Paragraph placement must ignore lists/tables/custom diagrams and retain nested subheadings.
const sample = '## A\n\nOne.\n\n- item\n\n### Detail\n\n:::diagram unused\n\nTwo.\n\n## B\n\nThree.';
const sampleBlocks = parseMarkdownBlocks(sample);
const marker = { id: 'sample', title: 'Sample', layout: 'compare', items: [], caption: '' };
const positions = resolveReadingInsertions(sampleBlocks, [{ afterHeading: 'A', afterParagraph: 2, figure: marker }]);
assert.equal(sampleBlocks[Array.from(positions.keys())[0]].content, 'Two.');
assert.equal(resolveReadingInsertions(sampleBlocks, [{ afterHeading: 'Missing', afterParagraph: 1, figure: marker }]).size, 0);
assert.equal(resolveReadingInsertions(sampleBlocks, [{ afterHeading: 'B', afterParagraph: 2, figure: marker }]).size, 0);
assert.equal(resolveConceptArtPlacement(sampleBlocks, 'A', new Map()), -1, 'An existing diagram takes priority over another same-section image');
const separateSections = parseMarkdownBlocks('## A\n\nOne.\n\n## B\n\nTwo.');
const figureInB = resolveReadingInsertions(separateSections, [{ afterHeading: 'B', afterParagraph: 1, figure: marker }]);
assert.equal(resolveConceptArtPlacement(separateSections, 'A', figureInB), 1, 'A visual in a later section must not suppress the current explanation');
assert.equal(resolveConceptArtPlacement(separateSections, 'B', figureInB), -1, 'A same-section figure replaces redundant artwork');
assert.equal(resolveConceptArtPlacement(separateSections, 'Missing', new Map()), -1, 'Missing headings do not move artwork to an unrelated section');
assert.equal(checkedFigures, 26 + addedArticleFigures, 'Existing figure placements are preserved alongside the new article visuals');
console.log(`Passed: ${ARTICLES.length} articles, ${Object.keys(CURRICULUM_READING_INSERTS).length} lectures, ${checkedFigures} figure placements/renderings, stable heading anchors, ${ARTICLES.length * 3} related destinations, and metadata-only article previews.`);
