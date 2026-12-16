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
  /** 群ごとの治療頻度・期間の表示（例: 週3回 × 6週間）。省略時は ResearchFlow.schedule を使う。 */
  schedule?: string;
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
  /** 3段目: 群のレーン（2群が基本。期間比較など3群の試験では3レーン）。 */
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

/** 用量反応の曲線図（静止画）のデータ。1枚の小さな曲線ごとに、ピークの位置と値を示す。 */
export interface ResearchDoseCurve {
  /** 曲線の見出し（例: 治療回数）。 */
  label: string;
  /** ピーク位置の表示（例: 20回）。 */
  peakLabel: string;
  /** ピークでの値の表示（例: 平均差 -7.40）。 */
  peakValue: string;
}

export interface ResearchDoseFigure {
  /** 並べる曲線（原則3枚）。 */
  curves: readonly ResearchDoseCurve[];
  /** 図の下に小さく出す注記（統計モデルの推定であることを誤読させないため）。 */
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
  /** 用量反応の曲線図（静止画）。「結果」に表示する。用量と効果の関係が主題の記事だけに持たせる。 */
  doseFigure?: ResearchDoseFigure;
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
    slug: "low-back-pain-trigger-point-electroacupuncture",
    title: "慢性腰痛への電気鍼、刺す場所で差は出るか｜トリガーポイントと通常のツボを比べた試験",
    summary:
      "3か月以上続く慢性腰痛の患者60人を、トリガーポイントへの電気鍼と、経絡上の通常のツボへの電気鍼に分けて比べたランダム化試験です。10回終了時点では、痛みの下がり方はトリガーポイント群が大きかった一方、人数は少なく、比べた相手は通常のツボのみで、長期の経過は追っていません。",
    publishedAt: "2026-12-16",
    symptomTags: ["腰痛"],
    design: "ランダム化比較試験",
    population: "慢性腰痛の患者60人",
    journal: "Integrative Medicine Research",
    year: 2027,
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
    symptomTags: ["不眠"],
    design: "ランダム化比較試験",
    population: "慢性不眠の患者201人",
    journal: "Journal of Affective Disorders",
    year: 2026,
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
    title: "不眠への鍼は、回数・頻度・針を置く時間で差が出るか｜90件の試験をまとめた分析",
    summary:
      "原発性不眠に対する鍼のランダム化試験90件を集め、治療回数・週あたりの頻度・留針時間と、睡眠の質の改善との関係を分析した研究です。改善は回数20回・週5回・留針29分あたりでピークになる山なりの関係でしたが、元の試験の質にはばらつきがあります。",
    publishedAt: "2026-12-14",
    symptomTags: ["不眠"],
    design: "メタ回帰分析（ランダム化試験90件の統合）",
    population: "原発性不眠を対象にした90試験（治療群3,627人）",
    journal: "中国鍼灸（Zhongguo Zhen Jiu）",
    year: 2026,
    paperTitle:
      "Dose-response relationship between acupuncture parameters and therapeutic effects on primary insomnia: Meta-regression analysis based on randomized controlled trials",
    authors: "Huang C ほか（江西中医薬大学）",
    pmid: "43162217",
    doi: "10.13703/j.0255-2930.20251118-k0004",
    points: [],
    about: [
      "これは1つの新しい試験ではなく、すでに発表された試験を集めて分析し直した研究です。原発性不眠に対する鍼のランダム化比較試験90件（鍼を受けた治療群の患者数は合計3,627人）を集め、睡眠の質の指標であるPSQIの改善量と、治療の回数・週あたりの頻度・鍼を刺したまま置く時間（留針時間）の関係を、メタ回帰という統計の方法で調べました。",
      "対象の試験は、CNKI・万方・VIP・中国生物医学文献データベース・PubMed・Embase・Cochrane Library・Web of Science・Scopus の9つのデータベースから、2025年10月1日までに発表されたものを検索し、PSQIを評価に使った試験に絞っています。集めた試験の質は、バイアスのリスクを判定するRoB 2.0という道具で評価しました。年齢・病程・研究の質・発表年といった条件が結果に影響していないかも、あわせて統計モデルに入れて確かめています。",
    ],
    results: [
      "PSQIの改善量は、治療回数が20回のあたりでピークになりました（平均差 -7.40、95%信頼区間 [-8.14, -6.67]）。PSQIは点数が低いほど睡眠の質が良いとされる尺度なので、マイナスの値が大きいほど改善が大きいことを示します。週あたりの頻度では週5回（平均差 -7.44、95%信頼区間 [-8.23, -6.64]）、留針時間では29分（平均差 -6.83、95%信頼区間 [-7.42, -6.25]）がピークでした。",
      "3つの要素に共通していたのは、増やせば増やすほど良くなる直線ではなく、ピークを過ぎると伸びが止まる山なりの関係だったことです。あわせて、病程（不眠が続いている期間）の長さとPSQIの変化量のあいだに、正の相関が見られました（P<0.01）。",
    ],
    limitations: [
      "集めた90件は中国語圏のデータベース由来の試験が中心で、質にはばらつきがあります。RoB 2.0による質の評価は行われていますが、元の試験の質の差は、束ねた結果にもそのまま混ざります。",
      "「20回・週5回・29分がピーク」という数字は、統計モデルによる推定です。20回を超えると悪くなるという意味ではなく、ピークの先はそもそもデータが少なく、推定が不安定になりやすい範囲でもあります。",
      "対照群の置き方（何もしない群・ニセ鍼の群・薬の群など）は元の試験ごとに異なります。また、PSQIは本人の自覚で答える尺度です。集団の平均から出たピークを、そのまま個人の通院回数の目安として当てはめることはできません。",
    ],
    comment: [
      "「何回くらい通えばいいのか」という問いに、数字で答えようとした珍しいタイプの研究です。ただし、出てきた最適値はモデルの推定で、集めた試験の顔ぶれが変われば動く数字でもあります。回数の上限の目安として読むのが、この研究との付き合い方だと思います。",
    ],
    doseFigure: {
      curves: [
        { label: "治療回数", peakLabel: "20回", peakValue: "平均差 -7.40" },
        { label: "週あたりの頻度", peakLabel: "週5回", peakValue: "平均差 -7.44" },
        { label: "留針時間", peakLabel: "29分", peakValue: "平均差 -6.83" },
      ],
      note: "曲線は、統計モデル（メタ回帰）による推定の形を模式的に示したものです。個々の患者の実測グラフではありません。値はPSQI改善量の平均差で、ピーク位置の推定です。",
    },
  },
  {
    slug: "acute-cholecystitis-gb34-pilot",
    title: "急性胆嚢炎の入院治療に陽陵泉の鍼を加えたら｜30人の予備試験",
    summary:
      "軽症の急性胆嚢炎で入院した30人を、通常の薬物治療のみの群と、通常治療に陽陵泉（GB34）への鍼を加えた群に分けた予備試験です。痛みの下がり方は鍼群が速かった一方、痛みの総量では差がなく、人数も少ない試験です。",
    publishedAt: "2026-12-14",
    symptomTags: ["急性胆嚢炎", "腹痛"],
    design: "ランダム化パイロット試験",
    population: "急性胆嚢炎の入院患者30人",
    journal: "Complement Med Res",
    year: 2026,
    paperTitle:
      "Adjunctive GB34 Acupuncture and Early Inpatient Recovery During Conservative Management of Acute Cholecystitis: A Prospective Randomized Pilot Study",
    authors: "Erdogan AR ほか（トルコ）",
    pmid: "43159559",
    doi: "10.1159/cmr/acfag027",
    points: [
      { code: "gb34", name: "陽陵泉", codeLabel: "GB34", note: "両側" },
    ],
    about: [
      "トルコで行われた前向きのランダム化パイロット試験です。軽症の急性結石性胆嚢炎（胆石が原因で胆嚢に炎症が起きた状態）で、手術をせず薬で様子を見る保存的治療のために入院した成人30人を、通常の薬物治療のみの群15人と、通常治療に加えて両側の陽陵泉（GB34）への鍼を入院中1日1回受けた群15人に、1対1で無作為に分けました。30人全員が最後まで参加しました。",
      "評価では、痛みの強さ（VAS）と炎症のマーカーを入院中に繰り返し測り、鎮痛薬の使用量、食事を口から取れるようになるまでの時間、入院期間を群のあいだで比べています。鍼に関連した有害事象が起きていないかも監視されました。",
    ],
    results: [
      "痛みの下がり方は、鍼を加えた群の方が速いという結果でした（群と時間の交互作用 p=0.002）。鎮痛薬の累計使用量は鍼群の方が少なく（p=0.001）、食事の再開（p=0.006）と退院（p=0.013）も鍼群の方が早くなりました。",
      "一方で、痛みの累積量（VASの曲線下面積）には、群のあいだで有意な差はありませんでした（p=0.201）。炎症のマーカーでは、白血球の推移に差が見られたものの（p=0.017）、好中球の割合（p=0.054）とCRP（p=0.810）には有意な交互作用がありませんでした。鍼に関連した有害事象は報告されませんでした。",
    ],
    limitations: [
      "30人だけのパイロット（予備）試験です。本格的に効果を判定するための規模ではなく、著者ら自身も結果を「予備的なもの」と位置づけ、効果をはっきりさせるには、より大きなシャム対照試験が必要だとしています。",
      "シャム（ニセ鍼）の対照群がありません。通常治療だけの群と比べているため、見られた差が鍼そのものの特異的な効果なのか、治療の機会が増えたことによる変化も混ざっているのかは切り分けられません。炎症マーカーの結果が項目によって一貫していない点も、解釈を慎重にすべき理由です。観察は入院期間中だけで、退院した後の経過は追っていません。",
    ],
    comment: [
      "急性期の入院治療に鍼を組み合わせるという、あまり見ない場面の試験です。痛みの下がり方や退院までの早さは良い方向の数字でしたが、痛みの総量では差がなく、人数も30人です。結論としてではなく、「もっと大きな試験をする価値があるか」を確かめた一段階として読むのが妥当だと思います。",
    ],
    flow: {
      population: "急性胆嚢炎の入院患者 30人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "通常治療のみ 15人", detail: "薬物治療のみ", completed: "15人", completedNote: "全員が最後まで" },
        { name: "鍼を加えた群 15人", detail: "通常治療＋陽陵泉の鍼", completed: "15人", completedNote: "全員が最後まで" },
      ],
      schedule: "入院中 毎日",
      measureLabel: "痛み・鎮痛薬・回復の早さを比べる",
      measurePoints: ["入院時", "入院中", "退院時"],
    },
  },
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
