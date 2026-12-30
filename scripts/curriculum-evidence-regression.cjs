/* eslint-disable @typescript-eslint/no-require-imports -- Offline source and rendering audit. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createDataLoader } = require('./data-loader.cjs');
const load = createDataLoader();
const { CURRICULUM_DATA } = load('src/data/curriculumData');
const { resolveArticleReferences } = load('src/utils/referenceResolver');
const { SOURCE_VERIFICATION_DATE, SOURCE_VERIFICATION_UPDATES, VERIFIED_POINT_LOCATIONS, applySourceVerification } = load('src/data/sourceVerification');
const { CROSS_SECTIONS } = load('src/data/tsubo/crossSectionsData');
const { DETAILED_ACUPOINTS } = load('src/data/tsubo/detailedPoints');

// The additional source check is intentionally limited to these acquired-PDF scopes.
const checkedReferenceIds = [
  'who-tcm-terminologies-2022-yinyang', 'who-wuxing-terms-2022',
  'who-tcm-terminology-2022', 'who-tcm-terminologies-2022',
  'foundation-zangfu-overview', 'foundation-lung-heart-terms',
  'foundation-spleen-stomach-terms', 'foundation-liver-kidney-terms',
  'foundation-fu-pairing-terms', 'path-onset-who-terms-2022',
  'path-qi-who-terms-2022', 'path-blood-who-terms-2022',
  'foundation-who-point-location-2008', 'who-acupuncture-point-locations-2008',
];
const terminologyPdf = 'https://iris.who.int/server/api/core/bitstreams/02be07cf-ef55-4ae2-9184-ded49210aa05/content';
const pointLocationsPdf = 'https://iris.who.int/server/api/core/bitstreams/d98c1c98-3fbf-4e4e-8c9a-1bbe72ccd00e/content';
assert.equal(SOURCE_VERIFICATION_DATE, '2026-10-15');
assert.deepEqual(Object.keys(SOURCE_VERIFICATION_UPDATES).sort(), checkedReferenceIds.sort(), 'no unreviewed references inherit the new source check');
for (const id of checkedReferenceIds) {
  const update = SOURCE_VERIFICATION_UPDATES[id];
  const pointSource = id.endsWith('location-2008') || id.endsWith('locations-2008');
  assert.equal(update.url, pointSource ? pointLocationsPdf : terminologyPdf, `${id}: the acquired primary PDF`);
  assert.equal(update.sourceCheckedAt, '2026-10-15');
  assert.equal(update.bibliographyStatus, 'matched');
  assert.equal(update.claimsStatus, 'source-checked');
  assert.match(update.note, /p{1,2}\.\d|\dページ/, `${id}: a concrete printed-page locator`);
  assert.match(update.note, pointSource ? /骨度と指寸|合谷（LI4）の35ページ/ : /^参照した用語は.*WGM2番号/, `${id}: visible scope is limited to specific locations or definitions`);
  assert(!/全文を検証済|全経穴を確認済|PDF.*未取得|PDF.*取得でき/.test(update.note), `${id}: no stale acquisition gap or blanket approval`);
  const [resolved] = resolveArticleReferences([{ id, title: '保持するタイトル', source: 'WHO', authors: '保持する著者', note: '旧確認範囲' }]);
  assert.equal(resolved.title, '保持するタイトル');
  assert.equal(resolved.authors, '保持する著者');
  assert.equal(resolved.note, update.note, `${id}: the public resolver applies the scoped update`);
  assert.equal(resolved.url, update.url);
}
const uncheckedReference = { id: 'unreviewed-book', title: '未照合', source: '旧教材', url: 'https://example.org/unreviewed', claimsStatus: 'needs-review', sourceCheckedAt: '2026-10-01', note: '未照合の範囲を保持' };
assert.equal(applySourceVerification(uncheckedReference), uncheckedReference, 'unknown source identity and metadata are unchanged');
assert.deepEqual(Object.keys(VERIFIED_POINT_LOCATIONS).sort(), ['li4', 'pc5', 'pc7'], 'location verification does not spread to unreviewed points');
const verifiedLi4 = VERIFIED_POINT_LOCATIONS.li4;
assert.equal(verifiedLi4.sourceCheckedAt, '2026-10-15');
assert.equal(verifiedLi4.sourcePage, 'p.35（PDF 44ページ目）');
assert.equal(verifiedLi4.sourceUrl, `${pointLocationsPdf}#page=44`);
assert.equal(verifiedLi4.standardLocation, '手背、第2中手骨中点の橈側（親指側）。');
assert(DETAILED_ACUPOINTS.li4.locationDetail.startsWith(verifiedLi4.standardLocation), 'the visible LI4 location matches the checked definition');
assert.match(verifiedLi4.note, /35ページ.*合谷（LI4）の体表での位置/, 'the note identifies a body-surface location at a specific source page');
const pointScope = fs.readFileSync(path.resolve(__dirname, '../src/components/tsubo/AcupointInformationScope.tsx'), 'utf8');
const pointDiagram = fs.readFileSync(path.resolve(__dirname, '../src/components/tsubo/CrossSectionViewer.tsx'), 'utf8');
assert.match(pointScope, /個別の画像検証や査読の完了を意味しません/, 'the visible source note describes the scope of the review');
assert.match(pointDiagram, /刺鍼の安全な範囲や経路は判断できません/, 'the diagram displays its limits beside the anatomy model');
for (const model of Object.values(CROSS_SECTIONS)) {
  assert.equal(model.procedureReviewStatus, 'pending_expert_review', `${model.id}: anatomy/procedure review remains pending`);
}
assert.equal(CROSS_SECTIONS.li4.referenceLedger.find(reference => reference.id === 'who-2008-li4').confirmationStatus, 'pending_source_review', 'the separate model ledger has not been approved by the body-surface check');
const file = path.resolve(__dirname, '../src/components/ArticleReferences.tsx');
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, {
  exports: exportsObject,
  require: id => id === 'next/link' ? ({ href, children, ...props }) => React.createElement('a', { href, ...props }, children) : require(id),
});
const ArticleReferences = exportsObject.default;
const lectures = CURRICULUM_DATA.flatMap(stage => stage.lectures);
assert.equal(lectures.length, 94);
let references = 0;
let legacyUnverified = 0;
for (const lecture of lectures) {
  const refs = resolveArticleReferences(lecture.references, lecture.contentMarkdown);
  assert(refs.length > 0, `${lecture.id}: sources section is available`);
  assert(lecture.evidenceScope.includes('資料ごとに、どの用語や内容を参照したかを示しています。'), `${lecture.id}: actual scope, not implied certification`);
  const html = renderToStaticMarkup(React.createElement(ArticleReferences, { references: refs, scopeNote: lecture.evidenceScope }));
  assert(html.includes('id="article-references-section"'));
  assert(html.includes('data-reference-scope'));
  assert(html.includes(lecture.evidenceScope));
  assert.match(html, /<details[^>]* open=""/, 'sources open by default');
  const collapsed = renderToStaticMarkup(React.createElement(ArticleReferences, { references: refs, defaultExpanded: false }));
  assert.doesNotMatch(collapsed, /<details[^>]* open/);
  const dates = new Set(refs.map(ref => ref.sourceCheckedAt));
  if (dates.size === 1 && refs[0].sourceCheckedAt) {
    assert.equal((html.match(/<time /g) || []).length, 1, lecture.id + ': shared date shown once');
  }
  for (const ref of refs) {
    references += 1;
    assert(collapsed.includes('id="' + ref.anchorId + '"'), lecture.id + ': collapsed list retains citation targets');
    if (ref.bibliographyStatus === 'unverified' && ref.claimsStatus !== 'do-not-use') {
      assert(html.includes('書誌情報は未確認'), ref.id + ': pending source check stays visible');
    }
    assert(ref.bibliographyStatus && ref.claimsStatus, `${lecture.id}/${ref.id}: no unlabelled provenance`);
    if (ref.claimsStatus === 'source-checked') assert(/^\d{4}-\d{2}-\d{2}$/.test(ref.sourceCheckedAt), `${ref.id}: source-check date`);
    if (['classic-reisu-30-jueqi', 'book-kiketsusui-standard'].includes(ref.id)) {
      legacyUnverified += 1;
      assert.equal(ref.bibliographyStatus, 'unverified');
      assert.equal(ref.claimsStatus, 'needs-review');
      assert(!ref.amazonUrl && !ref.amazonSearchUrl, 'unverified books/classics are not promoted as purchases');
      if (ref.id === 'book-kiketsusui-standard') assert(!ref.authors && !ref.year && !ref.asin, 'unsupported old publication details removed');
    }
    if (ref.id === 'who-tcm-terminology-publisher-overview') {
      assert.equal(ref.url, 'https://www.who.int/publications/i/item/9789240042322');
      assert.match(ref.note, /^WHOの紹介ページを参照しました。/);
      assert(html.includes(ref.note));
    }
  }
}
assert.equal(legacyUnverified, 14, 'all repeated unverified classic/book references are covered');
for (const type of ['paper', 'classic', 'book', 'guideline', undefined]) {
  const [ref] = resolveArticleReferences([{ id: 'unknown-' + type, type, title: '未照合の資料', source: '旧教材' }]);
  assert.equal(ref.bibliographyStatus, 'unverified');
  assert.equal(ref.claimsStatus, 'needs-review');
}

const meridianLecture = lectures.find(lecture=>lecture.id==='lecture-meridians-1');
const meridianRef=resolveArticleReferences(meridianLecture.references,meridianLecture.contentMarkdown).find(ref=>ref.id==='who-tcm-terminology-meridian-points');
assert.equal(meridianRef.sourceCheckedAt,'2026-12-24');
assert.match(meridianRef.note,/2908・2909・2926・2935・2964–2967・2976/);
assert.match(meridianRef.note,/解剖学的実在や治療効果の証明ではありません/);
assert.match(meridianRef.url,/#page=409$/);
const meridianPublic=load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-meridians-1'];
assert.match(meridianPublic.sections.find(section=>section.heading.includes('枝分かれ')).paragraphs[0],/経穴は十二経脈と任脈・督脈の十四経脈に属します。経脈から絡脈が分かれる地点とされる経穴を絡穴と呼びます。/);
const meridianTwo=lectures.find(lecture=>lecture.id==='lecture-meridians-2');
const meridianTwoRefs=resolveArticleReferences(meridianTwo.references,meridianTwo.contentMarkdown);
const meridianTwoRef=meridianTwoRefs.find(ref=>ref.id==='who-tcm-terminology-twelve-meridians');
assert.equal(meridianTwoRef.sourceCheckedAt,'2026-12-29');
assert.match(meridianTwoRef.note,/2909–2928・2965/);
assert.match(meridianTwoRef.note,/解剖学的実在や治療効果の証明ではありません/);
assert.match(meridianTwoRef.url,/#page=410$/);
assert.equal(meridianTwo.contentMarkdown.split('[^who-tcm-terminology-twelve-meridians]').length-1,2);
assert.match(meridianTwo.contentMarkdown,/\[\^foundation-who-meridian-codes-1991\]/);
const meridianTwoPublic=load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-meridians-2'];
assert.match(meridianTwoPublic.lead,/手陽明大腸経/);
assert.match(meridianTwoPublic.sections[0].paragraphs[0],/この並びは分類順で、流注順ではありません。/);
const meridianThree=lectures.find(lecture=>lecture.id==='lecture-meridians-3');
const meridianThreeRefs=resolveArticleReferences(meridianThree.references,meridianThree.contentMarkdown);
const pointClassification=meridianThreeRefs.find(ref=>ref.id==='who-tcm-terminology-point-classification');
assert.equal(pointClassification.sourceCheckedAt,'2026-12-29');
assert.match(pointClassification.note,/2968–2975・2997–2999/);
assert.match(pointClassification.note,/施術の適応や効果の証明ではありません/);
assert.match(pointClassification.url,/#page=416$/);
assert.equal(meridianThree.contentMarkdown.split('[^foundation-who-point-location-2008]').length-1,2);
assert.match(meridianThree.contentMarkdown,/\[\^foundation-who-meridian-codes-1991\]/);
assert.match(meridianThree.contentMarkdown,/\[\^foundation-point-classification-study\]/);
const meridianThreePublic=load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-meridians-3'];
assert.match(meridianThreePublic.sections[0].paragraphs[0],/第2中手骨/);
assert.match(meridianThreePublic.sections[1].paragraphs[0],/B-cun.*F-cun.*効果は決まりません/);
const meridianFour = lectures.find(lecture => lecture.id === 'lecture-meridians-4');
const meridianFourRefs = resolveArticleReferences(meridianFour.references, meridianFour.contentMarkdown);
const meridianPatterns = meridianFourRefs.find(ref => ref.id === 'who-tcm-terminology-meridian-patterns');
const meridianTraining = meridianFourRefs.find(ref => ref.id === 'who-acupuncture-training-meridian-context');
assert.match(meridianPatterns.url, /#page=184$/);
assert.match(meridianPatterns.note, /1360–1365.*標準化.*診断精度/);
assert.match(meridianTraining.url, /#page=19$/);
assert.match(meridianTraining.note, /4\.1\.1–4\.1\.2.*PDF全文は未取得/);
for (const ref of [meridianPatterns, meridianTraining]) {
  assert.equal(ref.sourceCheckedAt, '2026-12-29');
  assert.equal(meridianFour.contentMarkdown.split('[^' + ref.id + ']').length - 1, 1);
}
const meridianFourPublic = load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-meridians-4'];
assert.match(meridianFourPublic.sections[1].paragraphs[0], /必要な受診を遅らせない/);
assert.ok(meridianFourPublic.links.some(link => link.href === '/tsubo'));
assert.ok(meridianFourPublic.links.some(link => link.href === '/curriculum/lecture-meridians-3'));
const diagEleven = lectures.find(lecture => lecture.id === 'lecture-diagnosis-11');
const soapEleven = resolveArticleReferences(diagEleven.references, diagEleven.contentMarkdown).find(ref => ref.id === 'maryland-acupuncture-soap-documentation');
assert.equal(soapEleven.sourceCheckedAt, '2026-12-29');
assert.match(soapEleven.note, /Formatting Tips.*情報の出所.*日本の法定記録項目/);
assert.equal(diagEleven.contentMarkdown.split('[^maryland-acupuncture-soap-documentation]').length - 1, 1);
const soapPublic = load('src/data/publicLectures/clinical').clinicalArticles['lecture-diagnosis-11'];
assert.match(diagEleven.contentMarkdown, /午後に頭が重く、食後にもたれる/);
assert.match(soapPublic.lead, /午後に頭が重く、食後にもたれる/);
assert.match(soapPublic.sections[0].paragraphs[0], /数値でもS.*原資料.*異常なしと読み取りません/);
assert.ok(soapPublic.sections[2].links.some(link => link.href === '/clinical/records'));
assert.ok(soapPublic.sections[2].links.some(link => link.href === '/curriculum/lecture-diagnosis-12'));
const diagTwelve = lectures.find(lecture => lecture.id === 'lecture-diagnosis-12');
const diagTwelveRefs = resolveArticleReferences(diagTwelve.references, diagTwelve.contentMarkdown);
for (const refId of ['fdma-emergency-adult-2025', 'nccih-medication-supplement-disclosure']) {
  assert.equal(diagTwelveRefs.find(ref => ref.id === refId).sourceCheckedAt, '2026-12-29');
  assert.equal(diagTwelve.contentMarkdown.split('[^' + refId + ']').length - 1, 1);
}
assert.match(diagTwelveRefs.find(ref => ref.id === 'fdma-emergency-adult-2025').url, /#page=4$/);
assert.match(diagTwelve.contentMarkdown, /119番への通報を優先/);
assert.match(diagTwelve.contentMarkdown, /製品の容器や表示、薬・サプリの一覧/);
const diagTwelvePublic = load('src/data/publicLectures/clinical').clinicalArticles['lecture-diagnosis-12'];
assert.match(diagTwelvePublic.sections[0].paragraphs[0], /119番への通報を優先/);
assert.match(diagTwelvePublic.sections[1].paragraphs[0], /処方薬・市販薬・サプリ.*容器や表示.*因果関係までは分かりません/);
assert.ok(diagTwelvePublic.sections[2].links.some(link => link.href === '/curriculum/lecture-treatment-1'));
assert.ok(diagTwelvePublic.sections[2].links.some(link => link.href === '/curriculum/lecture-diagnosis-11'));
const { approvedIntro, approvedIntroReferences } = load('src/data/publicLectures/approvedIntro');
assert.match(approvedIntro.sections[1].paragraphs[2], /いずれも伝統医学の分類.*現代医学で測る血液の成分や体液量とは区別/);
assert.ok(approvedIntroReferences.some(ref => ref.url.endsWith('/ketu.html') && ref.scope.includes('血液検査による診断')));
assert.ok(approvedIntroReferences.some(ref => ref.url.endsWith('/sui.html') && ref.scope.includes('体液量との一致')));
for (const href of ['/diagnosis', '/glossary', '/learn/lectures/reading-evidence']) assert.ok(approvedIntro.sections[2].links.some(link => link.href === href));
const introTwo = lectures.find(lecture => lecture.id === 'lecture-intro-2');
const introRefs = resolveArticleReferences(introTwo.references, introTwo.contentMarkdown);
for (const id of ['intro-four-examinations-who-2007', 'intro-shared-decision-nice-ng197']) {
  assert.equal(introRefs.find(ref=>ref.id===id).sourceCheckedAt,'2026-12-29');
  assert.equal(introTwo.contentMarkdown.split('[^'+id+']').length-1,1);
}
assert.match(introTwo.contentMarkdown,/望診.*声・音・においを確かめる聞診.*問診.*切診/);
assert.match(introTwo.contentMarkdown,/施術を追加しない選択.*いつ振り返るか.*必要な評価や治療を遅らせる理由にはなりません/);
const introTwoPublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-intro-2'];
assert.match(introTwoPublic.sections[0].paragraphs[1],/望診.*声・音・におい.*聞診.*問診.*切診/);
assert.ok(introTwoPublic.links.some(link=>link.href==='/learn/lectures/assessment-basics'));
const introTwoRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['getting-started'].copy['lecture-intro-2'];
assert.match(introTwoRevision[0][1],/望診.*声・音・におい.*聞診.*問診.*切診/);
assert.match(introTwoRevision[1],/施術するかどうかや振り返る時期も/);
const introThree = lectures.find(lecture => lecture.id === 'lecture-intro-3');
const scharfRef = resolveArticleReferences(introThree.references, introThree.contentMarkdown).find(ref => ref.id === 'intro-scharf-knee-trial-2006');
assert.equal(scharfRef.sourceCheckedAt, '2026-12-29');
assert.match(scharfRef.note, /原著の抄録.*本文は未取得.*有害事象の詳細は未確認/);
assert.equal(introThree.contentMarkdown.split('[^intro-scharf-knee-trial-2006]').length - 1, 1);
assert.match(introThree.contentMarkdown, /相対リスク.*1\.01（95％信頼区間0\.87〜1\.17）.*効果が同等と証明したわけではありません.*何もしない群とは異なります/);
const introThreePublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-intro-3'];
assert.match(introThreePublic.sections[2].paragraphs[0], /模擬鍼でも経穴ではない場所に鍼/);
assert.match(introThreePublic.sections[2].paragraphs[1], /群の違いを知らせない比較ができなかった.*医療者との関わり/);
const introThreeRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['reading-evidence'].copy['lecture-intro-3'];
assert.match(introThreeRevision[2][1], /群の違いを知らせない比較ができず.*医療者との関わり/);
const introFour = lectures.find(lecture => lecture.id === 'lecture-intro-4');
const docRef = resolveArticleReferences(introFour.references, introFour.contentMarkdown).find(ref => ref.id === 'intro-cno-recording-2026');
assert.equal(docRef.sourceCheckedAt, '2026-12-29');
assert.match(docRef.url, /#page=6$/);
assert.match(docRef.note, /pp\.6・8・13.*看護職向け.*日本の鍼灸の法定記録項目/);
assert.equal(introFour.contentMarkdown.split('[^intro-cno-recording-2026]').length - 1, 1);
assert.match(introFour.contentMarkdown, /10段階で6.*本人の評価.*測った体温/);
assert.match(introFour.contentMarkdown, /未確認（まだ尋ねていない）.*本人も分からない.*本人がないと答えた.*検査で否定したことにはなりません/);
const introFourPublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-intro-4'];
assert.match(introFourPublic.sections[0].paragraphs[0], /10段階で6.*本人の評価/);
assert.ok(introFourPublic.links.some(link=>link.href==='/clinical/records'));
const introFourRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['reading-evidence'].copy['lecture-intro-4'];
assert.match(introFourRevision[0], /10段階で6.*本人の評価/);
assert.match(introFourRevision[1], /尋ねても分からない場合.*変化はないと答えた場合/);
const yinYangOne = lectures.find(lecture => lecture.id === 'lecture-yinyang-1');
const yinYangRef = resolveArticleReferences(yinYangOne.references, yinYangOne.contentMarkdown).find(ref => ref.id === 'who-tcm-terminologies-2022-yinyang');
assert.equal(yinYangRef.claimsStatus, 'source-checked');
assert.match(yinYangRef.note, /pp\.1–2、WGM2番号3–24/);
assert.equal(yinYangOne.contentMarkdown.split('[^who-tcm-terminologies-2022-yinyang]').length - 1, 1);
assert.match(yinYangOne.contentMarkdown, /陰には冷・暗・下降・静・内向、陽には温・明・上昇・動・外向/);
assert.match(yinYangOne.contentMarkdown, /エネルギー量・代謝量などを測って陰陽を判定する表ではありません/);
assert.match(yinYangOne.contentMarkdown, /生命活動（伝統的配属） \| 働き・気 \| 形・物質・血・津液/);
const yinYangOnePublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-yinyang-1'];
assert.match(yinYangOnePublic.sections[0].paragraphs[1], /WHOの中医学用語集.*冷・暗・下降・静.*温・明・上昇・動/);
assert.ok(yinYangOnePublic.links.some(link => link.href.endsWith('9789240042322-eng.pdf#page=13')));
const yinYangOneRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['yin-yang-basics'].copy['lecture-yinyang-1'];
assert.match(yinYangOneRevision[1], /代謝量や自律神経の検査値からそのまま陰陽を判定するものではありません/);
const yinYangFive = lectures.find(lecture => lecture.id === 'lecture-yinyang-5');
const yinYangFiveRefs = resolveArticleReferences(yinYangFive.references, yinYangFive.contentMarkdown);
const yinYangFiveZangfu = yinYangFiveRefs.find(ref => ref.id === 'who-tcm-terminologies-2022-yinyang-zangfu');
assert.match(yinYangFiveZangfu.url, /#page=17$/);
assert.match(yinYangFiveZangfu.note, /WGM2 #53–57.*胆は六腑と奇恒の腑の両方.*PDF全文は未取得/);
for (const refId of ['who-tcm-terminologies-2022-yinyang-zangfu', 'classic-suwen-yinyang-5-body', 'classic-suwen-yinyang-5-wuzang']) {
  const ref = yinYangFiveRefs.find(ref => ref.id === refId);
  assert.equal(ref.sourceCheckedAt, '2026-12-29');
  assert.equal(ref.bibliographyStatus, 'matched');
  assert.equal(ref.claimsStatus, 'source-checked');
  assert.equal(yinYangFive.contentMarkdown.split('[^' + refId + ']').length - 1, 1);
  if (refId.startsWith('classic-')) assert.match(ref.note, /底本.*未完了/);
}
assert.match(yinYangFive.contentMarkdown, /外と内、背と腹はそれぞれ別の対/);
assert.match(yinYangFive.contentMarkdown, /五臓は精気を蔵し、六腑は物を伝え変化させる.*胆は蔵する性質をもつ奇恒の腑にも含められます.*分類には重なりがあります.*解剖学的な定義ではありません/);
assert.doesNotMatch(yinYangFive.contentMarkdown, /五臓は蔵して瀉さず、六腑は瀉して蔵さず/);
const yinYangFivePublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-yinyang-5'];
assert.match(yinYangFivePublic.sections[1].paragraphs[0], /胆は六腑と、蔵する性質をもつ奇恒の腑の両方/);
assert.match(yinYangFivePublic.sections[1].paragraphs[1], /六腑は全く蓄えないという意味ではありません/);
const yinYangFiveRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['yin-yang-changes'].copy['lecture-yinyang-5'];
assert.match(yinYangFiveRevision[1], /胆は六腑と、蔵する性質をもつ奇恒の腑の両方.*現代の臓器の構造や機能と同一視しません/);
const yinYangSix = lectures.find(lecture => lecture.id === 'lecture-yinyang-6');
const yinYangSixRefs = resolveArticleReferences(yinYangSix.references, yinYangSix.contentMarkdown);
const sixWho = yinYangSixRefs.find(ref => ref.id === 'who-tcm-terminologies-2022-yinyang-disharmony');
assert.match(sixWho.note, /#396・398・400・401.*#402.*#404–407.*診断精度・治療効果の根拠ではありません/);
const sixClassic = yinYangSixRefs.find(ref => ref.id === 'classic-suwen-yinyang-6-balance');
assert.equal(sixClassic.sourceCheckedAt, '2026-12-29');
assert.equal(sixClassic.claimsStatus, 'source-checked');
assert.match(sixClassic.note, /底本・異本の精査は未完了/);
assert.equal(yinYangSix.contentMarkdown.split('[^classic-suwen-yinyang-6-balance]').length - 1, 1);
assert.match(yinYangSix.contentMarkdown, /陰と陽が常に同じ量になる、あるいは検査値が正常になるという意味ではありません/);
assert.match(yinYangSix.contentMarkdown, /どちらか一方が目立つという比較だけでは、両側が不足しているかを区別できません/);
assert.match(yinYangSix.contentMarkdown, /相対的な亢進は、陽そのものが過剰になる陽盛とは区別/);
const yinYangSixPublic = load('src/data/publicLectures/foundations').foundationArticles['lecture-yinyang-6'];
assert.match(yinYangSixPublic.lead, /陰陽が同じ量になるという意味ではありません/);
assert.match(yinYangSixPublic.sections[0].paragraphs[0], /どちらが目立つかだけでは、両側の不足は分かりません/);
const yinYangSixRevision = load('src/data/publicLectures/revisions/basics').basicRevisions['yin-yang-changes'].copy['lecture-yinyang-6'];
assert.match(yinYangSixRevision[1], /相対的に陽が目立つ.*陽の過剰と陰の不足を区別/);
const lifeTwo = lectures.find(lecture => lecture.id === 'lecture-lifedynamics-2');
const lifeTwoRefs = resolveArticleReferences(lifeTwo.references, lifeTwo.contentMarkdown);
const lifeTwoWho = lifeTwoRefs.find(ref => ref.id === 'life-2-who-essence-relations-2022');
assert.equal(lifeTwoWho.claimsStatus, 'source-checked');
assert.equal(lifeTwoWho.sourceCheckedAt, '2026-12-30');
assert.match(lifeTwoWho.note, /WGM2番号223–229.*番号260–261.*診断精度・治療効果の確認ではありません/);
assert.equal(lifeTwo.contentMarkdown.split('[^life-2-who-essence-relations-2022]').length - 1, 2);
const lifeTwoClassic = lifeTwoRefs.find(ref => ref.id === 'classic-lingshu-benshen-life2');
assert.equal(lifeTwoClassic.claimsStatus, 'source-checked');
assert.match(lifeTwoClassic.note, /底本・異本・訳文全体の精査は未完了/);
assert.equal(lifeTwo.contentMarkdown.split('[^classic-lingshu-benshen-life2]').length - 1, 1);
for (const pair of ['心 | 脈 | 神', '肝 | 血 | 魂', '脾 | 営 | 意', '肺 | 気 | 魄', '腎 | 精 | 志']) {
  assert(lifeTwo.contentMarkdown.includes(pair), pair);
}
assert.match(lifeTwo.contentMarkdown, /親から受け継いだものとして説明され/);
assert.match(lifeTwo.contentMarkdown, /生まれた後の臓腑の気化を通じて得られる養い/);
assert.match(lifeTwo.contentMarkdown, /精気と血はいずれも飲食の精微に由来し、互いを生じる/);
assert.match(lifeTwo.contentMarkdown, /血と津液も飲食の精微に由来し、互いを生じる/);
assert.doesNotMatch(lifeTwo.contentMarkdown, /全人格を形成|幻覚様感覚|エネルギー\n|生命の階層発生/);
const lifeTwoPublic = load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-lifedynamics-2'];
assert.match(lifeTwoPublic.sections[1].paragraphs[0], /心に神、肝に魂、脾に意、肺に魄、腎に志.*精神機能が各臓器に局在するという意味ではありません/);
assert.match(lifeTwoPublic.sections[2].paragraphs[1], /精と神を時間の長さで定義するわけではありません/);
assert.ok(lifeTwoPublic.links.some(link => link.href === lifeTwoClassic.url));
const lifeTwoRevision = load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['body-functions'].copy['lecture-lifedynamics-2'];
assert.match(lifeTwoRevision[0], /親から受け継ぐ.*生まれた後の臓腑の気化/);
assert.match(lifeTwoRevision[1], /心の神・肝の魂・脾の意・肺の魄・腎の志.*局在するという意味ではありません/);
const lifeThree = lectures.find(lecture => lecture.id === 'lecture-lifedynamics-3');
const lifeThreeRefs = resolveArticleReferences(lifeThree.references, lifeThree.contentMarkdown);
const lifeThreeWho = lifeThreeRefs.find(ref => ref.id === 'life-3-who-terminology-scope-2022');
assert.equal(lifeThreeWho.claimsStatus, 'source-checked');
assert.equal(lifeThreeWho.sourceCheckedAt, '2026-12-30');
assert.match(lifeThreeWho.note, /番号92–93.*番号116・118.*番号191–194.*番号236.*診断精度・治療効果の確認ではありません/);
assert.equal(lifeThree.contentMarkdown.split('[^life-3-who-terminology-scope-2022]').length - 1, 2);
assert.equal(lifeThree.contentMarkdown.split('[^life-3-classic-lingshu-xieke]').length - 1, 2);
assert.equal(lifeThree.contentMarkdown.split('[^life-3-classic-suwen-wucang]').length - 1, 1);
assert.match(lifeThree.contentMarkdown, /昇清には臓器の位置を保つという伝統的な説明も含まれる/);
assert.match(lifeThree.contentMarkdown, /小腸の栄養吸収や実際の脾臓の機能を説明するものではありません/);
assert.doesNotMatch(lifeThree.contentMarkdown, /力強く吸い上げる|エネルギーを届ける|エネルギーに変わる|呼吸運動を力強く/);
const lifeThreePublic = load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-lifedynamics-3'];
assert.match(lifeThreePublic.sections[0].paragraphs[0], /胃の降濁.*下へ送る働き.*脾の昇清.*上へ養いを配る働き.*脾臓や小腸、酸素の現代医学的な役割と同じではありません/);
assert.match(lifeThreePublic.sections[2].paragraphs[0], /宗気の不足を確認したことにはなりません/);
assert.ok(lifeThreePublic.links.some(link => link.href === lifeThreeWho.url));
const lifeThreeRevision = load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['body-functions'].copy['lecture-lifedynamics-3'];
assert.match(lifeThreeRevision[0], /胃の降濁を下へ送る働き.*脾の昇清を上へ養いを配る働き/);
assert.match(lifeThreeRevision[1], /宗気は酸素や栄養素、ATPの別名ではありません/);
const lifeFour = lectures.find(lecture => lecture.id === 'lecture-lifedynamics-4');
const lifeFourRefs = resolveArticleReferences(lifeFour.references, lifeFour.contentMarkdown);
const lifeFourWho = lifeFourRefs.find(ref => ref.id === 'life-4-who-terminology-scope-2022');
const lifeFourYingwei = lifeFourRefs.find(ref => ref.id === 'life-4-lingshu-yingwei');
const lifeFourBencang = lifeFourRefs.find(ref => ref.id === 'life-4-lingshu-bencang');
for (const ref of [lifeFourWho, lifeFourYingwei, lifeFourBencang]) assert.equal(ref.claimsStatus, 'source-checked');
assert.match(lifeFourWho.note, /番号237・239・240・241/);
assert.match(lifeFourYingwei.note, /清濁の対比、中焦と血の生成/);
assert.match(lifeFour.contentMarkdown, /血の生成との関係（化生血液）.*赤血球などの形成過程の定義ではない。\[\^life-4-lingshu-yingwei\]/);
assert.match(lifeFour.contentMarkdown, /司開闔.*神経による発汗調節の機序とは区別する。\[\^life-4-lingshu-bencang\]/);
assert.match(lifeFour.contentMarkdown, /清濁は優劣や老廃物を意味せず.*深部と表層に厳密に分割したものではありません/);
assert.doesNotMatch(lifeFour.contentMarkdown, /最前線シールド|血液の母体|支配する領域|営気が凍る/);
const lifeFourPublic = load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-lifedynamics-4'];
assert.match(lifeFourPublic.sections[0].paragraphs[0], /営は陰、衛は陽と対比.*優劣や老廃物を示さず/);
assert.ok(lifeFourPublic.links.some(link => link.href === lifeFourWho.url));
assert.ok(lifeFourPublic.links.some(link => link.href === 'https://ctext.org/text.pl?if=gb&node=81225&show=parallel'));
const lifeFourRevision = load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['body-functions'].copy['lecture-lifedynamics-4'];
assert.match(lifeFourRevision[0], /営を陰、衛を陽と対比.*深部と表層を解剖学的に分割する意味ではありません/);
const lifeFive = lectures.find(lecture => lecture.id === 'lecture-lifedynamics-5');
const lifeFiveRefs = resolveArticleReferences(lifeFive.references, lifeFive.contentMarkdown);
const lifeFiveWho = lifeFiveRefs.find(ref => ref.id === 'life-5-who-terminology-scope-2022');
const lifeFiveClassic = lifeFiveRefs.find(ref => ref.id === 'life-5-nanjing31');
assert.equal(lifeFiveWho.claimsStatus, 'source-checked');
assert.match(lifeFiveWho.note, /番号206–207.*番号208–210.*番号211–213/);
assert.equal(lifeFiveClassic.claimsStatus, 'source-checked');
assert.equal(lifeFiveClassic.sourceCheckedAt, '2026-12-30');
assert.match(lifeFive.contentMarkdown, /気と水液の通路、気化に関わる腑として説明/);
assert.match(lifeFive.contentMarkdown, /『難経』三十一難では、上焦を胃の上口、中焦を胃の中脘、下焦を膀胱の上口.*同一の解剖学的境界を指すものではありません/);
assert.equal(lifeFive.contentMarkdown.split('[^life-5-nanjing31]').length - 1, 1);
assert.doesNotMatch(lifeFive.contentMarkdown, /スプリンクラー|バイオリアクター|下水処理場|水液代謝の幹線道路/);
const lifeFivePublic = load('src/data/publicLectures/functionAndPatterns').functionAndPatternsArticles['lecture-lifedynamics-5'];
assert.match(lifeFivePublic.sections[3].paragraphs[1], /『難経』三十一難.*胃の上口.*胃の中脘.*膀胱の上口.*同一の組織の境界/);
assert.ok(lifeFivePublic.links.some(link => link.href === lifeFiveClassic.url));
assert.ok(lifeFivePublic.links.some(link => link.href === lifeFiveWho.url));
const lifeFiveRevision = load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['triple-burner-and-movement'].copy['lecture-lifedynamics-5'];
assert.match(lifeFiveRevision[1], /横隔膜と臍.*解剖学的な境界ではありません/);
const final = lectures.find(lecture => lecture.id === 'lecture-practice-12');
assert(final.contentMarkdown.includes('自分で振り返る6つの観点'));
assert(final.contentMarkdown.includes('記述課題を自動採点したり、6つの能力を認定したりするものではありません'));
assert(!final.contentMarkdown.includes('以下の6つの能力が総合的に評価されます'));
assert(final.keyPoints.some(point => point.includes('受講済みの記録') && point.includes('自動採点')));
console.log(`Passed: 14 acquired-PDF reference scopes and the LI4 surface location are dated and bounded; procedure review remains pending; all 94 lectures render sources and scope, ${references} references have provenance labels, 14 legacy references remain explicitly unverified, and final-lesson claims match actual assessment.`);
