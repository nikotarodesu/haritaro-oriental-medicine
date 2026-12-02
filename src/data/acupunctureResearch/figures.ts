import type { ReadingFigure } from "@/types/reading";

export const ACUPUNCTURE_RESEARCH_FIGURES: Record<string, {
  sectionId: string;
  afterParagraph: number;
  figure: ReadingFigure;
}[]> = {
  "low-back-pain-sciatica": [
    {
      sectionId: "herniated-disk-sciatica",
      afterParagraph: 1,
      figure: {
        id: "sciatica-trial-groups",
        title: "4週後、鍼群では模擬鍼群よりどれだけ改善したか",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "脚の痛み", description: "100 mmの尺度で、鍼群が平均16.0 mm多く改善。", icon: "pulse" },
          { label: "日常生活の支障", description: "100点の尺度で、鍼群が平均8.1点多く改善。", icon: "steps" },
        ],
        caption: "試験で定めた群間差の目安は、脚の痛みが15 mm、日常生活の支障が7点です。",
      },
    },
  ],
  "knee-osteoarthritis": [
    {
      sectionId: "symptoms-and-mri",
      afterParagraph: 1,
      figure: {
        id: "knee-symptoms-and-mri",
        title: "6週後に調べた症状と軟骨の指標",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "質問票（WOMAC）", description: "痛みや日常動作の合計点（0〜240点）は、電気鍼群で平均40.56点多く低下（調整後、95％信頼区間36.35〜44.77点）。", icon: "book" },
          { label: "膝のMRI", description: "軟骨の厚さや体積など、一部の項目に小さな差が見られました。", icon: "eye" },
        ],
        caption: "MRIを調べたのは6週後までです。軟骨が長期にわたって保たれるかは分かりません。",
      },
    },
  ],
  "moxibustion-knee-pain": [
    {
      sectionId: "burns-and-denominators",
      afterParagraph: 1,
      figure: {
        id: "moxibustion-events-and-people",
        title: "同じ試験で数えた件数と人数",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "有害事象の件数", description: "お灸1,158回で、施術との関連があると判断された事象が121件。", icon: "book" },
          { label: "経験した人数", description: "お灸を受けた102人のうち、一度でも有害事象を経験したのは48人。", icon: "check" },
        ],
        caption: "Kimらの試験での集計です。件数には、同じ人に繰り返し起きた事象も含まれます。",
      },
    },
  ],
  "migraine-prevention": [
    {
      sectionId: "migraine-days-and-attacks",
      afterParagraph: 1,
      figure: {
        id: "migraine-days-and-attacks",
        title: "同じ発作が2日続いた場合の数え方",
        layout: "steps",
        graphic: "timeline",
        items: [
          { label: "1日目", description: "発作が始まり、片頭痛があった。", icon: "pulse" },
          { label: "2日目", description: "同じ発作の痛みが続いた。", icon: "pulse" },
          { label: "日記で数える", description: "片頭痛があった日は2日、発作が始まった回数は1回。", icon: "book" },
        ],
        caption: "頭痛日記からは、痛みのあった日数と発作の回数を別々に集計できます。",
      },
    },
  ],
  "postoperative-nausea": [
    {
      sectionId: "wristbands",
      afterParagraph: 1,
      figure: {
        id: "postoperative-wristband-controls",
        title: "術後に吐き気や嘔吐があった人は？",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "短時間の手術", description: "バンドの突起が内関に当たる群では108人中25人。前腕の反対側に当たる群では92人中38人。", icon: "compass" },
          { label: "成人の心臓手術", description: "術後24時間の吐き気や嘔吐に、指圧バンド群と模擬バンド群で明確な違いは見られませんでした。", icon: "pulse" },
        ],
        caption: "二つの試験では、手術の種類も比較に使ったバンドも異なります。",
      },
    },
  ],
  "aromatase-inhibitor-joint-pain": [
    {
      sectionId: "follow-up-at-fifty-two-weeks",
      afterParagraph: 1,
      figure: {
        id: "joint-pain-trial-follow-up",
        title: "同じ参加者の痛みを追った時点",
        layout: "steps",
        graphic: "timeline",
        items: [
          { label: "6週", description: "鍼・模擬鍼・待機の3群で、本人が答えた痛みを比べた。", icon: "book" },
          { label: "24週から", description: "52週までの間は、全群に鍼を受ける機会があった。", icon: "compass" },
          { label: "52週", description: "226人中191人が追跡を完了し、群ごとの痛みを比べた。", icon: "check" },
        ],
        caption: "6週と52週は、別々の試験ではなく、同じ参加者を調べた時点です。",
      },
    },
  ],
  "radiation-dry-mouth": [
    {
      sectionId: "persistent-dry-mouth-after-radiotherapy",
      afterParagraph: 1,
      figure: {
        id: "persistent-dry-mouth-trial-groups",
        title: "4週後の口の乾きは、鍼群と比較群で何点違ったか",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "標準的な口腔ケア群との差", description: "鍼群が平均6.67点低い（調整後、95％信頼区間2.27〜11.08点）。", icon: "pulse" },
          { label: "模擬鍼群との差", description: "鍼群が平均4.41点低いものの、3通りの比較を考慮した統計上の基準には届きませんでした。", icon: "flask" },
        ],
        caption: "質問票は0〜100点で、点数が低いほど口の乾きが軽いことを示します。",
      },
    },
  ],
  "urinary-incontinence": [
    {
      sectionId: "pelvic-floor-training",
      afterParagraph: 1,
      figure: {
        id: "pelvic-floor-training-trial-groups",
        title: "8週間で減った尿もれの量（1時間パッド試験の平均）",
        layout: "compare",
        graphic: { kind: "bars", maximum: 10, unit: "g", values: [9.8, 5.8] },
        items: [
          { label: "骨盤底筋訓練＋電気鍼", description: "", icon: "pulse" },
          { label: "骨盤底筋訓練＋模擬電気鍼", description: "", icon: "flask" },
        ],
        caption: "電気鍼を加えた群では、模擬電気鍼を加えた群より平均4.0 g多く減りました（95％信頼区間0.8〜7.2 g）。",
      },
    },
  ],
  "adverse-events": [
    {
      sectionId: "patients-or-sessions",
      afterParagraph: 2,
      figure: {
        id: "adverse-event-denominators",
        title: "分母は施術回数か、受けた人数か",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "日本の調査", description: "鍼・灸の施術14,039回を分母に、有害事象847件を集計。", icon: "book" },
          { label: "ドイツの調査", description: "鍼を受けた人のうち、1件以上報告した人の割合を算出。", icon: "check" },
        ],
        caption: "施術内容や報告した人も調査ごとに異なります。割合を直接比べて安全性の差を判断することはできません。",
      },
    },
  ],
  "anticoagulants-and-bleeding": [
    {
      sectionId: "bedside-observation",
      afterParagraph: 1,
      figure: {
        id: "bleeding-observation-windows",
        title: "どこで、施術後のいつまで出血を確認したか",
        layout: "compare",
        graphic: "comparison",
        items: [
          { label: "台湾の保険記録", description: "施術後14日以内に記録された、出血やあざなどを集計。", icon: "book" },
          { label: "韓国の病院", description: "施術の直後と翌日の施術前に、少量の出血やあざなどを確認。", icon: "eye" },
        ],
        caption: "保険記録に残る出血と、入院中に皮膚を観察して見つけた出血では、数えた範囲が異なります。",
      },
    },
  ],
  "pattern-diagnosis-agreement": [
    {
      sectionId: "agreement-and-accuracy",
      afterParagraph: 1,
      figure: {
        id: "pattern-diagnosis-three-questions",
        title: "弁証の研究で問いごとに比べるもの",
        layout: "triad",
        graphic: "comparison",
        items: [
          { label: "判断は一致したか", description: "同じ症例に別の評価者が選んだ証を比べる。", icon: "balance" },
          { label: "判定は正しかったか", description: "病気を判定する別の基準と比べる。", icon: "check" },
          { label: "施術を選ぶのに役立つか", description: "施術の選び方を変えたときの患者の経過を比べる。", icon: "compass" },
        ],
        caption: "評価者の一致を調べた研究から答えられるのは、最初の問いです。",
      },
    },
  ],
};
