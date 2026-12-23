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

/** 介入の手順図（静止図）のデータ。手順・仕組みを図で示す記事だけに持たせる。 */
export interface ResearchProcedureFigure {
  /** 図の見出し。 */
  caption: string;
  /** 手順の各段階（この順番で表示する）。 */
  steps: readonly { label: string; detail: string }[];
  /** 図の下に小さく出す注記。 */
  note: string;
}

/** メタアナリシスの統合結果（静止図）のデータ。抄録に報告された統合値だけを示す。 */
export interface ResearchMetaFigure {
  /** 図の見出し（例: 16の試験・1,369人をまとめた統合結果）。 */
  caption: string;
  /** measure は指標の種類（省略時は「標準化平均差」。平均差など抄録の表記に合わせる）。 */
  estimates: readonly { label: string; value: string; interval: string; measure?: string }[];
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
  fullTextChecked?: boolean;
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
  /** 介入の手順図（静止図）。「どんな研究か」に表示する。手順・仕組みが主題の記事だけに持たせる。 */
  procedureFigure?: ResearchProcedureFigure;
  /** ①どんな研究か */
  about: readonly string[];
  /** ②結果 */
  results: readonly string[];
  /** ③この研究の限界 */
  limitations: readonly string[];
  /** ④読み方のポイント */
  comment: readonly string[];
}

export const RESEARCH_DESCRIPTION = "鍼灸の研究を症状別に探せます。論文の抄録や本文をもとに、何を比べたか、結果とその限界を解説します。";

export const RESEARCH_ARTICLES: readonly ResearchArticle[] = [
  {
    slug: "dry-needling-neck-pain",
    title: "首の筋膜性疼痛へのドライニードリング、血流が増えても痛みの差は小さいか｜150人の偽鍼対照試験",
    summary:
      "筋膜性の首の痛みがある患者150人を、本物のドライニードリング・偽鍼・無介入に分けて比べたランダム化試験です。ドライニードリングはトリガーポイントへ刺す手法で、ツボを選ぶ従来の鍼とは別物です。直後の血流は本物群で増えましたが、痛みの群間差は0〜10の尺度で平均1点未満と小さく、血流の増え方は翌日の改善を予測しませんでした。",
    publishedAt: "2026-12-23",
    abstractCheckedAt: "2026-12-23",
    symptomTags: ["肩こり"],
    design: "ランダム化比較試験",
    population: "筋膜性の首の痛みがある患者150人",
    journal: "The Journal of Pain",
    paperPublishedAt: "2026-12-19",
    paperTitle:
      "Temporal Microvascular, Neuromuscular, Biomechanical, and Pressure Pain Sensitivity Responses to Dry Needling in Myofascial Neck Pain: A Randomized Sham-Controlled Trial",
    authors: "Trybulski R, Fernández-de-Las-Peñas C, Ryszkiel I ほか（ポーランド・スペイン）",
    pmid: "43216796",
    doi: "10.1016/j.jpain.2026.107028",
    points: [],
    about: [
      "この研究で使われたのは、ドライニードリングという手法です。筋肉の中にあるトリガーポイント（押すと痛みが響く硬い部分）に鍼を刺す方法で、経絡やツボを選んで刺す従来の鍼とは別の手法です。この結果を、従来の鍼の効果として読むことはできません。",
      "ランダム化された偽鍼対照試験です。筋膜性の首の痛みがあり、僧帽筋の上部に活動性のトリガーポイントがある患者150人を、本物のドライニードリング群50人、偽鍼（シャム）群50人、無介入群50人に無作為に分けました。介入は1回だけです。",
      "比べたのは、刺した場所の血流（レーザードップラーという方法で測定）、組織の硬さ、押したときに痛みを感じ始める強さ（圧痛閾値）、安静時と体を動かしたときの痛みです。測ったのは開始前、直後の3〜5分、60分後、24時間後です。",
    ],
    results: [
      "開始直後（3〜5分）の安静時の血流の増え方は、本物群が偽鍼群より1.104 perfusion units大きく（95%信頼区間 0.939〜1.269）、無介入群より1.057大きく（0.893〜1.222）なりました。perfusion unitsは、この測定方法で血流の変化を表す単位です。",
      "24時間の時点では、本物群で組織の硬さが低く、圧痛閾値が高く（押しても痛みを感じにくく）、安静時と動作時の痛みが低い結果でした。ただし、痛みの評定の群のあいだの差は、0〜10の尺度で平均1点未満と小さいものでした。",
      "探索的な解析では、直後の血流の増え方の大きさは、その後の硬さ・圧痛閾値・痛みの変化を予測しませんでした。血流が増えた人ほど翌日に痛みが減る、という関係は見られなかったということです。重い有害事象はありませんでした。",
    ],
    limitations: [
      "介入は1回だけで、追跡は24時間までです。その先も差が続くのか、回数を重ねるとどうなるのかは、この試験では分かりません。",
      "主な結果である直後の血流の変化は、著者らが事後的に焦点として選んだもの（post hoc）だと要旨に書かれています。最初から主な評価として決めていたものではないため、数字の確実さは割り引いて読む必要があります。",
      "対象は、僧帽筋上部に活動性のトリガーポイントがある筋膜性の首の痛みに限られます。ほかの場所の痛みや、ツボを選ぶ従来の鍼に当てはめることはできません。最後まで残った人数は要旨では公表されておらず、行われた施設が1か所か複数かも、要旨からは確認できません。",
    ],
    comment: [
      "血流が増えたことと、痛みが軽くなることは、この試験では結び付きませんでした。「血流が良くなれば痛みも良くなる」という説明を裏付ける結果にはなっていない点が、読みどころだと思います。痛みの差そのものも平均1点未満で、24時間時点までの話です。",
    ],
    flow: {
      population: "筋膜性の首の痛みがある患者 150人",
      splitLabel: "くじ引きのように3群に分ける",
      groups: [
        { name: "ドライニードリング群 50人", detail: "トリガーポイントへ刺鍼", completed: "未公表", completedNote: "完走した人数" },
        { name: "偽鍼群 50人", detail: "見かけだけの処置", completed: "未公表", completedNote: "完走した人数" },
        { name: "無介入群 50人", detail: "処置なし", completed: "未公表", completedNote: "完走した人数" },
      ],
      schedule: "1回のみ",
      measureLabel: "血流・硬さ・痛みを測る",
      measurePoints: ["開始前", "直後（3〜5分）", "60分後", "24時間後"],
    },
    procedureFigure: {
      caption: "ドライニードリングと血流測定の手順",
      steps: [
        { label: "トリガーポイントを確認", detail: "僧帽筋の上部にある、押すと痛みが響く硬い部分を探す" },
        { label: "鍼を刺す（1回のみ）", detail: "本物群はその点へドライニードリング。偽鍼群は見かけだけの処置、無介入群は処置なし" },
        { label: "直後の血流を測る", detail: "レーザードップラーで、刺した場所の血流を3〜5分後に測る" },
        { label: "その後も測る", detail: "60分後と24時間後に、組織の硬さ・圧痛閾値・痛みを測る" },
      ],
      note: "直後の血流の増え方は、その後の痛みの減り方を予測しませんでした。血流が増えたことと痛みが軽くなることは、この試験では結び付きませんでした。",
    },
  },
  {
    slug: "post-stroke-aphasia-acupuncture",
    title: "脳卒中のあとの失語に、鍼は偽鍼よりよいか｜10病院・120人の試験",
    summary:
      "脳卒中のあとに言葉が出にくくなった（非流暢性失語）患者120人を、鍼と偽鍼に分けて比べた、中国10病院の多施設ランダム化試験です。失語の重さの指標は8週時点で鍼群が良い値でしたが、有意差は際どく（P=0.042）、8週間を完了したのは81人でした。",
    publishedAt: "2026-12-21",
    abstractCheckedAt: "2026-12-21",
    symptomTags: ["脳卒中後の失語"],
    design: "ランダム化比較試験",
    population: "脳卒中後の非流暢性失語の患者120人",
    journal: "Chinese Medicine",
    paperPublishedAt: "2026-12-17",
    paperTitle:
      "Acupuncture improves the recovery and language network reorganization in post-stroke non-fluent aphasia: a multicenter RCT and multimodal MRI study",
    authors: "Zhang B, Chang J, Li X ほか（中国）",
    pmid: "43206997",
    doi: "10.1186/s13020-026-01482-1",
    points: [],
    about: [
      "中国の10病院で行われた、多施設のランダム化比較試験です。脳卒中後の非流暢性失語（言葉がうまく出てこないタイプの失語）の患者120人を、鍼を受ける群と偽鍼（ニセ鍼）を受ける群に1対1で無作為に分けました。患者本人も、結果を評価する人も、どちらの群か分からないようにする盲検が取られています。試験はChiCTR（ChiCTR-IOR-17010488）に登録されています。",
      "治療は8週間続けられました。120人が割り付けられ、110人が治療を始め、81人が8週間を完了しました。週に何回の治療だったかは、抄録には書かれていません。",
      "主な評価は、失語症の重さを段階で示すBDAEという指標で、8週時点を主に、12週時点でも比べています。あわせて脳のMRIを撮り、言語に関わる脳のネットワークの変化も調べました。",
    ],
    results: [
      "8週時点で、BDAEの重さは鍼群の方が良い方向でした（オッズ比 2.55、95%信頼区間 1.04〜6.28、P=0.042）。12週時点でも、群のあいだに差がありました。",
      "聞き取り、復唱、書き取り、描写、口述といった言葉の機能の項目でも、鍼群で改善が見られました。重い有害事象は、どちらの群にもありませんでした。",
      "MRIでは、言語に関わる脳のネットワークの変化が、BDAEの変化と対応していました。",
    ],
    limitations: [
      "脱落が多めです。120人が割り付けられましたが、8週間を完了したのは81人で、約3分の1が最後まで残りませんでした。途中でやめた人の扱い方によっては、結果が揺らぐ余地があります。",
      "主な結果の有意差は際どいものでした（P=0.042、信頼区間の下限は1.04）。差がない場合の値（1）に近い下限で、差そのものが小さかった可能性も含んだ数字です。",
      "対象は非流暢性失語の患者だけで、行われたのは中国の施設のみです。言葉は出るが意味が通じにくいタイプ（流暢性失語）や、ほかの国や医療環境で同じ結果になるかは分かりません。",
      "MRIで見えたネットワークの変化は、症状の変化と並んで起きたという対応関係です。鍼がそのネットワークを介して働いた、という仕組みの証明ではありません。",
    ],
    comment: [
      "偽鍼と比べ、患者と評価者の両方を盲検にした多施設試験で、設計はしっかりした部類です。そのうえで、脱落の多さと際どい有意差が残ります。「効く・効かない」の二択ではなく、差は見えたが確実さには幅がある、という読み方がこの試験には合っています。",
    ],
    flow: {
      population: "脳卒中後の失語の患者 120人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "鍼群", detail: "本物の鍼", completed: "81人", completedNote: "両群あわせた完了人数" },
        { name: "偽鍼群", detail: "ニセ鍼", completed: "81人", completedNote: "両群あわせた完了人数" },
      ],
      schedule: "8週間の治療",
      measureLabel: "失語の重さ（BDAE）を測る",
      measurePoints: ["8週（主）", "12週"],
    },
  },
  {
    slug: "cancer-pain-acupoint-stimulation-meta-analysis",
    title: "がんに伴う痛みへのツボ刺激、偽刺激との比較をまとめた分析",
    summary:
      "がんに伴う痛みについて、本物のツボ刺激と偽刺激を比べたランダム化試験だけを集めたメタアナリシスです。9試験・726人の統合では、痛みは本物側が軽い結果でしたが、研究間のばらつきが大きく（I²=81%）、集まった試験も少ない段階の分析です。",
    publishedAt: "2026-12-21",
    abstractCheckedAt: "2026-12-21",
    symptomTags: ["がんの痛み"],
    design: "システマティックレビュー・メタアナリシス",
    population: "がんに伴う痛みを対象にした9試験・726人",
    journal: "Journal of Pain Research",
    paperPublishedAt: "2026-12-15",
    paperTitle:
      "Acupoint Stimulation versus Sham Control for Cancer-Related Pain: A Systematic Review and Meta-Analysis of Randomized Controlled Trials",
    authors: "Shen Q, Lu C, Wang X, Hu X, Zhan Z（中国）",
    pmid: "43217484",
    doi: "10.2147/JPR.S657403",
    points: [],
    about: [
      "がんに伴う痛みを対象に、本物のツボ刺激と偽刺激（シャム）を比べたランダム化比較試験だけを集めた、システマティックレビューとメタアナリシスです。PROSPERO（CRD420251089302）に登録されています。",
      "集まったのは9試験・726人です。「ツボ刺激」には、手で打つ鍼や電気鍼など、複数の方法が含まれています。比べる相手を偽刺激だけに絞っているので、治療を受けることへの期待などの分を差し引いて、刺激そのものの差を見ようとした分析です。",
    ],
    results: [
      "痛みの統合結果は、本物のツボ刺激の方が軽い方向でした（平均差 −0.86、95%信頼区間 −1.31〜−0.40、P=0.0002）。",
      "痛みの種類別では、慢性の痛み（−0.89）と、アロマターゼ阻害薬という薬による関節痛（−0.92）で差が見られました。方法別では、手で打つ鍼が−1.26で、電気鍼より良い結果でした（方法のあいだの差 P=0.003）。回数別では、12回を超えるコースで−0.78でした。",
    ],
    limitations: [
      "集まった試験は9本と少なく、研究間のばらつきが大きい分析です（I²=81%）。試験ごとに条件がかなり違うため、統合値ひとつで全体を代表させるには無理があります。",
      "痛みの種類・方法・回数といった分類別の差は、著者ら自身が「探索的」で、試験数が少なく確かめが必要だと書いています。「手の鍼が電気鍼より良い」といった読み方は、まだ仮説の段階です。",
      "「ツボ刺激」には複数の方法が混ざっています。どの方法の話なのかは、個々の試験に戻らないと分かりません。",
    ],
    comment: [
      "偽刺激とだけ比べた試験を集めた点が、この分析の読みどころです。期待などの分を差し引いても差が残った、という結果ではあります。ただし9試験でばらつきが大きいという前提つきで、数字の大きさよりも「偽と比べても差が見えた」という方向の記録として読むのが妥当だと思います。",
    ],
    metaFigure: {
      caption: "9の試験・726人をまとめた統合結果",
      estimates: [
        { label: "痛み（全体）", value: "−0.86", interval: "−1.31 〜 −0.40", measure: "平均差" },
      ],
      note: "偽刺激と比べた痛みの統合値です。研究間のばらつきは大きく（I²=81%）、痛みの種類や方法ごとの差は探索的な結果とされています。",
    },
  },
  {
    slug: "post-stroke-depression-acupuncture-adjunct",
    title: "脳卒中のあとのうつに、薬＋鍼は薬だけよりよいか｜高齢者114人の試験",
    summary:
      "脳卒中のあとにうつ症状が出た高齢者114人を、抗うつ薬だけの群と、抗うつ薬に「調神」の鍼を加えた群に分けて比べたランダム化試験です。うつの指標は4週目から24週目まで鍼を加えた群が低い値でしたが、ニセ鍼の対照はなく、鍼そのものの効果と、通院や期待による分は切り分けられていません。",
    publishedAt: "2026-12-18",
    abstractCheckedAt: "2026-12-18",
    fullTextChecked: true,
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
      "ニセ鍼（シャム）の対照群がありません。薬だけの群と比べる「上乗せ型」の試験なので、見られた差が鍼そのものの効果なのか、週3回の通院や、治療を受けていることへの期待による分も混ざっているのかは切り分けられません。患者本人への盲検はなく、中国の1施設で、高齢者だけが対象です。原著の図1では追跡脱落はなく、両群とも57人ずつ解析されています。",
      "腸内細菌と症状の関係は、著者ら自身が仮説の段階と書いています。細菌の変化と症状の改善が並んで起きたことは観察されましたが、細菌を介して症状が良くなったという因果や仲介の仕組みは、この試験では証明されていません。",
    ],
    comment: [
      "薬に鍼を「足すかどうか」で比べた試験として読むのが正確です。薬を鍼に置き換える話ではありません。腸内細菌の話は興味深い観察ですが、仕組みが分かったという段階ではないので、そういう観察があった、という範囲で読むのが妥当だと思います。",
    ],
    flow: {
      population: "脳卒中後のうつがある高齢者 114人",
      splitLabel: "くじ引きのように2群に分ける",
      groups: [
        { name: "薬のみ群", detail: "抗うつ薬のみ・57人", schedule: "毎日 × 12週間", completed: "57人", completedNote: "解析した人数（原著の図1）" },
        { name: "薬＋鍼群", detail: "抗うつ薬＋鍼・57人", schedule: "週3回 × 12週間", completed: "57人", completedNote: "解析した人数（原著の図1）" },
      ],
      schedule: "12週間の治療",
      measureLabel: "うつの重さと神経症状を測る",
      measurePoints: ["開始前", "4週", "8週", "12週", "16週", "24週"],
    },
  },
  {
    slug: "alzheimer-acupuncture-meta-analysis",
    title: "アルツハイマー病と鍼：比較条件が異なる16試験の分析",
    summary:
      "アルツハイマー病の患者を対象にしたランダム化試験16本のメタアナリシスです。鍼単独、薬と鍼の併用、リハビリと鍼の併用など、比較条件が異なります。認知機能と日常生活動作の根拠の確実性は、原著の評価でいずれも「非常に低い」でした。",
    publishedAt: "2026-12-18",
    abstractCheckedAt: "2026-12-18",
    fullTextChecked: true,
    symptomTags: ["アルツハイマー病"],
    design: "システマティックレビュー・メタアナリシス",
    population: "アルツハイマー病を対象にした16試験（認知機能の解析は1,359人、本文§3.5.1）",
    journal: "Frontiers in Neurology",
    paperPublishedAt: "2026-12-02",
    paperTitle:
      "Systematic review and meta-analysis of acupuncture on cognitive function, activities of daily living and adverse reactions in patients with Alzheimer's disease",
    authors: "Fan Yirui, Sun Aidi, Du Huilan, Geng Dandan（中国）",
    pmid: "43202038",
    doi: "10.3389/fneur.2026.1914268",
    points: [],
    about: [
      "アルツハイマー病の患者を対象にしたランダム化比較試験16本のシステマティックレビューとメタアナリシスです。抄録には全体1,369人、本文§3.5.1と表2には認知機能の解析1,359人と記載されています。文献検索は2025年11月5日までで、PROSPERO（CRD420251149685）に登録されています。",
      "本文§3.5.1と表4では、鍼単独、薬との併用、リハビリとの併用が含まれ、対照群の条件も異なります。認知機能の統合値は、異なる尺度で測った差を比較するために標準化した平均差（SMD）です。同じ薬に鍼を足した場合だけの差ではありません。",
    ],
    results: [
      "認知機能の統合値は鍼を含む群に有利な方向でした（SMD 1.44、95%信頼区間 1.19〜1.69）。研究間のばらつきは大きく（I²＝98%）、この数値は検査の点数が1.44点改善したという意味ではありません。",
      "日常生活動作（ADL）は7試験・495人で評価され、研究間のばらつきも大きい結果でした（I²＝99%）。統合値は抄録・本文§3.5.4と表7でSMD、表2と考察でMDとされ、原著内で単位が一致しないため、図には掲載していません。",
    ],
    limitations: [
      "原著の表2（GRADE）では、認知機能と日常生活動作の根拠の確実性はいずれも「非常に低い」です。盲検などの試験設計、併用治療の違い、研究間のばらつき、出版バイアスの可能性が、結果を読み取る際の制約です。",
      "有害事象を評価したのは4試験・264人で、原著の表2では根拠の確実性は「低い」と評価されています。このレビューだけで安全性や有害事象の頻度を確定することはできません。",
    ],
    comment: [
      "まず何を比べた試験が集められたかを確認します。この統合値からは、同じ薬に鍼を加えた場合の効果や、個々の患者での改善幅までは判断できません。",
    ],
    metaFigure: {
      caption: "認知機能の統合結果（16試験・1,359人、原著表2）",
      estimates: [
        { label: "認知機能（全体）", value: "1.44", interval: "1.19 〜 1.69" },
      ],
      note: "根拠の確実性は「非常に低い」。比較条件が異なる試験の統合値で、検査の点数そのものの差ではありません。ADLは原著中で指標の表記が一致しないため、図から省いています。",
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
    symptomTags: ["せき"],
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
  せき: ["せき", "慢性咳嗽", "咳"],
};

export function getResearchArticlesMatchingSymptom(texts: readonly string[]): ResearchArticle[] {
  return RESEARCH_ARTICLES
    .filter((article) => article.symptomTags.some((tag) =>
      (SYMPTOM_TAG_ALIASES[tag] ?? [tag]).some((alias) => texts.some((text) => text.includes(alias))),
    ))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
