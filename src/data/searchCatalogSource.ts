// Build-time source only: client components import the generated searchCatalog instead.
import { getAcupointByCode, getAllAcupoints } from "@/data/tsubo/index";
import { CURRICULUM_DATA } from "@/data/curriculumData";
import { KIKEI_VESSELS } from "@/data/kikeiData";
import { CLINICAL_CASES } from "@/data/clinicalCasesData";
import { GLOSSARY_TERMS } from "@/data/glossaryData";
import { CLASSICAL_TEXTS } from "@/data/classicalTextsData";
import { VERIFIED_PAPERS as PAPERS_DATABASE } from "@/data/references/papersData";
import { ARTICLES } from "@/data/articleData";
import { ACUPUNCTURE_RESEARCH_ARTICLES } from "@/data/acupunctureResearch/index";
import { SYMPTOMS, SYMPTOM_SAFETY_GUIDANCE } from "@/data/symptomData";
import { PUBLIC_SYMPTOM_CONTENT } from "@/data/publicSymptoms";
import { symptomLookupTerms, symptomSafetySearch } from "@/data/symptomLookupTerms";
import { getPublicLectureArticle, getPublicLectureSeries } from "@/data/publicLectures/index";
import { readingUnits } from "@/data/publicLectures/readingUnits";
import { PUBLIC_ARCHIVE_CASES } from "@/data/cases/archiveCases";
import { TOOL_CATALOG } from "@/config/toolCatalog";

import { REFLECTION_CASES } from "@/data/learningReflectionCatalog";
import { CLINICAL_COMPLAINTS } from "@/data/clinicalWorkflow";
import type { SearchResultItem } from "@/types/searchCatalog";
import { ACUPUNCTURE_GUIDE, ACUPUNCTURE_RESEARCH, acupunctureResearchHref, NINE_NEEDLES_GUIDE } from "@/config/acupunctureLearning";
import { EXTRA_POINTS, EXTRA_POINTS_PATH } from "@/data/tsubo/extraPoints";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import { TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import { NEARBY_COMPARISON_LINKS } from "@/data/tsubo/atlas/nearbyComparisonLinks";
import { ATLAS_LEARNING_PAIRS, atlasLearningPairHref } from "@/data/tsubo/atlas/learningPairs";
import { ACUPOINT_PAIRS_PATH } from "@/data/tsubo/atlas/featuredPairs";
import { NOTE_POSTS } from "@/data/notePosts";
import { RESEARCH_ARTICLES } from "@/data/researchData";
import { COURSE_MINI_CASES } from "@/data/courseMiniCases";
import { atlasLocationWithoutUnitNote } from "@/data/tsubo/friendlyLocations";
import { getPointLocationLabels } from "@/data/tsubo/pointLocationLabels";

const guideLookupTerms = ["鍼灸", "鍼灸入門", "はじめての鍼灸", "はり", "鍼", "灸", "お灸", "はりとお灸", "はり・お灸・ツボ押しの違い", "ツボ押しとの違い"];
const nineNeedlesLookupTerms = ["九鍼", "古代九鍼", "古代の九鍼", "九鍼十二原", "九鍼十二原篇"];
const historyLookupTerms = ["鍼灸の歴史", "日本の鍼灸の歴史", "管鍼法"];

const progressiveCaseDescriptions: Readonly<Record<string, string>> = {
  'fatigue-reasoning': '疲れが出る時間と便の変化を別々に聞き、候補を絞る練習',
  'back-pain-referral': '急な腰痛の相談から、受診を優先する手がかりを探す練習',
  'mixed-temperature': 'ほてりと冷えが出る部位と時刻を比べる練習',
};

// Index only public metadata in the quick search. Long passages stay on the server.
const researchTerms = ["PSQI", "CRP", "VAS", "CET", "LCQ", "留針時間", "用量反応", "睡眠の質", "ピッツバーグ睡眠質問票", "レスター咳嗽質問票", "せきの評価テスト", "曲線下面積", "炎症のマーカー"];
const researchEntries = RESEARCH_ARTICLES.map((article): SearchResultItem => {
  const about = article.about.join(" ");
  const results = article.results.join(" ");
  const text = [about, results, ...article.limitations].join(" ");
  return {
    id: `research-${article.slug}`, type: "paper", title: article.title,
    subtitle: article.summary, badge: "研究アーカイブ", url: `/research/${article.slug}`,
    // An outcome explained in both the study overview and the results is a direct
    // lookup. Incidental mentions remain searchable, regardless of article order.
    exactTerms: researchTerms.filter(term => {
      // PSQI was a secondary measure in the fatigue trial. Keep it in tags below.
      if (term === "PSQI" && article.slug === "cancer-related-fatigue-acupuncture-rct") return false;
      return about.includes(term) && results.includes(term);
    }),
    tags: [article.title, article.paperTitle, article.authors, article.design, article.journal,
      article.paperPublishedAt, "PMID " + article.pmid, "DOI " + article.doi, ...article.symptomTags,
      "研究", "論文", ...article.points.flatMap(point => [point.name, point.codeLabel]),
      ...researchTerms.filter(term => text.includes(term))],
  };
});

const STATIC_TOOLS: SearchResultItem[] = [
  {
    id: "reading-index", type: "tool", title: "東洋医学の講義の目次", badge: "東洋医学の講義",
    subtitle: "章を開いて、読みたい講義を選べます。", url: "/learn#reading-topics",
    exactTerms: ["講義", "講義目次", "講義の目次", "講義一覧", "東洋医学の講義", "目次"],
    tags: ["講義目次", "講義一覧", "カリキュラム"],
  },
  {
    id: "exercise-index", type: "tool", title: "演習の目次", badge: "演習",
    subtitle: "図鑑や臨床演習に関連する教材を探せます。", url: "/learn#exercise-topics",
    exactTerms: ["演習目次", "演習の目次", "演習一覧"], tags: ["演習目次", "演習一覧"],
  },
  {
    id: "mini-case-index", type: "tool", title: "ミニケース", badge: "演習",
    subtitle: "短い架空の事例を読み、分かることや次に確かめたいことを考えます。", url: "/learn#mini-case-topics",
    exactTerms: ["ミニケース", "ミニケース一覧"], tags: Object.values(COURSE_MINI_CASES).map(item => item.title),
  },
  {
    id: "tsubo-index", type: "tool", title: "ツボ図鑑", badge: "図鑑",
    subtitle: "経脈や体の部位から361穴の位置を調べられます。", url: "/tsubo",
    exactTerms: ["ツボ", "経穴", "ツボ図鑑", "経穴図鑑", "ツボ一覧", "経穴一覧", "ツボの一覧", "経穴の一覧"], tags: ["経穴", "経穴図鑑", "一覧"],
  },
  {
    id: "tsubo-practice", type: "tool", title: "ツボの復習", badge: "演習",
    subtitle: "経脈や部位を選んで、ツボの位置と分類を小テストで確かめます。", url: "/tsubo/practice",
    exactTerms: ["ツボの復習", "経穴の復習", "ツボ復習", "経穴復習", "ツボクイズ", "経穴クイズ"],
    tags: ["ツボの小テスト", "ツボの練習", "経穴の練習", "経穴", "クイズ"],
  },
  {
    id: "glossary-index", type: "tool", title: "東洋医学の用語集", badge: "用語集",
    subtitle: "専門用語の読み方や意味を調べられます。", url: "/glossary",
    exactTerms: ["用語集", "用語辞典", "専門用語", "用語一覧"], tags: ["東洋医学用語集", "用語辞典"],
  },
  {
    id: "contact", type: "tool", title: "お問い合わせ", badge: "サイト案内",
    subtitle: "記事の訂正やサイトの使い方、取材などについて連絡できます。", url: "/contact",
    exactTerms: ["お問い合わせ", "問い合わせ", "問合せ", "お問合せ", "連絡先", "訂正依頼"],
    tags: ["問い合わせフォーム", "連絡先", "誤字", "修正依頼"],
  },
  {
    id: "site-about", type: "tool", title: "はり太郎について", badge: "サイト案内",
    subtitle: "運営者のプロフィールと資格を紹介します。", url: "/about",
    exactTerms: ["運営者", "運営者情報", "プロフィール", "はり太郎について"], tags: ["著者", "執筆者"],
  },
  {
    id: "editorial-policy", type: "tool", title: "医学記述・出典の確認方針", badge: "サイト案内",
    subtitle: "論文や古典の確認範囲、第三者による監修の状況を掲載しています。", url: "/editorial-policy",
    exactTerms: ["編集方針", "確認方針", "監修", "監修者", "出典の確認"], tags: ["編集方針", "監修者"],
  },
  {
    id: "safety-guide", type: "tool", title: "受診の目安と鍼灸の安全性", badge: "一般向けガイド",
    subtitle: "受診を急ぐときの目安と、鍼灸を受ける前後に確かめることを調べられます。", url: "/safety",
    exactTerms: ["受診の目安", "鍼灸の安全性", "安全性", "救急受診"], tags: ["受診目安", "救急受診", "安全性", "胸痛", "胸が痛い", "息苦しい", "ろれつが回らない", "突然の激しい頭痛", "妊娠中", "ツボの押し方", "腹痛", "お腹が痛い"],
  },
  {
    id: "updates", type: "tool", title: "更新情報", badge: "サイト案内",
    subtitle: "新しく公開した教材や解説、図の修正履歴を確認できます。", url: "/updates",
    exactTerms: ["更新情報", "更新履歴", "新着", "新着情報", "お知らせ"], tags: ["更新履歴", "新着情報", "お知らせ"],
  },
  {
    id: "privacy", type: "tool", title: "プライバシーポリシー・免責事項", badge: "サイト案内",
    subtitle: "取得する情報や広告・アクセス解析での外部送信について説明しています。", url: "/privacy",
    exactTerms: ["プライバシーポリシー", "プライバシー", "個人情報", "免責事項"], tags: ["個人情報", "Cookie", "クッキー"],
  },
  { id: "tool-learning-essentials", type: "tool", title: "東洋医学の要点", subtitle: "陰陽・気血津液・経絡などの基本を一問ずつ確認する", badge: "学習ガイド", url: "/learn/essentials", tags: ["東洋医学", "要点", "まとめ", "基礎", "陰陽", "気血津液", "経絡"] },
  { id: 'clinical-home', type: 'tool', title: '臨床演習', subtitle: '体質チェック、模擬症例、主訴別の確認ガイドを選ぶ', badge: '臨床', url: '/clinical', tags: ['主訴','問診','臨床','鍼灸師'] },
  { id: 'clinical-simulation', type: 'tool', title: '臨床シミュレーション（ゲーム）', subtitle: '見習いから独立開業までの90日間。架空の患者さんの経過を追い、18種類の証と複合症例で問診・観察・証立て・配穴を練習できます。開業後も期限なく遊べます。', badge: '学習ゲーム', url: '/clinical/simulation', tags: ['ゲーム','臨床ゲーム','学習ゲーム','シミュレーション','シミュレーター','シュミレーション','鍼灸','問診','四診','弁証','証立て','配穴','模擬症例','主証','兼証','複合症例','再来院','独立開業','エンドレス'] },
  { id: 'note-index', type: 'article', title: 'はり太郎のnote記事', subtitle: 'ツボの話、日々の臨床、実践論と治法論の連載', badge: 'note', url: '/note', tags: ['はり太郎','note','ノート','実践論','治法論'] },
  { id: 'research-home', type: 'paper', title: '研究アーカイブ', subtitle: '鍼灸に関する新しい研究を、結果と限界をセットで紹介する記録', badge: '研究', url: '/research', tags: ['研究','論文','エビデンス','ランダム化比較試験','新しい研究'] },
  ...researchEntries,
  ...NOTE_POSTS.map(post => ({ id: 'note-' + post.id, type: 'article' as const, title: post.title, subtitle: 'はり太郎のnote記事一覧で見る', badge: 'note', url: '/note#' + post.id, tags: ['note', post.topic, ...(post.topic === 'お知らせ' ? ['はり太郎SOLO','SOLO','CAMPFIRE','電子カルテ'] : [])] })),
  ...CLINICAL_COMPLAINTS.map(item => ({ id: `clinical-${item.slug}`, type: 'tool' as const, searchRole: 'professional-guide' as const, title: `${item.title}の問診・再評価`, subtitle: item.summary, badge: '臨床演習ガイド', url: `/clinical/symptoms/${item.slug}`, tags: [item.title,'主訴','問診','四診','再評価','鍼灸師の確認ガイド'] })),
  { id: 'clinical-records', type: 'tool' as const, searchRole: 'professional-guide' as const, title: '鍼灸のカルテ（施術録）の書き方', subtitle: '書く項目の型とSOAPの記入例・見本、処方の記法、保存期間をまとめた鍼灸師向けガイド', badge: '臨床演習ガイド', url: '/clinical/records', tags: ['カルテ','施術録','書き方','SOAP','記入例','記録','処方','配穴','保存期間','鍼灸師の確認ガイド'] },
  { id: 'yosei-guide-index', type: 'tool', title: '結果別の養生ガイド', subtitle: '気血水チェックの6分類ごとに、起居・食・運動・気持ちの養生をまとめたガイド', badge: '養生', url: '/diagnosis/guide', tags: ['養生','気血水','体質','気虚','気滞','血虚','瘀血','痰湿','陽虚'] },
  { id: 'yosei-kikyo', type: 'tool', title: '気虚の養生ガイド', subtitle: '疲れやすさのタイプに、起居・食・運動・気持ちの工夫と関連するツボ', badge: '養生', url: '/diagnosis/guide/kikyo', tags: ['気虚','養生','疲れ','食欲','足三里','気海'] },
  { id: 'yosei-kitai', type: 'tool', title: '気滞の養生ガイド', subtitle: '張りやつかえが出やすいタイプに、巡りを止めない生活の工夫と関連するツボ', badge: '養生', url: '/diagnosis/guide/kitai', tags: ['気滞','養生','張り','イライラ','太衝','内関'] },
  { id: 'yosei-kekkyo', type: 'tool', title: '血虚の養生ガイド', subtitle: '乾きや立ちくらみのタイプに、食事と目の使い方の工夫と関連するツボ', badge: '養生', url: '/diagnosis/guide/kekkyo', tags: ['血虚','養生','乾燥','めまい','三陰交','血海'] },
  { id: 'yosei-oketsu', type: 'tool', title: '瘀血の養生ガイド', subtitle: '同じ場所の痛みが出やすいタイプに、固めない生活と全身を動かす習慣', badge: '養生', url: '/diagnosis/guide/oketsu', tags: ['瘀血','養生','生理痛','合谷','三陰交'] },
  { id: 'yosei-suitai', type: 'tool', title: '水滞・痰湿の養生ガイド', subtitle: 'むくみや体の重さのタイプに、巡る条件をそろえる工夫と関連するツボ', badge: '養生', url: '/diagnosis/guide/suitai', tags: ['水滞','痰湿','養生','むくみ','陰陵泉','豊隆'] },
  { id: 'yosei-yokyo', type: 'tool', title: '陽虚の養生ガイド', subtitle: '冷えのタイプに、冷やさない暮らしと温かい食事の工夫と関連するツボ', badge: '養生', url: '/diagnosis/guide/yokyo', tags: ['陽虚','養生','冷え','命門','腎兪','関元'] },
  {
    id: "tool-kokushi",
    type: "tool",
    title: TOOL_CATALOG.kokushi.title,
    subtitle: TOOL_CATALOG.kokushi.description,
    badge: "学習ツール",
    url: "/learn/review",
    exactTerms: ["確認問題と復習", "講義の復習"],
    tags: ["復習", "講義", "確認問題", "間隔復習", "回答履歴", "講義の復習"],
  },
  {
    id: "tool-simulator",
    type: "tool",
    title: TOOL_CATALOG.simulator.title,
    subtitle: TOOL_CATALOG.simulator.description,
    badge: "演習",
    url: "/simulator",
    tags: ["シミュレーター", "弁証", "配穴", "八綱", "気血水", "臓腑", "鑑別"],
  },
  {
    id: "tool-simulator-compare",
    type: "tool",
    title: "鑑別例を見比べる",
    subtitle: "固定3組の教材例で、所見・伝統的な分類・配穴意図の違いを見比べる",
    badge: "臨床鑑別",
    url: "/simulator#comparison-examples",
    tags: ["鑑別", "比較", "シミュレーター", "並列", "2案", "証の比較"],
  },
  {
    id: "tool-library",
    type: "tool",
    title: "文献・古典・症例教材",
    subtitle: "病名、ツボの名前、古典の書名で資料を探す",
    badge: "文献",
    url: "/library",
    tags: ["古典", "素問", "霊枢", "難経", "論文", "エビデンス", "治未病", "ライブラリ"],
  },
  {
    id: "tool-symptoms",
    type: "tool",
    title: "一般向けの症状別ガイド",
    subtitle: "頭痛・不眠・腰痛などの受診の目安と、受診時に伝える症状の記録例",
    badge: "症状別ガイド",
    url: "/symptoms",
    tags: ["症状", "セルフケア", "お悩み", "頭痛", "肩こり", "不眠", "胃もたれ", "生理痛", "冷え性"],
  },
  {
    id: "tool-haiketsu-optimizer",
    type: "tool",
    title: TOOL_CATALOG.haiketsu.title,
    subtitle: TOOL_CATALOG.haiketsu.description,
    badge: "演習",
    url: "/practice/haiketsu",
    tags: ["配穴", "処方", "原穴", "絡穴", "四関", "四総穴", "組み合わせ"],
  },
  {
    id: "tool-tsubo-compare",
    type: "tool",
    title: "ツボを比べる",
    subtitle: "合谷と太衝、足三里と三陰交などの位置と目印を並べて比べます。",
    badge: "学習ツール",
    url: "/tsubo/compare",
    exactTerms: ["ツボを比べる", "経穴比較", "経穴比較ツール"],
    tags: ["比較", "鑑別", "経穴", "ツボ比較", "経穴比較"],
  },
  {
    id: "tool-tsubo-pairs",
    type: "tool",
    title: "ツボの組み合わせ（配穴）",
    subtitle: "四関穴など、一緒に使われたツボの位置を図で比べ、古典の記述や研究結果を読みます。",
    badge: "ツボ図鑑",
    url: ACUPOINT_PAIRS_PATH,
    exactTerms: ["四関穴", "ツボの組み合わせ", "配穴の一覧", "ツボの併用"],
    tags: ["配穴", "組み合わせ", "経穴", "四関穴", "八脈交会穴", "古典", "臨床試験"],
  },
  {
    id: "tool-basics-cun",
    type: "tool",
    title: "骨度法・寸の割り出しガイド",
    subtitle: "全身の骨度分寸（等分法・指寸同身寸）の基準と正確な取穴のコツ",
    badge: "解剖基礎",
    url: "/tsubo/basics/bone-cun",
    tags: ["骨度法", "寸", "取穴", "解剖", "基準"],
  },
  {
    id: "tool-traditional-symptom-index",
    type: "tool",
    title: TSUBO_SYMPTOM_INDEX_TITLE,
    subtitle: "伝統資料で各症状とともに挙げられたツボと、その出典を調べる",
    badge: "ツボ図鑑",
    url: TSUBO_SYMPTOM_INDEX_PATH,
    tags: ["伝統資料", "症状別索引", "経穴", "出典"],
  },
  {
    id: "tool-key-point-types",
    type: "tool",
    title: "要穴の分類と意味",
    subtitle: "原穴・絡穴・五輸穴など、分類の違いと該当するツボを調べる",
    badge: "ツボ図鑑",
    url: KEY_POINT_TYPES_GUIDE,
    exactTerms: ["要穴", "要穴の分類"],
    tags: ["要穴", "経穴", "分類", "原穴", "絡穴", "五輸穴", "八脈交会穴"],
  },
  {
    id: "tool-extra-points",
    type: "tool",
    title: "奇穴の索引",
    subtitle: `WHOの名称案にある奇穴${EXTRA_POINTS.length}項目を、5つの部位から探す`,
    badge: "ツボ図鑑",
    url: EXTRA_POINTS_PATH,
    exactTerms: ["奇穴", "経外奇穴"],
    tags: ["奇穴", "経外奇穴", "経穴"],
  },
  {
    id: "tool-kikei",
    type: "tool",
    title: "奇経八脈と八脈交会穴",
    subtitle: "八つの脈の流注図と、手足のツボを組み合わせる四通りの配穴。",
    badge: "経絡理論",
    url: "/kikei",
    exactTerms: ["奇経八脈", "きけいはちみゃく", "八脈交会穴", "はちみゃくこうえけつ"],
    tags: ["奇経", "八脈", "流注図", "八脈交会穴"],
  },
  {
    id: "tool-diagnosis-self",
    type: "tool",
    title: "気血水の体質チェック（学習用・12問）",
    subtitle: "伝統的な体質分類の学習用チェック。医学的な診断や治療判断には使用しません",
    badge: "セルフチェック",
    url: "/diagnosis",
    exactTerms: ["気血水の体質チェック", "気血水 体質チェック"],
    tags: ["気血水", "診断", "セルフチェック", "体質", "気虚", "血虚", "瘀血"],
  },
  {
    id: "tool-diagnosis-gorou",
    type: "tool",
    title: "五労チェッカー",
    subtitle: "長く続く生活動作を選び、五労の古典の記述と休憩・動作の例を確認する",
    badge: "生活動作のチェック",
    url: "/diagnosis?tab=gorou",
    exactTerms: ["五労チェッカー", "五労チェック"],
    tags: ["五労", "ごろう", "五労所傷", "久視", "久臥", "久坐", "久立", "久行", "宣明五気篇"],
  },
];


export function buildSearchCatalog(): SearchResultItem[] {
    const list: SearchResultItem[] = [];

    // 1. ツール群
    list.push(...STATIC_TOOLS);
    for (const vessel of KIKEI_VESSELS) {
      list.push({
        id: "kikei-" + vessel.slug, type: "article", badge: "奇経八脈",
        title: vessel.name + "の流注図", url: "/kikei/" + vessel.slug,
        subtitle: vessel.reading + "。対応する交会穴は" + vessel.masterPoint.name + "。『" + vessel.classicQuote.book + "』" + vessel.classicQuote.chapter + "の原文と訳も読めます。",
        exactTerms: [vessel.name, vessel.reading, vessel.name + "の流注図"],
        tags: ["奇経八脈", "流注", "経絡", vessel.masterPoint.name],
      });
    }
    list.push(...NEARBY_COMPARISON_LINKS.map(({ id, region, codes, names, href, guideHref }): SearchResultItem => ({
      id: `atlas-comparison-${id}`, type: "tool", badge: "ツボの比較図",
      title: `${names.join("・")}を図で比べる`, subtitle: `${region}の位置と目印`,
      url: guideHref ?? href, comparisonCodes: codes, tags: [region, "経穴比較", "違い", "見分け方"],
    })));
    list.push(...ATLAS_LEARNING_PAIRS.map(({ codes, comparisonPrompt }): SearchResultItem => ({
      id: `atlas-pair-${codes.join("-").toLowerCase()}`, type: "tool", badge: "経穴比較",
      title: `${codes.map(code => getAcupointByCode(code)?.name ?? code).join("・")}を比べる`,
      subtitle: comparisonPrompt, url: atlasLearningPairHref(codes),
      comparisonCodes: codes.map(code => code.toLowerCase()), tags: ["経穴比較", "違い", "見分け方"],
    })));
    list.push({
      id: "article-acupuncture-introduction", type: "article", title: ACUPUNCTURE_GUIDE.title,
      subtitle: ACUPUNCTURE_GUIDE.description, badge: "鍼灸入門", url: ACUPUNCTURE_GUIDE.href,
      exactTerms: guideLookupTerms, tags: [...guideLookupTerms, "鍼灸の基礎", "施術の流れ", "お灸の道具"],
    }, {
      id: "article-ancient-nine-needles", type: "article", title: NINE_NEEDLES_GUIDE.title,
      subtitle: "『霊枢』に記された九種類の鍼具の形・名前・読み方・寸法を図で見比べる。",
      badge: "歴史と道具", url: NINE_NEEDLES_GUIDE.href,
      exactTerms: nineNeedlesLookupTerms, tags: [...nineNeedlesLookupTerms, "霊枢", "鑱鍼", "員鍼", "鍉鍼", "鋒鍼", "鈹鍼", "員利鍼", "毫鍼", "長鍼", "大鍼"],
    });
    list.push({
      id: "acupuncture-research-index", type: "article", title: ACUPUNCTURE_RESEARCH.title,
      subtitle: ACUPUNCTURE_RESEARCH.description, badge: "研究解説", url: ACUPUNCTURE_RESEARCH.href,
      exactTerms: ["鍼灸の研究を読む", "鍼灸の研究解説"], tags: ["鍼灸", "研究", "比較試験", "原著論文"],
    });
    list.push(...ACUPUNCTURE_RESEARCH_ARTICLES.map((article): SearchResultItem => ({
      id: `acupuncture-research-${article.slug}`, type: "article", title: article.title,
      subtitle: article.description, badge: "研究解説",
      url: acupunctureResearchHref(article.slug),
      tags: [...article.tags],
    })));
    list.push(...ARTICLES.map((article): SearchResultItem => ({
      id: article.id, type: "article", title: article.title,
      subtitle: article.summary, badge: "解説記事",
      url: '/articles/' + article.id,
      tags: article.id === NINE_NEEDLES_GUIDE.articleId ? [...article.tags, ...historyLookupTerms] : article.tags,
      exactTerms: article.id === NINE_NEEDLES_GUIDE.articleId ? historyLookupTerms : undefined,
    })));
    list.push(...REFLECTION_CASES.map((caseItem): SearchResultItem => ({
      id: `progressive-case-${caseItem.id}`, type: "case", title: caseItem.title,
      subtitle: progressiveCaseDescriptions[caseItem.id],
      badge: "段階式の模擬症例", url: `/simulator?case=${caseItem.id}#case-training`,
      tags: ["症例", "段階式", "症例演習", "判断根拠", "安全確認", "再評価"],
    })));

    // 2. 東洋医学の講義と、図鑑・演習の個別教材
    for (const unit of readingUnits) {
      list.push({
        id: `reading-lecture-${unit.slug}`,
        type: "lecture",
        title: unit.title,
        subtitle: unit.description,
        badge: "東洋医学の講義",
        url: unit.href,
        tags: unit.parts.flatMap(part => {
          const article = getPublicLectureArticle(part.lectureId);
          return [part.label, article?.title ?? "", ...(article?.sections.map(section => section.heading) ?? [])];
        }),
      });
    }
    CURRICULUM_DATA.forEach((chapter) => {
      chapter.lectures.filter(lecture => lecture.isPublished).forEach((lec) => {
        const article = getPublicLectureArticle(lec.id);
        if (!article) return;
        const series = getPublicLectureSeries(lec.id);
        if (series === "reading") return;
        list.push({
          id: `lecture-${lec.id}`,
          type: "lecture",
          title: article.title,
          subtitle: article.description,
          badge: series === "practice" ? "臨床演習" : "ツボ図鑑",
          url: `/curriculum/${lec.id}`,
          tags: [
            lec.title,
            lec.subtitle || "",
            ...article.sections.map(section => section.heading),
            chapter.title,
            chapter.subtitle || "",
          ],
        });
      });
    });

    // 3. 経穴（全361穴）
    const acupoints = getAllAcupoints();
    const glossaryTerms = Object.values(GLOSSARY_TERMS);
    const pointsByPath = new Map(acupoints.map(point => [`/tsubo/${point.codeLower}`, point]));
    const glossaryReadingsByPath = new Map(glossaryTerms.flatMap(term => {
      const path = term.relatedToolUrl;
      const point = path && pointsByPath.get(path);
      return path && point && point.name === term.term ? [[path, term.reading] as const] : [];
    }));
    acupoints.forEach((pt) => {
      const url = `/tsubo/${pt.codeLower}`;
      const glossaryReading = glossaryReadingsByPath.get(url);
      const readings = glossaryReading && glossaryReading !== pt.kana ? [pt.kana, glossaryReading] : [pt.kana];
      list.push({
        id: `tsubo-${pt.codeLower}`,
        type: "acupoint",
        bodyPart: pt.bodyPart,
        title: `${pt.name}（${pt.code}）`,
        context: `${pt.meridian}・${pt.bodyPart}`,
        subtitle: atlasLocationWithoutUnitNote(pt.locationSimple),
        badge: "ツボ図鑑",
        url,
        exactCode: pt.code.toLowerCase(),
        exactTerms: [pt.name, ...readings, pt.romaji, pt.legacyId, ...(pt.aliases || [])],
        tags: [
          pt.name,
          ...readings,
          pt.code,
          pt.codeLower,
          pt.romaji,
          pt.legacyId,
          pt.meridian,
          pt.meridianShort,
          pt.bodyPart,
          ...getPointLocationLabels(pt.codeLower),
          ...(pt.indications || []),
          ...(pt.categories || []),
          ...(pt.aliases || []),
        ],
      });
    });
    list.push(...EXTRA_POINTS.map((point): SearchResultItem => ({
      id: `extra-point-${point.slug}`,
      type: "acupoint",
      title: `${point.name}（${point.code}）`,
      subtitle: point.description,
      badge: "奇穴",
      url: point.href,
      exactCode: point.code,
      exactTerms: [point.name, point.kana, point.slug, point.pinyin, ...point.alternateCodes, ...(point.aliases ?? [])],
      tags: [point.name, point.kana, point.slug, point.pinyin, point.code, ...point.alternateCodes, ...(point.aliases ?? []), point.bodyPart, "奇穴"],
    })));

    // 5. 古典原典条文（CLASSICAL_TEXTS）
    CLASSICAL_TEXTS.forEach((c) => {
      list.push({
        id: `classic-${c.id}`,
        type: "classic",
        title: c.id === "classic-reisu-01" ? "「気が至る」と十二原・四関" : c.theme,
        context: `『${c.book}』${c.chapter}`,
        subtitle: c.translation.match(/^[^。！？]+[。！？]?/)?.[0] ?? c.translation,
        badge: "古典",
        ...(c.id === "classic-reisu-01" && { relatedQueryNote: {
          term: "四関穴",
          text: "関連語「四関穴」に一致。原文の「四関」と、後世の合谷・太衝の組み合わせを区別して解説しています。",
        } }),
        url: `/library#classic-${c.id}`,
        tags: [
          c.book,
          c.chapter,
          c.theme,
          ...c.tags,
        ],
      });
    });

    // 6. 臨床医学論文（PAPERS_DATABASE）
    PAPERS_DATABASE.forEach((p) => {
      list.push({
        id: `paper-${p.id}`,
        type: "paper",
        title: p.japaneseTitle,
        subtitle: `${p.targetCondition}｜${p.studyDesign}・${p.journal} (${p.year})`,
        badge: p.claimsStatus === "source-checked" ? "論文：原典要約を確認済み" : "論文：書誌を確認済み（解釈の確認はまだ）",
        reviewStatus: p.claimsStatus,
        url: `/library#paper-${p.id}`,
        tags: [
          p.title,
          p.japaneseTitle,
          p.targetCondition,
          p.studyDesign,
          p.journal,
          ...(p.pmid ? ["PMID " + p.pmid] : []),
          ...(p.pmcid ? [p.pmcid] : []),
          ...(p.doi ? ["DOI " + p.doi] : []),
          ...p.authors,
          "論文", "研究", "文献", "エビデンス",
          ...p.tags,
          ...(p.interventionProtocol?.acupoints || []),
        ],
      });
    });

    // 7. お悩み・症状別ガイド（SYMPTOMS）
    SYMPTOMS.forEach((s) => {
      const summary = PUBLIC_SYMPTOM_CONTENT[s.id]?.summary ?? s.summary;
      const url = `/symptoms/${s.id}`;
      list.push({
        id: `symptom-${s.id}`,
        type: "symptom",
        title: s.title,
        subtitle: summary,
        badge: "一般向け症状ガイド",
        url,
        tags: [
          s.title,
          s.category,
          summary,
          ...(symptomLookupTerms[s.id] ?? []),
        ],
      });
      const safety = symptomSafetySearch[s.id];
      if (safety && SYMPTOM_SAFETY_GUIDANCE[s.id]) {
        list.push({
          id: `symptom-safety-${s.id}`,
          type: "symptom",
          searchRole: "symptom-safety",
          title: `${safety.label}の受診の目安`,
          badge: "一般向け症状ガイド",
          url: `${url}#safety`,
          exactTerms: [...safety.phrases],
        });
      }
    });

    // 8. 症例演習（全20症例）
    CLINICAL_CASES.forEach((c) => {
      list.push({
        id: `case-${c.id}`,
        type: "case",
        title: c.title,
        subtitle: `${c.patient?.chiefComplaint || c.subTitle}（${c.difficulty}・${c.category}）`,
        badge: "模擬症例",
        url: `/cases/${c.id}`,
        tags: [
          c.title,
          c.subTitle,
          c.patient?.chiefComplaint || "",
          c.category,
          c.difficulty,
        ],
      });
    });

    // 9. 運動器・自律神経実例アーカイブ（出典確認待ち）
    PUBLIC_ARCHIVE_CASES.forEach((ac) => {
      list.push({
        id: `archive-case-${ac.id}`,
        type: "case",
        title: ac.title,
        subtitle: `${ac.category}｜${ac.location}・${ac.symptoms.slice(0, 40)}...`,
        badge: "症例資料",
        url: `/library#archive-${ac.id}`,
        tags: [
          ac.title,
          ac.category,
          ac.location,
          ac.symptoms,
          ...ac.usedAcupoints,
          ...ac.tags,
        ],
      });
    });

    // 10. 専門用語（Glossary）
    glossaryTerms.forEach((term) => {
      const point = term.relatedToolUrl && pointsByPath.get(term.relatedToolUrl);
      const readings = point && point.name === term.term && point.kana !== term.reading
        ? [term.reading, point.kana] : [term.reading];
      list.push({
        id: `glossary-${term.term}`,
        type: "glossary",
        title: `${term.term}（${term.reading}）`,
        subtitle: term.oneLiner,
        badge: `用語：${term.category}`,
        url: `/glossary#term-${encodeURIComponent(term.term)}`,
        exactTerms: [term.term, ...readings],
        tags: [term.term, ...readings, term.oneLiner],
      });
    });

    return list.map(item => ({ ...item, tags: [...new Set((item.tags || []).map(term => term.trim()).filter(Boolean))] }));
}
