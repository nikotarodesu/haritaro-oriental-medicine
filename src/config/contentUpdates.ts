import { CURRICULUM_CHAPTERS_META } from '@/data/curriculumOutline';
import { readingUnits } from '@/data/publicLectures/readingUnitCatalog';
import { KIKEI_VESSELS } from '@/data/kikeiData';
import { RESEARCH_ARTICLES } from '@/data/researchData';
import { SYMPTOMS } from '@/data/symptomData';
import { SYMPTOM_RESEARCH_NOTES, SYMPTOM_RESEARCH_REVISED_AT } from '@/data/symptomResearchNotes';
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH, MIGRAINE_RESEARCH_HREF, acupunctureResearchHref } from '@/config/acupunctureLearning';
import { ATLAS_EVIDENCE_REVISED_AT, ATLAS_STUDIES, SCITE_FOLLOWUP_ATLAS_RESEARCH_ROUTES } from '@/data/tsubo/atlas/evidence';
import { ACUPOINT_PAIRS_PATH, featuredPairs } from '@/data/tsubo/atlas/featuredPairs';
import { ATLAS_SELF_CARE } from '@/data/tsubo/atlas/selfCare';
import { CLASSIFIED_ACUPOINT_CODES, FOUR_COMMAND_REVIEW_HREF, KEY_POINT_TYPES_GUIDE } from '@/data/tsubo/keyPointTypes';
import { SYMPTOM_GUIDES_REVISED_AT } from '@/utils/symptomGuidePaths';
import { CLINICAL_CASES } from '@/data/clinicalCasesData';
import { POINT_GUIDES } from '@/data/tsubo/pointGuides';
import { ACUPOINTS_MASTER } from '@/data/tsubo/acupointsMaster';
import { TRADITIONAL_SYMPTOMS } from '@/data/tsubo/atlas/traditionalSymptomIndex';

export const EXPANDED_ATLAS_REVISED_AT = '2026-11-19';

/** Significant content revisions only; never replace these with the build date. */
export const SITE_REVISED_AT = '2026-10-02';
export const ACUPOINT_PAGE_REVISED_AT = '2026-11-23';
export const ATLAS_READABILITY_REVISED_AT = '2026-12-02';
const ATLAS_LEARNING_REVISED_AT = '2026-11-24';
export const PUBLIC_VISUALS_REVISED_AT = '2026-11-24';
export const PUBLIC_COPY_REVISED_AT = '2026-11-25';
const ACUPOINT_MEASUREMENT_REVISED_AT = '2026-11-20';
// Includes question-only changes, but not unchanged lessons in the same chapter.
export const CURRICULUM_EDITORIAL_REVISIONS = [
  'lecture-qiblood-1', 'lecture-qiblood-2', 'lecture-qiblood-3', 'lecture-qiblood-5',
  'lecture-lifedynamics-7', 'lecture-lifedynamics-9',
  'lecture-pathomechanism-7', 'lecture-pathomechanism-9', 'lecture-pathomechanism-11',
  'lecture-diagnosis-1', 'lecture-diagnosis-3', 'lecture-diagnosis-4', 'lecture-diagnosis-5',
  'lecture-diagnosis-6', 'lecture-diagnosis-7', 'lecture-diagnosis-9', 'lecture-diagnosis-10', 'lecture-diagnosis-11',
  'lecture-treatment-1', 'lecture-treatment-3', 'lecture-treatment-6', 'lecture-treatment-10',
  ...Array.from({ length: 12 }, (_, index) => `lecture-practice-${index + 1}`),
  'lecture-pathomechanism-1', 'lecture-lifedynamics-12', 'lecture-wuxing-8',
  ...Array.from({ length: 4 }, (_, index) => `lecture-intro-${index + 1}`),
  ...Array.from({ length: 5 }, (_, index) => `lecture-zangfu-${index + 1}`),
  ...Array.from({ length: 4 }, (_, index) => `lecture-meridians-${index + 1}`),
  'lecture-yinyang-8', 'lecture-pathomechanism-12', 'lecture-diagnosis-12',
  'lecture-treatment-9', 'lecture-treatment-12',
] as const;
export const READABILITY_EDITORIAL_REVISIONS = [
  'lecture-intro-1',
  'lecture-intro-3',
  'lecture-intro-4',
  'lecture-zangfu-1',
  'lecture-zangfu-2',
  'lecture-zangfu-3',
  'lecture-zangfu-4',
  'lecture-zangfu-5',
  'lecture-meridians-1',
  'lecture-meridians-2',
  'lecture-meridians-3',
  'lecture-meridians-4',
  'lecture-yinyang-1',
  'lecture-yinyang-2',
  'lecture-yinyang-3',
  'lecture-lifedynamics-1',
  'lecture-lifedynamics-2',
  'lecture-lifedynamics-3',
  'lecture-lifedynamics-4',
  'lecture-lifedynamics-5',
  'lecture-lifedynamics-7',
  'lecture-lifedynamics-8',
  'lecture-lifedynamics-9',
  'lecture-lifedynamics-10',
  'lecture-lifedynamics-11',
  'lecture-lifedynamics-12',
  'lecture-wuxing-1',
  'lecture-pathomechanism-3',
  'lecture-pathomechanism-4',
  'lecture-pathomechanism-5',
  'lecture-pathomechanism-6',
  'lecture-pathomechanism-7',
  'lecture-pathomechanism-8',
  'lecture-diagnosis-9',
  'lecture-diagnosis-11',
  'lecture-diagnosis-12',
  'lecture-treatment-2',
  'lecture-treatment-3',
  'lecture-treatment-5',
  'lecture-treatment-6',
  'lecture-treatment-11',
  'lecture-practice-7',
  'lecture-practice-12',
] as const;
export const ARTICLE_EDITORIAL_REVISIONS = [
  'science-of-oriental-medicine-history',
  'science-of-yinyang-gogyo',
  'science-of-qi-blood-fluid',
  'science-of-meridians-network',
  'science-of-acupoints-mechanotransduction',
  'science-of-pulse-diagnosis',
  'science-of-abdominal-diagnosis',
  'science-of-tongue-diagnosis',
  'science-of-acupuncture-neuroscience',
  'science-of-kampo-network-pharmacology',
  'east-west-integrative-unified-theory',
  'east-west-integrative-gerd-gastric',
] as const;
export const NATURAL_JAPANESE_EDITORIAL_REVISIONS = [
  'lecture-intro-1',
  'lecture-intro-2',
  'lecture-intro-3',
  'lecture-intro-4',
  'lecture-yinyang-1',
  'lecture-yinyang-2',
  'lecture-yinyang-3',
  'lecture-yinyang-5',
  'lecture-yinyang-6',
  'lecture-yinyang-7',
  'lecture-yinyang-8',
  'lecture-qiblood-1',
  'lecture-qiblood-2',
  'lecture-qiblood-3',
  'lecture-qiblood-4',
  'lecture-qiblood-5',
  'lecture-zangfu-1',
  'lecture-zangfu-2',
  'lecture-zangfu-3',
  'lecture-zangfu-4',
  'lecture-zangfu-5',
  'lecture-lifedynamics-1',
  'lecture-lifedynamics-2',
  'lecture-lifedynamics-3',
  'lecture-lifedynamics-4',
  'lecture-lifedynamics-5',
  'lecture-lifedynamics-6',
  'lecture-lifedynamics-7',
  'lecture-lifedynamics-8',
  'lecture-lifedynamics-9',
  'lecture-lifedynamics-10',
  'lecture-lifedynamics-11',
  'lecture-lifedynamics-12',
  'lecture-wuxing-1',
  'lecture-wuxing-2',
  'lecture-wuxing-3',
  'lecture-wuxing-4',
  'lecture-wuxing-5',
  'lecture-wuxing-6',
  'lecture-wuxing-7',
  'lecture-wuxing-8',
  'lecture-meridians-1',
  'lecture-meridians-2',
  'lecture-meridians-3',
  'lecture-meridians-4',
  'lecture-pathomechanism-1',
  'lecture-pathomechanism-2',
  'lecture-pathomechanism-3',
  'lecture-pathomechanism-4',
  'lecture-pathomechanism-5',
  'lecture-pathomechanism-6',
  'lecture-pathomechanism-7',
  'lecture-pathomechanism-8',
  'lecture-pathomechanism-9',
  'lecture-pathomechanism-10',
  'lecture-pathomechanism-11',
  'lecture-pathomechanism-12',
  'lecture-diagnosis-1',
  'lecture-diagnosis-2',
  'lecture-diagnosis-3',
  'lecture-diagnosis-4',
  'lecture-diagnosis-5',
  'lecture-diagnosis-6',
  'lecture-diagnosis-7',
  'lecture-diagnosis-8',
  'lecture-diagnosis-9',
  'lecture-diagnosis-10',
  'lecture-diagnosis-11',
  'lecture-diagnosis-12',
  'lecture-treatment-1',
  'lecture-treatment-2',
  'lecture-treatment-3',
  'lecture-treatment-4',
  'lecture-treatment-5',
  'lecture-treatment-6',
  'lecture-treatment-7',
  'lecture-treatment-8',
  'lecture-treatment-9',
  'lecture-treatment-10',
  'lecture-treatment-11',
  'lecture-treatment-12',
  'lecture-practice-1',
  'lecture-practice-2',
  'lecture-practice-3',
  'lecture-practice-4',
  'lecture-practice-5',
  'lecture-practice-6',
  'lecture-practice-7',
  'lecture-practice-8',
  'lecture-practice-9',
  'lecture-practice-10',
  'lecture-practice-11',
  'lecture-practice-12',
] as const;
const kneeStudyPoints = ATLAS_STUDIES.find(study => study.id === 'knee-osteoarthritis')?.points ?? [];
const correctedAtlasStudyPoints = ATLAS_STUDIES.find(study => study.id === 'postherpetic-neuralgia')?.points ?? [];
const postoperativeFeedingStudy = ATLAS_STUDIES.find(study => study.id === 'postoperative-feeding-yangjiao-comparator');

export const PAGE_REVISIONS: Record<string, string> = {
  '/learn': '2026-11-20', '/learn/essentials': '2026-11-20', '/learn/review': '2026-10-15',
  '/simulator': '2026-10-12',
  '/articles': '2026-10-18', '/contact': SITE_REVISED_AT,
  '/tsubo/practice': '2026-10-04', '/pricing': '2026-10-12',
  '/diagnosis': '2026-10-18', '/cases': '2026-11-20',
  // 実際に改訂したページだけを更新する。全教材の確認日には用いない。
  '/': '2026-11-20', '/about': '2026-10-12',
  '/practice/haiketsu': '2026-10-12', '/safety': '2026-10-03', '/editorial-policy': '2026-10-08',
  '/library': '2026-10-12', '/glossary': '2026-10-12', '/curriculum': '2026-10-18',
  '/curriculum/lecture-yinyang-1': '2026-10-03',
  '/curriculum/lecture-yinyang-2': '2026-10-03',
  '/curriculum/lecture-yinyang-3': '2026-10-03',
  '/curriculum/lecture-yinyang-4': '2026-10-03',
  '/curriculum/lecture-yinyang-5': '2026-10-03',
  '/curriculum/lecture-yinyang-6': '2026-10-03',
  '/curriculum/lecture-yinyang-7': '2026-10-03',
  '/curriculum/lecture-yinyang-8': '2026-10-03',
  '/curriculum/lecture-wuxing-1': '2026-10-03',
  '/curriculum/lecture-wuxing-3': '2026-10-03',
  '/curriculum/lecture-qiblood-1': '2026-10-08',
  '/curriculum/lecture-qiblood-2': '2026-10-08',
  '/curriculum/lecture-qiblood-3': '2026-10-08',
  '/curriculum/lecture-qiblood-4': '2026-10-08',
  '/curriculum/lecture-qiblood-5': '2026-10-08',
  // 2026-10-08: chapter structure, learning order and lesson navigation were revised.
  ...Object.fromEntries(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [`/curriculum/${id}`, '2026-10-08']))),
  ...Object.fromEntries(CURRICULUM_EDITORIAL_REVISIONS.map(id => [`/curriculum/${id}`, '2026-10-09'])),
  // Actual copy/navigation edits only; unchanged pages retain their revision dates.
  ...Object.fromEntries(READABILITY_EDITORIAL_REVISIONS.map(id => [`/curriculum/${id}`, '2026-10-12'])),
  ...Object.fromEntries(ARTICLE_EDITORIAL_REVISIONS.map(id => [`/articles/${id}`, '2026-10-12'])),
  ...Object.fromEntries(NATURAL_JAPANESE_EDITORIAL_REVISIONS.map(id => [`/curriculum/${id}`, '2026-10-12'])),
  // 2026-10-12: all lesson page titles and reading layouts revised; not a clinical review date.
  ...Object.fromEntries(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [`/curriculum/${id}`, '2026-10-12']))),
  ...Object.fromEntries(['/clinical', '/notes', '/simulator', '/practice/haiketsu', ...['shoulder','back','headache','sleep','digestion','fatigue'].map(slug => '/clinical/symptoms/' + slug)].map(route => [route, '2026-10-18'])),
  // Shared reading/source/navigation presentation changed; this is not a clinical review date.
  ...Object.fromEntries(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [`/curriculum/${id}`, '2026-10-15']))),
  ...Object.fromEntries(ARTICLE_EDITORIAL_REVISIONS.map(id => [`/articles/${id}`, '2026-10-15'])),
  // Shared reader flow and course navigation changed; this is not a medical source review date.
  ...Object.fromEntries(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [`/curriculum/${id}`, '2026-10-18']))),
  '/notes': '2026-10-18', '/tsubo/compare': '2026-10-18',
  ...Object.fromEntries([
    '/about', '/curriculum', '/library',
  ].map(route => [route, '2026-11-18'])),
  ...Object.fromEntries(['/clinical', '/diagnosis', '/diagnosis?tab=gorou'].map(route => [route, '2026-11-20'])),
  // Public teaching diagrams were added or revised throughout the lecture catalog.
  ...Object.fromEntries(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => [`/curriculum/${id}`, '2026-11-20']))),
  '/tsubo/basics/bone-cun': ACUPOINT_MEASUREMENT_REVISED_AT,
  '/tsubo/basics': '2026-12-05',
  '/symptoms': SYMPTOM_GUIDES_REVISED_AT,
  ...Object.fromEntries([
    '/about', '/articles', '/contact', '/editorial-policy', '/glossary', '/kikei', '/library',
    '/learn/review', '/practice/haiketsu', '/privacy', '/tsubo/compare',
    ...ARTICLE_EDITORIAL_REVISIONS.map(id => `/articles/${id}`),
    ...['shoulder', 'back', 'headache', 'sleep', 'digestion', 'fatigue'].map(slug => `/clinical/symptoms/${slug}`),
  ].map(route => [route, '2026-11-20'])),
  ...Object.fromEntries([
    '/clinical',
    '/learn/lectures/body-functions', '/learn/lectures/meridians-and-points',
    ...SYMPTOMS.map(guide => `/symptoms/${guide.id}`),
    ...['shoulder', 'back', 'headache', 'sleep', 'digestion', 'fatigue'].map(slug => `/clinical/symptoms/${slug}`),
  ].map(route => [route, '2026-11-21'])),
  ...Object.fromEntries(Object.keys(SYMPTOM_RESEARCH_NOTES).map(slug => [`/symptoms/${slug}`, SYMPTOM_RESEARCH_REVISED_AT])),
  ...Object.fromEntries(kneeStudyPoints.map(code => [`/tsubo/${code}`, SYMPTOM_RESEARCH_REVISED_AT])),
  ...Object.fromEntries(correctedAtlasStudyPoints.map(code => [`/tsubo/${code}`, ACUPUNCTURE_RESEARCH.revisedAt])),
  ...Object.fromEntries([
    '/updates', '/learn', ACUPUNCTURE_GUIDE.href, '/safety', '/library', '/tsubo', '/tsubo/compare',
    '/tsubo/pc6', '/tsubo/gv20', '/tsubo/cv4', '/tsubo/cv12',
    '/clinical', '/diagnosis', '/simulator', '/clinical/symptoms/headache',
    '/learn/lectures/reading-evidence', '/curriculum/lecture-treatment-9',
    '/cases/case-01-headache-liver-fire', '/cases/case-14-knee-osteoarthritis',
    '/symptoms/lower-back-pain-sciatica', '/clinical/symptoms/back',
    '/articles/science-of-pulse-diagnosis', '/articles/science-of-abdominal-diagnosis',
    '/articles/science-of-tongue-diagnosis', '/articles/science-of-kampo-network-pharmacology',
    '/articles/east-west-integrative-gerd-gastric',
    ...SCITE_FOLLOWUP_ATLAS_RESEARCH_ROUTES,
  ].map(route => [route, ACUPUNCTURE_RESEARCH.revisedAt])),
  ...Object.fromEntries([
    '/updates', '/tsubo', KEY_POINT_TYPES_GUIDE,
    ...[...CLASSIFIED_ACUPOINT_CODES, 'st35', 'st36', 'st37', 'st38', 'st41'].map(code => `/tsubo/${code}`),
  ].map(route => [route, ATLAS_LEARNING_REVISED_AT])),
  ...Object.fromEntries([
    '/learn', '/learn/essentials', '/learn/lectures/body-functions',
    '/learn/lectures/meridians-and-points', '/learn/lectures/reading-evidence',
  ].map(route => [route, '2026-11-24'])),
  ...Object.fromEntries([
    '/updates', '/tsubo/compare', '/clinical', '/practice/haiketsu', '/library',
    '/simulator', '/diagnosis?tab=gorou', '/safety', '/kikei',
    '/articles/science-of-yinyang-gogyo', '/articles/science-of-pulse-diagnosis',
    ...SYMPTOMS.map(guide => `/symptoms/${guide.id}`),
  ].map(route => [route, PUBLIC_VISUALS_REVISED_AT])),
  [ACUPOINT_PAIRS_PATH]: '2026-11-25',
  ...Object.fromEntries(featuredPairs.flatMap(({ pointIds }) => pointIds.map(code => [`/tsubo/${code}`, '2026-11-25']))),
  ...Object.fromEntries(Object.keys(ATLAS_SELF_CARE).map(code => [`/tsubo/${code}`, '2026-11-25'])),
  '/tsubo/st37': '2026-11-25',
  '/tsubo/lu7': '2026-11-25',
  [KEY_POINT_TYPES_GUIDE]: '2026-12-02',
  [MIGRAINE_RESEARCH_HREF]: '2026-11-25',
  [acupunctureResearchHref('postoperative-nausea')]: '2026-11-25',
  '/symptoms/constipation-ibs': '2026-11-25',
  '/symptoms/headache-stiff-neck': '2026-11-25',
  ...Object.fromEntries(['/articles', FOUR_COMMAND_REVIEW_HREF, '/library', '/glossary'].map(route => [route, '2026-11-25'])),
  ...Object.fromEntries([
    '/', '/about', '/contact', '/updates', '/privacy', '/tokushoho', '/editorial-policy', '/safety', '/symptoms',
    '/learn', '/curriculum', ACUPUNCTURE_GUIDE.href, ACUPUNCTURE_RESEARCH.href, acupunctureResearchHref('pattern-diagnosis-agreement'),
    '/clinical', '/cases', '/diagnosis', '/diagnosis?tab=gorou', '/simulator', '/practice/haiketsu',
    '/tsubo/compare', '/tsubo/names', '/tsubo/practice', '/tsubo/basics/bone-cun', '/tsubo/extra-points',
    '/tsubo/extra-points/yintang', '/tsubo/extra-points/taiyang', '/kikei',
    ...['pc6-pc5-pc4', 'li11-lu5-pc3', 'st36-st37-st38'].map(slug => '/tsubo/compare/' + slug),
    ...['reading-evidence', 'yin-yang-basics', 'zangfu-basics', 'five-elements', 'qi-blood-and-patterns', 'assessment-frameworks'].map(slug => '/learn/lectures/' + slug),
    ...['lecture-intro-3', 'lecture-intro-4', 'lecture-diagnosis-11', 'lecture-practice-8'].map(id => '/curriculum/' + id),
    ...['science-of-pulse-diagnosis', 'science-of-abdominal-diagnosis', 'science-of-acupoints-mechanotransduction', 'science-of-meridians-network', 'east-west-integrative-unified-theory'].map(id => '/articles/' + id),
    ...['shoulder', 'back', 'headache', 'sleep', 'digestion', 'fatigue'].map(slug => '/clinical/symptoms/' + slug),
    ...SYMPTOMS.map(guide => '/symptoms/' + guide.id),
  ].map(route => [route, PUBLIC_COPY_REVISED_AT])),
  ...Object.fromEntries([
    '/updates', '/learn', '/library', '/symptoms', '/cases', '/diagnosis',
    '/kikei', '/glossary', '/tsubo/compare', ACUPOINT_PAIRS_PATH, '/learn/review',
    ...KIKEI_VESSELS.map(vessel => '/kikei/' + vessel.slug),
    ...SYMPTOMS.map(guide => '/symptoms/' + guide.id),
    ...['daily-and-seasonal-changes', 'qi-blood-and-patterns', 'how-patterns-change', 'assessment-basics', 'assessment-frameworks', 'principles-and-goals'].map(slug => '/learn/lectures/' + slug),
    ...['science-of-meridians-network', 'science-of-qi-blood-fluid', 'science-of-yinyang-gogyo', 'east-west-integrative-gerd-gastric'].map(id => '/articles/' + id),
    ...['anticoagulants-and-bleeding', 'knee-osteoarthritis', 'urinary-incontinence'].map(acupunctureResearchHref),
  ].map(route => [route, '2026-11-26'])),
  ...Object.fromEntries([
    '/', '/symptoms', '/clinical', '/cases', '/cases/case-01-headache-liver-fire',
    '/learn', '/learn/essentials', '/curriculum', '/learn/review', '/library',
    '/tsubo/compare', ACUPOINT_PAIRS_PATH, '/tsubo/li4', '/tsubo/st36', '/tsubo/lu7', '/tsubo/bl23', '/tsubo/sp6',
    '/articles', '/updates', ...KIKEI_VESSELS.map(vessel => '/kikei/' + vessel.slug),
  ].map(route => [route, '2026-11-27'])),
  ...Object.fromEntries([
    '/tsubo', '/tsubo/compare', ACUPOINT_PAIRS_PATH, '/tsubo/names', '/tsubo/practice', '/tsubo/basics/bone-cun',
  ].map(route => [route, ATLAS_READABILITY_REVISED_AT])),
  ...Object.fromEntries([
    '/learn', '/curriculum', '/articles', ACUPUNCTURE_GUIDE.href, ACUPUNCTURE_RESEARCH.href,
    ...CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds.map(id => '/curriculum/' + id)),
    ...readingUnits.map(unit => unit.href),
    ...ARTICLE_EDITORIAL_REVISIONS.map(id => '/articles/' + id), FOUR_COMMAND_REVIEW_HREF,
    ...['low-back-pain-sciatica', 'postoperative-nausea', 'adverse-events', 'pattern-diagnosis-agreement',
      'knee-osteoarthritis', 'migraine-prevention', 'anticoagulants-and-bleeding', 'radiation-dry-mouth',
      'urinary-incontinence', 'moxibustion-knee-pain', 'aromatase-inhibitor-joint-pain'].map(acupunctureResearchHref),
  ].map(route => [route, '2026-12-02'])),
  // 2026-12-05: 監査対応の一括改訂（古典欄の文言整理・臨床ガイドへの経穴リンク・
  // 症状入口の相互導線・薄い34穴の底上げ・症例/奇経八脈への広告と構造化データ追加・
  // 読み方ハブ新設・FAQ追加・著者情報とOG画像の種別化）。実際に変更したページだけを登録する。
  ...Object.fromEntries([
    '/', '/about', '/glossary', '/library', '/symptoms', '/tsubo',
    ACUPUNCTURE_GUIDE.href, '/cases', '/kikei',
    ...SYMPTOMS.map(guide => `/symptoms/${guide.id}`),
    ...['shoulder', 'back', 'headache', 'sleep', 'digestion', 'fatigue'].map(slug => `/clinical/symptoms/${slug}`),
    ...CLINICAL_CASES.map(clinicalCase => `/cases/${clinicalCase.id}`),
    ...KIKEI_VESSELS.map(vessel => `/kikei/${vessel.slug}`),
    ...Object.keys(POINT_GUIDES).map(code => `/tsubo/${code}`),
    '/tsubo/st36', '/tsubo/li4', '/tsubo/pc6', '/tsubo/sp6', '/tsubo/cv12', '/tsubo/gv20',
  ].map(route => [route, '2026-12-05'])),
  // 2026-12-06: 夜間クロール監査対応（症状別索引の底上げと著者・日付の追加、経穴OGの
  // 種別化、経穴ページへの更新日表示、奇経八脈への文脈リンク、症例JSON-LDへの著者・
  // 日付追加、出典欄まわりの文言整理、トップの説明文追加）。表示・メタデータ面の改訂を
  // 含み、臨床内容の見直し日ではない。実際に変更したページだけを登録する。
  ...Object.fromEntries([
    '/', '/library', '/editorial-policy', '/tsubo/basics', '/tsubo/symptoms',
    '/cases', '/diagnosis', '/diagnosis?tab=gorou',
    ...CLINICAL_CASES.map(clinicalCase => `/cases/${clinicalCase.id}`),
    ...['shoulder', 'back', 'headache', 'sleep', 'digestion', 'fatigue'].map(slug => `/clinical/symptoms/${slug}`),
    ...TRADITIONAL_SYMPTOMS.map(symptom => symptom.href),
    ...ACUPOINTS_MASTER.map(point => `/tsubo/${point.codeLower}`),
  ].map(route => [route, '2026-12-06'])),
  // 2026-12-07: 症例演習の使い心地・見えやすさ改善（全症例ページ）と、
  // 講義の初学者向け改訂（第1講の用語定義の追加・確認問題の差し替え、
  // 講義一覧の冒頭文と3講分の説明文、所要時間の表示）。
  ...Object.fromEntries([
    '/', '/learn',
    ...['getting-started', 'body-functions', 'five-elements', 'daily-and-seasonal-changes'].map(slug => `/learn/lectures/${slug}`),
    ...CLINICAL_CASES.map(clinicalCase => `/cases/${clinicalCase.id}`),
    ...SYMPTOMS.map(guide => `/symptoms/${guide.id}`),
    ...ACUPOINTS_MASTER.map(point => `/tsubo/${point.codeLower}`),
  ].map(route => [route, '2026-12-07'])),
  // 2026-12-08: /learn の講義に note「東洋医学の基礎理論」の背骨（原理→構造→実体→
  // 仕組み→伝達→進み方→読み方→方向）を移植し、全体の地図と段ラベルを追加した。
  ...Object.fromEntries([
    '/learn', '/', ACUPUNCTURE_GUIDE.href,
    '/learn/lectures/getting-started', '/learn/lectures/reading-evidence',
    '/learn/lectures/yin-yang-basics', '/learn/lectures/five-elements',
    '/learn/lectures/qi-blood-fluids', '/learn/lectures/zangfu-basics',
    '/learn/lectures/body-functions', '/learn/lectures/triple-burner-and-movement',
    '/learn/lectures/daily-and-seasonal-changes', '/learn/lectures/meridians-and-points',
    '/learn/lectures/pathomechanism-basics', '/learn/lectures/qi-blood-and-patterns',
    '/learn/lectures/how-patterns-change', '/learn/lectures/assessment-basics',
    '/learn/lectures/assessment-frameworks', '/learn/lectures/principles-and-goals',
  ].map(route => [route, '2026-12-08'])),
  ...Object.fromEntries([
    '/contact',
  ].map(route => [route, '2026-12-08'])),
  // 2026-12-09: 初見向けの案内を整理（/learn の見出しに役割と初心者導線、トップの症状ラベル、
  // /cases の呼称を模擬症例に統一、五労チェッカーの表記統一、/learn の説明文の重複解消）。
  ...Object.fromEntries([
    '/', '/learn', '/cases', '/clinical', '/clinical/records', '/diagnosis', '/tsubo/symptoms',
    '/diagnosis/guide', '/diagnosis/guide/kikyo', '/diagnosis/guide/kitai', '/diagnosis/guide/kekkyo',
    '/diagnosis/guide/oketsu', '/diagnosis/guide/suitai', '/diagnosis/guide/yokyo',
  ].map(route => [route, '2026-12-09'])),
  // 2026-12-09: 読み物（東洋医学）で本文の薄かった9講を増補。note「東洋医学の基礎理論」の
  // 具体例と記録の取り方を、各講でしか扱わない切り口に絞って足した。隣接講と重なる
  // 定義の繰り返しは避け、所要時間も本文量に合わせて見直した。
  ...Object.fromEntries([
    '/learn/lectures/daily-and-seasonal-changes', '/learn/lectures/meridians-and-points',
    '/learn/lectures/body-functions', '/learn/lectures/assessment-frameworks',
    '/learn/lectures/qi-blood-and-patterns', '/learn/lectures/triple-burner-and-movement',
    '/learn/lectures/pathomechanism-basics', '/learn/lectures/qi-blood-fluids',
    '/learn/lectures/how-patterns-change',
  ].map(route => [route, '2026-12-09'])),
  '/learn/lectures/pathomechanism-basics': '2026-12-19',
  '/tsubo/extra-points/jingbailao': '2026-12-19',
  '/updates': '2026-12-15',
  '/clinical': '2026-12-16',
  // 2026-12-16: 臨床シミュレーション（学習ゲーム）を /clinical/simulation に新設。
  '/clinical/simulation': '2026-12-16',
  // 位置と注意事項の整合・比較導線・研究の役割表示を改訂。専門家による一括監修日ではない。
  ...Object.fromEntries(ACUPOINTS_MASTER.map(point => [`/tsubo/${point.codeLower}`, '2026-12-16'])),
  // 術後栄養の試験について、割り付け人数・解析人数と評価結果を原著に合わせて訂正。
  ...Object.fromEntries([...(postoperativeFeedingStudy?.points ?? []), ...(postoperativeFeedingStudy?.comparisonPoints ?? [])]
    .map(code => [`/tsubo/${code}`, '2026-12-17'])),
  '/learn/lectures/meridians-and-points': '2026-12-11',
  // 研究一覧、個別の構造化データ、サイトマップで同じ記事の更新日を使う。
  '/research': RESEARCH_ARTICLES.reduce((latest, article) => {
    const date = article.updatedAt ?? article.publishedAt;
    return date > latest ? date : latest;
  }, '2026-12-15'),
  ...Object.fromEntries(RESEARCH_ARTICLES.map(article => [`/research/${article.slug}`, article.updatedAt ?? article.publishedAt])),
  ...Object.fromEntries(['/learn', '/library'].map(route => [route, '2026-12-15'])),
  ...Object.fromEntries(TRADITIONAL_SYMPTOMS.filter(({ points }) => points.length > 1).map(({ href }) => [href, '2026-12-15'])),
  ...Object.fromEntries(SYMPTOMS.map(({ id }) => ['/symptoms/' + id, '2026-12-14'])),
  '/learn/lectures/reading-evidence': '2026-12-19',
  '/cases/case-02-fatigue-spleen-deficiency': '2026-12-19',
  '/cases/case-06-gerd-liver-stomach': '2026-12-24',
  '/clinical/records': '2026-12-19',
  ...Object.fromEntries([
    '/', '/clinical', '/clinical/simulation', '/diagnosis', '/tsubo', '/tsubo/compare', '/learn/review', '/contact',
    '/library', '/updates', '/note', '/learn/acupuncture/research', '/symptoms', ...SYMPTOMS.map(({ id }) => '/symptoms/' + id),
    ...TRADITIONAL_SYMPTOMS.map(({ href }) => href),
    ...['li4', 'lu5', 'lu7', 'pc6', 'st10', 'st11'].map(code => '/tsubo/' + code),
  ].map(route => [route, '2026-12-22'])),
  // 養生ガイド、施術録の制度範囲、五臓六腑、GERDの受診案内を実質改訂。
  ...Object.fromEntries([
    '/diagnosis', '/diagnosis/guide', '/diagnosis/guide/kikyo', '/diagnosis/guide/kitai',
    '/diagnosis/guide/kekkyo', '/diagnosis/guide/oketsu', '/diagnosis/guide/suitai', '/diagnosis/guide/yokyo',
    '/clinical/records', '/learn/essentials', '/articles/east-west-integrative-gerd-gastric', '/updates',
  ].map(route => [route, '2026-12-24'])),
  // 正中の詳細穴の片側表示、機能性ディスペプシア・頸性頭痛の研究カード本文を改訂。
  ...Object.fromEntries(["cv4","gv20","cv12","st42","st40","st36","st34","st38","st35","st33","st32","bl21","gb40","gb37","gb36","gb34","te16","bl10","gb20","gb12","li4","lr3","gb41"].map(code => [`/tsubo/${code}`, '2026-12-24'])),
};
export const SITE_UPDATES: readonly {
  date: string;
  label: string;
  text: string;
  retiredService?: true;
  href?: string;
  links?: readonly { href: string; label: string }[];
}[] = [
  {
    date: '2026-12-24', label: '図鑑・講義・臨床演習の導線と解説を見直し',
    text: '図鑑の検索と比較、講義・症例の復習導線を整理し、受診の目安を読みやすくしました。養生ガイド、施術録の解説、研究記事も出典と照合し、記述や図を修正しました。',
    links: [{ href: '/tsubo', label: 'ツボ図鑑' }, { href: '/learn', label: '講義' }, { href: '/cases', label: '模擬症例' }, { href: '/research', label: '研究アーカイブ' }],
  },
  {
    date: '2026-12-22', label: '研究の書誌情報を修正',
    text: '合谷・尺沢・列缺・内関・水突・気舎に掲載した、手術時の気管チューブ抜去の比較試験（PMID 20329608）の掲載年を2010年から2009年に訂正しました。',
    href: '/tsubo/li4#acupoint-research',
  },
  {
    date: '2026-12-22', label: '症状検索と受診の案内を見直し、note記事の一覧を公開',
    text: '症状から探すときの注意事項を読みやすくし、文献から研究記事を探せるようにしました。用品の使用記録は公開を終了しました。',
    links: [{ href: '/symptoms', label: '症状別ガイド' }, { href: '/library', label: '文献ライブラリ' }, { href: '/note', label: 'はり太郎のnote記事' }],
  },
  {
    date: '2026-12-15', label: '研究記事の図と解説を原著の抄録に合わせて修正',
    text: '不眠の研究では推定値と通院回数の違いを、急性胆嚢炎の研究では痛みが軽くなる速さと累積量の違いを説明しました。慢性のせきの比較図からは、抄録にない通常鍼群の深さの数値を削除しました。',
    links: [
      { href: '/research/insomnia-acupuncture-dose-response', label: '不眠' },
      { href: '/research/acute-cholecystitis-gb34-pilot', label: '急性胆嚢炎' },
      { href: '/research/chronic-cough-acupuncture-depth', label: '慢性のせき' },
    ],
  },
  {
    date: '2026-12-15', label: '検索と講義の再開、資料の探し方を改善',
    text: '「合谷 ツボ」のように複数の言葉で検索できます。講義で読んでいた節と前回の演習を別々に記録します。文献・古典・症例教材には、各資料を直接開けるリンクを付けました。',
    links: [
      { href: '/search', label: 'サイト内検索' },
      { href: '/learn', label: '講義と演習' },
      { href: '/library', label: '文献・古典・症例教材' },
    ],
  },
  {
    date: '2026-12-14', label: '鍼灸の研究アーカイブに不眠と急性胆嚢炎の研究を追加', href: '/research',
    text: '12月13日に公開した慢性のせきの比較試験に続き、原発性不眠の90試験をまとめた分析と、急性胆嚢炎で入院した30人の予備試験を紹介します。',
  },
  { date: '2026-11-27', label: '症状ガイド・サイト内検索・演習の入口を整理', text: '症状別ガイドから症状の記録と受診案内を探しやすくしました。サイト内検索では結果の種類を選べます。模擬症例は設問から安全上の注意や経過を見返せます。', links: [{ href: '/symptoms', label: '症状別ガイド' }, { href: '/search', label: 'サイト内検索' }, { href: '/clinical', label: '臨床演習' }] },
  { date: '2026-11-26', label: '奇経八脈の図と、検索・復習の戻り先', text: '流注図のツボを図鑑と照合し、督脈の図で百会を八脈交会穴としていた表示を訂正しました。用語と文献は検索結果から該当箇所を直接開けます。復習で講義を読み返したあとも、同じ問題に戻れます。', links: [{ href: '/kikei/toku#kikei-pathway', label: '督脈の流注図' }, { href: '/glossary', label: '用語集' }, { href: '/learn/review', label: '復習' }] },
  { date: '2026-11-26', label: '講義・研究の本文検索と症状別ガイドの絞り込み', text: '講義や研究の本文にある言葉を検索し、一致した節を直接開けるようにしました。症状別ガイドでは「眠れない」などの普段の言い方でも探せます。模擬症例は、一覧で選んだ条件を保ったまま行き来できます。', links: [{ href: '/search', label: 'サイト内検索' }, { href: '/symptoms', label: '症状別ガイド' }, { href: '/cases', label: '模擬症例' }] },
  { date: '2026-11-25', label: '位置説明・症例・講義の文章を整理', text: 'ツボの位置と図の読み方、症例で情報を得た方法、講義の例と見出しを見直しました。文献の著者情報と、症状ガイドの受診時に伝える内容も確認しやすくしました。', links: [{ href: '/tsubo/li4', label: 'ツボ図鑑' }, { href: '/cases', label: '模擬症例' }, { href: '/learn', label: '講義' }, { href: '/library', label: '文献ライブラリ' }, { href: '/symptoms', label: '症状別ガイド' }] },
  { date: '2026-11-24', label: '比較図の確認問題と、講義・症例の振り返り', links: [{ href: '/tsubo#nearby-comparisons', label: 'ツボの比較図' }, { href: '/learn/review', label: '講義の復習' }, { href: '/cases', label: '症例演習' }], text: '比較図7組すべてに位置の確認問題を付けました。16講の確認問題は講義の復習で解き直せます。症例を解いたあとは、迷った設問の解説や登場したツボの比較を開けます。' },
  { date: PUBLIC_VISUALS_REVISED_AT, label: 'ツボの目印・症例の経過・試験の組み立てを図に', href: '/tsubo#nearby-comparisons', text: '合谷・内関・足三里は、同じ図で目印から位置まで順にたどれます。肩・ひじの比較図を加え、症例は症状の経過を時系列で、論文は参加者・比較相手・評価項目を図で確認できるようにしました。' },
  { date: PUBLIC_VISUALS_REVISED_AT, label: 'ツボ図鑑の読む順番と臨床演習の図を見直し', href: '/tsubo/li4', text: '場所と見つけ方の次に注意事項をまとめ、近いツボとの比較を置きました。研究と古典の配穴はその下で開けます。臨床演習には四診や配穴の比較を、症状ガイドには記録例の図を加えました。' },
  { date: '2026-11-24', label: '東洋医学の講義16本の図と文章を見直し', href: '/learn', text: '顔のほてりと足の冷えが出る時間帯、気と血の働き、五行の矢印などを、同じ基準で見比べられる図にしました。図と本文で同じ例を使い、長い説明は読みやすく分けています。' },
  { date: ATLAS_LEARNING_REVISED_AT, label: 'すねの比較図・要穴の分類・奇穴を追加', href: '/tsubo', text: '足三里・上巨虚・条口を一枚の図で見比べられます。要穴の分類から解説と一覧へ進めるようにし、奇穴の索引に太陽と印堂を掲載しました。' },
  { date: ACUPOINT_PAGE_REVISED_AT, label: '361のツボに名前の由来を追加', href: '/tsubo/li4#acupoint-name', text: 'ツボの場所の図に続いて、名前の由来、中国語での漢字の意味、声調付きのピンインを読めるようにしました。合谷の「谷」のように、ツボの場所と名前がどうつながるかを紹介します。' },
  { date: ACUPUNCTURE_RESEARCH.revisedAt, label: '鍼灸の安全性・口の乾燥・尿もれの研究を追加', links: [{ href: acupunctureResearchHref('anticoagulants-and-bleeding'), label: '抗凝固薬と出血' }, { href: acupunctureResearchHref('radiation-dry-mouth'), label: '口の乾燥' }, { href: acupunctureResearchHref('urinary-incontinence'), label: '尿もれ' }], text: '抗凝固薬を使う人の出血、放射線治療に伴う口の乾燥、尿もれの測り方を扱った研究を紹介します。膝の研究に英国とシンガポールの診療指針を加え、胸やけのガイドラインの出典も見直しました。' },
  { date: ACUPUNCTURE_RESEARCH.revisedAt, label: 'お灸・乳がん治療中の関節痛の研究解説を追加', links: [{ href: acupunctureResearchHref('moxibustion-knee-pain'), label: '膝へのお灸' }, { href: acupunctureResearchHref('aromatase-inhibitor-joint-pain'), label: '乳がん治療中の関節痛' }], text: '膝へのお灸で痛みとやけどを調べた試験や、乳がん治療中の関節痛を52週追った試験を紹介します。舌・脈・腹の観察や漢方の解説にも、原著で確認した研究を加えました。' },
  { date: ACUPUNCTURE_RESEARCH.revisedAt, label: '弁証・膝痛・片頭痛の研究教材を追加', links: [{ href: acupunctureResearchHref('pattern-diagnosis-agreement'), label: '弁証の一致を調べた研究' }, { href: acupunctureResearchHref('knee-osteoarthritis'), label: '膝の痛み' }, { href: MIGRAINE_RESEARCH_HREF, label: '片頭痛' }], text: '同じ腰痛の所見を二人の見立てで比べる演習を追加しました。膝痛・片頭痛の試験と症例演習をつなぎ、症状ガイド、ツボ図鑑、鍼灸の安全性、文献ライブラリも更新しました。' },
  { date: ACUPUNCTURE_RESEARCH.revisedAt, label: '鍼灸の研究解説を公開', links: [{ href: acupunctureResearchHref('low-back-pain-sciatica'), label: '腰痛と坐骨神経痛' }, { href: acupunctureResearchHref('postoperative-nausea'), label: '術後の吐き気' }, { href: acupunctureResearchHref('adverse-events'), label: '鍼灸の有害事象' }], text: '腰痛と坐骨神経痛、術後の吐き気と内関、鍼灸の有害事象を調べた研究を、対象・比較相手・結果の数え方から読み比べられます。ツボ図鑑にも、使われた経穴を原著で確認した試験を追加しました。' },
  { date: SYMPTOM_RESEARCH_REVISED_AT, label: '首の痛み・耳鳴り・膝痛の研究解説を追加', href: '/symptoms', text: '比較試験に参加した人、何と比べたか、痛みや生活への支障をどう測ったかを整理しました。膝の電気鍼の試験には、掲載誌の訂正通知も添えました。' },
  { date: '2026-11-21', label: 'ツボ図鑑の表示と索引を改善', href: '/tsubo', text: '検索欄と一覧が最初に表示されるようにしました。361のツボを部位と経絡の両方から探せます。症状を文章で検索したときも、関連するページが見つかりやすくなりました。' },
  { date: '2026-11-20', label: '20症例の設問と解説を改稿', href: '/cases', text: '本人が話した症状、四診で観察したこと、それらをもとに見立てを考えた理由を分けて書きました。図鑑では、研究で使ったツボと、何と比べたかを読みやすくしました。' },
  { date: '2026-11-20', label: '図鑑・記事・演習の文章を改稿', href: '/articles', text: '近くのツボと図のどこを比べるか、症状が出た時刻や困った動作をどう書くか、模擬症例のどの所見を根拠に考えるかを説明し直しました。' },
  { date: '2026-11-20', label: 'ツボを探す・講義を読む・演習を始める入口を整理', href: '/', text: 'トップから3つの学び方を選べます。ツボ図鑑は検索を上部に置き、講義と模擬症例には一覧やシリーズへ戻るリンクを追加しました。' },
  { date: ACUPOINT_MEASUREMENT_REVISED_AT, label: '361のツボの位置をWHO資料で確認', href: '/tsubo/basics/bone-cun', text: 'ツボの位置欄に日本語要約とWHO原本の該当ページを掲載しました。寸・指寸・指幅の測り方は、位置欄から直接開けます。' },
  { date: ATLAS_EVIDENCE_REVISED_AT, label: '研究を載せていなかった262穴の文献を調査', href: '/tsubo#atlas-research-index', text: 'PubMedとPubMed Centralでツボの名前を一つずつ調べ、人を対象とした比較試験で使われたツボと結果を確認できたものを追加しました。図鑑で原典と試験の限界を読めます。' },
  { date: ATLAS_EVIDENCE_REVISED_AT, label: 'ツボ図鑑に出典付きの臨床研究を追加', href: '/tsubo#atlas-research-index', text: 'ツボ一つを調べた試験や、複数のツボを使った試験を追加しました。試験でのツボの役割、比較した相手、結果と限界を論文とともに読めます。' },
  { date: '2026-11-19', label: 'ツボ図鑑の図解と症状ガイドを読みやすく', href: '/tsubo', text: '症状別ガイドの上部から関連するツボを開けるようにしました。361のツボのページで、そのツボに関係する論文や古典を読めるようにしました。' },
  { date: EXPANDED_ATLAS_REVISED_AT, label: '361のツボに場所の説明と3種類の図', href: '/tsubo#illustrated-points', text: '残り284のツボに、全身での位置・骨や筋などを目印にした拡大図・経絡の順序を示す図を掲載しました。各ページで場所の見つけ方、注意点、WHO資料の該当ページを確認できます。' },
  { date: '2026-11-19', label: '足裏・ひざ・すね・ふくらはぎの30穴を図解', href: '/tsubo#illustrated-points', text: 'くるぶしやひざ裏を起点にした距離と骨の前後を見分けられるように、30のツボに場所の説明と3種類の図を追加しました。' },
  { date: '2026-11-19', label: '足の甲・足首・足の縁の26穴を図解', href: '/tsubo#illustrated-points', text: 'くるぶしの前・下・後ろや、足の指の付け根と指のまたを見分けられるように、26のツボに場所の説明と3種類の図を追加しました。' },
  { date: '2026-11-18', label: 'ツボ図鑑・東洋医学・臨床演習を公開', href: '/', text: 'ツボや症状を名前で探せるようになりました。読み物、体質チェック、症例演習も会員登録なしで利用できます。' },
  { date: '2026-11-10', label: '当時の料金案内・問い合わせ・学習の入口を整理', retiredService: true, text: '当時の料金プランやお問い合わせをメニューから開けるようにしました。資料一覧には論文や古典の件数を表示しました。運営者の開業年月は2023年7月にそろえました。' },
  { date: '2026-10-18', label: 'PC・iPadの操作と記録・学習の流れを改善', href: '/learn', text: 'iPadのメニューや比較表、図を操作しやすくし、ツボの別の表記でも検索できるようにしました。講義は本文を読み、確認問題を解いて次へ進める流れに整えました。' },
  { date: '2026-10-18', label: '臨床メニューと演習の入口を再整理', href: '/clinical', text: '主訴別ガイドやツボの比較を開きやすくしました。演習の名前をそろえ、臨床演習の一覧と余白を整えました。' },
  { date: '2026-10-18', label: '保存一覧・スマホメニュー・経穴辞典を整理', href: '/tsubo', retiredService: true, text: '当時の保存一覧には最近の5件を表示しました。スマホのメニューをそろえ、ツボのページでは同じ操作のボタンを整理しました。' },
  { date: '2026-10-15', label: '本文・図解・理解度チェックを改善', href: '/curriculum/lecture-qiblood-2', text: '重なる説明を整理し、概念の比較や短い例から考える問題へ見直しました。同じ節の図解と挿絵の重複を減らし、WHO原資料で確認した定義と合谷の位置には、確認範囲と日付を掲載しています。' },
  { date: "2026-10-15", label: "講義の学習と復習に集中する構成へ", href: "/learn/review", text: "国家試験向けの専用演習を終了し、講義の復習にまとめました。解き直したときの復習予定と類題からの復帰を改善し、再訪時の入口、用語説明の操作、図の読み方を整えました。" },
  { date: '2026-10-12', label: 'ページの重複を減らし、検索と配穴メモを改善', href: '/learn', text: '講義とツボの説明、学習案内、メニューを整理しました。用語を検索したときは、短い定義を先に読めるようにしました。' },
  { date: '2026-10-12', label: '学習の入口・読書時間・概念比較・配穴の評価表示を改善', href: '/learn', text: 'トップから概論の第1講を開けるようにしました。11コースの読む時間の目安も載せました。病機論では同じ架空例で考え方を比べ、配穴演習では何をもとに点数を出すかを説明しました。' },
  { date: '2026-10-12', label: '抽象的な表現と不自然な日本語を改善', href: '/curriculum', text: '講義、確認問題52問の解説、12記事と用語集などの文章を読み直しました。何を比べ、どこを記録するかが伝わるように例を入れました。' },
  { date: '2026-10-12', label: '文章・学習導線・スマホの読みやすさを改善', href: '/learn', text: '講義や記事の説明を具体的に書き直しました。知らない言葉を調べたり、関連する確認問題や症例演習を開いたりしやすくしました。' },
  { date: '2026-10-09', label: '章末問題の独立化と初期計画書の具体化', href: '/curriculum', text: '章末の88問を、講義で学んだ分類の読み方や考え方を組み合わせて解く問題に替えました。全11章の記述問題に解答例を加えました。' },
  { date: '2026-10-09', label: '本文と用語集の整合性・基礎講義の接続を改善', href: '/curriculum', text: '病機論と用語集の説明で、東洋医学での考え方と研究結果が区別できるようにしました。基礎13講では、例を読んで確認する項目を示しました。' },
  { date: '2026-10-09', label: '講義本文・症例の接続・確認問題を改訂', href: '/curriculum', text: '29講の本文と確認問題を見直しました。症例では、何を比べ、何を記録するかを例で示しました。' },
  { date: '2026-10-09', label: 'トップの学習コースを整理', href: '/', text: 'トップに概論・陰陽・気血津液・臓腑の4コースを載せ、すべてのコースの一覧を開けるようにしました。' },
  { date: '2026-10-08', label: '章末演習・安全記述・スマホ表示を改善', href: '/curriculum', text: '全11章に9問ずつの確認問題と記述の練習を加えました。スマホで図を読みやすくし、八綱に入る前に何を読むかを示しました。' },
  { date: '2026-10-08', label: '概論から始まるカリキュラムへ再構成', href: '/learn', text: '概論4講、臓腑5講、経絡4講を加えました。気血津液と臓腑の基礎を先に学んでから、五行へ進める順番にしました。' },
  { date: '2026-10-08', label: '教材の整合性・復習の継続・一覧表示を改善', href: '/curriculum', text: '気血水の本文・図解・確認問題をそろえました。別の表記でも用語を探せるようにし、問題の解説から元の復習へ戻りやすくしました。' },
  { date: '2026-10-08', label: '症状別の入口・検索・出典を改善', href: '/symptoms', text: '症状からガイドと関連するツボを探しやすくしました。ツボの位置と注意点を先に読めるようにし、文献のどこを参照したかを記載しました。' },
  { date: '2026-10-05', label: 'スマホの表示と操作を整理', href: '/', text: 'スマホのトップで文章と検索欄を読みやすくしました。文字を拡大したときにもメニューを開きやすくしました。' },
  { date: '2026-10-04', label: '所見から記録・再評価へ', href: '/clinical', text: '臨床演習の入口と6つの主訴別ガイドを追加しました。講義から見立てを見直す演習へ進めるようにしました。' },
  { date: '2026-10-04', label: '途中から続ける・目的から探す', href: '/articles', text: '記事を前に読んだ節から再開できるようにしました。検索結果の種類と件数が分かるようにし、スマホのメニューを扱いやすくしました。' },
  { date: '2026-10-04', label: '考え方から復習・記録へ', href: '/learn/review', text: '症例で判断に迷ったとき、関連する解説や問題を開けるようにしました。同じコースで続けて学べるように案内を整えました。' },
  { date: '2026-10-03', label: '当時の目的別の学習コース', retiredService: true, text: '当時の学習コースでは、陰陽・五行・気血津液の3コースを用意しました。途中の講義や、間違えた問題から学び直せるようにしました。' },
  { date: '2026-10-03', label: '検索と利用案内', href: '/learn', text: '前の検索語を使って探し直したり、ツボの絞り込みを解除したりしやすくしました。教材のどこまで確認できたかの案内も見直しました。' },
  { date: '2026-10-03', label: '図解と記事の回遊', href: '/articles', text: '12の記事と陰陽の4講義に、合わせて20の図を加えました。テーマから探したり、関連記事へ進んだりしやすくしました。' },
  { date: '2026-10-03', label: '導線と読みやすさ', href: '/tsubo', text: 'スマホでツボや文献を探しやすくしました。ページ内の目次を見つけやすくし、文字の大きさや余白をそろえました。' },
  { date: '2026-10-03', label: '教材の説明を見直し', href: '/editorial-policy', text: '陰陽の講義や図で、伝統的な説明と現代医学の研究結果を区別して書きました。古典の引用には参照した箇所を示しました。' },
  { date: '2026-10-03', label: '経穴の情報と操作', href: '/tsubo/li4', text: '合谷の位置が分かりやすいよう、図の目印と説明をそろえました。スマホでツボを比較したり復習したりしやすくしました。' },
  { date: SITE_REVISED_AT, label: '受診と施術の安全性', href: '/safety', text: '受診を急ぐ症状を読みやすくしました。図鑑はツボの目印と周りの構造を確認できる説明にしました。' },
  { date: SITE_REVISED_AT, label: '文献の照合', href: '/editorial-policy', text: '出典の誤りを直し、文献の題名・著者の確認と、本文のどこを参照したかを分けて示しました。' },
  { date: SITE_REVISED_AT, label: '当時のログイン・契約管理', retiredService: true, links: [{ href: '#membership-ended', label: '会員サービス終了のお知らせ' }], text: '当時の会員サービスでは、Googleでログインし、契約や支払いの状況を確認できるようにしました。' },
  { date: SITE_REVISED_AT, label: '検索・情報表示', href: '/tsubo/li4', text: 'ツボを別の書き方でも探せるようにしました。参照した文献を図鑑から直接開けるようにしました。' },
  { date: SITE_REVISED_AT, label: '学習・復習', href: '/learn/review#learning-review', text: '問題の内容を見直し、復習する問題の解説から講義や症例へ進みやすくしました。' },
  { date: SITE_REVISED_AT, label: '症例演習', href: '/simulator#case-training', text: '症例演習で、選んだ答えとその理由を別々に確かめられるようにしました。追加で確認したい情報も解説に示しました。' },
] as const;
