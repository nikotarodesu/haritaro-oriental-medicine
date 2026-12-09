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
        ["表裏", "不調が体の表と内のどちらに関わる話かを置く。"],
        ["寒熱", "冷えと熱のどちらの特徴があるかを置く。"],
        ["虚実", "働きの不足と、過剰や滞りのどちらが強いかを置く。"],
        ["陰陽", "ここまでの特徴をまとめて捉える。"],
      ],
      note: "分からないところは空欄にせず、「まだ情報がない」と書いておきます。次に何を聞くかが、空欄の場所から決まります。",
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
        ["経脈", "主な道筋。太い線で描かれ、経穴の多くはこの上に並びます。"],
        ["絡脈", "本筋から分かれる道筋。細い線や短い枝で描かれます。"],
      ],
      note: "図を開いたら、凡例で線の太さや種類が何を表すかを先に確かめます。",
    },
  ],
  "lecture-pathomechanism-2": [
    {
      anchor: "pathomechanism-two-columns",
      afterSection: 4,
      title: "一人の記録を、正気と邪気の二列に分ける",
      layout: "matrix",
      columns: ["左の列（体の側）", "右の列（外から）"],
      rows: [
        { label: "書くこと", cells: ["睡眠、食事、その日の体調", "天気、気温、人混みや残業"] },
        { label: "記録の例", cells: ["睡眠5時間、朝食なし", "雨、気温12度、残業2時間"] },
      ],
      note: "古典の正気は左の列、邪気は右の列に対応させて読めます。二列に分けると、どちらの列の情報が足りないかが見えます。",
    },
  ],
  "lecture-pathomechanism-7": [
    {
      anchor: "pathomechanism-stage-clues",
      afterSection: 3,
      title: "六経と衛気営血は、段の数と手がかりが違う",
      layout: "matrix",
      columns: ["六経", "衛気営血"],
      rows: [
        { label: "段の数", cells: ["六つ", "四つ"] },
        { label: "手がかりの例", cells: ["寒さや熱の出方を見る", "意識や出血の様子まで含める"] },
      ],
      note: "段の名前を覚えるための図ではありません。資料がどちらの分類を使っているかで、同じ経過でも置かれる段が変わります。",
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
      note: "一つの場面でも、どの働きに注目するかで言葉が変わります。",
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
