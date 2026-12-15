/* eslint-disable @typescript-eslint/no-require-imports -- Build-time public guide generation. */
const fs = require('node:fs');
const path = require('node:path');
const { createDataLoader } = require('./data-loader.cjs');
const root = path.resolve(__dirname, '..');

// The concise guide lists the latest three. The expanded guide keeps the same
// opening and adds older archive entries without repeating the current ones.
const latestCount = 3;
const shortPath = path.join(root, 'public/llms.txt');
const readShortGuide = () => fs.readFileSync(shortPath, 'utf8').replace(/\r\n/g, '\n');
function researchLink(article) {
  return `- [${article.title}](https://www.haritaro.jp/research/${article.slug}): ${article.summary} [原著抄録](https://pubmed.ncbi.nlm.nih.gov/${article.pmid}/)（抄録確認 ${article.abstractCheckedAt}）`;
}
function generateShortGuide(load = createDataLoader()) {
  const { RESEARCH_DESCRIPTION, getResearchArticlesNewestFirst } = load('src/data/researchData');
  const source = readShortGuide();
  const archive = /## 研究アーカイブの新着\n[\s\S]*?(?=\n## )/;
  if (!archive.test(source)) throw new Error('Missing research archive section in llms.txt');
  const lines = [
    '## 研究アーカイブの新着',
    `- [研究アーカイブ](https://www.haritaro.jp/research): ${RESEARCH_DESCRIPTION}`,
    ...getResearchArticlesNewestFirst().slice(0, latestCount).map(researchLink),
    '',
  ];
  return source.replace(archive, () => lines.join('\n'));
}

function generateFullGuide() {
  const load = createDataLoader();
  const { ACUPOINTS_MASTER } = load('src/data/tsubo/acupointsMaster');
  const { EXTRA_POINTS } = load('src/data/tsubo/extraPoints');
  const { SYMPTOMS } = load('src/data/symptomData');
  const { PUBLIC_SYMPTOM_CONTENT } = load('src/data/publicSymptoms');
  const { ACUPUNCTURE_RESEARCH_ARTICLES } = load('src/data/acupunctureResearch/index');
  const { acupunctureResearchHref } = load('src/config/acupunctureLearning');
  const { getLectureIndexGroups } = load('src/data/publicLectures/readingUnits');
  const { TRADITIONAL_SYMPTOMS } = load('src/data/tsubo/atlas/traditionalSymptomIndex');
  const { CLINICAL_COMPLAINTS } = load('src/data/clinicalWorkflow');
  const { CLINICAL_CASES } = load('src/data/clinicalCasesData');
  const { DIAGNOSIS_RESULTS } = load('src/data/diagnosisData');
  const { YOSEI_GUIDES } = load('src/data/yoseiGuides');
  const { KIKEI_VESSELS } = load('src/data/kikeiData');
  // The short guide's optional section links here. Keep the shared guidance without a self-link.
  const shortGuide = generateShortGuide(load).split('\n## Optional\n', 1)[0].trimEnd();
  const olderArticles = load('src/data/researchData').getResearchArticlesNewestFirst().slice(latestCount);
  const lines = [shortGuide, '', '## 公開ページの追加索引', '',
    '以下は上記の案内とサイトの公開データから生成した索引です。経穴名や症状との関連は治療効果・個人への適応を示すものではありません。確認範囲と出典はリンク先で確認してください。', '',
    '### テーマ別の読み物と演習'];
  for (const group of getLectureIndexGroups()) {
    lines.push('', `#### ${group.label}`);
    for (const lecture of group.entries) lines.push(`- [${lecture.title}](https://www.haritaro.jp${lecture.href})`);
  }
  if (olderArticles.length) lines.push('', '### 研究アーカイブの過去の記事', ...olderArticles.map(researchLink));
  lines.push('', '### 鍼灸の研究解説');
  for (const article of ACUPUNCTURE_RESEARCH_ARTICLES) {
    lines.push(`- [${article.title}](https://www.haritaro.jp${acupunctureResearchHref(article.slug)}): ${article.description}`);
  }
  lines.push('', '### 症状別の学習ガイド');
  for (const symptom of SYMPTOMS) lines.push(`- [${symptom.title}](https://www.haritaro.jp/symptoms/${symptom.id}): ${PUBLIC_SYMPTOM_CONTENT[symptom.id]?.summary ?? symptom.summary}`);
  lines.push('', '### 気血水の結果別養生ガイド', '', '伝統的な分類を学ぶための教材です。');
  for (const { slug, type } of YOSEI_GUIDES) {
    lines.push(`- [${DIAGNOSIS_RESULTS[type].name}の養生](https://www.haritaro.jp/diagnosis/guide/${slug})`);
  }
  lines.push('', '### 経脈別の経穴索引', '',
    '位置・伝統的な主治・注意事項を分けて学ぶための索引です。刺入深度・角度・灸量・針路の指示は含みません。');
  const meridians = new Map();
  for (const point of ACUPOINTS_MASTER) {
    if (!meridians.has(point.meridianId)) meridians.set(point.meridianId, []);
    meridians.get(point.meridianId).push(point);
  }
  for (const points of meridians.values()) {
    lines.push('', `#### ${points[0].meridian}（${points.length}穴）`);
    for (const point of points) lines.push(`- [${point.name}（${point.code}）](https://www.haritaro.jp/tsubo/${point.codeLower})`);
  }
  lines.push('', '### 奇穴の個別ページ');
  for (const point of EXTRA_POINTS) lines.push(`- [${point.name}（${point.code}）](https://www.haritaro.jp${point.href})`);
  lines.push('', '### 症状別に伝統資料でツボを探す索引', '',
    '伝統資料にその症状への記載があるツボの一覧です。治療効果や個人への適応を示すものではありません。');
  for (const symptom of TRADITIONAL_SYMPTOMS) lines.push(`- [「${symptom.label}」の記載があるツボ](https://www.haritaro.jp${symptom.href})`);
  lines.push('', '### 臨床演習の主訴別ガイド');
  for (const complaint of CLINICAL_COMPLAINTS) lines.push(`- [${complaint.title}の問診・再評価](https://www.haritaro.jp/clinical/symptoms/${complaint.slug}): ${complaint.summary}`);
  lines.push('', '### 模擬症例の詳細');
  for (const clinicalCase of CLINICAL_CASES) lines.push(`- [${clinicalCase.title}](https://www.haritaro.jp/cases/${clinicalCase.id})`);
  lines.push('', '### 奇経八脈');
  for (const vessel of KIKEI_VESSELS) lines.push(`- [${vessel.name}（${vessel.reading}）](https://www.haritaro.jp/kikei/${vessel.slug})`);
  return lines.join('\n') + '\n';
}

if (require.main === module) {
  const target = path.join(root, 'public/llms-full.txt');
  const short = generateShortGuide();
  const generated = generateFullGuide();
  if (process.argv.includes('--check')) {
    if (short !== readShortGuide() || fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== generated) {
      console.error('llms.txt or llms-full.txt is stale. Run npm run generate:llms.');
      process.exitCode = 1;
    } else console.log('Passed: AI guide matches the canonical guide and public route data.');
  } else {
    fs.writeFileSync(shortPath, short, 'utf8');
    fs.writeFileSync(target, generated, 'utf8');
    console.log('Generated llms.txt and llms-full.txt from the canonical guide and public catalogs.');
  }
}
module.exports = { generateShortGuide, generateFullGuide };
