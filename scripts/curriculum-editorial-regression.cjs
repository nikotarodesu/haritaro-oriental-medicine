/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const { createDataLoader } = require('./data-loader.cjs');
const load = createDataLoader();
const { CURRICULUM_DATA, CURRICULUM_CHAPTERS_META } = load('src/data/curriculumData');
const { CURRICULUM_QUIZZES } = load('src/data/curriculumQuizzes');
const { parseMarkdownBlocks } = load('src/utils/markdownParser');
const { getPublicLectureArticle, getPublicLectureGroups, publicLectureText } = load('src/data/publicLectures/index');
const lectures = CURRICULUM_DATA.flatMap(stage => stage.lectures);
const byId = new Map(lectures.map(lecture => [lecture.id, lecture]));
const publicIds = getPublicLectureGroups().flatMap(group => group.entries.map(article => article.id));
assert.deepEqual([...publicIds].sort(), Array.from(lectures.filter(lecture => lecture.isPublished), lecture => lecture.id).sort());
assert.equal(getPublicLectureGroups('reading').reduce((count, group) => count + group.entries.length, 0), 72);
assert.equal(getPublicLectureGroups('dictionary').reduce((count, group) => count + group.entries.length, 0), 2);
assert.equal(getPublicLectureGroups('practice').reduce((count, group) => count + group.entries.length, 0), 20);
const distinctTitles = new Set();
for (const id of publicIds) {
  const article = getPublicLectureArticle(id);
  assert(article.title && article.description && article.lead, `${id}: searchable attributes`);
  assert(!distinctTitles.has(article.title), `${id}: distinct article title`);
  distinctTitles.add(article.title);
  assert(article.sections.length >= 2 && article.sections.every(section => section.heading && section.paragraphs.every(Boolean)), `${id}: authored sections`);
  assert(publicLectureText(article).length >= 330, `${id}: substantive reading`);
  assert(byId.get(id).references?.length, `${id}: original references retained`);
}
const chapters = new Map(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [id, chapter.chapterNumber])));
let links = 0;
for (const lecture of lectures) {
  const blocks = parseMarkdownBlocks(lecture.contentMarkdown);
  assert(blocks.some(block => block.type === 'h2'), `${lecture.id}: structured lesson`);
  const questions = CURRICULUM_QUIZZES[lecture.id].questions;
  assert.equal(new Set(questions.map(q => q.question.trim())).size, 3, `${lecture.id}: distinct prompts`);
  assert(new Set(questions.map(q => q.options[q.correctIndex])).size > 1, `${lecture.id}: not three identical correct answers`);
  for (const [, label, id] of lecture.contentMarkdown.matchAll(/\[([^\]]+)\]\(\/curriculum\/(lecture-[a-z0-9-]+)(?:[?#][^)]*)?\)/g)) {
    assert(byId.has(id), `${lecture.id}: target ${id}`);
    const number = label.match(/第(\d+)章/);
    if (number) assert.equal(Number(number[1]), chapters.get(id), `${lecture.id}: chapter label ${label}`);
    links++;
  }
}
const body = id => byId.get(`lecture-${id}`).contentMarkdown;
// Emergency abdominal symptoms must not be relegated to routine consultation.
const diagnosisTwo = byId.get('lecture-diagnosis-2');
const urgentSection = diagnosisTwo.contentMarkdown.split('## すぐに119番に連絡する症状')[1].split('## ')[0];
assert.match(urgentSection, /激しい腹痛.*吐血・血便・真っ黒な便.*119番/);
const publicSafety = getPublicLectureArticle('lecture-diagnosis-2');
const publicUrgent = publicSafety.sections.find(s => s.heading.includes('119番'));
assert.match(publicUrgent.paragraphs.join(' '), /激しい腹痛.*吐血・血便・真っ黒な便.*119番/);
assert.match(publicLectureText(publicSafety), /尿や便が出にくい・漏れる.*性機能.*(?:感覚低下|しびれ).*直ちに医療機関/);
assert.match(publicLectureText(publicSafety), /119番.*救急であることと来てほしい場所/);
for (const ref of ['diagnosis-safety-japan-mhlw', 'nice-ng127-cauda-equina-referral', 'nice-ng156-aaa-assessment']) {
  assert(diagnosisTwo.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}


// Pain severity is a patient report, not a proxy for diagnosis or urgent triage.
const diagnosisThree = byId.get('lecture-diagnosis-3');
assert.match(diagnosisThree.contentMarkdown, /0（痛みなし）～10（想像できる最大の痛み）.*評価尺度（NRS）/);
assert.match(diagnosisThree.contentMarkdown, /未確認と記録し、0とは扱いません/);
assert.match(diagnosisThree.contentMarkdown, /数字だけで原因・証・緊急性は決まりません/);
const publicTimeline = publicLectureText(getPublicLectureArticle('lecture-diagnosis-3'));
assert.match(publicTimeline, /0（痛みなし）～10（想像できる最大の痛み）/);
assert.match(publicTimeline, /救急を要する症状では、記録より119番への連絡を優先/);
for (const ref of ['va-pain-scale-self-assessment', 'nice-ng193-person-centred-pain-assessment']) {
  assert(diagnosisThree.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Interview safety: include medicine categories beyond prescriptions and record known reactions.
const diagnosisFour = byId.get('lecture-diagnosis-4');
const publicInterview = publicLectureText(getPublicLectureArticle('lecture-diagnosis-4'));
for (const text of [diagnosisFour.contentMarkdown, publicInterview]) {
  assert.match(text, /処方薬.*市販薬.*漢方薬.*サプリメント/);
  assert.match(text, /アレルギー.*(体調変化|使用後に起きた症状)/);
  assert.match(text, /要点を本人に返し/);
}
for (const ref of ['nice-cg138-patient-communication', 'mhlw-medicine-record-safety']) {
  assert(diagnosisFour.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Observation safety remains visible in the public short version and the full lesson.
const diagnosisFive = byId.get("lecture-diagnosis-5");
for (const text of [diagnosisFive.contentMarkdown, publicLectureText(getPublicLectureArticle("lecture-diagnosis-5"))]) {
  assert.match(text, /急な?に?息苦しく?さ?な?っ?た?.*呼吸困難.*119番への連絡を優先/);
}
assert(diagnosisFive.references.some(r => typeof r !== "string" && r.id === "diagnosis-observation-emergency-mhlw" && r.claimsStatus === "source-checked"));

// Palpation safety: sudden or persistent severe abdominal pain takes priority over further observation.
const diagnosisSix = byId.get("lecture-diagnosis-6");
for (const body of [diagnosisSix.contentMarkdown, publicLectureText(getPublicLectureArticle("lecture-diagnosis-6"))]) {
  assert.match(body, /腹痛が急に激しくなった場合.*激しい痛みが続く場合.*119番への連絡を優先/);
}
assert(diagnosisSix.references.some(r => typeof r !== "string" && r.id === "diagnosis-palpation-emergency-mhlw" && r.claimsStatus === "source-checked"));

// WHO #944–945: the eight-principles diagrams should not reduce excess to generic stagnation or force a binary choice.
const diagnosisSeven = byId.get('lecture-diagnosis-7');
const diagnosisSevenPublic = publicLectureText(getPublicLectureArticle('lecture-diagnosis-7'));
const diagnosisAxes = load('src/data/publicLectures/diagrams/applied').assessmentAxesDiagram;
const diagnosisOrder = load('src/data/publicLectures/diagrams/supporting').supportingLectureDiagrams['lecture-diagnosis-7'].find(diagram => diagram.anchor === 'assessment-axes-order');
assert.match(diagnosisSeven.contentMarkdown, /虚実夾雑.*正気の不足と邪気が盛んな状態が併存/);
assert.match(diagnosisSevenPublic, /正気の不足と邪気が盛んな状態が併存.*虚実夾雑/);
assert.match(JSON.stringify(diagnosisAxes), /正気の不足.*邪気が盛んな状態/);
assert.match(JSON.stringify(diagnosisOrder), /正気の不足と邪気の強さ.*併存や不明/);
assert.match(JSON.stringify(diagnosisOrder), /寒・熱の特徴.*混在や不明/);
assert.match(CURRICULUM_QUIZZES['lecture-diagnosis-7'].questions[0].explanation, /正気の不足と邪気の強さ.*併存もあり得ます/);
assert(diagnosisSeven.references.some(r => typeof r !== 'string' && r.id === 'diagnosis-deficiency-excess-who-2022' && r.claimsStatus === 'source-checked'));

// Diagnosis 8: preserve reported observations, not diagnoses assigned by time of day.
const diagnosisEight = byId.get('lecture-diagnosis-8');
const diagnosisEightPublic = publicLectureText(getPublicLectureArticle('lecture-diagnosis-8'));
assert.match(diagnosisEightPublic, /朝の疲労と夕方の腹部の張り.*朝だけ気虚、夕方だけ気滞と確定したわけではありません/);
assert.match(diagnosisEightPublic, /気陥.*昇挙・保持/);
assert.match(diagnosisEight.contentMarkdown, /気陥.*昇挙・保持/);
assert.match(JSON.stringify(load('src/data/curriculumStudyDiagrams').CURRICULUM_STUDY_DIAGRAMS['diagnosis-qi-patterns-cluster']), /気陥.*昇挙・保持/);
assert.match(CURRICULUM_QUIZZES['lecture-diagnosis-8'].questions[0].explanation, /候補を検討する情報.*それだけで津液の状態を確定するわけではありません/);
assert(diagnosisEight.references.some(r => typeof r !== 'string' && r.id === 'diagnosis-qi-blood-who-2022' && r.claimsStatus === 'source-checked'));

// Diagnosis 9: use both location and context, and distinguish WHO terminology from headache diagnosis.
const diagnosisNine = byId.get('lecture-diagnosis-9');
const diagnosisNinePublic = publicLectureText(getPublicLectureArticle('lecture-diagnosis-9'));
assert.match(diagnosisNinePublic, /場所と場面は、どちらか一方だけに振り分けません/);
assert.match(diagnosisNinePublic, /痛み方・持続時間・他の症状/);
assert.match(diagnosisNine.contentMarkdown, /前額・眼窩上部は陽明.*両側のこめかみは少陽.*後頭部へ広がる痛みは太陽/);
assert.match(diagnosisNine.contentMarkdown, /片頭痛でも片側・両側のどちらの場合もあります/);
assert.match(CURRICULUM_QUIZZES['lecture-diagnosis-9'].questions[0].explanation, /この対応だけから決めるものではありません/);
for (const ref of ['diagnosis-headache-location-who-2022', 'nice-cg150-headache-features']) {
  assert(diagnosisNine.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Diagnosis 10: observation conditions and recall-based bias, not proof of a diagnosis.
const diagnosisTen = byId.get('lecture-diagnosis-10');
const diagnosisTenPublic = publicLectureText(getPublicLectureArticle('lecture-diagnosis-10'));
assert.match(diagnosisTenPublic, /観察の一致だけで証や医学的な原因が確定するわけではありません/);
assert.match(diagnosisTen.contentMarkdown, /舌を出した長さや撮影角度/);
assert.match(diagnosisTen.contentMarkdown, /思い出しやすい例をもとに、起こりやすさを見積もる/);
assert.match(CURRICULUM_QUIZZES['lecture-diagnosis-10'].questions[0].explanation, /思い出しやすい例をもとに起こりやすさを見積もる/);
for (const ref of ['diagnosis-tongue-observation-lo-2012', 'diagnosis-availability-tversky-kahneman-1973']) {
  assert(diagnosisTen.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Treatment 1: the lesson, figure and quiz all distinguish activity and participation.
const treatmentOne = byId.get('lecture-treatment-1');
const treatmentOnePublic = publicLectureText(getPublicLectureArticle('lecture-treatment-1'));
assert.match(treatmentOne.contentMarkdown, /活動は課題・行為の実行、参加は生活場面への関わり/);
assert.match(treatmentOne.contentMarkdown, /達成の順序やICFの正式な分類ではありません/);
assert.match(treatmentOnePublic, /参加したい生活場面/);
assert.match(treatmentOnePublic, /鍼灸を追加しない選択/);
assert.match(JSON.stringify(load('src/data/curriculumStudyDiagrams').CURRICULUM_STUDY_DIAGRAMS['treatment-three-tier-goals']), /参加・大切な生活場面/);
assert.equal(CURRICULUM_QUIZZES['lecture-treatment-1'].questions[2].correctIndex, 2);
assert.equal(CURRICULUM_QUIZZES['lecture-treatment-1'].questions[2].options[2], '苦痛軽減・活動・参加');
for (const ref of ['treatment-activity-participation-who-icf', 'treatment-shared-decisions-nice-ng197']) {
  assert(treatmentOne.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Treatment 2: a tentative pattern does not establish a cause or force intervention.
const treatmentTwo = byId.get('lecture-treatment-2');
const treatmentTwoPublic = publicLectureText(getPublicLectureArticle('lecture-treatment-2'));
assert.match(treatmentTwo.contentMarkdown, /追加情報があれば前の問いに戻ります/);
assert.match(treatmentTwo.contentMarkdown, /処方と本人の同意/);
assert.match(treatmentTwoPublic, /証や医学的な原因が決まるわけではありません/);
assert.match(treatmentTwoPublic, /体重減少を伴う場合/);
assert.match(treatmentTwoPublic, /悪化した場合は見立てや安全性を再確認/);
for (const ref of ['treatment-planning-records-who-2020', 'treatment-gas-causes-niddk']) {
  assert(treatmentTwo.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Treatment 3: historical terminology is not a physical temperature instruction.
const treatmentThree = byId.get('lecture-treatment-3');
const treatmentThreePublic = publicLectureText(getPublicLectureArticle('lecture-treatment-3'));
assert.match(treatmentThree.contentMarkdown, /熱因寒用・寒因熱用という表記/);
assert.match(treatmentThree.contentMarkdown, /古典の表記と現代用語を同じ引用として扱わず/);
assert.match(treatmentThreePublic, /身体を直接加温・冷却する指示では/);
for (const ref of ['treatment-regular-reverse-suwen-74', 'treatment-regular-reverse-twcmig']) {
  assert(treatmentThree.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}

// Treatment 5: all five purposes are visible, and the categories overlap.
const treatmentFive = byId.get('lecture-treatment-5');
const treatmentFivePublic = publicLectureText(getPublicLectureArticle('lecture-treatment-5'));
assert.match(treatmentFive.contentMarkdown, /理気法（2359）.*理気行滞（2360）.*行気降逆（2366）/);
assert.match(treatmentFive.contentMarkdown, /脾気虚の伝統的な説明にも食後の張りと疲れ/);
assert.match(treatmentFive.contentMarkdown, /108人.*84人.*24人/);
assert.match(treatmentFive.contentMarkdown, /肯定的な感情.*状態不安・否定的感情の変化に有意差はなく/);
assert.match(treatmentFivePublic, /降逆も含みます/);
assert.match(treatmentFivePublic, /学習用の整理/);
const treatmentFiveFigure = load('src/data/curriculumStudyDiagrams').CURRICULUM_STUDY_DIAGRAMS['treatment-qi-methods-matrix'];
assert.equal(treatmentFiveFigure.items.length, 5);
assert.match(treatmentFiveFigure.caption, /排他的な分類ではありません/);
for (const ref of ['treatment-qi-methods-who-2022', 'treatment-breathing-physiology-nhlbi', 'treatment-breathing-balban-2023']) {
  assert(treatmentFive.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}
// Treatment 6: the basic therapeutic purposes can overlap and urgent symptoms take priority.
const treatmentSix = byId.get('lecture-treatment-6');
const treatmentSixPublic = publicLectureText(getPublicLectureArticle('lecture-treatment-6'));
assert.match(treatmentSix.contentMarkdown, /活血養血.*複数の観点/);
assert.match(treatmentSix.contentMarkdown, /潤燥化痰（2492）/);
assert.match(treatmentSix.contentMarkdown, /片脚の腫れ.*速やかに医療機関.*119/);
assert.match(treatmentSixPublic, /活血養血/);
assert.match(treatmentSixPublic, /片脚の腫れ.*119/);
for (const ref of ['treatment-blood-fluid-who-2022', 'treatment-fluid-oedema-nhs']) {
  assert(treatmentSix.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}
// Treatment 7: distinguish a traditional physiological state from a therapeutic method.
const treatmentSeven = byId.get('lecture-treatment-7');
const treatmentSevenPublic = publicLectureText(getPublicLectureArticle('lecture-treatment-7'));
assert.match(treatmentSeven.contentMarkdown, /水火既済は.*状態の説明.*交通心腎.*治法/);
assert.match(treatmentSeven.contentMarkdown, /2436番.*脾と肺の気を補う/);
assert.match(treatmentSeven.contentMarkdown, /マウス.*ST36.*ST25/);
assert.match(treatmentSeven.contentMarkdown, /人に用いる刺激量の指示でもありません/);
assert.match(treatmentSevenPublic, /水火既済は調和した状態、交通心腎は不調和に対し調和を図る治法/);
for (const ref of ['treatment-zangfu-relations-who-2022', 'treatment-zangfu-liu-2021']) {
  assert(treatmentSeven.references.some(r => typeof r !== 'string' && r.id === ref && r.claimsStatus === 'source-checked'), ref);
}
// Treatment 8: the source-specific wording of the four command points and overlapping selection perspectives.
const treatmentEight = byId.get('lecture-treatment-8');
const treatmentEightPublic = publicLectureText(getPublicLectureArticle('lecture-treatment-8'));
assert.match(treatmentEight.contentMarkdown, /頭項尋列缺.*頭と首の後ろ/);
assert.match(treatmentEight.contentMarkdown, /面口合谷收.*顔と口/);
assert.match(treatmentEight.contentMarkdown, /異なる観点.*両方の観点/);
assert.match(treatmentEightPublic, /面口合谷收/);
assert.match(treatmentEightPublic, /同じツボが二つの観点/);
assert(treatmentEight.references.some(r => typeof r !== 'string' && r.id === 'treatment-four-command-juying' && r.claimsStatus === 'source-checked'));
assert.match(body('treatment-10'), /今は変更しない選択/);
assert.match(body('treatment-10'), /本人が何を重視して選んだか、いつ見直すか/);
assert.match(body('treatment-10'), /予定より早い見直し/);
assert(!/病因特定のための/.test(body('treatment-10')));
// Guard contradictions between the cautious diagrams/quizzes and legacy body text.
const regressions = {
  'pathomechanism-1': /全く同一の概念区分|中焦が凍結|血流が詰まった|最終的結論|完璧な調和/,
  'pathomechanism-9': /伝染ハイウェイ|第4ドミノ|完全な現代科学的実体/,
  'pathomechanism-11': /激甚に悪化します|三流です|最先端の人工知能.*完全に同調/,
  'diagnosis-4': /瘢痕組織が経絡を断裂|因果関係を自ら捏造/,
  'diagnosis-5': /妄想日記|生体エネルギーの残存量/,
  'diagnosis-6': /完璧に一致|骨盤内の血行鬱滞.*決定的/,
  'diagnosis-7': /ショック死|平性（中性）のツボや方剤を選択/,
  'diagnosis-9': /現代科学によって証明されています|ネットワークを再起動/,
  'diagnosis-10': /真のサイン.*確定|医療事故・訴訟の最大の原因/,
  'diagnosis-11': /すべての所見が完璧に一致|平調（中立）な施術に留め/,
  'treatment-1': /東洋医学の独壇場/,
  'treatment-3': /副交感神経を優位にし|ブロック・リセット/,
  'treatment-6': /水毒.*だけを排泄し|スマートな制御技術|微小循環不全で詰まっている/,
  'treatment-10': /3〜5回施術しても|共通の敵/,
  'practice-2': /① 客観的事実|混沌とした/,
  'practice-6': /服薬頻度.*ゼロ|二度と同じ苦しみ/,
  'practice-9': /頭の重いヘルメット|温灸により/,
  'practice-11': /治療依存ビジネス|笑顔で杖を取り上げ/,
};
for (const [id, pattern] of Object.entries(regressions)) assert(!pattern.test(body(id)), `${id}: removed editorial/safety regression`);

// Check the shared-case handoff and actual examples, not just a promise of examples.
assert(body('practice-2').includes('本人の報告') && body('practice-2').includes('観察・測定した所見') && body('practice-2').includes('3回・2日') && body('practice-2').includes('受診を日誌の完成まで待つ指示ではありません'));
assert(body('practice-3').includes('受診前からの悪化と受診後の変化を分け') && body('practice-3').includes('1.1.1・1.3.2') && body('practice-3').includes('すぐに119番へ連絡する'));
assert(byId.get('lecture-practice-3').references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-headache-reassessment'));
assert(body('practice-4').includes('月経開始の2日前から3日後') && body('practice-4').includes('連続3周期中2周期以上') && body('practice-4').includes('少なくとも2周期分') && body('practice-4').includes('相談を遅らせたりする指示ではありません'));
assert(byId.get('lecture-practice-4').references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-menstrual-headache-diary'));
assert(body('practice-5').includes('### 候補の比較表') && body('practice-5').includes('次へ渡す暫定的な要約'));
assert(body('practice-6').includes('NRS 7/10') && body('practice-6').includes('約20分'));
assert(body('practice-7').includes('次講への設定') && body('practice-7').includes('具体的な経穴や手技の処方は固定せず'));
const practiceSeven = byId.get('lecture-practice-7');
const practiceSevenPublic = publicLectureText(getPublicLectureArticle('lecture-practice-7'));
for (const content of [practiceSeven.contentMarkdown, practiceSevenPublic]) {
  assert.match(content, /胸郭周囲の鍼では気胸の危険/);
  assert.match(content, /発表準備への支障、負担/);
}
assert(practiceSeven.references.some(ref => typeof ref !== 'string' && ref.id === 'jsam-acupuncture-safety-2025-pneumothorax' && ref.claimsStatus === 'source-checked'));
assert.match(CURRICULUM_QUIZZES['lecture-practice-7'].questions[1].explanation, /全日本鍼灸学会の鍼灸安全対策ガイドライン2025年版/);
assert(body('practice-8').includes('| S：本人の報告') && body('practice-8').includes('| P：計画'));
assert(body('practice-9').includes('| 7/10 | 3/10 |'));
assert(body('practice-10').includes('直前NRS 7、直後3') && body('practice-10').includes('約30分'));
assert(body('practice-11').includes('8週間後') && body('practice-11').includes('別の分岐'));
for (let number = 1; number < 12; number++) assert(body(`practice-${number}`).includes(`/curriculum/lecture-practice-${number + 1}`) || number === 7, `practice-${number}: explicit next-stage handoff`);
assert(byId.get('lecture-practice-8').references.some(ref => typeof ref !== 'string' && ref.id === 'maryland-acupuncture-soap-documentation'));
const practiceEight = byId.get('lecture-practice-8');
const practiceEightPublic = publicLectureText(getPublicLectureArticle('lecture-practice-8'));
for (const content of [practiceEight.contentMarkdown, practiceEightPublic]) {
  assert.match(content, /私の説明が伝わったか確認したいので/);
  assert.match(content, /ご自身の言葉/);
  assert.match(content, /発表前.*1週間後/);
  assert.match(content, /控えを希望に応じて共有/);
}
assert.match(CURRICULUM_QUIZZES['lecture-practice-8'].questions[1].explanation, /行き違いがあれば説明し直し/);
assert(practiceEight.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-ng197-shared-decision' && ref.note.includes('1.2.11、1.2.14–19')));

const practiceNine = byId.get('lecture-practice-9');
const practiceNinePublic = publicLectureText(getPublicLectureArticle('lecture-practice-9'));
for (const content of [practiceNine.contentMarkdown, practiceNinePublic]) {
  assert.match(content, /時刻・持続時間・強さ/);
  assert.match(content, /伴う症状、頭痛に使った薬/);
  assert.match(content, /急に激しい頭痛.*片側の手足に力が入らない.*急に話しにくくなった.*119番/);
  assert.match(content, /必要な受診|医療機関への相談/);
}
assert.match(CURRICULUM_QUIZZES['lecture-practice-9'].questions[0].explanation, /頭痛の時刻・持続時間・強さ、伴う症状、使った薬/);
assert(practiceNine.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-headache-diary' && ref.note.includes('診断・経過把握の補助')));
assert(practiceNine.references.some(ref => typeof ref !== 'string' && ref.id === 'mhlw-urgent-headache'));

const practiceTen = byId.get('lecture-practice-10');
const practiceTenPublic = publicLectureText(getPublicLectureArticle('lecture-practice-10'));
for (const content of [practiceTen.contentMarkdown, practiceTenPublic]) {
  assert.match(content, /本人が希望すれば、悪化がなくても早めに計画を見直せます/);
  assert.match(content, /これまでと大きく違う頭痛.*評価日を待たずに医療機関へ相談/);
  assert.match(content, /急に激しい頭痛.*片側の手足に力が入らない.*急に話しにくくなった.*119番/);
}
assert.match(CURRICULUM_QUIZZES['lecture-practice-10'].questions[2].explanation, /選んだ理由、評価日、相談先/);
assert(practiceTen.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-ng197-shared-decision' && ref.note.includes('早期の見直し')));
assert(practiceTen.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-headache-change' && ref.note.includes('1.3.2')));
assert(practiceTen.references.some(ref => typeof ref !== 'string' && ref.id === 'mhlw-urgent-headache'));

const practiceEleven = byId.get('lecture-practice-11');
const practiceElevenPublic = publicLectureText(getPublicLectureArticle('lecture-practice-11'));
for (const content of [practiceEleven.contentMarkdown, practiceElevenPublic]) {
  assert.match(content, /必要な診察・検査が済んでいるか、追加の評価が必要か/);
  assert.match(content, /終了の理由、残る症状、再相談の目安、相談先/);
  assert.match(content, /これまでと大きく違う頭痛.*医療機関へ相談/);
  assert.match(content, /突然の激しい頭痛.*片側の手足の急な脱力.*急に話しにくく.*119番/);
}
assert.match(CURRICULUM_QUIZZES['lecture-practice-11'].questions[2].explanation, /再相談の目安、相談先/);
assert(practiceEleven.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-ng197-shared-decision'));
assert(practiceEleven.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-headache-change'));
assert(practiceEleven.references.some(ref => typeof ref !== 'string' && ref.id === 'mhlw-urgent-headache'));

const practiceFinal = byId.get('lecture-practice-12');
const practiceFinalPublic = publicLectureText(getPublicLectureArticle('lecture-practice-12'));
for (const content of [practiceFinal.contentMarkdown, practiceFinalPublic]) {
  assert.match(content, /最後に出た時刻と持続時間/);
  assert.match(content, /症状を再現するために階段を上らせたり/);
  assert.match(content, /治まっていても安全とは限りません/);
  assert.match(content, /緊急性に応じた速やかな医療評価/);
  assert.match(content, /119番/);
}
const finalSafetyQuestion = CURRICULUM_QUIZZES['lecture-practice-12'].questions[1];
assert.equal(finalSafetyQuestion.correctIndex, 1);
assert.match(finalSafetyQuestion.options[1], /最後の発作時刻.*医療評価/);
assert.match(finalSafetyQuestion.explanation, /施術を保留.*119番/);
assert(practiceFinal.references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg95-recent-chest-pain'));
const lifeThree = byId.get('lecture-lifedynamics-3');
const lifeThreePublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-3'));
assert.doesNotMatch(lifeThree.contentMarkdown, /諸血の心に属する者は/);
assert.match(lifeThree.contentMarkdown, /霊枢.*邪客篇/);
assert.match(lifeThree.contentMarkdown, /栄養が巡る時間的な順序を列挙した記述ではありません/);
assert.match(lifeThreePublic, /呼吸・声・血の巡り/);
assert(lifeThree.references.some(ref => typeof ref !== 'string' && ref.id === 'life-3-classic-lingshu-xieke'));
assert(lifeThree.references.some(ref => typeof ref !== 'string' && ref.id === 'life-3-classic-suwen-wucang'));
const lifeFour = byId.get('lecture-lifedynamics-4');
const lifeFourPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-4'));
assert.doesNotMatch(lifeFour.contentMarkdown, /皮膚筋膜|熱を発するため|内臓を温め/);
assert.match(lifeFour.contentMarkdown, /営は休まず巡り五十で再び会し.*陰・陽をそれぞれ二十五度/);
assert.match(lifeFourPublic, /温かさという感覚だけから営衛の状態や体温、免疫の働きを判断しません/);
for (const id of ['life-4-lingshu-yingwei','life-4-lingshu-bencang','life-4-who-terminology-scope-2022']) {
  const ref = lifeFour.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeOne = byId.get('lecture-lifedynamics-1');
const lifeOnePublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-1'));
assert.match(lifeOne.contentMarkdown, /気機（きき）を気の動き、昇降出入をその四つの基本形式.*気化（きか）は、気の動きに伴うさまざまな変化.*\[\^life-1-who-qi-movement-2022\]/);
assert.doesNotMatch(lifeOne.contentMarkdown, /気血水/);
assert.match(lifeOnePublic, /気機.*昇降出入.*気化.*現代の代謝|気機.*昇降出入.*気化.*実際の代謝/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['body-functions'].copy['lecture-lifedynamics-1']), /気機は気の動き（昇降出入）、気化はその動きに伴うさまざまな変化.*現代の代謝反応や測定値とは区別/);
const lifeOneRef = lifeOne.references.find(r => typeof r !== 'string' && r.id === 'life-1-who-qi-movement-2022');
assert.equal(lifeOneRef?.claimsStatus, 'source-checked');
assert.match(lifeOneRef?.note || '', /PDF32、WGM2番号225–226・230–231.*PDF33、番号237・240・245/);
const lifeFive = byId.get('lecture-lifedynamics-5');
const lifeFivePublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-5'));
assert.doesNotMatch(lifeFive.contentMarkdown, /霧露|全身の水液は、すべて三焦|脂肪の膜（網膜/);
assert.match(lifeFive.contentMarkdown, /中焦.*脾・胃・肝・胆/);
assert.match(lifeFivePublic, /中焦（脾・胃・肝・胆）/);
for (const id of ['life-5-who-terminology-scope-2022','life-5-lingshu-yingwei','life-5-suwen-linglan','life-5-nanjing25','life-5-nanjing38','life-5-nanjing66']) {
  const ref = lifeFive.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeSix = byId.get('lecture-lifedynamics-6');
const lifeSixPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-6'));
assert.match(lifeSix.contentMarkdown, /胆を奇恒の腑に含め.*胃・大腸・小腸・三焦・膀胱/);
assert.match(lifeSixPublic, /六腑と奇恒の腑の両方/);
assert.match(lifeSixPublic, /解剖学的な臓器機能や病因を決めるものではありません/);
for (const id of ['life-6-who-terminology-scope-2022','life-6-suwen-wuzangbielun','life-6-lingshu-jingmai']) {
  const ref = lifeSix.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeSeven = byId.get('lecture-lifedynamics-7');
const lifeSevenPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-7'));
assert.match(lifeSeven.contentMarkdown, /故非出入、則無以生長壮老已。非升降、則無以生長化收藏/);
assert.doesNotMatch(lifeSeven.contentMarkdown, /分翔|全身の停滞を吹き飛ばす|熱暴走/);
assert.match(lifeSeven.contentMarkdown, /肝生於左、肺藏於右/);
assert.match(lifeSevenPublic, /周易輯聞.*実際|周易輯聞.*測定した熱や水分/);
for (const id of ['life-7-who-terminology-scope-2022','life-7-suwen-liuwei','life-7-suwen-cijin','life-7-zhouyi-jiwen']) {
  const ref = lifeSeven.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeEight = byId.get('lecture-lifedynamics-8');
const lifeEightPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-8'));
assert.match(lifeEight.contentMarkdown, /一昼夜に五十周し、昼に陽を二十五周、夜に陰を二十五周/);
assert.match(lifeEight.contentMarkdown, /陽氣盡則臥、陰氣盡則寤/);
assert.doesNotMatch(lifeEight.contentMarkdown, /充電を終えた|腠理（毛穴）|精気を深層（腎）へチャージ/);
assert.match(lifeEightPublic, /衛気の周数や古典の説明が正しいかを測定するものではありません/);
for (const id of ['life-8-who-terminology-scope-2022','life-8-lingshu-weiqixing','life-8-lingshu-kouwen','life-8-lingshu-dahuolun','life-8-lingshu-bencang','life-8-nhlbi-sleep-wake']) {
  const ref = lifeEight.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeNine = byId.get('lecture-lifedynamics-9');
const lifeNinePublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-9'));
assert.match(lifeNine.contentMarkdown, /春生、夏長、秋收、冬藏/);
assert.match(lifeNine.contentMarkdown, /長夏を日本の梅雨や四季の境目の土用に一対一で対応させることはできません/);
assert.match(lifeNinePublic, /梅雨や土用と一対一で対応する季節ではありません/);
for (const id of ['life-9-who-terminology-scope-2022','life-9-lingshu-four-times','life-9-suwen-seasonal-spirit','life-9-suwen-zangqi','life-9-suwen-taiyin-yangming','life-9-dopico-2015']) {
  const ref = lifeNine.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeTen = byId.get('lecture-lifedynamics-10');
const lifeTenPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-10'));
assert.match(lifeTen.contentMarkdown, /邪氣盛則實、精氣奪則虛/);
assert.match(lifeTen.contentMarkdown, /第2節：経過を記録する三つの観点/);
assert.match(lifeTenPublic, /記録だけで虚実や滞りを確定できるわけではありません/);
for (const id of ['life-10-who-terminology-scope-2022','life-10-suwen-cifa','life-10-suwen-tongping','life-10-mcewen-1998']) {
  const ref = lifeTen.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeEleven = byId.get('lecture-lifedynamics-11');
const lifeElevenPublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-11'));
assert.match(lifeEleven.contentMarkdown, /脾の統血は、血を脈内に保つ働き/);
assert.match(lifeEleven.contentMarkdown, /凡此十二官者、不得相失也/);
assert.match(lifeEleven.contentMarkdown, /第2節：津液に関わる複数の役割/);
assert.match(lifeElevenPublic, /症状|むくみ/);
for (const id of ['life-11-who-terminology-scope-2022','life-11-suwen-jingmai','life-11-suwen-linglan','life-11-barabasi-2011']) {
  const ref = lifeEleven.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
}
const lifeTwelve = byId.get('lecture-lifedynamics-12');
const lifeTwelvePublic = publicLectureText(getPublicLectureArticle('lecture-lifedynamics-12'));
assert.match(lifeTwelve.contentMarkdown, /飲水を胃・脾・肺・膀胱/);
assert.match(lifeTwelve.contentMarkdown, /小腸は栄養素の大部分/);
assert.match(lifeTwelvePublic, /食物や水が実際に胃から脾臓・肺へ移る経路ではなく/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-lifedynamics-12'].questions, q => q.correctIndex), [2,0,2]);
for (const id of ['life-12-suwen-jingmai','life-12-niddk-digestion']) {
  assert.equal(lifeTwelve.references.find(r => typeof r !== 'string' && r.id === id)?.claimsStatus, 'source-checked', id);
}
const wuxingOne = byId.get('lecture-wuxing-1');
const wuxingOnePublic = publicLectureText(getPublicLectureArticle('lecture-wuxing-1'));
assert.match(wuxingOne.contentMarkdown, /洪範では、水・火・木・金・土の順/);
assert.match(wuxingOne.contentMarkdown, /相生の順を覚えるため/);
assert.match(wuxingOnePublic, /洪範(?:では|は)水・火・木・金・土の順/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-1'].questions, q => q.correctIndex), [2,0,0]);
for (const id of ['wuxing-1-shangshu-hongfan','who-wuxing-terms-2022']) {
  const ref = wuxingOne.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
  assert.equal(ref?.sourceCheckedAt, '2026-12-28', id);
}
const wuxingTwo = byId.get('lecture-wuxing-2');
const wuxingTwoPublic = publicLectureText(getPublicLectureArticle('lecture-wuxing-2'));
assert.match(wuxingTwo.contentMarkdown, /曲がる・まっすぐになる/);
assert.match(wuxingTwo.contentMarkdown, /清粛・下降は、従革の字義そのものではなく/);
assert.match(wuxingTwoPublic, /洪範/);
assert.match(wuxingTwoPublic, /まっすぐになったり/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-2'].questions, q => q.correctIndex), [2, 2, 1]);
for (const id of ['wuxing-2-shangshu-hongfan', 'who-wuxing-terms-2022']) {
  const ref = wuxingTwo.references.find(r => typeof r !== 'string' && r.id === id);
  assert.equal(ref?.claimsStatus, 'source-checked', id);
  assert.equal(ref?.sourceCheckedAt, '2026-12-28', id);
}
const wuxingThree = byId.get('lecture-wuxing-3');
const wuxingThreePublic = publicLectureText(getPublicLectureArticle('lecture-wuxing-3'));
assert.match(wuxingThree.contentMarkdown, /相剋は正常な関係/);
assert.match(wuxingThreePublic, /相剋そのものは病態ではなく/);
assert.match(wuxingThreePublic, /制化（せいか）/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements'].copy['lecture-wuxing-3']), /相剋そのものは病態ではなく.*制化/);
assert.match(JSON.stringify(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-3']), /通常の相剋より過度に抑えるのが相乗、逆向きに抑えるのが相侮/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-3'].questions, q => q.correctIndex), [1, 0, 1]);
assert.match(CURRICULUM_QUIZZES['lecture-wuxing-3'].questions[2].explanation, /同方向で過度に抑え/);
const wuxingThreeRef = wuxingThree.references.find(r => typeof r !== 'string' && r.id === 'who-wuxing-terms-2022');
assert.equal(wuxingThreeRef?.sourceCheckedAt, '2026-12-28');
const wuxingFour = byId.get('lecture-wuxing-4');
const wuxingFourPublic = publicLectureText(getPublicLectureArticle('lecture-wuxing-4'));
assert.match(wuxingFour.contentMarkdown, /素問.*陰陽応象大論/);
assert.match(wuxingFourPublic, /素問.*陰陽応象大論/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements-table'].copy['lecture-wuxing-4']), /素問.*陰陽応象大論/);
assert.match(JSON.stringify(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-4']), /臓器の構造や検査所見/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-4'].questions, q => q.correctIndex), [1, 2, 0]);
const wuxingFourRef = wuxingFour.references.find(r => typeof r !== 'string' && r.id === 'wuxing-4-suwen-yinyang');
assert.equal(wuxingFourRef?.claimsStatus, 'source-checked');
assert.equal(wuxingFourRef?.sourceCheckedAt, '2026-12-28');
const wuxingFive = byId.get('lecture-wuxing-5');
assert.match(wuxingFive.contentMarkdown, /五臓所主・五臓外華・五臓開竅/);
assert.match(wuxingFive.contentMarkdown, /金匱真言論.*二陰/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-wuxing-5')), /鼻・皮・毛（体毛）/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements-table'].copy['lecture-wuxing-5']), /伝統的な分類/);
assert.match(JSON.stringify(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-5']), /病気を判定する表ではありません/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-5'].questions, q => q.correctIndex), [2, 1, 0]);
for (const id of ['who-wuxing-body-2022', 'wuxing-5-suwen-jinkui']) assert.equal(wuxingFive.references.find(r => typeof r !== 'string' && r.id === id)?.sourceCheckedAt, '2026-12-28');
const wuxingSix = byId.get('lecture-wuxing-6');
assert.match(wuxingSix.contentMarkdown, /志（し） \| 恐 \|/);
assert(!/恐・驚|恐驚/.test(wuxingSix.contentMarkdown));
assert.match(wuxingSix.contentMarkdown, /驚は七情の一項目/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-wuxing-6')), /五志と七情は同じ分類ではありません/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements-table'].copy['lecture-wuxing-6']), /驚は七情の一項目/);
assert.match(JSON.stringify(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-6']), /驚は七情に含まれます/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-6'].questions, q => q.correctIndex), [2, 0, 0]);
for (const id of ['wuxing-6-suwen-xuanming', 'wuxing-6-suwen-yinyang', 'who-wuxing-emotions-2022']) assert.equal(wuxingSix.references.find(r => typeof r !== 'string' && r.id === id)?.sourceCheckedAt, '2026-12-28');
const wuxingSeven = byId.get('lecture-wuxing-7');
assert.match(wuxingSeven.contentMarkdown, /土\*\* \| 長夏 \| 湿 \| 甘/);
assert.match(wuxingSeven.contentMarkdown, /末の18日間/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-wuxing-7')), /末の18日間/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements-table'].copy['lecture-wuxing-7']), /末の18日間/);
const wuxingSevenDiagram = load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-7'];
assert.match(JSON.stringify(wuxingSevenDiagram), /"土","cells":\["長夏","湿気","甘味"\]/);
assert.match(wuxingSevenDiagram.note, /末の18日間/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-7'].questions, q => q.correctIndex), [2, 1, 1]);
for (const id of ['who-wuxing-seasons-climate-flavours-2022', 'wuxing-7-suwen-yinyang']) assert.equal(wuxingSeven.references.find(r => typeof r !== 'string' && r.id === id)?.sourceCheckedAt, '2026-12-28');
const wuxingEight = byId.get('lecture-wuxing-8');
assert.match(wuxingEight.contentMarkdown, /母気.*子気/);
assert.match(wuxingEight.contentMarkdown, /七十五難.*水は木の母、火は木の子/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-wuxing-8')), /固定した属性ではなく/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/relationships').relationshipRevisions['five-elements'].copy['lecture-wuxing-8']), /病気の原因や介入効果を確認した記録ではありません/);
assert.match(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-wuxing-8'].note, /母または子になります/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-wuxing-8'].questions, q => q.correctIndex), [1, 0, 2]);
for (const id of ['who-wuxing-family-2022', 'wuxing-8-nanjing-75']) assert.equal(wuxingEight.references.find(r => typeof r !== 'string' && r.id === id)?.sourceCheckedAt, '2026-12-28');
const qiBloodOne = byId.get('lecture-qiblood-1');
assert.match(qiBloodOne.contentMarkdown, /気の活動による諸変化/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-qiblood-1')), /五つの作用の状態を判定するものではなく/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/basics').basicRevisions['qi-blood-fluids'].copy['lecture-qiblood-1']), /判定する説明ではありません/);
assert.match(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-qiblood-1'].note, /汗の量から気の働きの状態を判定するものではありません/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-qiblood-1'].questions, q => q.correctIndex), [2, 0, 2]);
for (const id of ['who-qiblood-terms-2022', 'who-wpro-qi-transformation-2007']) assert.equal(qiBloodOne.references.find(r => typeof r !== 'string' && r.id === id)?.sourceCheckedAt, '2026-12-28');
const qiBloodTwo = byId.get('lecture-qiblood-2');
assert.match(qiBloodTwo.contentMarkdown, /脈中を巡る赤い液体/);
assert.match(qiBloodTwo.contentMarkdown, /\[\^classic-somon-10-wucang\]/);
assert.equal(qiBloodTwo.references.find(r => typeof r !== 'string' && r.id === 'who-qiblood-blood-2022')?.sourceCheckedAt, '2026-12-28');
assert.match(publicLectureText(getPublicLectureArticle('lecture-qiblood-2')), /WHOの伝統医学用語集/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/basics').basicRevisions['qi-blood-fluids'].copy['lecture-qiblood-2']), /不眠や不安だけで血虚とは判断できません/);
assert.match(load('src/data/publicLectures/diagrams/foundations').foundationDiagrams['lecture-qiblood-2'].note, /精神症状の原因を判定する図ではありません/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-qiblood-2'].questions, q => q.correctIndex), [2, 2, 0]);
const qiBloodThree = byId.get('lecture-qiblood-3');
assert.match(qiBloodThree.contentMarkdown, /\[\^who-tm-terminology-2007-body-fluids\]/);
assert.match(qiBloodThree.contentMarkdown, /『霊枢』決気.*皮膚の潤い/);
assert.equal(qiBloodThree.references.find(r => typeof r !== 'string' && r.id === 'qiblood3-lingshu-jueqi')?.sourceCheckedAt, '2026-12-28');
assert.match(publicLectureText(getPublicLectureArticle('lecture-qiblood-3')), /津液の状態や体液量は判断できません/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/basics').basicRevisions['qi-blood-fluids'].copy['lecture-qiblood-3']), /体液量を判断することはできません/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-qiblood-3'].questions, q => q.correctIndex), [2, 1, 0]);
const qiBloodFour = byId.get('lecture-qiblood-4');
assert.match(qiBloodFour.contentMarkdown, /血の生成・巡り・保持.*\[\^who-tcm-terminology-2022\]/);
assert.match(qiBloodFour.contentMarkdown, /現代医学での血液・体液の成分や変換を示したものではありません/);
assert.equal(qiBloodFour.references.find(r => typeof r !== 'string' && r.id === 'who-tcm-terminology-2022')?.sourceCheckedAt, '2026-12-28');
assert.match(publicLectureText(getPublicLectureArticle('lecture-qiblood-4')), /現代医学での血液・体液の成分や変換を示したものではありません/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['qi-blood-connections'].copy['lecture-qiblood-4']), /気の生成・運搬の意味も含みます/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-qiblood-4'].questions, q => q.correctIndex), [0, 1, 0]);
const qiBloodFive = byId.get('lecture-qiblood-5');
assert.match(qiBloodFive.contentMarkdown, /血も滋潤に関わります.*\[\^who-tcm-terminology-2022\]/);
assert.equal(qiBloodFive.references.find(r => typeof r !== 'string' && r.id === 'who-tcm-terminology-2022')?.sourceCheckedAt, '2026-12-28');
for (const id of [1,2,3,4]) assert.ok(qiBloodFive.contentMarkdown.includes('/curriculum/lecture-qiblood-' + id));
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['qi-blood-connections'].copy['lecture-qiblood-5']), /血は体を養い潤し/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-qiblood-5'].questions,q=>q.correctIndex), [1,1,1]);
const zangfuOne = byId.get('lecture-zangfu-1');
assert.match(zangfuOne.contentMarkdown, /奇恒の腑.*\[\^foundation-zangfu-overview\]/);
assert.match(zangfuOne.contentMarkdown, /\[\^foundation-iso-traditional-concepts\]/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-zangfu-1')), /奇恒の腑/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['zangfu-basics'].copy['lecture-zangfu-1']), /奇恒の腑/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-zangfu-1'].questions,q=>q.correctIndex), [2,0,1]);
const zangfuTwo = byId.get('lecture-zangfu-2');
assert.match(zangfuTwo.contentMarkdown, /全身の気に関わる働きも含めて捉えます。\[\^foundation-lung-heart-terms\]/);
assert.match(zangfuTwo.contentMarkdown, /心については[^\n]+\[\^foundation-lung-heart-terms\] 神はここでは意識や思考/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-zangfu-2'].questions,q=>q.correctIndex), [0,2,2]);
const zangfuThree = byId.get('lecture-zangfu-3');
assert.match(zangfuThree.contentMarkdown, /水分の代謝・調整に関わる説明も含まれます。\[\^foundation-spleen-stomach-terms\]/);
assert.match(zangfuThree.contentMarkdown, /初めの消化を終えた内容物を下方の小腸へ送るとされる降濁/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-zangfu-3')), /下方の小腸へ送る/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['zangfu-basics'].copy['lecture-zangfu-3']), /下方の小腸へ送る/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-zangfu-3'].questions,q=>q.correctIndex), [0,2,1]);
const zangfuFour = byId.get('lecture-zangfu-4');
assert.match(zangfuFour.contentMarkdown, /蔵血は血をたくわえ、血の量を調整するとされる働きです。\[\^foundation-liver-kidney-terms\]/);
assert.match(zangfuFour.contentMarkdown, /実際の血液量や出血傾向を評価したことにもなりません/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-zangfu-4')), /血の量を調整/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['zangfu-relations'].copy['lecture-zangfu-4']), /血をたくわえ量を調整/);
assert.match(zangfuFour.contentMarkdown, /成長や生殖とも結びつけられます。\[\^foundation-liver-kidney-terms\]/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-zangfu-4'].questions,q=>q.correctIndex), [1,1,1]);
const zangfuFive = byId.get('lecture-zangfu-5');
assert.match(zangfuFive.summary, /心包を含む六組/);
assert.match(zangfuFive.contentMarkdown, /六腑は胆・胃・小腸・大腸・膀胱・三焦です。\[\^foundation-fu-pairing-terms\]/);
assert.match(zangfuFive.contentMarkdown, /臓（陰・裏）と腑（陽・表）が対応する関係を説明しています。\[\^foundation-fu-pairing-terms\]/);
assert.match(zangfuFive.contentMarkdown, /気と水の巡りや気化に関わると説明されます。\[\^foundation-fu-pairing-terms\]/);
assert.match(zangfuFive.contentMarkdown, /臓腑相合.*八綱弁証の「表裏」は病位を考える分類で、臓腑の組合せとは別です。腑が表に当たるからといって、腑に関連する訴えが表証になるわけではありません。\[\^foundation-fu-pairing-terms\]/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-zangfu-5')), /八綱弁証の「表裏」（病位を考える分類）とは別/);
assert.match(JSON.stringify(load('src/data/publicLectures/revisions/bodyFunctions').bodyFunctionRevisions['zangfu-relations'].copy['lecture-zangfu-5']), /臓腑相合.*八綱弁証で病位を考える/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-zangfu-5'].questions,q=>q.correctIndex), [2,0,0]);
const meridiansOne = byId.get('lecture-meridians-1');
assert.match(meridiansOne.contentMarkdown, /枝分かれする道筋を絡脈と呼びます。/);
assert.match(meridiansOne.contentMarkdown, /十四経脈に属さない奇穴などもあります。\[\^who-tcm-terminology-meridian-points\]/);
assert.match(publicLectureText(getPublicLectureArticle('lecture-meridians-1')), /十四経脈に属し/);
assert.deepEqual(Array.from(CURRICULUM_QUIZZES['lecture-meridians-1'].questions,q=>q.correctIndex), [0,0,1]);
const treatmentNine = byId.get('lecture-treatment-9');
assert.match(treatmentNine.title, /検討事項と限界/);
assert.match(treatmentNine.whatYouWillLearn.canDo, /確認事項.*保留/);
assert(!/最適な.*設計|自在に.*調整/.test(JSON.stringify(treatmentNine.whatYouWillLearn)));
const initialPlan = body('treatment-12');
assert.match(initialPlan, /記入済みの初期計画書（7項目）/);
assert.match(initialPlan, /すべて本人の報告/);
assert.match(initialPlan, /頭痛4日／直近7日.*5／10.*中断2回/);
assert.match(initialPlan, /観察所見.*未提示.*補わない/);
assert.match(initialPlan, /二つを主要な候補に選ぶ根拠が足りません/);
assert.match(initialPlan, /受診や安全確認を7日待つ意味ではない/);
assert.match(initialPlan, /3か月以上.*配合鎮痛薬では月10日以上.*月15日以上/);
assert.match(initialPlan, /薬剤の使用過多による頭痛とは確定できません/);
assert.match(initialPlan, /少なくとも8週間/);
assert(byId.get('lecture-treatment-12').references.some(ref => typeof ref !== 'string' && ref.id === 'nice-cg150-headache-medication-diary'));
assert.match(initialPlan, /44歳男性とは別に、次章は43歳女性/);
assert.match(initialPlan, /\/curriculum\/lecture-practice-1/);
assert.match(body('practice-1'), /44歳男性とは別の症例/);
assert.match(body('practice-1'), /突然の激しい頭痛.*片側の手足.*119番/);
assert.match(CURRICULUM_QUIZZES['lecture-practice-1'].questions[0].explanation, /119番/);
assert(byId.get('lecture-practice-1').references.some(ref => typeof ref !== 'string' && ref.id === 'fdma-headache-neurological-emergency'));
assert(!initialPlan.includes('同一模擬症例を縦断的に追跡'));
const practiceGuide = load('src/data/clinicalLearning').CLINICAL_LEARNING_GUIDES.practice;
assert.equal(practiceGuide.complaintSlug, 'headache');
assert.match(practiceGuide.situation, /情報収集.*再評価/);
assert.match(practiceGuide.check, /不足情報.*次の段階/);
assert(!CURRICULUM_QUIZZES['lecture-qiblood-1'].questions[2].question.includes('順番'));
assert.equal(new Set(CURRICULUM_QUIZZES['lecture-practice-5'].questions.map(q => q.question)).size, 3);
assert.match(body('practice-5'), /苔は薄白と記録され、厚い苔という支持所見とは合わない/);
assert.match(CURRICULUM_QUIZZES['lecture-practice-5'].questions[2].options[0], /不一致：薄白苔／未記載：滑脈の有無/);
assert(byId.get('lecture-practice-5').references.some(ref => typeof ref !== 'string' && ref.id === 'tongue-coating-thickness-agreement-2012'));
assert.match(byId.get('lecture-practice-6').contentMarkdown, /発表前（本人と相談）・1週間後/);
assert.match(CURRICULUM_QUIZZES['lecture-practice-6'].questions[1].options[0], /発表前.*1週間後/);
assert(byId.get('lecture-practice-6').references.some(ref => typeof ref !== 'string' && ref.id === 'nice-ng197-shared-decision' && ref.note.includes('1.2.14〜1.2.19')));

assert(body('pathomechanism-1').includes(':::diagram pathomechanism-four-layers'));
assert.match(body('pathomechanism-1'), /架空例.*Aさん/);
assert.match(body('pathomechanism-1'), /解答例/);
assert.match(body('pathomechanism-1'), /本人の報告.*未確認/s);
assert(byId.get('lecture-pathomechanism-1').references.some(ref => typeof ref !== 'string' && ref.id === 'who-tcm-terminology-publisher-overview'));
const glossary = load('src/data/glossaryData').GLOSSARY_TERMS;
for (const term of ['相生', '相克', '相乗', '相侮', '陰陽', '五労', '弁証論治']) {
  const entry = glossary[term];
  assert(!/内臓同士がエネルギー|真犯人|打ちのめ|エンジンが壊れる|東洋医学版「職業病」|根本の病態パターン/.test(JSON.stringify(entry)), term + ' unsupported explanation');
  assert.match(entry.summary, /伝統|分類|モデル|陰陽/);
  assert.match(entry.summary, /ではない|だけで|だけから|確定|未確認|意味しない/);
}
assert.match(glossary['相生'].summary, /測定したものではない/);
assert.match(glossary['相克'].summary, /同一の生理機構ではない/);
assert.match(glossary['相乗'].oneLiner, /同じ向き/);
assert.match(glossary['相侮'].oneLiner, /逆向き/);
for (const quiz of Object.values(CURRICULUM_QUIZZES)) {
  for (const question of quiz.questions) assert(!/(次章|次の\S+論)で学ぶ(?:主な目的|内容)/.test(question.question), question.id + ' chapter-navigation trivia');
}
assert.equal(CURRICULUM_QUIZZES['lecture-lifedynamics-12'].questions[2].relatedSectionTitle, '第1節：生成・巡り・排泄の整理');
assert.equal(CURRICULUM_QUIZZES['lecture-wuxing-8'].questions[2].relatedSectionTitle, '第1節：分類と関係を説明する');
assert.match(body('wuxing-8'), /木乗土.*土侮木/);
const scripts = require('../package.json').scripts;
assert(scripts['test:learning'].includes('scripts/clinical-workflow-regression.cjs'));
assert(scripts['test:learning'].includes('scripts/curriculum-editorial-regression.cjs'));
console.log(`Passed: ${lectures.length} lessons, ${links} labelled lesson links, distinct prompts, ${Object.keys(regressions).length} known editorial regressions, seven glossary corrections, shared-case chronology and worked SOAP.`);
