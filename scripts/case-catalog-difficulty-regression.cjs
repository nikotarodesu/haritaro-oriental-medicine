/* eslint-disable @typescript-eslint/no-require-imports -- Offline regression runner. */
const assert = require('node:assert/strict');
const { createDataLoader } = require('./data-loader.cjs');

const load = createDataLoader();
const { CASE_CATALOG_FILTERS, CASE_DIFFICULTY_FILTERS, caseCatalogDifficulty, filterCaseCatalog, nextCaseInCatalog, caseHrefWithFilters } = load('src/utils/caseStudyNavigation');
const { CASE_STUDY_ORDER } = load('src/data/cases/caseStudyCatalog');

assert.equal(CASE_STUDY_ORDER.length, 20);
assert(CASE_STUDY_ORDER.every(item =>
  Object.keys(item).length === 3 && item.id && item.caseNumber && item.difficulty
), 'Catalog navigation sends only case id, number and difficulty');
assert.deepEqual(Array.from(CASE_DIFFICULTY_FILTERS.slice(1), filter =>
  filterCaseCatalog(CASE_STUDY_ORDER, 'all', filter.id).length), [5, 10, 5]);
for (const symptom of CASE_CATALOG_FILTERS) {
  for (const level of CASE_DIFFICULTY_FILTERS) {
    const visible = filterCaseCatalog(CASE_STUDY_ORDER, symptom.id, level.id);
    const expected = filterCaseCatalog(CASE_STUDY_ORDER, symptom.id)
      .filter(item => !level.difficulty || item.difficulty === level.difficulty);
    assert.deepEqual(Array.from(visible, item => item.id), Array.from(expected, item => item.id));
    visible.forEach((item, index) => {
      assert.equal(nextCaseInCatalog(CASE_STUDY_ORDER, item.id, symptom.id, level.id)?.id, visible[index + 1]?.id);
    });
  }
}

assert.deepEqual(Array.from(filterCaseCatalog(CASE_STUDY_ORDER, 'fatigue', 'beginner'), item => item.caseNumber), [2]);
assert.equal(filterCaseCatalog(CASE_STUDY_ORDER, 'fatigue', 'advanced').length, 0);
assert.equal(nextCaseInCatalog(CASE_STUDY_ORDER, 'case-14-knee-osteoarthritis', 'movement', 'beginner')?.caseNumber, 18);
assert.equal(nextCaseInCatalog(CASE_STUDY_ORDER, 'case-18-severe-eyestrain', 'movement', 'beginner'), undefined);
assert.equal(nextCaseInCatalog(CASE_STUDY_ORDER, CASE_STUDY_ORDER[10].id, 'movement', 'beginner'), undefined);
assert.equal(caseCatalogDifficulty('BEGINNER'), 'all');
assert.equal(caseHrefWithFilters('/cases#case-catalog', 'movement', 'beginner'), '/cases?symptom=movement&difficulty=beginner#case-catalog');
assert.equal(caseHrefWithFilters('https://www.haritaro.jp/cases?other=yes&symptom=movement&difficulty=beginner#case-catalog', 'all', 'all'), '/cases?other=yes#case-catalog');
assert.equal(caseHrefWithFilters('/cases?difficulty=bad&symptom=bad#case-catalog', 'bad', 'bad'), '/cases#case-catalog');
assert.equal(caseHrefWithFilters('/cases/example', 'all', 'beginner'), '/cases/example?difficulty=beginner');
assert.equal(caseHrefWithFilters('/cases/example', 'movement', 'all'), '/cases/example?symptom=movement');

console.log('Case catalog difficulty regression passed.');
