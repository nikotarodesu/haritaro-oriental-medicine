import { SYMPTOMS, SYMPTOM_SAFETY_GUIDANCE } from '@/data/symptomData';
import { MEDICAL_SAFETY_SOURCES } from '@/data/medicalSafety';
import { PUBLIC_SYMPTOM_CONTENT } from '@/data/publicSymptoms';
import { SYMPTOM_RESEARCH_NOTES } from '@/data/symptomResearchNotes';
import { VERIFIED_PAPERS } from '@/data/references/papersData';
import type { SymptomGuide } from '@/types/oriental';
import { SYMPTOM_GUIDES_REVISED_AT, symptomGuidePath } from './symptomGuidePaths';
import { getSymptomStudies } from '@/data/tsubo/atlas/evidence';
import { getAcupointByCode } from '@/data/tsubo';
import { seriesPageTitle, SITE_AUTHOR } from '@/config/seo';
import { PAGE_REVISIONS } from '@/config/contentUpdates';

export { SYMPTOM_GUIDES_REVISED_AT, symptomGuidePath } from './symptomGuidePaths';
const BASE_URL = 'https://www.haritaro.jp';

interface LearningResources {
  lectureId: string;
  articleId?: string;
  caseId?: string;
  clinicalSlug?: string;
  paperIds?: string[];
  perspectiveCaseId?: string;
}

// Links reference existing lessons, fictional exercises and audited bibliography.
// They do not establish a cause, diagnosis or a treatment for the reader.
export const SYMPTOM_LEARNING_RESOURCES: Record<string, LearningResources> = {
  'headache-stiff-neck': { lectureId: 'lecture-diagnosis-2', articleId: 'science-of-acupuncture-neuroscience', caseId: 'case-01-headache-liver-fire', clinicalSlug: 'headache', paperIds: ['meta-musculoskeletal-pain-yuan-2016'], perspectiveCaseId: 'headache-migraine' },
  'stress-insomnia': { lectureId: 'lecture-lifedynamics-2', articleId: 'science-of-qi-blood-fluid', caseId: 'case-05-insomnia-heart-kidney', clinicalSlug: 'sleep', paperIds: ['insomnia-acupuncture-systematic-review-cao-2009', 'perimenopausal-insomnia-electroacupuncture-li-2020'], perspectiveCaseId: 'insomnia-autonomic' },
  'stomach-fatigue': { lectureId: 'lecture-lifedynamics-3', articleId: 'east-west-integrative-gerd-gastric', clinicalSlug: 'digestion', paperIds: ['fgid-emotional-symptoms-acupuncture-meta-analysis-wang-2022'], perspectiveCaseId: 'gerd-gastric' },
  'menstrual-pain-chill': { lectureId: 'lecture-pathomechanism-5', articleId: 'science-of-qi-blood-fluid', caseId: 'case-03-dysmenorrhea-cold-stasis' },
  'chronic-fatigue-lethargy': { lectureId: 'lecture-pathomechanism-3', articleId: 'science-of-qi-blood-fluid', caseId: 'case-02-fatigue-spleen-deficiency', clinicalSlug: 'fatigue', paperIds: ['cfs-acupuncture-moxibustion-hrv-li-2025'] },
  'lower-back-pain-sciatica': { lectureId: 'lecture-diagnosis-2', articleId: 'science-of-acupuncture-neuroscience', clinicalSlug: 'back', paperIds: ['chronic-low-back-pain-ankle-acupuncture-fmri-xiang-2021', 'meta-musculoskeletal-pain-yuan-2016'] },
  'eye-strain-fatigue': { lectureId: 'lecture-diagnosis-2', articleId: 'science-of-yinyang-gogyo' },
  'constipation-ibs': { lectureId: 'lecture-lifedynamics-3', articleId: 'science-of-qi-blood-fluid', paperIds: ['fgid-emotional-symptoms-acupuncture-meta-analysis-wang-2022'] },
  'dizziness-tinnitus': { lectureId: 'lecture-pathomechanism-4', articleId: 'science-of-qi-blood-fluid', caseId: 'case-09-vertigo-phlegm-dampness' },
  'climacteric-hot-flash': { lectureId: 'lecture-lifedynamics-2', articleId: 'science-of-yinyang-gogyo', caseId: 'case-04-menopause-yin-deficiency', paperIds: ['menopausal-symptoms-hrv-japanese-acupuncture-kouzuma-2022', 'perimenopausal-insomnia-electroacupuncture-li-2020'] },
  'allergic-rhinitis-hayfever': { lectureId: 'lecture-diagnosis-2', articleId: 'science-of-yinyang-gogyo' },
  'knee-joint-pain': { lectureId: 'lecture-diagnosis-2', articleId: 'science-of-acupuncture-neuroscience', paperIds: ['meta-musculoskeletal-pain-yuan-2016'] },
};

export function getSymptomGuide(slug: string) {
  return SYMPTOMS.find(guide => guide.id === slug);
}

export function getSymptomGuideRevision(guide: SymptomGuide) {
  return PAGE_REVISIONS[symptomGuidePath(guide)] ?? SYMPTOM_GUIDES_REVISED_AT;
}

export function getAcupointGuideLinks(code: string, editorialLinks: readonly { href: string; label: string }[] = []) {
  const codeLower = code.toLowerCase();
  const links = new Map(editorialLinks.map(link => [link.href, link]));
  for (const guide of SYMPTOMS) {
    if (!guide.recommendedTsuboIds.includes(codeLower)) continue;
    const href = symptomGuidePath(guide);
    if (!links.has(href)) links.set(href, { href, label: `${guide.title}の症状ガイド` });
  }
  if ([...links.keys()].some(href => href.startsWith('/symptoms/'))) links.delete('/symptoms');
  return [...links.values()];
}

const GUIDE_PREVIEWS: Record<string, readonly [string, string]> = {
  'headache-stiff-neck': ['頭痛・首肩こりの受診の目安と記録例','頭痛と首・肩のこわばりが始まった時刻を分けて記録する例を紹介します。'],
  'stress-insomnia': ['寝つけない・夜中に目が覚めるときの受診の目安','寝つくまでの時間や夜中に目覚めた回数、翌日の眠気を記録する例です。'],
  'stomach-fatigue': ['胃もたれ・食欲不振・軟便の受診の目安','食べた量と、食後に胃が重くなった時刻、便の状態を記録する例です。'],
  'menstrual-pain-chill': ['月経痛・冷え・脚のむくみの受診の目安','月経開始日と痛みが出た日、むくみの左右差を記録する例を紹介します。'],
  'chronic-fatigue-lethargy': ['疲れが続く・朝起きられないときの受診の目安','疲れが強まる時間帯や、着替えや家事などで負担を感じた場面を記録する例です。'],
  'lower-back-pain-sciatica': ['腰痛・ぎっくり腰・坐骨神経痛の受診の目安','腰だけが痛む場合と脚まで痛む場合を比べ、しびれの範囲を記録する例を紹介します。'],
  'eye-strain-fatigue': ['目の疲れ・乾き・かすみの受診の目安','目が乾くまでの時間や、かすみが左右どちらに出たかを記録する例です。'],
  'constipation-ibs': ['便秘・おなかの張り・便通の変化と受診の目安','排便の前後で張りがどう変わったか、便の回数や硬さと一緒に記録する例です。'],
  'dizziness-tinnitus': ['めまい・耳鳴り・ふらつきの受診の目安','めまいの感じ方や、耳の症状が始まった時刻と左右の違いを記録する例です。'],
  'climacteric-hot-flash': ['更年期のほてり・冷えのぼせの受診の目安','ほてりが続いた時間や、寝汗で目を覚ました時刻を記録する例を紹介します。'],
  'allergic-rhinitis-hayfever': ['花粉症・アレルギー性鼻炎・鼻づまりの受診の目安','外出中と帰宅後の鼻水や目のかゆみ、睡眠への影響を記録する例です。'],
  'knee-joint-pain': ['ひざの痛み・階段での違和感と受診の目安','階段を上るときと下りるときの違いや、ひざのどこが痛むかを記録する例です。']
};

export function symptomGuideTsuboNames(guide: SymptomGuide) {
  return guide.recommendedTsuboIds.slice(0, 3).flatMap(code => {
    const point = getAcupointByCode(code);
    return point ? [point.name] : [];
  });
}

export function symptomGuideTitle(guide: SymptomGuide) {
  const names = symptomGuideTsuboNames(guide);
  const heading = GUIDE_PREVIEWS[guide.id]?.[0] ?? guide.title + 'の受診の目安';
  return seriesPageTitle(heading + (names.length ? '｜' + names.join('・') + 'の位置図' : ''), "dictionary");
}

export function symptomGuideSummary(guide: SymptomGuide) {
  return PUBLIC_SYMPTOM_CONTENT[guide.id]?.summary ?? guide.summary;
}

export function symptomGuideDescription(guide: SymptomGuide) {
  const names = symptomGuideTsuboNames(guide);
  const example = GUIDE_PREVIEWS[guide.id]?.[1] ?? symptomGuideSummary(guide);
  return example + (names.length ? '受診の目安と、' + names.join('・') + 'の位置図・注意事項へのリンクをまとめました。' : '受診の目安を紹介します。');
}

export function getSymptomGuideSources(guide: SymptomGuide) {
  const safetySources = SYMPTOM_SAFETY_GUIDANCE[guide.id]?.sources ?? [];
  const dailyLifeSources = PUBLIC_SYMPTOM_CONTENT[guide.id]?.dailyLifeSources ?? [];

  return [
    ...safetySources.map(source => {
      const dailyLife = dailyLifeSources.find(candidate => candidate.url === source.url);
      return dailyLife
        ? { ...source, section: `${source.section} / ${dailyLife.section}`, scope: '受診の目安・日常の工夫' }
        : { ...source, scope: '受診の目安' };
    }),
    ...dailyLifeSources.map(source => ({ ...source, scope: '日常の工夫' })),
    { ...MEDICAL_SAFETY_SOURCES.jsam, scope: '鍼灸の安全性' },
    { ...MEDICAL_SAFETY_SOURCES.nccih, scope: '鍼灸研究の読み方・安全性' },
  ].filter((source, index, sources) => sources.findIndex(candidate => candidate.url === source.url) === index);
}

export function getSymptomRelatedPapers(guide: SymptomGuide) {
  return (SYMPTOM_LEARNING_RESOURCES[guide.id]?.paperIds || []).flatMap(id => {
    const paper = VERIFIED_PAPERS.find(candidate => candidate.id === id);
    return paper ? [paper] : [];
  });
}

function breadcrumbs(guide?: SymptomGuide) {
  const items = [
    { name: 'ホーム', item: BASE_URL },
    { name: '症状別ガイド', item: `${BASE_URL}/symptoms` },
    ...(guide ? [{ name: guide.title, item: `${BASE_URL}${symptomGuidePath(guide)}` }] : []),
  ];
  return { '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item })) };
}

export function getSymptomsIndexJsonLd(title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': `${BASE_URL}/symptoms#webpage`, url: `${BASE_URL}/symptoms`, name: title, description, inLanguage: 'ja', mainEntity: { '@id': `${BASE_URL}/symptoms#guides` } },
      { '@type': 'ItemList', '@id': `${BASE_URL}/symptoms#guides`, itemListElement: SYMPTOMS.map((guide, index) => ({ '@type': 'ListItem', position: index + 1, name: guide.title, url: `${BASE_URL}${symptomGuidePath(guide)}` })) },
      breadcrumbs(),
    ],
  };
}

export interface SymptomGuideFaq {
  question: string;
  answer: string;
}

/**
 * FAQ は新規の医療的主張を足さず、ガイド本文（受診の目安・受診時に伝えること・
 * 日常の工夫・教材に出てくるツボ）の言い換えと再構成だけで組み立てる。
 */
export function getSymptomGuideFaqs(guide: SymptomGuide): SymptomGuideFaq[] {
  const content = PUBLIC_SYMPTOM_CONTENT[guide.id];
  if (!content) return [];
  const safety = SYMPTOM_SAFETY_GUIDANCE[guide.id];
  const faqs: SymptomGuideFaq[] = [];
  if (safety) {
    faqs.push({
      question: `${guide.title}で、受診を急いだほうがよいのはどんなときですか？`,
      answer: [safety.message, content.safetyNote].filter(Boolean).join(' '),
    });
  }
  if (content.observations.length > 0) {
    faqs.push({
      question: '受診するときに、何を伝えるとよいですか？',
      answer: `次のことを書いておくと伝えやすくなります。${content.observations.join('／')}`,
    });
  }
  if (content.dailyLife.length > 0) {
    faqs.push({
      question: '日常生活でできる工夫はありますか？',
      answer: content.dailyLife.slice(0, 2).map(item => `${item.title}：${item.body}`).join(' '),
    });
  }
  if (guide.recommendedTsuboIds.length > 0) {
    faqs.push({
      question: 'このガイドに出てくるツボは、どこで確認できますか？',
      answer: 'ガイドに出てくるツボは、ツボ図鑑の各ページで位置と安全上の注意を確認できます。教材に出てくるツボであり、自分の症状への施術の指示ではありません。',
    });
  }
  return faqs;
}

export function getSymptomGuideJsonLd(guide: SymptomGuide) {
  const url = `${BASE_URL}${symptomGuidePath(guide)}`;
  const citations = [
    ...getSymptomGuideSources(guide),
    ...(SYMPTOM_RESEARCH_NOTES[guide.id]?.sources ?? []),
    ...getSymptomStudies(guide.id).flatMap(study => study.sources),
  ];
  const faqs = getSymptomGuideFaqs(guide);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': ['WebPage', 'MedicalWebPage', 'LearningResource'], '@id': `${url}#webpage`, url, name: symptomGuideTitle(guide), description: symptomGuideDescription(guide), inLanguage: 'ja', learningResourceType: '症状別学習ガイド', author: SITE_AUTHOR, dateModified: getSymptomGuideRevision(guide), isPartOf: { '@id': `${BASE_URL}/symptoms#webpage` }, citation: [...new Set(citations.map(source => source.url))] },
      breadcrumbs(guide),
      ...(faqs.length > 0 ? [{
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        url,
        inLanguage: 'ja',
        isPartOf: { '@id': `${url}#webpage` },
        mainEntity: faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }] : []),
    ],
  };
}
