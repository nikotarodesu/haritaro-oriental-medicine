/**
 * 研究アーカイブ（/research）
 * 鍼灸に関する研究を1本ずつ紹介する記録。週次で1件ずつ追加していく前提で、
 * 記事データはこのファイルに集約する（新しい記事を先頭側に追加する）。
 *
 * 記事の型は固定: どんな研究か / 結果 / この研究の限界 / ひとこと / 出典。
 * 結果の良し悪しで選別せず、限界（盲検・人数・追跡期間など）も必ず書く。
 * 効能を断定する表現は使わない。
 */

/** 試験の流れ図（アニメーションA）のデータ。数値・群名は記事ごとにここへ持たせる。 */
export interface ResearchFlowGroup {
  /** 群の表示名（人数込み。例: 通常の鍼 34人）。 */
  name: string;
  /** 群の補足（例: 所定の深さ＋手技）。 */
  detail: string;
  /** 最後まで残った人数の表示（例: 約31人）。 */
  completed: string;
  /** 人数の補足（例: 最後まで）。 */
  completedNote: string;
}

export interface ResearchFlow {
  /** 1段目: 対象の表示（例: 慢性咳嗽の患者 68人）。 */
  population: string;
  /** 2段目: 割り付けの表示（例: くじ引きのように2群に分ける）。 */
  splitLabel: string;
  /** 3段目: 群のレーン（原則2群）。 */
  groups: readonly ResearchFlowGroup[];
  /** 治療頻度の表示（例: 週3回 × 4週間）。 */
  schedule: string;
  /** 4段目: 測定内容の表示（例: せきの程度と生活の質を測る）。 */
  measureLabel: string;
  /** 測定時点の表示（例: 治療の前／治療の直後／終了から4週後）。 */
  measurePoints: readonly string[];
}

/** 刺す深さの比較図（アニメーションB）のデータ。 */
export interface ResearchDepthFigure {
  /** 左の群名（例: 通常の鍼）。 */
  standardName: string;
  /** 右の群名（例: 浅い鍼）。 */
  shallowName: string;
  /** 通常の鍼の深さの帯の注記1行目。 */
  bandNote: string;
  /** 帯の注記2行目（目安の範囲）。 */
  bandRange: string;
  /** 浅い鍼の注記1行目。 */
  shallowNote: string;
  /** 浅い鍼の注記2行目。 */
  shallowSub: string;
  /** 図の下に小さく出す注記（試験の実測値と誤読させないため）。 */
  disclaimer: string;
}

export interface ResearchPointLink {
  /** ツボページのコード（小文字）。/tsubo/<code> へリンクする。 */
  code: string;
  /** サイト側の正表記（例: 尺沢）。 */
  name: string;
  /** WHO コード表記（例: LU5）。 */
  codeLabel: string;
  /** 補足（例: 両側）。 */
  note?: string;
}

export interface ResearchArticle {
  slug: string;
  /** 症状とテーマが分かる中立なタイトル。効能を断定しない。 */
  title: string;
  /** 一覧カードとメタ説明に使う一言要約。 */
  summary: string;
  /** このサイトに掲載した日（YYYY-MM-DD）。一覧は新しい順。 */
  publishedAt: string;
  updatedAt?: string;
  /** 症状タグ。一覧の絞り込みに使う。 */
  symptomTags: readonly string[];
  /** 研究デザイン（例: ランダム化比較試験）。 */
  design: string;
  /** 対象のひとこと（例: 慢性咳嗽の患者68人）。 */
  population: string;
  journal: string;
  year: number;
  /** 論文の原題。 */
  paperTitle: string;
  authors: string;
  pmid: string;
  doi: string;
  /** 使われたツボ。図鑑ページへリンクする。 */
  points: readonly ResearchPointLink[];
  /** 試験の流れ図（アニメーションA）。ある記事だけ「どんな研究か」に表示する。 */
  flow?: ResearchFlow;
  /** 刺す深さの比較図（アニメーションB）。深さの比較が主題の記事だけに表示する。 */
  depthFigure?: ResearchDepthFigure;
  /** ①どんな研究か */
  about: readonly string[];
  /** ②結果 */
  results: readonly string[];
  /** ③この研究の限界 */
  limitations: readonly string[];
  /** ④ひとこと */
  comment: readonly string[];
}

export const RESEARCH_ARTICLES: readonly ResearchArticle[] = [
  {
    slug: "chronic-cough-acupuncture-depth",
    title: "慢性のせきへの鍼は、刺す深さで差が出るか｜通常の鍼と浅い鍼を比べた試験",
    summary:
      "慢性咳嗽の患者68人を、通常の深さで刺す鍼と、皮膚に2〜3mmだけ刺す浅い鍼に分けて比べたランダム化試験です。両群とも改善した一方、通常鍼群では盲検の維持が難しかった点も含めて紹介します。",
    publishedAt: "2026-12-13",
    symptomTags: ["せき", "慢性咳嗽"],
    design: "ランダム化比較試験",
    population: "慢性咳嗽の患者68人",
    journal: "中国鍼灸（Zhongguo Zhen Jiu）",
    year: 2026,
    paperTitle: "Acupuncture versus shallow acupuncture for chronic cough: a randomized controlled trial",
    authors: "Gui L, Yang J, Zhao S, Liu L（南京中医薬大学附属病院）",
    pmid: "43162204",
    doi: "10.13703/j.0255-2930.20260814-k0001",
    points: [
      { code: "cv22", name: "天突", codeLabel: "CV22" },
      { code: "lu5", name: "尺沢", codeLabel: "LU5", note: "両側" },
      { code: "lu7", name: "列缺", codeLabel: "LU7", note: "両側" },
      { code: "bl13", name: "肺兪", codeLabel: "BL13", note: "両側" },
      { code: "bl20", name: "脾兪", codeLabel: "BL20", note: "両側" },
      { code: "bl23", name: "腎兪", codeLabel: "BL23", note: "両側" },
    ],
    about: [
      "中国・南京中医薬大学附属病院で行われたランダム化比較試験です。長引くせき（慢性咳嗽）の患者68人を、通常の鍼の群34人と、浅い鍼の群34人に無作為に分けました。途中で治療をやめた人などがいて、最後まで残ったのは通常鍼群が約31人、浅い鍼群が約30人でした。",
      "使ったツボは両群とも同じで、違いは刺し方だけです。通常鍼群は、決めた方向と深さまで刺し、提插（鍼を上下に動かす）や捻転（ひねる）といった手技で、得気と呼ばれる鍼特有の響くような感覚を引き出しました。浅い鍼群は皮膚に2〜3mmだけ刺し、手技はせず、得気も引き出しませんでした。",
      "治療は隔日・週3回を4週間続けました。評価には、せきの評価テスト（CET）、せきの強さを線の長さで示すVAS、せきに関する生活の質をたずねるレスター咳嗽質問票（LCQ）を使い、治療の前後と、終了から4週後の追跡時点で比べています。",
    ],
    results: [
      "治療後、両群とも治療前に比べて、せきの評価テストとVASのスコアが下がり（P<0.001）、レスター咳嗽質問票のスコアが上がりました（P<0.01）。深く刺しても浅く刺しても、せきの症状と生活の質は良い方向に動いた、という結果です。",
      "そのうえで、治療後と4週後の追跡時点では、測ったすべての指標で通常鍼群の方が浅い鍼群より良い値でした（P<0.001）。",
      "重い有害事象はどちらの群にもありませんでした。期間中、せきの薬を使った人はいませんでした。",
    ],
    limitations: [
      "いちばん大きいのは盲検の問題です。浅い鍼群では盲検がはっきり崩れた形跡がなかった一方で、通常鍼群では盲検の維持が難しかったと報告されています。深く刺して手技を加えれば、受ける側は「しっかり治療を受けている」と感じやすくなります。群どうしの差が、刺す深さそのものの差なのか、受ける側の期待の差も混ざっているのかは、この試験だけでは切り分けられません。",
      "無治療の群がありません。両群とも改善はしていますが、その中には、時間がたつうちに症状が落ち着く自然な経過や、治療を受けていること自体による変化も含まれている可能性があります。",
      "人数は68人と少なく、中国の1つの病院での試験です。追跡は治療が終わってから4週までで、それより先の期間でどうなるかは分かりません。",
    ],
    comment: [
      "「深く刺した方が数字は良かった。ただし盲検が保ちにくい試験なので、その差を深さの効果とまでは言い切れない」。そこまでが、この研究から言える範囲です。浅い鍼でも改善が見られた点も含めて、結果だけを切り取らず、試験の条件とセットで読むのが大事だと思います。",
    ],
    flow: {
      population: "慢性咳嗽の患者 68人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "通常の鍼 34人", detail: "所定の深さ＋手技", completed: "約31人", completedNote: "最後まで" },
        { name: "浅い鍼 34人", detail: "2〜3mm・手技なし", completed: "約30人", completedNote: "最後まで" },
      ],
      schedule: "週3回 × 4週間",
      measureLabel: "せきの程度と生活の質を測る",
      measurePoints: ["治療の前", "治療の直後", "終了から4週後"],
    },
    depthFigure: {
      standardName: "通常の鍼",
      shallowName: "浅い鍼",
      bandNote: "色の帯＝通常の鍼の深さの目安",
      bandRange: "（ツボや体格で変わる。おおむね10〜25mm）",
      shallowNote: "皮膚のすぐ下、2〜3mmで止める",
      shallowSub: "手技なし",
      disclaimer: "通常の鍼の深さは、ツボや体格で変わる目安です。この試験では部位ごとに決めた深さで刺しており、図の帯はその実測値ではありません。",
    },
  },
];

export function getResearchArticle(slug: string): ResearchArticle | undefined {
  return RESEARCH_ARTICLES.find((article) => article.slug === slug);
}

/** 新しい順に並べた記事一覧。 */
export function getResearchArticlesNewestFirst(): ResearchArticle[] {
  return [...RESEARCH_ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** 一覧の絞り込みに使う症状タグ（登場順）。 */
export const RESEARCH_SYMPTOM_TAGS: readonly string[] = Array.from(
  new Set(RESEARCH_ARTICLES.flatMap((article) => article.symptomTags)),
);

/** そのツボを使った研究記事（新しい順）。ツボページの横リンク用。 */
export function getResearchArticlesByPointCode(code: string): ResearchArticle[] {
  const codeLower = code.toLowerCase();
  return RESEARCH_ARTICLES
    .filter((article) => article.points.some((point) => point.code === codeLower))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/**
 * 症状ガイド側の見出し文（タイトル・分類名など）に、記事の症状タグが含まれる記事（新しい順）。
 * 症状ガイドと臨床症状ガイドの横リンク用。タグが一致しない記事は出ない。
 */
export function getResearchArticlesMatchingSymptom(texts: readonly string[]): ResearchArticle[] {
  return RESEARCH_ARTICLES
    .filter((article) => article.symptomTags.some((tag) => texts.some((text) => text.includes(tag))))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
