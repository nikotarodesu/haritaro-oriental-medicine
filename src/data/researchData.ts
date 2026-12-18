/**
 * 研究アーカイブ（/research）
 * 鍼灸に関する研究を1本ずつ紹介する記録。週次で1件ずつ追加していく前提で、
 * 記事データはこのファイルに集約する（新しい記事を先頭側に追加する）。
 *
 * 記事の型は固定: どんな研究か / 結果 / この研究の限界 / 読み方のポイント / 出典。
 * 結果の良し悪しで選別せず、限界（盲検・人数・追跡期間など）も必ず書く。
 * 効能を断定する表現は使わない。
 */

/** 試験の流れ図（アニメーションA）のデータ。数値・群名は記事ごとにここへ持たせる。 */
export interface ResearchFlowGroup {
  /** 群の表示名（人数込み。例: 通常の鍼 34人）。 */
  name: string;
  /** 群の補足（例: 所定の深さ＋手技）。 */
  detail: string;
  /** 群ごとの治療頻度・期間の表示（例: 週3回 × 6週間）。省略時は ResearchFlow.schedule を使う。 */
  schedule?: string;
  /** 最後まで残った人数の表示（例: 31人）。 */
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
  /** 測定時点の表示（例: 治療の前／治療終了時／終了から4週後）。 */
  measurePoints: readonly string[];
}

/** 刺す深さの比較図（アニメーションB）のデータ。 */
export interface ResearchDepthFigure {
  /** 左の群名（例: 通常の鍼）。 */
  standardName: string;
  /** 右の群名（例: 浅い鍼）。 */
  shallowName: string;
  standardNote: string;
  shallowNote: string;
  /** 図の下に小さく出す注記（試験の実測値と誤読させないため）。 */
  disclaimer: string;
}

/** 抄録に報告された各条件の推定値。未報告の曲線は描かない。 */
export interface ResearchDoseFigure {
  estimates: readonly { label: string; peakLabel: string; meanDifference: string; interval: string }[];
  note: string;
}

/** メタアナリシスの統合結果（静止図）のデータ。抄録に報告された統合値だけを示す。 */
export interface ResearchMetaFigure {
  /** 図の見出し（例: 16の試験・1,369人をまとめた統合結果）。 */
  caption: string;
  estimates: readonly { label: string; value: string; interval: string }[];
  note: string;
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
  abstractCheckedAt: string;
  /** 症状タグ。一覧の絞り込みに使う。 */
  symptomTags: readonly string[];
  /** 研究デザイン（例: ランダム化比較試験）。 */
  design: string;
  /** 対象のひとこと（例: 慢性咳嗽の患者68人）。 */
  population: string;
  journal: string;
  /** PubMedのPublication date（先行公開を含む）。 */
  paperPublishedAt: string;
  paperIssueMonth?: string;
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
  /** 用量反応の推定値。「結果」に表示する。用量と効果の関係が主題の記事だけに持たせる。 */
  doseFigure?: ResearchDoseFigure;
  /** メタアナリシスの統合結果（静止図）。「結果」に表示する。メタアナリシスの記事だけに持たせる。 */
  metaFigure?: ResearchMetaFigure;
  /** ①どんな研究か */
  about: readonly string[];
  /** ②結果 */
  results: readonly string[];
  /** ③この研究の限界 */
  limitations: readonly string[];
  /** ④読み方のポイント */
  comment: readonly string[];
}

export const RESEARCH_DESCRIPTION = "鍼灸の研究を症状別に探せます。論文の抄録から、何を比べたか、結果とその限界を解説します。";

export const RESEARCH_ARTICLES: readonly ResearchArticle[] = [
  {
    slug: "post-stroke-depression-acupuncture-adjunct",
    title: "脳卒中のあとのうつに、薬＋鍼は薬だけよりよいか｜高齢者114人の試験",
    summary:
      "脳卒中のあとにうつ症状が出た高齢者114人を、抗うつ薬だけの群と、抗うつ薬に「調神」の鍼を加えた群に分けて比べたランダム化試験です。うつの指標は4週目から24週目まで鍼を加えた群が低い値でしたが、ニセ鍼の対照はなく、鍼そのものの効果と、通院や期待による分は切り分けられていません。",
    publishedAt: "2026-12-18",
    abstractCheckedAt: "2026-12-18",
    symptomTags: ["脳卒中後のうつ"],
    design: "ランダム化比較試験",
    population: "脳卒中後のうつがある高齢患者114人",
    journal: "Frontiers in Immunology",
    paperPublishedAt: "2026-12-16",
    paperTitle:
      "\"Mind-regulating acupuncture\" ameliorates post-stroke depression and neurological deficits in elderly patients via regulating gut microbiota-mediated neuroimmune homeostasis: a randomized controlled trial",
    authors: "Xie J, Li J, Sun Q, Kan T（中国）",
    pmid: "43202109",
    doi: "10.3389/fimmu.2026.1990117",
    points: [],
    about: [
      "中国・湖州の1施設で行われたランダム化比較試験です。脳卒中後のうつ（脳卒中のあとにうつ症状が出た状態）がある高齢患者114人を、抗うつ薬だけの群と、抗うつ薬に鍼を加えた群に1対1で無作為に分けました。結果を評価する人は、どちらの群か分からないようにする盲検が取られています。",
      "両群とも、抗うつ薬のベンラファキシン徐放剤150mgを1日1回、12週間続けました。鍼を加えた群はこれに加えて、「調神」と呼ばれる考え方に基づく鍼を週3回、12週間受けました。",
      "評価には、うつの重さを点数化したHAMDと、脳卒中の神経症状を点数化したNIHSSを使い、開始前と4週・8週・12週（治療の終了時）・16週・24週に測りました。便を集めて腸内細菌の構成も、開始前と12週に調べています。",
    ],
    results: [
      "両群とも、時間がたつにつれてHAMDとNIHSSの点数は下がりました。そのうえで鍼を加えた群の方が、HAMDは4週目から24週目まで低い値で（すべてP<0.05）、NIHSSも8週目から24週目まで低い値でした。",
      "腸内細菌では、鍼を加えた群で多様性を示す指標が上がり、菌の構成比にも変化が見られました。重い有害事象は、どちらの群にも報告されませんでした。",
    ],
    limitations: [
      "ニセ鍼（シャム）の対照群がありません。薬だけの群と比べる「上乗せ型」の試験なので、見られた差が鍼そのものの効果なのか、週3回の通院や、治療を受けていることへの期待による分も混ざっているのかは切り分けられません。患者本人への盲検はなく、中国の1施設で、高齢者だけが対象です。最後まで残った人数は、論文の要旨では公表されていません。",
      "腸内細菌と症状の関係は、著者ら自身が仮説の段階と書いています。細菌の変化と症状の改善が並んで起きたことは観察されましたが、細菌を介して症状が良くなったという因果や仲介の仕組みは、この試験では証明されていません。",
    ],
    comment: [
      "薬に鍼を「足すかどうか」で比べた試験として読むのが正確です。薬を鍼に置き換える話ではありません。腸内細菌の話は興味深い観察ですが、仕組みが分かったという段階ではないので、そういう観察があった、という範囲で読むのが妥当だと思います。",
    ],
    flow: {
      population: "脳卒中後のうつがある高齢者 114人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "薬のみ群", detail: "抗うつ薬のみ・57人", schedule: "毎日 × 12週間", completed: "未公表", completedNote: "完走した人数" },
        { name: "薬＋鍼群", detail: "抗うつ薬＋鍼・57人", schedule: "週3回 × 12週間", completed: "未公表", completedNote: "完走した人数" },
      ],
      schedule: "12週間の治療",
      measureLabel: "うつの重さと神経症状を測る",
      measurePoints: ["開始前", "4週", "8週", "12週", "16週", "24週"],
    },
  },
  {
    slug: "alzheimer-acupuncture-meta-analysis",
    title: "アルツハイマー病への鍼＋薬、16の試験をまとめた分析",
    summary:
      "アルツハイマー病の患者を対象にしたランダム化試験16本・1,369人をまとめたメタアナリシスです。認知機能と日常生活動作は、薬に鍼を加えた側が良い値でした。ただし効果の大きさを示す統合値はかなり大きく、含まれた試験の偏りが入り込んだ可能性を確かめる材料は、要旨にはそろっていません。",
    publishedAt: "2026-12-18",
    abstractCheckedAt: "2026-12-18",
    symptomTags: ["アルツハイマー病"],
    design: "システマティックレビュー・メタアナリシス",
    population: "アルツハイマー病を対象にした16試験（1,369人）",
    journal: "Frontiers in Neurology",
    paperPublishedAt: "2026-12-02",
    paperTitle:
      "Systematic review and meta-analysis of acupuncture on cognitive function, activities of daily living and adverse reactions in patients with Alzheimer's disease",
    authors: "Fan Y, Song A, Dong H, Guo D（中国）",
    pmid: "43202038",
    doi: "10.3389/fneur.2026.1914268",
    points: [],
    about: [
      "アルツハイマー病の患者を対象に、通常の薬へ鍼を加える方法を調べたランダム化比較試験16本を集めて統合した、システマティックレビューとメタアナリシスです。対象は合わせて1,369人で、文献の検索は2025年11月5日までに行われました。レビューは事前にPROSPERO（CRD420251149685）へ登録されています。",
      "統合では、鍼と通常の薬を組み合わせた群と、薬のみの群を比べ、認知機能の全体評価、日常生活動作（ADL）の点数、血液中のホモシステインとβアミロイドの値などをまとめています。試験ごとにものさしが違うため、結果は標準化平均差（SMD）という、尺度をそろえるための値で統合されています。",
    ],
    results: [
      "認知機能の全体評価は、鍼を加えた側が良い値でした（標準化平均差 SMD 1.44、95%信頼区間 1.19–1.69、p<0.00001）。日常生活動作の点数でも、鍼を加えた側が良い方向の値でした（SMD -1.40、95%信頼区間 -2.02〜-0.78）。",
      "血液中のホモシステインとβアミロイドの値も、鍼を加えた側で低くなっていました。有害事象は軽いもので、回復するものだったと報告されています。",
    ],
    limitations: [
      "統合された効果の大きさ（SMD 1.44）は、かなり大きな値です。含まれた試験が小規模だったり、盲検が弱かったりすると、統合した値は実際より大きく出ることがあります。論文の要旨からは、試験ごとの質の評価の結果や、研究のあいだのばらつき（異質性）の程度は読み取れません。",
      "良い結果の試験ほど公表されやすい「出版バイアス」が入り込んでいる可能性も残ります。16本の試験の内訳や、どの薬と比べたかといった詳しい条件も、要旨だけでは確かめられません。",
    ],
    comment: [
      "16本をまとめた結果として、値の方向は鍼を加えた側に寄っています。ただ、大きさの読み方が難しい分析です。SMD 1.44をそのまま大きな効果と読むのではなく、小さな試験を集めた統合では値が膨らむことがある、という留保つきで読むのが妥当だと思います。",
    ],
    metaFigure: {
      caption: "16の試験・1,369人をまとめた統合結果",
      estimates: [
        { label: "認知機能（全体）", value: "1.44", interval: "1.19 〜 1.69" },
        { label: "日常生活動作", value: "−1.40", interval: "−2.02 〜 −0.78" },
      ],
      note: "数値は標準化平均差（SMD）と95%信頼区間です。SMDは、ものさしの違う試験どうしをそろえて比べるための値で、検査の点数そのものの差ではありません。プラスとマイナスの向きは、使う尺度によって逆になります。",
    },
  },
  {
    slug: "low-back-pain-trigger-point-electroacupuncture",
    title: "慢性腰痛への電気鍼、刺す場所で差は出るか｜トリガーポイントと通常のツボを比べた試験",
    summary:
      "3か月以上続く慢性腰痛の患者60人を、トリガーポイントへの電気鍼と、経絡上の通常のツボへの電気鍼に分けて比べたランダム化試験です。10回終了時点では、痛みの下がり方はトリガーポイント群が大きかった一方、人数は少なく、比べた相手は通常のツボのみで、長期の経過は追っていません。",
    publishedAt: "2026-12-16",
    abstractCheckedAt: "2026-12-16",
    symptomTags: ["腰痛"],
    design: "ランダム化比較試験",
    population: "慢性腰痛の患者60人",
    journal: "Integrative Medicine Research",
    // Online release on ScienceDirect (S2213422026001241), print issue per Crossref.
    paperPublishedAt: "2026-10-14",
    paperIssueMonth: "2027-01",
    paperTitle:
      "Analgesic efficacy of electroacupuncture at trigger points in patients with chronic low back pain: A randomized controlled trial",
    authors: "Bui MP, Pham HM, Le NC, Trinh DT（ベトナム）",
    pmid: "43182507",
    doi: "10.1016/j.imr.2026.101407",
    points: [],
    about: [
      "ベトナムで行われたランダム化比較試験です。3か月以上続く慢性腰痛の患者60人を、トリガーポイントへの電気鍼の群30人と、通常のツボへの電気鍼の群30人に無作為に分けました。参加する患者と、結果を評価する人は、どちらの群か分からないようにする盲検が取られています。",
      "両群とも、もとの標準治療に加えて電気鍼を10回受けました。違うのは刺す場所だけです。介入群はトリガーポイント（筋肉の中にある、押すと痛みが響く硬い部分）に、対照群は経絡の上にある通常のツボに刺しました。",
      "主な評価は痛みの強さ（VAS）で、痛みが生活にどう影響するか（BPI）と、トリガーポイントの数の減り方もあわせて比べています。測ったのは治療の前と、10回が終わった時点です。",
    ],
    results: [
      "10回が終わった時点で、痛み（VAS）の下がり方はトリガーポイント群の方が大きく、群のあいだの差は平均1.433点でした（95%信頼区間 1.170–1.697、p<0.0001）。",
      "痛みの生活への影響（BPI）と、トリガーポイントの数の減り方でも、トリガーポイント群の方が大きいという結果でした。",
    ],
    limitations: [
      "60人だけの小規模な試験で、行われたのはベトナムの施設です。人数が少ない試験では、差が実際より大きく出ることがあります。",
      "比べた相手は「通常のツボへの電気鍼」だけです。ニセ鍼や無治療と比べていないので、電気鍼そのものにどれだけの効果があるかは、この試験からは分かりません。分かるのは、同じ電気鍼でも刺す場所で差が出た、という範囲までです。",
      "測ったのは10回が終わった時点までです。その先、時間がたっても差が残るかは追っていません。著者らの結論も「短期」の痛みの軽減と限定されています。鍼を打つ施術者は盲検ができず、最後まで残った人数は論文の要旨では公表されていません。",
    ],
    comment: [
      "「どこに刺すか」で比べた試験は、ツボの選び方を考える材料として読みどころがあります。ただし相手は通常のツボで、人数は60人、見ているのは10回終わった時点まで。刺す場所の差が見えた一段階として読むのが妥当だと思います。",
    ],
    flow: {
      population: "慢性腰痛の患者 60人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "トリガーポイント群", detail: "標準治療＋電気鍼・30人", completed: "未公表", completedNote: "完走した人数" },
        { name: "通常のツボ群", detail: "標準治療＋電気鍼・30人", completed: "未公表", completedNote: "完走した人数" },
      ],
      schedule: "全10回",
      measureLabel: "痛みの強さなどを測る",
      measurePoints: ["治療の前", "10回終了後"],
    },
  },
  {
    slug: "insomnia-acupuncture-course-duration",
    title: "慢性不眠の鍼は、何週間続けるのがよいか｜4週・6週・8週を比べた試験",
    summary:
      "慢性不眠の患者201人を、鍼を受ける期間が4週間・6週間・8週間の3群に分けて比べたランダム化試験です。不眠の指標は6週と8週が4週より大きく下がりましたが、6週と8週のあいだに差はなく、長ければ長いほど良いという結果ではありませんでした。比べたのは期間同士で、無治療やニセ鍼との比較はありません。",
    publishedAt: "2026-12-16",
    abstractCheckedAt: "2026-12-16",
    symptomTags: ["不眠"],
    design: "ランダム化比較試験",
    population: "慢性不眠の患者201人",
    journal: "Journal of Affective Disorders",
    paperPublishedAt: "2026-12-15",
    paperTitle:
      "Comparative effectiveness of different acupuncture courses for chronic insomnia disorder: a randomized controlled trial",
    authors: "Zhu F, Wang Y, Liu J ほか（中国）",
    pmid: "42697250",
    doi: "10.1016/j.jad.2026.122469",
    points: [],
    about: [
      "中国で行われたランダム化比較試験です。慢性不眠の患者201人（女性が78.1%）を、鍼を受ける期間が4週間の群、6週間の群、8週間の群に、67人ずつ無作為に分けました。使うツボと週3回という頻度は3群とも同じで、違うのは続ける期間だけです。",
      "主な評価は、治療が終わった時点のISI（不眠の重症度を点数化した指標）です。測ったのは開始前、終了時、終了から1か月後と3か月後で、解析はITT（割り付けた群のまま、参加者全員を数える方法）で行われました。",
    ],
    results: [
      "ISIの変化は、4週間群が-7.4点、6週間群が-9.7点、8週間群が-10.0点でした。4週間群と比べた調整済みの差は、6週間群が-2.7点（P=.008）、8週間群が-2.8点（P=.006）で、4週間より長く続けた2群の方が大きく下がりました。",
      "一方で、8週間群と6週間群の差は0.0点（P>.99）で、6週間から8週間に延ばした分の上乗せは、ほぼ見られませんでした。",
      "不眠が軽い範囲まで下がった人（ISI 8未満）と、臨床的に意味のある改善（6点以上の低下）の割合は、6週間群が4週間群より多くなりました。睡眠の質（PSQI）も、6週間群が4週間群より良い値でした。うつ・不安の差は主に8週間群と4週間群のあいだで見られたもので、副次的な結果として慎重に読む必要があります。疲労と睡眠薬の使用には群のあいだの差がなく、重い有害事象はありませんでした。",
    ],
    limitations: [
      "無治療やニセ鍼の群はありません。あくまで「期間どうし」の比較なので、鍼そのものの効果の大きさはこの試験からは分かりません。",
      "中国の施設で行われた試験で、参加者の約8割が女性です。受けた期間は本人が分かってしまうため、期間についての盲検はできません。うつ・不安などの副次的な結果については、著者らも慎重な解釈を求めています。最後まで残った人数は、論文の要旨では公表されていません。",
    ],
    comment: [
      "先に紹介した「回数・頻度・留針時間」の分析と並べて読むと、こちらは「期間」でも頭打ちが見えた、という話になります。4週間では短く、6週間あたりで伸びが止まる。ただし相手は無治療ではなく期間同士です。何週間が正解かではなく、延ばし続ければ良いわけではない、という読み方がこの試験との付き合い方だと思います。",
    ],
    flow: {
      population: "慢性不眠の患者 201人",
      splitLabel: "くじ引きのように3群に分ける",
      groups: [
        { name: "4週間群 67人", detail: "同じツボに鍼", schedule: "週3回 × 4週間", completed: "未公表", completedNote: "完走した人数" },
        { name: "6週間群 67人", detail: "同じツボに鍼", schedule: "週3回 × 6週間", completed: "未公表", completedNote: "完走した人数" },
        { name: "8週間群 67人", detail: "同じツボに鍼", schedule: "週3回 × 8週間", completed: "未公表", completedNote: "完走した人数" },
      ],
      schedule: "週3回",
      measureLabel: "不眠の重症度（ISI）などを測る",
      measurePoints: ["開始前", "終了時", "終了後1か月", "終了後3か月"],
    },
  },
  {
    slug: "insomnia-acupuncture-dose-response",
    title: "不眠と鍼の回数・頻度・留針時間の関係｜90試験の分析",
    summary:
      "原発性不眠の90試験を分析すると、鍼の回数や頻度、留針時間と睡眠の質の変化との関係は直線的ではありませんでした。個人に必要な通院回数や上限は、この分析からは分かりません。",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-15",
    abstractCheckedAt: "2026-12-15",
    symptomTags: ["不眠"],
    design: "メタ回帰分析",
    population: "原発性不眠を対象にした90試験（治療群3,627人）",
    journal: "中国鍼灸（Zhongguo Zhen Jiu）",
    paperPublishedAt: "2026-12-12",
    paperTitle:
      "Dose-response relationship between acupuncture parameters and therapeutic effects on primary insomnia: Meta-regression analysis based on randomized controlled trials",
    authors: "Huang C ほか（江西中医薬大学）",
    pmid: "43162217",
    doi: "10.13703/j.0255-2930.20251118-k0004",
    points: [],
    about: [
      "原発性不眠のランダム化比較試験90件を集め、治療群の計3,627人について、睡眠の質を本人が評価するピッツバーグ睡眠質問票（PSQI）の点数がどれだけ変わったかを調べました。",
      "研究者は2025年10月1日までの文献を9つのデータベースで検索しました。試験ごとの治療回数・週あたりの頻度・鍼を刺したまま置く時間（留針時間）とPSQIの変化との関係を、メタ回帰という統計手法で分析しました。各試験に偏りが生じるリスクは、コクランの評価ツール（RoB 2.0）で調べています。",
    ],
    results: [
      "PSQIは点数が低いほど睡眠の質が良いことを示します。モデル上、改善が最も大きかったのは、総回数では20回、頻度では週5回、留針時間では29分でした。どの条件でも、量を増やすほど一定の割合で改善するという関係は見られませんでした。",
      "不眠が続いた期間とPSQIの変化量には正の相関がありました（β>0、P<0.01）。改善をマイナスの値で表すため、正の相関を「長く続いた人ほど改善が大きい」とは読めません。",
    ],
    limitations: [
      "試験ごとの特徴をもとにした推定です。年齢や不眠の続いた期間、研究の質、発表年も考慮した分析ですが、試験間の違いが結果に影響した可能性は残ります。",
      "3つの数値は、それぞれの条件とPSQIの変化との関係を表します。3条件を組み合わせた方がほかの方法より優れているか、20回を超えると悪化するかは分かりません。",
    ],
    comment: [
      "「平均で最も大きな改善が見込まれた回数」と「自分に何回必要か」は別の問いです。個人の通院回数や上限を決める根拠にはできません。",
    ],
    doseFigure: {
      estimates: [
        { label: "総回数", peakLabel: "20回", meanDifference: "−7.40", interval: "−8.14 〜 −6.67" },
        { label: "頻度", peakLabel: "週5回", meanDifference: "−7.44", interval: "−8.23 〜 −6.64" },
        { label: "留針時間", peakLabel: "29分", meanDifference: "−6.83", interval: "−7.42 〜 −6.25" },
      ],
      note: "数値は各条件で改善が最も大きいと推定されたときのPSQIの平均差と95%信頼区間です。個人の治療計画を示すものではありません。",
    },
  },
  {
    slug: "acute-cholecystitis-gb34-pilot",
    title: "急性胆嚢炎の入院治療に陽陵泉の鍼を加えた30人の予備試験",
    summary:
      "軽症の急性胆嚢炎で入院した30人の予備試験では、通常治療に陽陵泉（GB34）の鍼を加えた群で痛みが早く軽減しました。入院中の痛みの累積量には統計的に有意な差を確認できませんでした。",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-15",
    abstractCheckedAt: "2026-12-15",
    symptomTags: ["急性胆嚢炎", "腹痛"],
    design: "ランダム化パイロット試験",
    population: "急性胆嚢炎の入院患者30人",
    journal: "Complement Med Res",
    paperPublishedAt: "2026-12-09",
    paperTitle:
      "Adjunctive GB34 Acupuncture and Early Inpatient Recovery During Conservative Management of Acute Cholecystitis: A Prospective Randomized Pilot Study",
    authors: "Erdogan AR, Bolat H, Karatepe E, Erdogan P",
    pmid: "43159559",
    doi: "10.1159/cmr/acfag027",
    points: [
      { code: "gb34", name: "陽陵泉", codeLabel: "GB34", note: "両側" },
    ],
    about: [
      "前向きのランダム化パイロット試験です。軽症の急性結石性胆嚢炎（胆石が原因で胆嚢に炎症が起きた状態）で、保存的治療のために入院した成人30人を、通常治療のみの群15人と、通常治療に加えて両側の陽陵泉（GB34）への鍼を入院中1日1回受けた群15人に、1対1で無作為に分けました。30人全員が最後まで参加しました。",
      "評価では、痛みの強さを線上で示す尺度（VAS）と炎症のマーカーを入院中に繰り返し測り、鎮痛薬の使用量、食事を口から取れるようになるまでの時間、入院期間を群のあいだで比べています。鍼に関連した有害事象が起きていないかも監視されました。",
    ],
    results: [
      "痛みの下がり方は、鍼を加えた群の方が速いという結果でした（群と時間の交互作用 p=0.002）。鎮痛薬の累計使用量は鍼群の方が少なく（p=0.001）、食事の再開（p=0.006）と退院（p=0.013）も鍼群の方が早くなりました。",
      "一方で、痛みの累積量（VASの曲線下面積）には、統計的に有意な群間差を確認できませんでした（p=0.201）。これは、両群の痛みが同じだったことを示すものではありません。炎症のマーカーでは、白血球の推移に差が見られたものの（p=0.017）、好中球の割合（p=0.054）とCRP（p=0.810）には有意な交互作用がありませんでした。鍼に関連した有害事象は報告されませんでした。",
    ],
    limitations: [
      "30人だけのパイロット（予備）試験です。本格的に効果を判定するための規模ではなく、著者ら自身も結果を「予備的なもの」と位置づけ、効果をはっきりさせるには、より大きなシャム対照試験が必要だとしています。",
      "シャム（ニセ鍼）の対照群がありません。通常治療だけの群と比べているため、見られた差が鍼そのものの特異的な効果なのか、治療の機会が増えたことによる変化も混ざっているのかは切り分けられません。炎症マーカーの結果が項目によって一貫していない点も、解釈を慎重にすべき理由です。抄録からは退院後の経過は分かりません。",
    ],
    comment: [
      "痛みがどれだけ早く軽くなったかと、入院中に感じた痛みの累積量では結果が異なりました。入院中の通常治療に鍼を加えた試験で、鍼だけで急性胆嚢炎を治療できるかは調べていません。",
    ],
    flow: {
      population: "急性胆嚢炎の入院患者 30人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "通常治療のみ 15人", detail: "鍼の追加なし", completed: "15人", completedNote: "全員が完了" },
        { name: "鍼を加えた群 15人", detail: "陽陵泉の鍼を毎日追加", completed: "15人", completedNote: "全員が完了" },
      ],
      schedule: "入院中",
      measureLabel: "痛み・鎮痛薬・回復の早さを比べる",
      measurePoints: ["入院時", "入院中", "退院時"],
    },
  },
  {
    slug: "chronic-cough-acupuncture-depth",
    title: "慢性のせきへの鍼｜深さと手技の異なる2群を比べた試験",
    summary:
      "慢性咳嗽の68人を対象とした試験では、両群でせきが軽減し、通常鍼群の成績が浅い鍼群を上回りました。手技も異なり、通常鍼群では盲検の維持が難しく、深さだけの影響は分かりません。",
    publishedAt: "2026-12-13",
    updatedAt: "2026-12-15",
    abstractCheckedAt: "2026-12-15",
    symptomTags: ["せき", "慢性咳嗽"],
    design: "ランダム化比較試験",
    population: "慢性咳嗽の患者68人",
    journal: "中国鍼灸（Zhongguo Zhen Jiu）",
    paperPublishedAt: "2026-12-12",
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
      "長引くせき（慢性咳嗽）の患者68人を、通常の鍼の群34人と、浅い鍼の群34人に無作為に分けました。抄録の記載から脱落・中止・除外を差し引くと、通常鍼群は31人、浅い鍼群は30人です。",
      "使ったツボは両群とも同じですが、深さと手技が異なります。通常鍼群は、決めた方向と深さまで刺し、提插（鍼を上下に動かす）や捻転（ひねる）といった手技で、得気と呼ばれる鍼特有の響くような感覚を引き出しました。浅い鍼群は皮膚に2〜3mmだけ刺し、手技はせず、得気を積極的に求めませんでした。",
      "治療は隔日・週3回を4週間続けました。評価には、せきの評価テスト（CET）、せきの強さを線の長さで示すVAS、せきに関する生活の質をたずねるレスター咳嗽質問票（LCQ）を使い、治療の前後と、終了から4週後の追跡時点で比べています。",
    ],
    results: [
      "治療後、両群とも治療前に比べて、せきの評価テストとVASのスコアが下がり（P<0.001）、レスター咳嗽質問票のスコアが上がりました（P<0.01）。両群とも、せきの症状と生活の質は良い方向に動いた、という結果です。",
      "そのうえで、治療後と4週後の追跡時点では、測ったすべての指標で通常鍼群の方が浅い鍼群より良い値でした（P<0.001）。",
      "重い有害事象はどちらの群にもありませんでした。期間中、せきの薬を使った人はいませんでした。",
    ],
    limitations: [
      "どちらの治療を受けたかを参加者に知らせない工夫を、盲検といいます。通常鍼群では盲検の維持が難しく、治療への期待が自己評価に影響した可能性があります。浅い鍼群では盲検が崩れた明確な証拠はありませんでした。",
      "無治療の群がないため、自然にせきが落ち着いた可能性も残ります。追跡は治療終了から4週後までです。抄録には群間差の具体的な点数がなく、日常生活でどの程度の違いを感じたかは判断できません。",
    ],
    comment: [
      "この試験で比べたのは、深さと手技の両方が違う2種類の鍼です。数字の差を刺した深さだけで説明することはできません。",
    ],
    flow: {
      population: "慢性咳嗽の患者 68人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "通常の鍼 34人", detail: "所定の深さ＋手技", completed: "31人", completedNote: "脱落等3人" },
        { name: "浅い鍼 34人", detail: "2〜3mm・手技なし", completed: "30人", completedNote: "脱落等4人" },
      ],
      schedule: "週3回 × 4週間",
      measureLabel: "せきの程度と生活の質を測る",
      measurePoints: ["治療の前", "治療の直後", "終了から4週後"],
    },
    depthFigure: {
      standardName: "通常の鍼",
      shallowName: "浅い鍼",
      standardNote: "所定の深さ・手技あり",
      shallowNote: "2〜3mm・手技なし",
      disclaimer: "深さは模式的に描いています。抄録に数値があるのは浅い鍼群だけで、通常鍼群の深さは記載されていません。",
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
const SYMPTOM_TAG_ALIASES: Record<string, readonly string[]> = {
  不眠: ["不眠", "睡眠", "寝つけない"],
};

export function getResearchArticlesMatchingSymptom(texts: readonly string[]): ResearchArticle[] {
  return RESEARCH_ARTICLES
    .filter((article) => article.symptomTags.some((tag) =>
      (SYMPTOM_TAG_ALIASES[tag] ?? [tag]).some((alias) => texts.some((text) => text.includes(alias))),
    ))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
