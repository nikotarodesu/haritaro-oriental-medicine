import type { LectureDiagram } from "./types";

export const assessmentAxesDiagram = {
  title: "八綱の四つの対",
  layout: "compare",
  anchor: "assessment-axes",
  afterSection: 1,
  illustration: "assessment-axes",
  items: [
    ["表・裏", "不調が体の表と内のどちらに関わるか。"],
    ["寒・熱", "冷えと熱の特徴をどう捉えるか。"],
    ["虚・実", "体を支える働きの不足や、不調に関わるものの強さ。"],
    ["陰・陽", "得られた特徴を全体としてどうまとめるか。"],
  ],
} satisfies LectureDiagram;

export const appliedDiagrams = {
  "lecture-pathomechanism-1": {
    title: "夕食後のおなかの張りを、四つの言葉で読む",
    layout: "matrix",
    anchor: "pathomechanism-four-terms",
    columns: ["何を見るか", "架空の相談では"],
    rows: [
      { label: "症状", cells: ["本人が感じたこと", "夕食後におなかが張る"] },
      { label: "病因", cells: ["何が関わったか", "残業が続いたことは関係した？"] },
      { label: "病機", cells: ["どんな過程で不調が起きたか", "夕食の時刻や食べ方が変わってから張った？"] },
      { label: "証", cells: ["状態を伝統医学の言葉でどうまとめるか", "休日の食後の様子なども聞いて考える"] },
    ],
    note: "残業が増えたことと夕食後の張りは聞き取れた事実です。両者の関係はこれから確かめます。",
  },
  "lecture-pathomechanism-2": {
    title: "雨にぬれた帰り道から、翌朝のだるさまで",
    layout: "flow",
    afterSection: 2,
    items: [["帰り道", "雨にぬれた。", "rain"], ["その夜", "いつもより寝るのが遅かった。", "moon"], ["翌朝", "起きたときに体がだるかった。", "sunrise"]],
    note: "矢印は起きた順番です。眠った時間や、似た日にどうだったかを次に聞けます。",
  },
  "lecture-pathomechanism-3": {
    illustration: "qi-patterns",
    title: "気の働きが足りないときと、動きに偏りがあるとき",
    layout: "matrix",
    columns: ["着目する点", "伝統医学での説明"],
    rows: [
      { label: "気虚", cells: ["働き", [{ label: "足りない", tone: "cool" }]] },
      { label: "気滞", cells: ["巡り方", [{ label: "滞る", tone: "warm" }]] },
      { label: "気逆", cells: ["動く向き", [{ label: "本来と逆向き", tone: "warm" }]] },
      { label: "気陥", cells: ["上へ支える力", [{ label: "弱まり、下へ沈む", tone: "cool" }]] },
    ],
  },
  "lecture-pathomechanism-4": {
    title: "口の乾きと脚のむくみを別々に聞く",
    layout: "matrix",
    columns: ["本人の訴え", "次に聞くこと"],
    rows: [
      { label: "口", cells: ["口が乾く", "いつから？ 一日のうちいつ目立つ？"] },
      { label: "脚", cells: ["夕方になるとむくむ", "片脚？ 両脚？ 朝はどう？"] },
    ],
    note: "架空の聞き取り例です。津液不足は潤いの不足、水滞は水分の巡りの滞りを表す伝統用語です。",
  },
  "lecture-pathomechanism-5": {
    title: "血虚と瘀血は、どこに着目するか",
    layout: "compare",
    items: [["血虚", "体を養う働きの不足を見る。"], ["瘀血", "血の巡りの滞りを見る。"]],
    note: "古典の用語と、検査や診察で確認した結果を分けて読みます。",
  },
  "lecture-pathomechanism-6": {
    title: "寒熱と虚実を組み合わせた四つの呼び方",
    layout: "matrix",
    columns: ["虚（不足）", "実（過剰など）"],
    rows: [
      { label: "熱", cells: [[{ label: "虚熱", tone: "warm" }], [{ label: "実熱", tone: "warm" }]] },
      { label: "寒", cells: [[{ label: "虚寒", tone: "cool" }], [{ label: "実寒", tone: "cool" }]] },
    ],
    note: "古典の分類です。本人が感じた熱さや冷えは、体温計で測った値と分けて記録します。",
  },
  "lecture-pathomechanism-7": {
    title: "古典の言葉を、何を説明するかで分ける",
    layout: "compare",
    items: [["六淫", "風・寒・暑・湿・燥・火。環境の影響を表す伝統用語。"], ["疫癘", "広がる病について古典で使われる語。"], ["六経・衛気営血", "病の様子や経過を整理する、別々の分類。"]],
  },
  "lecture-pathomechanism-8": {
    title: "夜勤が始まった頃の生活を聞く",
    layout: "matrix",
    columns: ["古典の言葉", "例えばこう聞く"],
    rows: [
      { label: "感情", cells: ["七情", "その頃に心配事はあった？"] },
      { label: "食事", cells: ["飲食不節", "夕食の時刻は以前とどう違う？"] },
      { label: "活動・休息", cells: ["労逸不均", "夜勤のない日は眠れた？"] },
    ],
  },
  "lecture-pathomechanism-9": {
    title: "母と子の向き、抑える向き",
    layout: "relations",
    directional: true,
    items: [["母", "子", "母病及子"], ["子", "母", "子病犯母"], ["抑える側", "抑えられる側", "相乗"], ["抑えられる側", "抑える側", "相侮"]],
    note: "相乗は相剋と同じ向きで、抑えが強すぎるとする説明です。相侮は逆向きです。",
  },
  "lecture-pathomechanism-10": {
    title: "腰のつらさが始まった日と、今つらい日",
    layout: "flow",
    items: [["引っ越しの日", "荷物を運んだころに腰がつらくなった。"], ["机で過ごした日", "長く座ったあとにつらさが増した。"], ["次に聞くこと", "座る時間の短い日や、翌朝はどうだった？"]],
    note: "架空の記録です。起きた順番と、今どんな場面でつらいかを分けます。",
  },
  "lecture-pathomechanism-11": {
    title: "重だるさがある人に、候補ごとに聞く",
    layout: "matrix",
    columns: ["聞きたいこと", "今分かっていること"],
    rows: [
      { label: "気虚", cells: ["休むとどう変わる？", "休んでも変わらなかった"] },
      { label: "湿熱", cells: ["熱っぽさの場所と時刻は？", [{ label: "未確認", tone: "neutral" }]] },
    ],
    note: "架空の聞き取り例です。一方と合わない答えが出ても、もう一方で決まったことにはなりません。",
  },
  "lecture-pathomechanism-12": {
    title: "食欲と寝つきの変化を、同じ週に並べる",
    layout: "flow",
    items: [["月曜・発生", "食欲が落ちた。"], ["木曜・波及", "寝つきも悪くなった。", "moon"], ["土曜・維持を確認", "食欲は戻った。その夜の寝つきは未確認。"]],
    note: "架空の記録。矢印は曜日の順番です。食欲と寝つきの因果関係は、この記録からは分かりません。",
  },
  "lecture-diagnosis-1": {
    title: "休日の話を聞いて、頭痛の見立てを考え直す",
    layout: "flow",
    items: [
      ["最初に聞いたこと", "仕事中、夕方になると頭が痛む。"],
      ["最初に考えたこと", "仕事の日だけに起きるのかもしれない。"],
      ["あとから聞いたこと", "休日も同じ時刻に痛んだ。"],
      ["次に聞くこと", "休日の痛みが出る直前は、何をしていましたか？"],
    ],
  },
  "lecture-diagnosis-2": {
    title: "急な症状の連絡で伝えること",
    layout: "compare",
    items: [["発症時刻", "症状がいつ始まったか。"], ["いまの状態", "何が起き、普段とどう違うか。"], ["分かる範囲の情報", "持病や服薬など、聞かれた内容を伝える。"]],
    note: "119番に連絡が必要なときは、すべての情報がそろうまで待たずに連絡します。",
  },
  "lecture-diagnosis-3": {
    title: "「夕方に頭が痛い」に二つの情報を足す",
    layout: "flow",
    items: [
      ["主訴", "夕方に頭が痛くなり、画面を見続けられません。"],
      ["いつから", "半年前に始まり、この2か月で回数が増えました。"],
      ["生活への影響", "画面を見る仕事は20分ほどで中断します。"],
    ],
  },
  "lecture-diagnosis-4": {
    title: "買い物の話から、だるさの経過を聞く",
    layout: "flow",
    items: [
      ["初めの質問", "だるい日は、どんなふうに過ごしていますか？"],
      ["本人の話", "買い物の途中で休みたくなります。"],
      ["続けて聞く", "いつ頃からですか？ 休むと、また歩けましたか？"],
    ],
  },
  "lecture-diagnosis-5": {
    title: "目で見たことと、耳や鼻で気づいたこと",
    layout: "compare",
    illustration: "assessment-observations",
    items: [["望診", "立ち上がるときの動きや、舌の色・形を見る。", "eye"], ["聞診", "話しているときの声や呼吸の音を聞く。においも確かめる。", "ear"]],
    note: "舌を見るときは、舌そのものの舌質と、表面の舌苔を分けます。",
  },
  "lecture-diagnosis-6": {
    title: "触れて観察する前後に確かめること",
    layout: "flow",
    illustration: "assessment-consent",
    items: [["説明と同意", "何を確認するかを説明し、同意を確かめる。"], ["触れた内容を記録", "脈や腹などで、どんな特徴があったか。"], ["条件を添える", "姿勢や時間など、観察時の条件を残す。"]],
  },
  "lecture-diagnosis-7": {
    title: "顔のほてりと足先の冷えを別々に記録する",
    layout: "matrix",
    afterSection: 2,
    columns: ["顔のほてり", "足先の冷え"],
    rows: [
      { label: "時刻", cells: [[{ label: "16時ごろ", tone: "warm" }], [{ label: "22時ごろ", tone: "cool" }]] },
      { label: "場面", cells: ["仕事中", "布団に入る前"] },
      { label: "続いた時間", cells: ["20分ほど", "まだ聞いていない"] },
      { label: "次に聞くこと", cells: ["そのとき足先も冷えた？", "そのとき顔もほてった？"] },
    ],
    note: "架空の聞き取り例です。体温を測った場合は、測った時刻と値を別に残します。",
  },
  "lecture-diagnosis-8": {
    illustration: "shortage-stagnation",
    title: "気と血を、不足と滞りに分ける",
    layout: "matrix",
    columns: ["働きが足りない", "巡りが滞る"],
    rows: [
      { label: "気", cells: [[{ label: "気虚" }], [{ label: "気滞" }]] },
      { label: "血", cells: [[{ label: "血虚" }], [{ label: "瘀血" }]] },
    ],
    note: "気虚・血虚の「虚」は不足を指します。気滞・瘀血は、どちらの巡りに着目するかが違います。",
  },
  "lecture-diagnosis-9": {
    title: "働きを聞くとき、場所を確かめるとき",
    layout: "matrix",
    afterSection: 2,
    columns: ["臓腑", "経絡"],
    rows: [
      { label: "着目する点", cells: ["飲食など、体の働き", "体の場所と道筋"] },
      { label: "本人の話", cells: ["食後におなかが張る", "腕を上げると肩の前が痛い"] },
      { label: "次に聞くこと", cells: ["食欲や便も変わった？", "腕をどこまで上げると痛い？"] },
    ],
  },
  "lecture-diagnosis-10": {
    title: "仮説と合わない所見が出たときの三行",
    layout: "flow",
    items: [["観察", "新しく得た情報をそのまま書く。"], ["候補", "どの説明に合い、どこが合わないか。"], ["次に確かめること", "何が分かれば候補を比較し直せるか。"]],
  },
  "lecture-diagnosis-11": {
    title: "架空例のメモをSOAPの四欄に分ける",
    layout: "compare",
    items: [["S・本人の報告", "頭痛や胃もたれの訴え。"], ["O・観察した所見", "何を観察し、どんな条件だったか。"], ["A・評価", "主な候補と併せて考える候補。未確認の点。"], ["P・計画", "次に確かめる情報と、評価を見直す条件。"]],
  },
  "lecture-diagnosis-12": {
    title: "新しい情報が加わったとき、次の人に伝える順序",
    layout: "flow",
    items: [["これまでの経過", "めまい・頭痛がいつあり、生活にどう影響したか。"], ["追加で分かったこと", "何を確認でき、何が未確認か。"], ["次に確かめること", "なぜ判断を見直すかと、次に伝える情報。"]],
  },
  "lecture-treatment-1": {
    title: "肩の痛みと、洗濯物を干す途中の休憩",
    layout: "matrix",
    illustration: "treatment-outcome",
    columns: ["前回", "今回"],
    rows: [
      { label: "痛み（0～10）", cells: [[{ label: "6" }], [{ label: "4", tone: "positive" }]] },
      { label: "途中で休んだ回数", cells: ["1回", "1回"] },
    ],
    note: "架空の例です。どちらも夕方に洗濯物を10枚干したときの記録です。",
  },
  "lecture-treatment-2": {
    title: "食後の張りを例に、証から治法までをたどる",
    layout: "flow",
    items: [
      ["証の候補", "食後に張り、ため息で軽くなる。教材では気滞を候補にする。"],
      ["治則", "気の滞りを整えるという大きな方針。"],
      ["治法", "気の巡りを整える「理気」という進め方。"],
      ["配穴", "組み合わせるツボと、それぞれを選ぶ理由を考える。"],
    ],
  },
  "lecture-treatment-3": {
    illustration: "supplement-reduce",
    title: "補瀉は、どちらに方向づけるかを表す",
    layout: "compare",
    items: [["補法", "不足と考えた働きを支える方向。"], ["瀉法", "過剰や偏りを減らす方向。"]],
    note: "補瀉とは別に、寒熱のどちらの側面を考えるかも読んでいきます。",
  },
  "lecture-treatment-4": {
    title: "同じ肩の相談を、背景と今の困りごとから見る",
    layout: "matrix",
    columns: ["本治", "標治"],
    rows: [
      { label: "着目する点", cells: ["不調の背景にあると考えたこと", "今の症状や暮らしの支障"] },
      { label: "聞くこと", cells: ["高い棚に荷物を置く仕事は、いつ増えた？", "肩の痛みで、昨夜は何度目が覚めた？"] },
    ],
  },
  "lecture-treatment-5": {
    title: "気の治法名が表す五つの方針",
    layout: "compare",
    items: [["補気", "不足と考えた働きを支える。"], ["理気", "巡りを整える方向。"], ["降気", "逆らって上がると考えた働きを下へ。"], ["昇提", "下がると考えた働きを上へ支える。"], ["固摂", "内にとどめ、保つことに着目する。"]],
  },
  "lecture-treatment-6": {
    title: "血や津液の治法を、着目する働きで読む",
    layout: "compare",
    afterSection: 2,
    items: [["養血と活血", "血による養いか、血の巡りか。"], ["滋陰・生津", "潤いを支える方向。"], ["利水と化痰", "水分の巡りか、滞りで生じるとされる「痰」か。"]],
  },
  "lecture-treatment-7": {
    title: "二つの治法名に出てくる臓腑を結ぶ",
    layout: "relations",
    items: [["肝", "脾", "疎肝健脾"], ["脾（土）", "肺（金）", "培土生金"]],
    note: "それぞれ、伝統理論で臓どうしの働きを関連づける方針を表します。",
  },
  "lecture-treatment-8": {
    title: "架空の配穴案を、選んだ理由で見比べる",
    layout: "compare",
    items: [["近いツボ", "訴えの場所との近さに着目する。"], ["離れたツボ", "伝統的な道筋や役割とのつながりを考える。"], ["両方で確かめること", "安全性や観察する指標も、候補と別に書く。"]],
  },
  "lecture-treatment-9": {
    title: "方法を選ぶ前に何を確かめるか",
    layout: "flow",
    items: [["本人の心配", "何が負担や不安になっているか。"], ["安全の確認", "症状の経過、受診歴、服薬などを確認する。"], ["判断と理由", "確認できないことがあれば、保留と次の確認を記録する。"]],
  },
  "lecture-treatment-10": {
    title: "残業が増えた日と、肩の痛みが強くなった日",
    layout: "flow",
    illustration: "treatment-timeline",
    items: [
      ["月曜", "残業が増えた。"],
      ["火曜の夕方", "画面作業の途中で肩の痛みが強くなった。"],
      ["次の相談", "途中で休めた日と、その日の痛みを聞く。"],
    ],
  },
  "lecture-treatment-11": {
    title: "評価の前後を、同じ場面で比べる",
    layout: "flow",
    items: [["比較する場面", "同じ動作の日や時間帯を選ぶ。"], ["変化と負担", "痛み、できた作業、変わらないことを聞く。"], ["次回の理由", "何を続け、何を見直すかを記録する。"]],
  },
  "lecture-treatment-12": {
    title: "短い相談メモから、次の確認を組み立てる",
    layout: "flow",
    items: [["分かっていること", "本人が話した頭痛と仕事への影響。"], ["保留すること", "発症や受診歴、服薬などの情報が足りない点。"], ["最初の計画", "必要な相談と、何をどう比べて振り返るか。"]],
  },
} satisfies Record<string, LectureDiagram>;
