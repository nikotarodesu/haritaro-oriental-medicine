import { assessmentAxesDiagram } from "./applied";
import type { LectureDiagram } from "./types";

type SupportingDiagram = LectureDiagram & { anchor: string; afterSection: number };

export const supportingLectureDiagrams: Readonly<Partial<Record<string, readonly SupportingDiagram[]>>> = {
  "lecture-diagnosis-7": [
    assessmentAxesDiagram,
    {
      anchor: "assessment-axes-order",
      afterSection: 4,
      title: "四つの対を、順番に当ててみる",
      layout: "flow",
      items: [
        ["表裏", "病位の手がかりを整理する。"],
        ["寒熱", "寒・熱の特徴を整理し、混在や不明も残す。"],
        ["虚実", "正気の不足と邪気の強さの関係を整理し、併存や不明も残す。"],
        ["陰陽", "ここまでの特徴をまとめて捉える。"],
      ],
      note: "分からない項目には「まだ情報がない」と書き、次に聞くことを考えます。",
    },
  ],
  "lecture-meridians-1": [
    {
      anchor: "meridians-front-back",
      afterSection: 5,
      title: "前面図と背面図では、向かって左が逆になる",
      illustration: "body-front-back",
      layout: "compare",
      items: [
        ["前面図", "向かって左が、その人の右側。正面から向き合った姿を描くためです。"],
        ["背面図", "向かって左が、その人の左側。後ろ姿をそのまま描きます。"],
      ],
      note: "印は体の右手の位置です。記録に「右」とあれば、前面図では向かって左、背面図では向かって右を探します。",
    },
    {
      anchor: "meridians-branch",
      afterSection: 6,
      title: "太い本筋から、細い枝が分かれる",
      illustration: "meridian-branch",
      layout: "compare",
      items: [
        ["経脈", "主な道筋。この図では太い線で描きます。十四経脈の経穴と奇穴は別の分類です。"],
        ["絡脈", "本筋から分かれる道筋。細い線や短い枝で描かれます。"],
      ],
      note: "図を開いたら、凡例で線の太さや種類が何を表すかを先に確かめます。",
    },
  ],
  "lecture-pathomechanism-2": [
    {
      anchor: "pathomechanism-two-columns",
      afterSection: 4,
      title: "一人の記録を、体調・生活と外的な条件の二列に分ける",
      layout: "matrix",
      columns: ["左の列（体調・生活）", "右の列（外的な条件）"],
      rows: [
        { label: "書くこと", cells: ["睡眠、食事、その日の体調", "天気、気温、人混みや残業"] },
        { label: "記録の例", cells: ["睡眠5時間、朝食なし", "雨、気温12度、残業2時間"] },
      ],
      note: "二列は聞き取りを整理するためのものです。古典の正気と邪気に一対一で対応するわけではありません。",
    },
  ],
  "lecture-pathomechanism-7": [
    {
      anchor: "pathomechanism-stage-clues",
      afterSection: 3,
      title: "六経と衛気営血は、異なる分類体系",
      layout: "matrix",
      columns: ["六経", "衛気営血"],
      rows: [
        { label: "分類", cells: ["太陽・陽明・少陽・太陰・少陰・厥陰", "衛分・気分・営分・血分"] },
        { label: "学習範囲", cells: ["発熱性の病以外にも用いる体系", "流行性の発熱性疾患の経過を扱う体系"] },
      ],
      note: "同じ経過を一対一に対応させたり、全員が順に進む段階とみなしたりしません。感染症の診断・重症度判定とは別です。",
    },
  ],
  "lecture-qiblood-1": [
    {
      anchor: "qiblood-five-actions-sweat",
      afterSection: 3,
      title: "汗の一場面に、五つの働きを当てる",
      layout: "matrix",
      columns: ["汗の場面での様子"],
      rows: [
        { label: "推動", cells: ["体を動かし続ける"] },
        { label: "温煦", cells: ["体が温まる"] },
        { label: "防御", cells: ["外の影響から身を守る"] },
        { label: "固摂", cells: ["汗が出すぎないように保たれる"] },
        { label: "気化", cells: ["汗のもとになる水分が変わって外へ出る"] },
      ],
      note: "伝統用語の比較例です。実際の発汗の生理機構を示す図ではありません。",
    },
  ],
  "lecture-intro-1": [
    {
      anchor: "intro-where-to-check",
      afterSection: 3,
      title: "知りたいことから、確かめる先を選ぶ",
      illustration: "reading-sources",
      layout: "compare",
      items: [
        ["用語集", "気虚など、言葉の意味を調べる。"],
        ["研究", "どんな人を対象に、何と比べたかを読む。"],
        ["診察・相談", "自分の症状がいつ、どんな場面で出たかを伝える。"],
      ],
    },
  ],
  "lecture-intro-2": [
    {
      anchor: "intro-shoulder-goals",
      afterSection: 1,
      title: "同じ肩のつらさでも、戻りたい場面は違う",
      illustration: "daily-goals",
      layout: "compare",
      items: [["眠る", "肩のつらさで夜中に目が覚めず、朝まで眠りたい。"], ["会議に出る", "肩がつらくて席を立つことなく、最後まで会議に出たい。"]],
    },
  ],
  "lecture-intro-3": [
    {
      anchor: "intro-finding-and-interpretation",
      afterSection: 2,
      title: "研究で測った結果と、その理由を分けて読む",
      illustration: "research-reading",
      layout: "compare",
      items: [["測った結果", "何を、いつ測ったか。"], ["考察", "理由まで測ったか、結果から推測したか。"]],
    },
  ],
};
