import type { ReferenceItem } from "@/types/references";
import { getCurriculumEvidenceScope, getCurriculumReferences } from "./curriculumEvidence";
import { FOUNDATION_LECTURES } from "./curriculumFoundations";
import { CURRICULUM_CHAPTERS_META, CURRICULUM_TOTAL_LESSONS } from "./curriculumOutline";
export { CURRICULUM_CHAPTERS_META, CURRICULUM_TOTAL_LESSONS, CURRICULUM_TOTAL_CHAPTERS, FIRST_CURRICULUM_LECTURE_ID } from "./curriculumOutline";
export type { CurriculumChapterMeta } from "./curriculumOutline";

export interface WhatYouWillLearn {
  topics: string; // 学ぶ内容
  canDo: string; // 学習後にできるようになること
  goals?: string[]; // 習得目標の箇条書き
}

export interface Lecture {
  id: string;
  stageId: string;
  stageTitle: string;
  seriesId?: string; // シリーズID（例: "yinyang"）
  seriesTitle?: string; // シリーズ名（例: "陰陽論"）
  lectureNumber: number;
  lessonNumber?: number; // レッスン番号（例: 1〜8）
  title: string;
  subtitle: string;
  duration: string;
  isPublished: boolean;
  whatYouWillLearn: WhatYouWillLearn;
  keyPoints: string[]; // 本講義で押さえるべき重要要点
  nationalExamPoints?: string[]; // 国家試験頻出出題論点・重要キーワード
  integrativeMedicine?: {
    focus: string; // 現代医学的対応概念
    explanation: string; // 生理学・神経科学メカニズム解説
  };
  summary: string;
  contentMarkdown: string;
  references?: (string | ReferenceItem)[];
  evidenceScope?: string;
}

export interface CurriculumStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  description: string;
  lectures: Lecture[];
}

const EXISTING_CURRICULUM_DATA: CurriculumStage[] = [
  {
    id: "stage-1",
    stageNumber: 1,
    title: "基礎理論編",
    subtitle: "東洋医学概論・人体観の土台",
    description: "陰陽・五行・気血津液などの基本用語と、それぞれが説明する働きや関係を学びます。現代科学との対比は理解を助ける比喩として読み、伝統理論と医学的な根拠を区別します。",
    lectures: [
      {
        id: "lecture-yinyang-1",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 1,
        title: "陰陽論 レッスン1：陰陽とは何か",
        subtitle: "陰陽の基本属性と相対性を学び、伝統的な説明と現代医学の比喩を区別する",
        duration: "10分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "陰陽論の目的、基本的な性質、身近な例",
          canDo: "陰陽が何を説明する考え方なのか、自分の言葉で説明する",
          goals: [
            "陰陽が、対になる性質の関係や変化を説明する伝統的な考え方であると説明できる",
            "動と静、熱と寒、明と暗、機能と物質を対にして、伝統的な陰陽の配属を示せる",
            "昼夜や活動と休息を例に陰陽を説明し、自律神経との比較が学習上の比喩であることを示せる"
          ]
        },
        keyPoints: [
          "陰陽論は固定的な二元論ではなく、変化・循環・相互作用を捉える動的思考モデル",
          "伝統的な分類では、陽は「動・熱・外向・機能」、陰は「静・寒・内向・物質」に関連づけられる",
          "陰陽・虚実の分類は、自律神経活動や病気の原因を測定・診断する指標とは区別する"
        ],
          nationalExamPoints: [
          "人体の陰陽配属：背部（陽）/ 腹部（陰）、六腑（陽）/ 五臓（陰）、気（陽）/ 血・津液（陰）",
          "「陰陽の対立・制約・互根・消長・転化」の基本関係を整理する",
          "伝統理論における陽盛・陰盛・陽虚・陰虚の違いと、陰陽と虚実が同義ではないことを区別する"
],
          integrativeMedicine: {
          "focus": "自律神経との比較：学習上の比喩と生理学の違い",
          "explanation": "活動と休息を対比するとき、自律神経の働きは陰陽を考える学習上の比喩になります。ただし、陰陽は伝統医学の分類、自律神経は神経系の構造と機能に関する概念です。交感神経を陽、副交感神経を陰と固定して同一視したり、陰陽・虚実の分類から神経活動を判定したりすることはできません。自律神経の異常の評価には、症状、診察、心拍・血圧などの検査が用いられます。"
},
        summary: "陰陽論は、対になる性質の関係や変化を捉える伝統医学の基本的な説明モデルです。動と静、熱と寒、昼と夜などを比較し、何を基準に陰・陽と分類するのかを学びます。自律神経など現代医学の概念との比較は比喩として扱い、医学的な同一性や診断の根拠とは区別します。",
        references: [
            {
              id: "nci-yin-yang-definition",
              type: "guideline",
              title: "NCI Dictionary of Cancer Terms: yin and yang",
              source: "National Cancer Institute, NIH",
              url: "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/yin-and-yang",
              note: "陰陽を中国哲学・伝統医学の概念として説明する用語定義。現代生理学との同一性や治療効果を示す資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-10-03"
            },
            {
              id: "niddk-autonomic-neuropathy",
              type: "guideline",
              title: "Autonomic Neuropathy",
              source: "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
              url: "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/nerve-damage-diabetic-neuropathies/autonomic-neuropathy",
              note: "自律神経障害の評価には症状・診察・心拍や血圧などの検査を用いることを参照。陰陽や虚実との対応を支持する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-10-03"
            },
            {
              id: "who-tcm-terminologies-2022-yinyang",
              type: "guideline",
              title: "WHO international standard terminologies on traditional Chinese medicine",
              source: "World Health Organization",
              year: 2022,
              isbn: "9789240042322",
              url: "https://www.who.int/publications/i/item/9789240042322",
              note: "伝統医学の概念を共有するための用語集。書誌と公式紹介を確認しました。用語の標準化は、生理学的な同一性や治療効果の実証を意味しません。PDF本文全体の確認は未完了です。",
              bibliographyStatus: "matched",
              claimsStatus: "needs-review",
              sourceCheckedAt: "2026-10-03"
            },
            {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
            {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
          ],
          contentMarkdown: `## 導入：陰陽論とは何か？

陰陽論は、対になる性質を比較し、その関係や変化を捉える伝統的な説明モデルです。

陰陽は固定した物質や神経の名称ではありません。「動と静」「熱と寒」のように対になる性質を、比較する対象や場面に応じて説明する考え方です。中国哲学・伝統医学の概念として理解し、現代医学で測定する生理機能とは区別して学びます。[^nci-yin-yang-definition]

:::diagram yinyang-taiji-cycle

---

## 1. 陰陽論が目指す目的

### なぜ東洋医学は世界を「2つ」に分けて観察したのか？
伝統医学では、身体や自然の性質を比較する際に、陰陽という枠組みを使ってきました。

たとえば、温かいか冷たいか、活動的か静かかという視点で性質を整理します。同じ対象でも、比較相手や注目する性質が変われば分類は変わります。

学習では、**「何と比べて、どの性質を陰・陽と捉えたのか」**を説明します。「温かい」と「外側」は違う分類軸なので、一つの対象について別々に答えられます。

---

## 2. 陰陽の基本性質

WHOの中医学用語集（2022年、p.1、用語番号3–7）では、陰陽を対立しながら補い合う性質として説明し、陰には冷・暗・下降・静・内向、陽には温・明・上昇・動・外向などを挙げています。[^who-tcm-terminologies-2022-yinyang]

表の左列で比較の視点を選び、その行を横に読みます。温度なら熱と寒、位置なら外と内というように、同じ視点の語を組にしましょう。人体への配属も伝統医学の学習上の整理であり、エネルギー量・代謝量などを測って陰陽を判定する表ではありません。

| 属性・視点 | 陽（よう） | 陰（いん） |
| :--- | :--- | :--- |
| 運動・性質 | 活動的、動、外向、上昇、伸展、興奮 | 静的、静、内向、下降、収縮、沈静 |
| 温度・光 | 温かい、熱、明るい、昼、太陽、炎 | 冷たい、寒、暗い、夜、月、水 |
| 空間・部位 | 上部、表層（表）、背側、外側、六腑 | 下部、深部（裏）、腹側、内側、五臓 |
| 生命活動（伝統的配属） | 働き・気 | 形・物質・血・津液 |
| 寒熱の傾向（伝統分類） | 熱に関連する傾向 | 寒に関連する傾向 |

**陰陽と虚実は同義ではありません。** 虚実は、伝統理論で不足や充実などを捉える別の視点です。「陽＝実証」「陰＝虚証」と固定すると、陽虚や陰虚という概念を説明できなくなります。たとえば陽虚なら「陽の働きが不足する」、陰虚なら「陰の側が不足する」と、何が不足するかを読む必要があります。

---

## 3. 身近な例で理解する陰陽

二つの場面を、比べる視点を添えて説明します。

- **活動と休息**：歩いている場面と座って休む場面を、動きに注目して比べます。活動を陽、休息を陰と捉えます。休息中にも身体の機能は働いており、陰は生命活動が止まる意味ではありません。
- **昼と夜**：明暗に注目すると、昼を陽、夜を陰と捉えます。「昼に休む人」がいても、時間の明暗と本人の活動という別々の視点で説明できます。
- **外と内**：箱の外面と内部を位置で比べます。その箱が温かいかどうかは、温度という別の問いです。

自律神経との比較も学習用の比喩です。交感神経を陽、副交感神経を陰に固定して神経機能を判定することはできません。神経機能は症状・診察・必要な検査で評価します。[^niddk-autonomic-neuropathy]

---

## 4. 理解度セルフチェック課題

次の問いについて、比較の対象と基準が分かるように、ノートやメモに書いて確認します。

- **Q1**: 陰陽論とは何を説明するための考え方ですか？（「白と黒に分けること」以外の目的を答えてください）
- **Q2**: あなたの日常生活の中で、「陽の行動」と「陰の行動」をそれぞれ2つずつ挙げてみてください。
- **Q3**: 昼に休息している人を、「時間の明暗」と「本人の動き」という二つの視点で説明してください。`
      },
      {
        id: "lecture-yinyang-2",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 2,
        title: "陰陽論 レッスン2：陰陽は比較によって決まる",
        subtitle: "相対性、比較する対象・基準、陰陽可分（多層に分ける考え方）を理解する",
        duration: "12分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "相対性、比較する対象・基準、陰陽可分",
          canDo: "「何と比べて、どの性質が陰・陽なのか」を示す",
          goals: [
            "対象に固定した陰・陽を付けるのではなく、何と比べ、どの性質に注目したかを説明できる",
            "同じ温度の水でも、比較相手によって陽にも陰にもなることを説明できる",
            "陰陽可分を説明し、昼・夜の区分をさらに午前・午後などに分ける例を示せる"
          ]
        },
        keyPoints: [
          "陰陽は絶対的な実体ではなく、常に比較対象との関係性において決まる相対概念",
          "温度（40℃の湯）や季節（春）のように、比較基準によって陰陽の判定は反転する",
          "陰陽可分：陰の中にも陰陽があり、陽の中にも陰陽がある多層分析モデル"
        ],
          nationalExamPoints: [
          "陰陽の絶対的固定ではなく「相対性」および「陰陽可分（無限分割）」が問われる",
          "五臓の陰陽細分：『素問』金匱真言論の分類では心（陽中の陽）、肺（陽中の陰）、肝（陰中の陽）、腎（陰中の陰）、脾（陰中の至陰）",
          "時間の陰陽細分：午前（陽中の陽）、午後（陽中の陰）、前半夜（陰中の陰）、後半夜（陰中の陽）"
],
          integrativeMedicine: {
          "focus": "昼夜の伝統的な分類と概日リズムの違い",
          "explanation": "昼夜を陰陽に分ける考え方と、約24時間周期の概日リズムは、時間による変化を比較する学習例になります。概日リズムには光、体内時計、ホルモンなどが関わりますが、陰陽配属がそれらの量や神経活動を示すわけではありません。午前の陽気を交感神経の活性化、夜の陰気を特定のホルモンの分泌と同一視しないようにしましょう。"
},
        summary: "陰・陽の分類は、何と比べるかによって変わります。例えば40℃は、0℃より温かく、100℃より冷たい温度です。この相対性と、同じ対象をさらに陰・陽に分ける陰陽可分を学び、比較の対象と基準を言葉にします。",
        references: [
            {
              id: "who-tcm-terminologies-2022-yinyang-divisibility",
              type: "guideline",
              title: "WHO international standard terminologies on traditional Chinese medicine",
              source: "World Health Organization",
              year: 2022,
              isbn: "9789240042322",
              url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=14",
              note: "公式PDF p.2（PDF 14ページ）、用語番号20–23の陰中之陰・陰中之陽・陽中之陽・陽中之陰を照合。伝統用語の定義であり、身体の機序や診断を実証する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-12-29"
            },
            {
              id: "classic-suwen-yinyang-2-division",
              type: "classic",
              title: "『黄帝内経 素問』陰陽離合論篇第六",
              source: "中國哲學書電子化計劃",
              url: "https://ctext.org/huangdi-neijing/yin-yang-li-he-lun/zh",
              note: "原典検索索引の冒頭で、多数に細分しても陰陽として整理する趣旨を照合。書誌・成立年代の詳細と全文は未照合。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-12-29"
            },
            {
              id: "classic-suwen-yinyang-2-day",
              type: "classic",
              title: "『黄帝内経 素問』金匱真言論篇第四",
              source: "中國哲學書電子化計劃",
              url: "https://ctext.org/wiki.pl?chapter=666186&if=en&remap=gb",
              note: "原典検索索引で昼夜の四区分および巻第一の索引で五臓の分類を照合。雞鳴は古典の時刻表現。現代の固定時刻・生理測定を示さず、全文は未照合。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-12-29"
            },
            {
              id: "nigms-circadian-rhythms",
              type: "guideline",
              title: "Circadian Rhythms",
              source: "National Institute of General Medical Sciences, NIH",
              url: "https://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms",
              note: "概日リズムの定義、光や体内時計・ホルモンの関与を参照。陰陽配属との同一性を支持する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-10-03"
            },
            {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
            {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
          ],
          contentMarkdown: `## 導入：固定的な実体ではない「相対性」の世界

同じ対象の分類が、比較相手を変えると変わることを**相対性**といいます。「何を基準に比べたか」を省くと、同じ対象に陰と陽の両方が付く理由が分かりません。ここでは温度と、一日の時間区分で確かめます。

---

## 1. 比較する対象・基準の重要性

### 40℃のお湯は「陽」か「陰」か？
この問いに対して、「お湯だから温かい。だから陽である」と答えては不十分です。

- **氷水（0℃）と比較した場合**：40℃は温度が高い側なので【陽】です。
- **沸騰水（100℃）と比較した場合**：40℃は温度が低い側なので【陰】です。

この比較で変えたのは相手です。対象の温度と、注目する性質は同じままなので、分類が変わった理由を比較条件から説明できます。

### 四季の移り変わりにおける相対性
- **「春」という季節**：
  - 極寒の「冬」と比較すれば、雪が解けて陽気が立ち上がるため【陽】。
  - 猛暑の「夏」と比較すれば、まだ冷涼で活動が抑制されているため【陰】。

比べる対象の温度が変わったのか、比較相手が変わったのかを分けましょう。「40℃の水を冷やした」と「比較相手を100℃へ変えた」では、起きたことが違います。

---

## 2. 陰陽可分（いんようかぶん）：どこまでも細かく分けられる多層構造

古典『黄帝内経 素問』陰陽離合論篇第六では、陰陽を十、百、千、万と数え分けても、その要点は一つであると述べています。[^classic-suwen-yinyang-2-division]
陰と陽は、視点を変えてさらに細分化できます。大きな区分けの中に小さな陰陽を考えることを「陰陽可分」と呼びます。WHOの中医学用語集でも、陰・陽をさらに分けた四つの名称が整理されています。[^who-tcm-terminologies-2022-yinyang-divisibility]入れ子構造は理解を助ける比喩ですが、数学的なフラクタルや生体の構造と同一であるという意味ではありません。

### ① 一日（24時間）の陰陽可分
『素問』金匱真言論篇第四では、昼と夜をさらに二つずつに分けています。夜の境には「鶏鳴」という時刻表現を用いており、以下は現代の時刻感覚に合わせた学習上の目安です。[^classic-suwen-yinyang-2-day]

- **昼（陽）の細分化**：
  - 午前（日の出〜正午）：明るさが増す側 ➜ **【陽中の陽】**
  - 午後（正午〜日没）：日が暮れる方向 ➜ **【陽中の陰】**
- **夜（陰）の細分化**：
  - 前半（日没〜真夜中ごろ）：夜の深まる側 ➜ **【陰中の陰】**
  - 後半（真夜中ごろ〜夜明け）：次の朝へ向かう側 ➜ **【陰中の陽】**

この区分は伝統的な説明です。現代医学の概日リズムは、睡眠や体温、ホルモン分泌などの約24時間周期の変化を指します。光や食事、活動なども影響するため、上の四区分がそのままホルモン量や自律神経活動を表すわけではありません。[^nigms-circadian-rhythms]

### ② 人体構造の陰陽可分
人体も同様に多層的に細分化されます。

- 人体全体：上半身（陽）／ 下半身（陰）
- 上半身（陽）の中：背側（陽中の陽）／ 胸腹側（陽中の陰）
- 下半身（陰）の中：表面（陰中の陽）／ 奥（陰中の陰）。内外・深浅を比較する学習例で、前後とは別の軸です。

「全体のどこにあるか」と「その区分内でどちら側か」を順に読むのが要点です。二段階目の分類を答える際も、最初に選んだ全体を省略しないようにします。

---

## 3. 臨床における着眼点

「何と比べて、どの性質が陰・陽なのか」を言語化すると、伝統的な分類の基準を整理しやすくなります。

1. **患者の主訴を比較で捉える**：
   「足が冷える」という訴えがあったとき、顔などの他部位にも熱感があるか、普段と比べて冷えの感じ方が変わったか、気温や時間帯との関係はあるかを整理します。熱感や冷えの訴えと測定した体温は区別し、部位の対比だけで上熱下寒の証を確定しません。
2. **単一のラベル貼りをやめる**：
   「この人は陰証体質だ」と決めつけるのではなく、「腹部の冷えの自覚と、頭部ののぼせの訴えがある」というように、部位ごとに、どの訴えをどの基準で分類したかを記録します。

---

## 4. 理解度セルフチェック課題

- **Q1**: 「ぬるま湯」は陽ですか、陰ですか？その理由を「比較の基準」を用いて説明してください。
- **Q2**: 午前の時間帯（日の出〜正午）は、一日全体の中でなぜ「陽中の陽」と呼ばれるのでしょうか？
- **Q3**: 臨床で患者を診るときに、「陰陽を固定的なものとして決めつける」と、どのような見落としが起きるか考えてみましょう。`
      },
      {
        id: "lecture-yinyang-3",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 3,
        title: "陰陽論 レッスン3：陰陽はどう関係するか",
        subtitle: "対立・制約・互根 ― 相反する性質の関係を捉える伝統的なモデル",
        duration: "12分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "対立・制約・互根",
          canDo: "対立・制約・互根の三つの関係を区別して説明する",
          goals: [
            "温と寒、動と静などの相反する性質を対にして、陰陽対立を説明できる",
            "互いの偏りを抑える関係として「制約」を説明し、現代医学の調節機構との違いを示せる",
            "互いが存在の前提となる「互根互用」という伝統的な考え方を説明できる"
          ]
        },
        keyPoints: [
          "陰陽対立：温と寒、動と静など、相反する性質を対として捉える伝統的な考え方",
          "陰陽制約：陰と陽が互いの偏りを抑えるという説明。現代医学の負のフィードバックと同一の機構ではない",
          "陰陽互根：「孤陰不生、独陽不長」。陰陽が互いを前提として成り立つという伝統的な考え方"
        ],
          nationalExamPoints: [
          "陰陽互根（陰は内に在りて陽の守なり、陽は外に在りて陰の使なり）の定義と出題パターン",
          "陰陽消長（此れ失すれば彼れ得、此れ進めば彼れ退く）と季節変化・病態推移の連動",
          "重陰必陽、重陽必陰（寒極まれば熱を生じ、熱極まれば寒を生ず）の極期転化現象"
],
          integrativeMedicine: {
          "focus": "調節機構との比較と、重症疾患の評価との区別",
          "explanation": "陰陽制約と負のフィードバックは、偏りを抑える関係を考える際に比較できます。ただし、伝統的な関係の説明と、測定や実験に基づく生理機構は区別します。「熱極生寒」から敗血症やショックの病態を確定することはできません。感染症に伴う意識の異常や息苦しさなどは、陰陽の分類や鍼灸施術よりも、速やかな医学的評価を優先します。"
},
        summary: "伝統的な陰陽論では、対立（相反する性質）、制約（互いの偏りを抑える関係）、互根（互いを存在の前提とする関係）によって陰陽の関わりを説明します。比喩を使って関係を学びながら、現代医学の調節機構や病気の診断と同一視しないことを確認します。",
        references: [
            {
              id: "who-tcm-terminologies-2022-yinyang-relations",
              type: "guideline",
              title: "WHO international standard terminologies on traditional Chinese medicine",
              source: "World Health Organization",
              year: 2022,
              isbn: "9789240042322",
              url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=14",
              note: "公式PDF p.1–2（PDF 13–14ページ）WGM2 #9–11。相反・制約、相成、互根の用語定義を照合。互根は相互に根を持ち切り離せない関係であり、単なる相互支援（相成）とは用語上区別されます。現代医学の生理機序・治療効果の証明ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-12-25"
            },
            {
              id: "nigms-circadian-feedback",
              type: "guideline",
              title: "Circadian Rhythms",
              source: "National Institute of General Medical Sciences, NIH",
              url: "https://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms",
              note: "負のフィードバックの説明とサーモスタットの比喩を参照。陰陽制約を同じ生理機構として実証する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-10-03"
            },
            {
              id: "cdc-sepsis-about",
              type: "guideline",
              title: "About Sepsis",
              source: "Centers for Disease Control and Prevention",
              url: "https://www.cdc.gov/sepsis/about/index.html",
              note: "敗血症の緊急性、意識の異常・息切れなどの徴候と速やかな医学的評価の必要性を参照。陰陽転化との一致を支持する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-10-03"
            },
            {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "中國哲學書電子化計劃",
            "url": "https://ctext.org/huangdi-neijing/yin-yang-ying-xiang-da-lun/zhs",
            "note": "中國哲學書電子化計劃の章索引と、伝本の並行箇所（針灸甲乙経巻六・陰陽大論第七）を確認。底本全体の逐語照合・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
            {
              id: "who-tcm-terminologies-2022-qiblood-relations",
              type: "guideline",
              title: "WHO international standard terminologies on traditional Chinese medicine",
              source: "World Health Organization",
              year: 2022,
              isbn: "9789240042322",
              url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=34",
              note: "公式PDF p.22（PDF34ページ）WGM2 #250–255 の用語定義を照合。気為血之帥、血為気之母と血能載気の説明範囲を区別。血液循環の生理機序を実証する資料ではありません。",
              bibliographyStatus: "matched",
              claimsStatus: "source-checked",
              sourceCheckedAt: "2026-12-29"
            },
            {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
          ],
          contentMarkdown: `## 導入：陰陽の3つの基本関係

前のレッスンでは「どちらに分類するか」を学びました。ここでは「対になる二つが、どんな関係にあるか」へ問いを変えます。

本レッスンでは、基盤となる**「対立（たいりつ）」「制約（せいやく）」「互根（ごこん）」**の3つの関係を学びます。

:::diagram yinyang-six-principles

---

## 1. 陰陽対立（いんようたいりつ）

### 相反する性質を、ひとつの関係として捉える
陰陽対立とは、温と寒、動と静、上昇と下降といった相反する性質を、対となる関係として捉える伝統的な説明です。

たとえば、同じ一日の中に昼と夜があり、温度を比較するときには温かい側と冷たい側があります。どちらも、対比する相手があることで性質を説明できます。

対立で注目するのは、どちらが勝つかより、同じ基準上で相反する側を組にしていることです。温と寒は温度、上昇と下降は方向という、共通の軸を持っています。

---

## 2. 陰陽制約（いんようせいやく）

### 互いの偏りを抑えるという伝統的な説明
陰陽制約とは、陰と陽が互いの偏りを抑えるという関係です。単に二つが反対である「対立」に対し、こちらは相手にどう関わるかへ注目します。

- **理解を助ける比喩：暖房のサーモスタット**：
  - 部屋が設定温度に達すると暖房が止まり、温度が下がると再び動きます。
  - これは出力を入力に戻して調節するフィードバックの例です。「偏りを抑える」という関係を比較するために使い、陰陽が温度を直接測定・制御していると説明しないようにします。[^nigms-circadian-feedback]

高熱、低体温、意識の異常、虚脱などには様々な原因があります。「陰陽制約の破綻」という説明だけで原因や重症度を確定できません。感染症に伴う意識の異常や息苦しさなどは、速やかな医学的評価が必要です。陰陽の分類や鍼灸施術で救急対応を遅らせてはいけません。[^cdc-sepsis-about] [受診の目安](/safety)も確認してください。

---

## 3. 陰陽互根（いんようごこん）

### 「孤陰は生ぜず、独陽は長ぜず」― 不可分の相互依存
陰陽互根とは、陰と陽が互いを存在の前提とする関係です。「偏りを抑える」という制約に対し、「一方だけで成り立つか」を問うのが互根です。互いに役立つ相成とは区別し、切り離せない関係として捉えます。[^who-tcm-terminologies-2022-yinyang-relations]

古典『素問』陰陽応象大論篇第五では、内の陰が外の陽を守り、外の陽が内の陰のために働くという関係を述べています。内外の分類だけでなく、相互の関係にも注目した歴史的な表現です。[^classic-somon-05-yinyang]

- **機能（陽）と物質（陰）の関係**：
  - 車の部品と車が動く働きを一組として考えると、どちらか一方だけでは車の仕組みを説明できません。
  - これは相互依存を考える学習上の比喩です。身体の機能と物質を、ひとつの対応で説明しきれるという意味ではありません。
- **伝統理論における気と血の関係**：
  - 気為血之帥：伝統理論では、気が血の生成・運行・統攝に関わるという意味です。
  - 血為気之母：血は気を生じ、載せると説明します。血が気を載せる働きに着目した用語が血能載気です。[^who-tcm-terminologies-2022-qiblood-relations]
  - この二方向の関係は[気血津液論のレッスン4](/curriculum/lecture-qiblood-4)で詳しく学びます。気を血流の速度や測定できる物質に置き換える説明ではありません。

**「孤陰不生、独陽不長（孤立した陰は生じ得ず、単独の陽は育ち得ない）」**は、陰陽を切り離さずに考えるという伝統的な関係の説明として理解します。

---

## 4. 臨床における着眼点

架空の学習ノートに、次の三文が書かれています。

1. 温と寒を、反対の性質として組にする。
2. 陰と陽が、互いの偏りを抑えると説明する。
3. 陰と陽が、互いを前提に成り立つと説明する。

**解答例：**順に対立・制約・互根です。同じ二者について述べても、どの関係に注目するかが違います。WHO用語集では、相反・制約の組に加え、互いの働きを助ける相成と、切り離せない互根を別の用語として扱います。[^who-tcm-terminologies-2022-yinyang-relations]症状例を読む際にも、最初にその文章が分類を述べているのか、関係を述べているのかを確かめましょう。

---

## 5. 理解度セルフチェック課題

- **Q1**: 「相反する」と「互いの偏りを抑える」は、対立・制約のどちらに当たりますか？
- **Q2**: 「孤陰は生ぜず、独陽は長ぜず」とはどういう意味ですか？身体の「機能」と「物質」を例にして説明してみましょう。
- **Q3**: 一つの例を選び、対立・制約・互根のうち二つの異なる問いを作ってください。`
      },
      {
        id: "lecture-yinyang-4",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 4,
        title: "陰陽論 レッスン4：陰陽はどう変化するか",
        subtitle: "消長・転化、時間経過、変化の条件 ― 量の増減と質の転換を区別する",
        duration: "12分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "消長・転化、時間経過、変化の条件",
          canDo: "量の増減と性質の転換を区別する",
          goals: [
          "伝統理論における量の増減（消長）と性質の変化（転化）を区別する",
          "昼夜や季節の変化を学習例にし、概日リズムとの同一視を避ける",
          "症状の急変の原因や緊急性は、陰陽の分類とは別に評価することを説明できる"
        ]
        },
        keyPoints: [
          "陰陽消長：伝統理論で陰陽の量の増減を捉える概念",
          "陰陽転化：一定の条件で性質が反対の側へ移ることを捉える伝統的な概念",
          "消長・転化から、甲状腺機能や脱水の有無、症状の予後や治療効果は確定できない"
        ],
          nationalExamPoints: [
          "陰陽消長と陰陽転化の定義と違い",
          "「寒極生熱」「熱極生寒」という伝統的な表現の意味",
          "伝統的な変化の説明を、個人の病気の原因や救急判断と区別する"
        ],
          integrativeMedicine: {
          "focus": "症状の変化と医学的な原因の評価",
          "explanation": "消長・転化は伝統理論で変化を捉える概念です。陽虚を甲状腺機能低下や自律神経不全、陰虚を脱水や慢性炎症と同一視することはできません。症状が変化したときは経過と緊急性を確認し、原因の評価に必要な診察や検査を別に行います。"
        },
        summary: "消長は量の増減、転化は性質の変化に注目する伝統的な概念です。昼夜や季節を例に違いを学び、症状の急変の原因・予後・治療判断を陰陽だけで確定できないことを確認します。",
        references: [
          {
            id: "who-tcm-terminologies-2022-yinyang-changes",
            type: "guideline",
            title: "WHO international standard terminologies on traditional Chinese medicine",
            source: "World Health Organization",
            year: 2022,
            isbn: "9789240042322",
            url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=14",
            note: "WHO公式PDF p.2（PDF 14ページ）WGM2 #12（陰陽消長）、#13（陰陽転化）、#14（重陰必陽）、#15（重陽必陰）。消長は動的な増減、転化は一定の条件で陰陽が互いに移ることとして説明されています。個人の症状や病態の推移・治療効果を予測する根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            "id": "nigms-circadian-rhythms",
            "type": "guideline",
            "title": "Circadian Rhythms",
            "source": "National Institute of General Medical Sciences, NIH",
            "url": "https://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms",
            "note": "概日リズムと光・体内時計などの関係を参照。陰陽消長を神経活動やホルモン量と同一視しません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "cdc-sepsis-about",
            "type": "guideline",
            "title": "About Sepsis",
            "source": "Centers for Disease Control and Prevention",
            "url": "https://www.cdc.gov/sepsis/about/index.html",
            "note": "感染症に伴う意識の異常・息苦しさなどと速やかな医学的評価の必要性を参照。陰陽転化から敗血症を確定する根拠ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "niddk-thyroid-tests",
            "type": "guideline",
            "title": "Thyroid Tests",
            "source": "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
            "url": "https://www.niddk.nih.gov/health-information/diagnostic-tests/thyroid",
            "note": "甲状腺機能の評価にTSH、T4などの検査を用いることを参照。陽虚との同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "medlineplus-dehydration",
            "type": "guideline",
            "title": "Dehydration",
            "source": "National Library of Medicine, NIH",
            "url": "https://medlineplus.gov/dehydration.html",
            "note": "脱水の評価と意識の異常・失神などがある場合の受診の必要性を参照。陰虚との同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
          {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
        ],
          contentMarkdown: `## 導入：変化の2つの捉え方（消長と転化）

陰陽論では、対になる性質の増減を「消長」、一定の条件で性質が反対の側へ移ることを「転化」と説明します。本講義では、この2つの伝統的な概念を区別します。[^who-tcm-terminologies-2022-yinyang-changes]

---

## 1. 陰陽消長（いんようしょうちょう）

### 量の増減を捉える
「消」は減ること、「長」は増えることを表します。伝統理論では、陰と陽が互いに関係しながら増減すると考えます。シーソーはその関係を理解する比喩ですが、陰陽を数値として測定したり、両者の合計が常に一定であると定めたりするものではありません。

### ① 昼夜の変化
- **明け方から昼へ（陽長陰消）**：明るさや活動が増していく側を陽として捉える例です。
- **日没から夜へ（陰長陽消）**：暗さや休息へ向かう側を陰として捉える例です。

現代医学の概日リズムには、光や体内時計、食事、活動などが関わります。伝統的な陰陽の増減が、そのまま心拍・血圧・副交感神経活動や細胞修復の量を示すわけではありません。[^nigms-circadian-rhythms]

### ② 四季の変化
- **冬から春・夏へ**：温かさや活動が増す過程を「陽長陰消」と説明します。
- **夏から秋・冬へ**：冷たさや静けさが増す過程を「陰長陽消」と説明します。

どちらの例でも、時間を追って同じ視点を比べています。前のレッスンの相対性が「比較相手を変える」問いだったのに対し、消長は「同じ対象が時間とともにどう変わるか」という問いです。

---

## 2. 陰陽転化（いんようてんか）

### 性質の変化を捉える
消長が増減に注目するのに対し、転化は一定の条件で性質が反対の側へ移ることに注目します。WHOの用語集には、極まった側が反対へ転じると捉える「重陰必陽」「重陽必陰」も収録されています。[^who-tcm-terminologies-2022-yinyang-changes] 『素問』陰陽応象大論篇第五には「寒極生熱、熱極生寒」という伝統的な表現が見られます。[古典の公開翻刻](https://ctext.org/huangdi-neijing/yin-yang-ying-xiang-da-lun/zhs)（底本の精査は未完了）で参照できます。

読み分ける際は、「同じ性質が強まる・弱まる」のか、「反対の性質として捉える状態へ変わる」のかを確認します。転化の用語は、冷えた後に必ず発熱するという予測を示すものではありません。

### 症状が急変した場合
悪寒の後に発熱したり、発熱に加えて意識の異常、息苦しさ、強い脱力などが生じたりした場合は、原因と緊急性の評価が必要です。「陰陽転化」という言葉だけで、感染症やショックの有無を確定できません。感染症に伴う重い症状では、速やかな医学的評価を優先します。[^cdc-sepsis-about]

---

## 3. 変化を観察する3つの視点

1. **時間経過**：いつ始まり、どのように変化したか。
2. **周囲の条件**：環境、活動、食事、薬の使用などに変化があったか。
3. **本人の状態**：食事や水分が取れるか、意識や呼吸に異常がないか。

初めと後の記録を並べ、同じ条件で比べられる情報を選びます。単に「悪くなった」と書くより、何がどう変わったかが伝わります。

---

## 4. 臨床における着眼点

症状の変化は、初回の分類にこだわらず確認します。陰陽を学ぶ上でも、「説明できること」と「医学的な評価が必要なこと」を分ける姿勢が大切です。

- 意識の異常や息苦しさ、失神などがあれば、鍼灸施術よりも救急対応を優先します。
- 陰陽の消長・転化から、甲状腺機能や脱水の有無は判定できません。甲状腺機能には血液検査、脱水には症状・診察・必要な検査などを用います。[^niddk-thyroid-tests] [^medlineplus-dehydration]

[受診の目安](/safety)も確認してください。

---

## 5. 理解度セルフチェック課題

- **Q1**: 消長と転化の違いを、伝統理論の「量の増減」と「性質の変化」を使って説明してください。
- **Q2**: 「熱極生寒」と、発熱後に急に具合が悪くなった人の医学的な評価は、なぜ分けて考える必要がありますか？
- **Q3**: 症状の変化を確認する際に、どのような経過や緊急性の情報を集めますか？`
      },
      {
        id: "lecture-yinyang-5",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 5,
        title: "陰陽論 レッスン5：身体を陰陽で捉える",
        subtitle: "上下・内外・背腹、臓腑、機能と物質 ― 伝統的な配属の基準を整理する",
        duration: "15分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "上下・内外・背腹、臓腑、機能と物質",
          canDo: "上下・表裏・背腹など、比べる部位と基準を示して伝統的な陰陽配属を説明する",
          goals: [
          "上下・表裏・背腹のそれぞれについて、どの部位同士を比べて陰・陽に配属したかを示せる",
          "五臓と六腑の伝統的な役割を学び、現代解剖学の臓器と一対一に同一視しない",
          "機能と物質の配属を学び、自律神経や代謝との固定的な対応を避ける"
        ]
        },
        keyPoints: [
          "身体の部位の陰陽は、比較する視点に基づく相対的な分類。同じ部位でも比較の軸を変えると配属が変わる",
          "蔵象の陰陽では五臓を蔵する側面、六腑を通す側面に関連づける",
          "陰陽配属から自律神経活動、代謝、炎症の検査値を判定することはできない"
        ],
          nationalExamPoints: [
          "上下・表裏・背腹に関する伝統的な陰陽配属",
          "五臓（陰）と六腑（陽）の配属と蔵象の役割",
          "気を陽、血・津液を陰とする伝統的な配属と現代医学との区別"
        ],
          integrativeMedicine: {
          "focus": "陰陽配属と自律神経・炎症の評価の違い",
          "explanation": "陰陽配属は伝統医学の分類です。交感神経・副交感神経、異化・同化代謝との固定的な対応は示しません。実熱を炎症性サイトカインの上昇、実寒を血管攣縮や循環不全と同一視せず、神経機能や炎症の評価は診察・必要な検査に基づいて行います。"
        },
        summary: "上下・背腹・表裏、五臓六腑、機能と物質という異なる視点から、伝統的な陰陽配属を学びます。比較の基準を整理しながら、解剖学的な位置や神経機能・炎症の検査結果をその分類から判定しないことを確認します。",
        references: [
          {
            id: "who-tcm-terminologies-2022-yinyang-relative",
            type: "guideline",
            title: "WHO international standard terminologies on traditional Chinese medicine",
            source: "World Health Organization",
            year: 2022,
            isbn: "9789240042322",
            url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=14",
            note: "公式PDF p.2（PDF 14ページ）WGM2 #20–23の検索索引で、陰中の陰・陽、陽中の陽・陰の定義を照合。陰陽をさらに分ける伝統的な用語であり、解剖学・診断精度の根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-25"
          },
          {
            id: "who-tcm-terminologies-2022-yinyang-zangfu",
            type: "guideline",
            title: "WHO international standard terminologies on traditional Chinese medicine",
            source: "World Health Organization",
            year: 2022,
            isbn: "9789240042322",
            url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=17",
            note: "公式PDF pp.5–6（PDF 17–18ページ）の検索索引で、WGM2 #53–57（蔵象・臓腑・五臓・六腑・奇恒の腑）の定義を照合。胆は六腑と奇恒の腑の両方に挙がります。PDF全文は未取得で、現代の臓器の解剖・機能や治療効果の根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            id: "classic-suwen-yinyang-5-body",
            type: "classic",
            title: "『黄帝内経 素問』金匱真言論篇第四",
            source: "重広補注黄帝内経素問（識典古籍）",
            url: "https://www.shidianguji.com/zh/book/SBCK072/chapter/1j7xq40vldlq3_7",
            note: "王冰注・林億校正と表示される公開翻刻で、外と内、背と腹、五臓と六腑の陰陽配属の一節を照合。底本そのものの画像や異本の精査は未完了で、現代の解剖・診断精度を実証する資料ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            id: "classic-suwen-yinyang-5-wuzang",
            type: "classic",
            title: "『黄帝内経 素問』五藏別論篇第十一",
            source: "重広補注黄帝内経素問（識典古籍）",
            url: "https://www.shidianguji.com/book/SBCK072/chapter/1j7xq41679eev_16",
            note: "公開翻刻で五臓の蔵精気、六腑の伝化物の対比、胆を奇恒の腑とする記述を照合。底本画像・異本の精査は未完了。伝統理論の説明に限り、現代の生理学的機能の実証ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            "id": "niddk-autonomic-neuropathy",
            "type": "guideline",
            "title": "Autonomic Neuropathy",
            "source": "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
            "url": "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/nerve-damage-diabetic-neuropathies/autonomic-neuropathy",
            "note": "自律神経障害の評価に症状・診察・心拍や血圧などの検査を用いることを参照。陰陽との固定的な対応を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "medlineplus-crp-test",
            "type": "guideline",
            "title": "C-Reactive Protein (CRP) Test",
            "source": "National Library of Medicine, NIH",
            "url": "https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/",
            "note": "炎症の評価に用いるCRP検査と、その検査だけでも原因を確定できない限界を参照。実熱と炎症反応の同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
          {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
        ],
          contentMarkdown: `## 導入：比較の基準を変えながら身体を整理する

陰陽論では、身体の部位、臓腑、機能と物質などを、異なる基準で分類します。本講義では、それぞれの配属がどの視点に基づくのかを整理します。

伝統的な分類は、解剖学的な測定や臓器機能の検査とは区別します。五臓六腑の名称にも、現代医学の臓器と同じ意味では使わないものがあります。

:::diagram yinyang-body-layers

---

## 1. 身体の部位の陰陽

身体の部位を比べるときは、表の左列から軸を選びます。「頭部は上だから陽」と「背部は背側だから陽」は、違う軸を使った説明です。『素問』金匱真言論篇第四でも、外と内、背と腹はそれぞれ別の対として述べられています。[^classic-suwen-yinyang-5-body]

背部全体を腹側に対して陽と呼ぶ例でも、背部の中で表面と奥を比べれば表面を陽、奥を陰と捉えることができます。伝統用語の「陽中の陽」「陽中の陰」は、陽とした側をさらに陰陽に分ける考え方です。[^who-tcm-terminologies-2022-yinyang-relative]

| 比較の視点 | 陽 | 陰 |
| :--- | :--- | :--- |
| **上下** | 上部 | 下部 |
| **深浅・内外** | 表・浅い側・外側 | 裏・深い側・内側 |
| **背腹** | 背側 | 腹側 |
| **四肢の伝統的な配属** | 陽経に関連づける側 | 陰経に関連づける側 |

皮膚、筋肉、骨、血管、神経などの位置や働きは、解剖学・生理学として別に確認します。陰陽配属から、神経や血管が安全な位置にあると判断することはできません。

---

## 2. 蔵象の陰陽

蔵象は、臓腑の働きや、その変化が外に現れる様子を説明する伝統医学の概念です。五臓・六腑・奇恒の腑の名称はWHOの中医学用語集にも収録されています。[^who-tcm-terminologies-2022-yinyang-zangfu]

### ① 五臓（陰）：肝・心・脾・肺・腎
- **学習の要点**：精気を蔵する（蓄え保つ）役割に注目する伝統的な分類です。

### ② 六腑（陽）：胆・小腸・胃・大腸・膀胱・三焦
- **学習の要点**：飲食物などを受け入れ、移し変化させる（伝化する）、排泄する役割に注目します。
- 六腑には三焦のような伝統概念も含まれます。全てが現代解剖学の中空臓器に一対一で対応するわけではありません。

『素問』五藏別論篇第十一では、五臓は精気を蔵し、六腑は物を伝え変化させると対比します。一方、胆は蔵する性質をもつ奇恒の腑にも含められます。この二つの腑の分類には重なりがあります。五臓は物質を全く出さない、六腑は全く蓄えないという解剖学的な定義ではありません。[^classic-suwen-yinyang-5-wuzang]

---

## 3. 機能と物質・現代生理学との比較

伝統理論では、働きに注目する側面を陽、形や潤いなどに注目する側面を陰に関連づけます。たとえば、気を陽、血・津液を陰として学ぶ配属があります。

ただし、**交感神経＝陽、副交感神経＝陰、異化代謝＝陽、同化代謝＝陰という固定的な対応ではありません。** 自律神経の異常の評価には、症状、診察、心拍・血圧などの検査を用います。[^niddk-autonomic-neuropathy]

「部位」「役割」「検査結果」の三つをノートの別の欄に置くと、どの問いに答えたかが明確になります。CRPなどの検査も、それ自体の目的と限界を確認して読みます。[^medlineplus-crp-test]

---

## 4. 臨床における着眼点

「頭部と足」「背部と腹部」「皮膚と内部の組織」の三組について、何を軸に比較するかを先に答えます。その後で陰陽を配当してください。

**解答例：**順に上下、背腹、表裏・内外です。頭部・背部・皮膚はいずれも陽側として扱う例がありますが、同じ理由で陽になるわけではありません。

実際の症状がある場合は部位と訴えを具体的に記録します。急な強い痛みや意識・呼吸の異常などがある場合は、分類より受診・救急対応を優先します。[受診の目安](/safety)を確認してください。

---

## 5. 理解度セルフチェック課題

- **Q1**: 上下、背腹、表裏を分類するとき、それぞれ何を比較しているのか説明してください。
- **Q2**: 五臓と六腑の伝統的な役割を、「蔵する」と「通す」という言葉で説明してください。
- **Q3**: 頭部、背部、皮膚を陽側と説明する場合、それぞれ比較している軸を答えてください。`
      },
      {
        id: "lecture-yinyang-6",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 6,
        title: "陰陽論 レッスン6：陰陽の偏りを理解する",
        subtitle: "陰陽の調和、陰盛・陽盛・陰虚・陽虚 ― 過剰と不足による偏りを区別する",
        duration: "15分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "陰陽の調和、陰盛・陽盛・陰虚・陽虚",
          canDo: "陽盛と陰虚、陰盛と陽虚を、過剰と不足の違いから説明する",
          goals: [
          "陰平陽秘が、伝統医学で陰陽の調和した状態を表す言葉だと説明できる",
          "陽盛は陽の過剰、陰虚は陰の不足に着目するという違いを説明できる",
          "陰盛は陰の過剰、陽虚は陽の不足に着目するという違いを説明できる",
          "水と火のモデルは学習上の比喩で、病因・検査値・薬の適応を決める根拠ではないことを説明できる"
        ]
        },
        keyPoints: [
          "水と火のモデルは、伝統的な過剰と不足を考えるための学習上の比喩",
          "陽盛・陰盛は過剰、陽虚・陰虚は不足として整理する伝統的な分類",
          "陽虚は甲状腺・副腎機能低下、陰虚は脱水と同義ではない",
          "伝統的な治法の用語と、実際の施術・薬の選択や中止の判断を区別する"
        ],
          nationalExamPoints: [
          "伝統理論における陽盛・陰盛・陽虚・陰虚の違い",
          "陰虚に関連づける所見の例：五心煩熱、盗汗、口乾咽燥、舌紅少苔、脈細数",
          "陽虚に関連づける所見の例：畏寒肢冷、自汗、神疲乏力、舌淡、弱い脈"
        ],
          integrativeMedicine: {
          "focus": "伝統的な虚実分類と内分泌・脱水の評価の違い",
          "explanation": "冷えや疲労感、ほてりなどは複数の状態でみられます。陽虚をコルチゾールや甲状腺ホルモンの分泌不全、陰虚を脱水やホットフラッシュの病態と同一視しません。甲状腺・副腎機能や脱水の評価には、病歴、診察、必要な検査などが用いられます。陰陽の分類だけで薬の使用・中止や体温への対処は決めません。"
        },
        summary: "陽盛・陰盛・陽虚・陰虚を、過剰と不足という伝統的な視点で整理します。水と火の比喩を用いながら、内分泌機能や脱水の診断と同一視せず、治法の学習と実際の施術・薬の判断を分けて考えます。",
        references: [
          {
            id: "who-tcm-terminologies-2022-yinyang-disharmony",
            type: "guideline",
            title: "WHO international standard terminologies on traditional Chinese medicine",
            source: "World Health Organization",
            year: 2022,
            isbn: "9789240042322",
            url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=46",
            note: "公式PDF pp.34–35（PDF 46–47ページ）WGM2 #396・398・400・401（実熱・実寒・虚寒・虚熱）、#402（陰虚陽亢）、#404–407（陰陽互損・両虚）の該当箇所を照合。伝統的な用語の定義であり、診断精度・治療効果の根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            id: "classic-suwen-yinyang-6-balance",
            type: "classic",
            title: "『黄帝内経 素問』生気通天論篇 第3",
            source: "識典古籍 公開翻刻",
            url: "https://www.shidianguji.com/zh/book/SBCK072/chapter/1j7xq40vl91dn_6",
            note: "公開翻刻の「陰平陽祕、精神乃治」の箇所を照合。底本・異本の精査は未完了です。現代の生理指標を検証した資料ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            "id": "niddk-thyroid-tests",
            "type": "guideline",
            "title": "Thyroid Tests",
            "source": "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
            "url": "https://www.niddk.nih.gov/health-information/diagnostic-tests/thyroid",
            "note": "甲状腺機能の評価にTSH、T4などの検査を用いることを参照。陽虚との同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "niddk-adrenal-diagnosis",
            "type": "guideline",
            "title": "Diagnosis of Adrenal Insufficiency & Addison’s Disease",
            "source": "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
            "url": "https://www.niddk.nih.gov/health-information/endocrine-diseases/adrenal-insufficiency-addisons-disease/diagnosis",
            "note": "副腎機能の評価に病歴・症状とコルチゾール等の検査を用いることを参照。陽虚との同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "medlineplus-dehydration",
            "type": "guideline",
            "title": "Dehydration",
            "source": "National Library of Medicine, NIH",
            "url": "https://medlineplus.gov/dehydration.html",
            "note": "脱水の評価と意識の異常・失神などがある場合の受診の必要性を参照。陰虚との同一性を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
          {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
          {
            "id": "medlineplus-crp-test",
            "type": "guideline",
            "title": "C-Reactive Protein (CRP) Test",
            "source": "National Library of Medicine, NIH",
            "url": "https://medlineplus.gov/lab-tests/c-reactive-protein-crp-test/",
            "note": "検査前の注意として、処方薬を医療者に相談なく中止しないよう案内する箇所を参照。陰虚と薬の悪化を示す資料ではありません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          }
        ],
          contentMarkdown: `## 導入：伝統理論における「陰平陽秘」と偏り

「陰平陽秘」は、『素問』生気通天論で陰陽の調和した状態を表す言葉です。陰と陽が常に同じ量になる、あるいは検査値が正常になるという意味ではありません。この講義では、陽盛・陰盛・陽虚・陰虚の違いを学びます。[^classic-suwen-yinyang-6-balance]

病気の原因を全て「陰陽の偏り」で説明できるわけではありません。伝統的な分類と、現代医学の病名・検査結果・治療判断は分けて考えます。

:::diagram yinyang-disharmony-map

---

## 1. 「火」と「水」の学習モデル

火を陽、水を陰に見立てると、「多い」と「足りない」の違いを考えやすくなります。これは伝統概念を整理する比喩であり、体内に実在する火や水の量を示すものではありません。

見る点は二つです。火が増えたのか、水が減って火が相対的に目立つのかを比べます。同じ熱の傾向を、過剰と不足という別の理由で説明する準備になります。

---

## 2. 陰陽失調の4つの基本パターン

基本の四分類は「寒か熱か」と「過剰か不足か」の二軸で読みます。伝統理論では陰陽両虚のように陰と陽がともに不足する状態や、過剰と不足が重なる状態も扱います。どちらか一方が目立つという比較だけでは、両側が不足しているかを区別できません。四分類だけで全てを説明するわけではありません。代表的な所見は学習の手掛かりで、個人を単独で診断する基準ではありません。[^who-tcm-terminologies-2022-yinyang-disharmony]

### ① 陽盛｜実熱：陽の過剰
- **モデル**：火が多い状態として説明します。
- **伝統理論で関連づける所見**：強い熱感、口渇、顔の赤みなど。
- **伝統的な治法の用語**：清熱・瀉熱。

### ② 陰盛｜実寒：陰の過剰
- **モデル**：冷たい側が強い状態として説明します。
- **伝統理論で関連づける所見**：強い冷え、悪寒、温かさを好む傾向など。
- **伝統的な治法の用語**：散寒・温化。

### ③ 陽虚｜虚寒：陽の不足
- **モデル**：火力が弱い状態として説明します。
- **伝統理論で関連づける所見**：冷え、疲労感、弱い脈など。
- **伝統的な治法の用語**：温陽・補気。

### ④ 陰虚｜虚熱：陰の不足
- **モデル**：水が少ないため、火が相対的に強く見える状態として説明します。
- **伝統理論で関連づける所見**：ほてり、寝汗、乾燥、細く速い脈など。
- **伝統的な治法の用語**：滋陰・潤燥。

治法の名称は伝統理論を学ぶために示しています。実際の人への施術や薬の選択・使用・中止を、この分類やコップのモデルだけで決めないようにします。

### 陰虚陽亢について
WHOの用語集では、陰の不足によって陽を抑える関係が弱まり、陽が相対的に亢進すると捉える状態を「陰虚陽亢」と説明します。ここでいう相対的な亢進は、陽そのものが過剰になる陽盛とは区別します。上半身と下半身で寒熱の傾向が異なる「上熱下寒」は別の整理の視点であり、両者が必ず同じ状態になるわけではありません。のぼせと足の冷えだけから、どちらも確定できません。

---

## 3. 伝統分類と医学的評価を区別する

| 伝統分類 | 学習上の違い | 分類だけでは判断できないこと |
| :--- | :--- | :--- |
| **実熱（陽盛）** | 陽の過剰として捉える | 感染症や炎症の有無・原因・重症度 |
| **実寒（陰盛）** | 陰の過剰として捉える | 血流や体温の異常の原因 |
| **虚寒（陽虚）** | 陽の不足として捉える | 甲状腺や副腎の機能低下の有無 |
| **虚熱（陰虚）** | 陰の不足として捉える | 脱水の有無、ホルモン分泌や自律神経活動の状態 |

甲状腺機能の評価にはTSH・T4などの検査、副腎機能の評価には病歴・症状とコルチゾールなどの検査が用いられます。冷えや疲労感を陽虚に関連づけた場合も、甲状腺や副腎の機能低下を確定したことにはなりません。[^niddk-thyroid-tests] [^niddk-adrenal-diagnosis]

陰虚の「水」は、医学的な脱水と同義ではありません。脱水は症状、診察、必要な血液・尿検査などで評価します。意識の異常、失神、尿が出ないなどがあれば、速やかに医療機関へ相談する必要があります。[^medlineplus-dehydration]

また、「陰虚だから抗生剤や解熱剤で必ず悪化する」「冷やしてはいけない」と、このモデルだけで説明することはできません。薬や体温への対処は、病気の原因、医学的な適応、医師・薬剤師の指示などに基づいて判断します。陰陽の分類を理由に処方薬を自己判断で中止しないようにしましょう。[^medlineplus-crp-test]

[受診の目安](/safety)も確認してください。

---

## 4. 理解度セルフチェック課題

- **Q1**: 実熱と虚熱、実寒と虚寒は、伝統理論の「過剰」と「不足」という視点でどう違いますか？
- **Q2**: 「陽の不足」と「陰の過剰」は、ともに寒の傾向を説明します。二つの分類名と、モデルの違いを答えてください。
- **Q3**: 伝統的な陰陽分類だけで、処方薬の中止や体温への対処を決めてはいけない理由を説明してください。`
      },
      {
        id: "lecture-yinyang-7",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        seriesId: "yinyang",
        seriesTitle: "陰陽論",
        lectureNumber: 1,
        lessonNumber: 7,
        title: "陰陽論 レッスン7：所見を組み合わせて考える",
        subtitle: "四診、単一所見の限界、伝統的な病位と刺鍼の安全性、対応の優先順位",
        duration: "15分",
        isPublished: true,
        whatYouWillLearn: {
          topics: "四診で集める情報、分類の限界、安全性と医療への連絡を優先する場面",
          canDo: "観察した事実、伝統理論による解釈、医学的な評価が必要なことを分ける",
          goals: [
          "単一の症状だけで、伝統的な分類や病気の原因を確定できないことを理解する",
          "望・聞・問・切で集める所見と、追加で確認する情報を整理する",
          "伝統的な表裏・浅深の分類と、実際の刺鍼の安全性を区別する",
          "呼吸や意識の異常などでは、補瀉の判断より医療への連絡を優先することを説明する"
        ]
        },
        keyPoints: [
          "四診は伝統的に所見を集める枠組み。複数の所見がそろっても医学的な診断とは区別する",
          "陰陽・寒熱・虚実は分類の基準が異なり、陽と実、陰と虚を固定して同一視しない",
          "表裏や病位の深浅から、一律の刺入深度や手技は決められない",
          "標・本の学習は救急対応を置き換えない。緊急性が疑われる場合は医療への連絡を優先する"
        ],
        summary: "四診の所見を組み合わせ、観察した事実、伝統的な解釈、未確認の事項を分ける練習をします。病位の分類から刺入深度を決めず、標・本や補瀉の学習と、医学的な評価・救急対応の優先順位を区別します。",
        references: [
          {
            id: "who-tm-terminology-2007-four-examinations",
            type: "guideline",
            title: "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
            source: "World Health Organization",
            year: 2007,
            isbn: "9789290612487",
            url: "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=90",
            note: "p.80（PDF 90ページ）#2.0.12–15の公式検索索引で四診・四診合参・八綱の定義を照合。伝統的な用語の定義であり、診断精度の根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-25"
          },
          {
            id: "yinyang-7-root-branch-who-2022",
            type: "guideline",
            title: "WHO international standard terminologies on traditional Chinese medicine",
            source: "World Health Organization",
            year: 2022,
            isbn: "9789240042322",
            url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=337",
            note: "同ISBNのWHO原著PDF再掲版でp.325（PDF337ページ）、WGM2番号2252–2254の急則治標・緩則治本・標本兼治を確認。伝統的な治則の用語であり、医学的な緊急性の判定や施術効果の根拠ではありません。",
            bibliographyStatus: "matched",
            claimsStatus: "source-checked",
            sourceCheckedAt: "2026-12-29"
          },
          {
            "id": "jsam-acupuncture-safety-2025",
            "type": "guideline",
            "title": "鍼灸安全対策ガイドライン2025年版（改訂第2版）",
            "source": "公益社団法人 全日本鍼灸学会 臨床情報部 安全性委員会",
            "url": "https://safety.jsam.jp/img/file.pdf",
            "note": "33・35ページでは、臓器や神経の損傷を防ぐために体の構造や体格を考慮すること、胸痛や息苦しさが出たときの対応を確認しました。体のどこに症状があるかという伝統医学の分類から、鍼を刺す深さは決められません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "medlineplus-medical-emergencies",
            "type": "guideline",
            "title": "Recognizing medical emergencies",
            "source": "MedlinePlus, National Library of Medicine, NIH",
            "url": "https://medlineplus.gov/ency/article/001927.htm",
            "note": "止まらない出血、呼吸や意識の異常、急な強い痛みなどの救急徴候と速やかな医療対応を参照。陰陽や虚実による病因の判定には使用しません。",
            "bibliographyStatus": "matched",
            "claimsStatus": "source-checked",
            "sourceCheckedAt": "2026-10-03"
          },
          {
            "id": "classic-somon-05-yinyang",
            "type": "classic",
            "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
            "source": "編者・成立年代は要確認",
            "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          },
          {
            "id": "book-toyo-gairon",
            "type": "book",
            "title": "新版 東洋医学概論",
            "authors": "医道の日本社 編集",
            "source": "医道の日本社",
            "asin": "4752910815",
            "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
            "bibliographyStatus": "unverified",
            "claimsStatus": "needs-review"
          }
        ],
          contentMarkdown: `## 導入：所見を集め、分かることを分ける

顔の赤み、冷え、痛みといった情報は、まずその人の訴えや観察した事実として記録します。ひとつの所見だけで、病気の原因や必要な治療を決めることはできません。

伝統医学の**四診（望・聞・問・切）**は、さまざまな角度から情報を集める枠組みです。その情報を合わせて検討することを「四診合参（ししんがっさん）」と呼びます。[^who-tm-terminology-2007-four-examinations]陰陽の学習では、集めた所見を比較し、分類の根拠と不足している情報を整理する練習に使います。

:::diagram yinyang-shishin-chart

---

## 1. 四診と単一所見の限界

| 四診 | 学習上の観察・確認の例 | その情報だけでは分からないこと |
| :--- | :--- | :--- |
| **望診** | 顔色、姿勢、動き、舌の見え方など | 病気の原因や重症度 |
| **聞診** | 声の様子、呼吸の音、においなど | 呼吸器・心臓などの病気の有無 |
| **問診** | いつ始まったか、経過、生活、既往歴、薬、本人が感じる熱や冷え | 訴えだけによる確定診断 |
| **切診** | 脈や腹部など、専門的な診察で確認する所見 | 臓器の状態、検査値、安全な刺入深度 |

複数の所見がそろっても、伝統的な分類と医学的な診断は分けて考えます。四診は情報を集める方法、八綱（陰陽・表裏・寒熱・虚実）は伝統的な分類の指針です。[^who-tm-terminology-2007-four-examinations]**分類の基準が異なるため、「陽だから実」「陰だから虚」と固定しないようにしましょう。**

腹部を押されることへの反応を表す「拒按」「喜按」も、伝統的な所見の呼び名です。その反応だけで虚実や病気の原因が確定するわけではありません。痛みを確かめるために自分や他人の腹部を強く押すことは避け、診察は専門家に委ねてください。

---

## 2. 病位の分類と刺鍼の安全性

表・裏、浅部・深部などの**病位**は、伝統理論で症状や状態を整理する分類です。「皮・肉・筋・骨・髄」という段階も、この章では伝統的な説明モデルとして学びます。実際の病変の位置や、原因が存在する深度を測定するものではありません。

そのため、**「表の病なら浅く、裏の病なら深く刺す」という一律の対応は導けません。**慢性症状や内臓の不調があることも、深い刺入を選ぶ根拠にはなりません。

実際の施術では、専門家が局所解剖や体格、施術部位、全身状態などを確認し、安全性と施術の適否を判断します。全日本鍼灸学会のガイドラインでは、臓器・神経損傷を防ぐための局所解剖と安全深度の理解、胸郭周囲での体格への配慮などが示されています。ここで学ぶ分類を、自己判断での刺鍼や実技の手順に用いないでください。[^jsam-acupuncture-safety-2025]

---

## 3. 標・本の考え方と対応の優先順位

伝統理論では、目の前に現れている症状と、その背景として考える状態を「標」「本」という視点で整理します。急な状態では標を、安定した時期では本を、必要に応じて両方を考えるという伝統的な治則があります。[^yinyang-7-root-branch-who-2022]医学的な緊急性の判断や救急処置を置き換えるものではありません。詳しくは[本治と標治の考え方](/curriculum/lecture-treatment-4)で学びます。

:::diagram yinyang-treatment-flow

1. **緊急性を先に確認する**：止まらない出血、呼吸や意識の異常、急な強い痛みなどは救急対応を要する可能性があります。補法・瀉法を選ぶ前に医療への連絡・受診を優先し、緊急の症状があるときは、すぐに119番へ連絡してください。[^medlineplus-medical-emergencies]
2. **経過と不足する情報を整理する**：緊急性が明らかでない場合も、始まった時期、変化、既往歴、薬、診察結果などを確認します。慢性症状でも、必要な医学的評価を省略しません。
3. **伝統理論の説明は学習上の仮説として扱う**：標・本や補瀉の用語を使って整理しても、治療効果や回復が保証されるわけではありません。施術を検討する場合は、診断・治療の状況と安全性を専門家が確認します。

なお、胸郭周囲への鍼施術後に胸痛や息苦しさが生じた場合も、速やかな医療機関の受診が必要です。強い呼吸困難などでは救急搬送の要請が示されています。[^jsam-acupuncture-safety-2025]

---

## 4. 観察・解釈・保留を分ける練習

「顔の熱感と足の冷えがある」という学習例を考えます。

- **記録できること**：本人は顔の熱感と足の冷えを訴えている。いつから、どの程度、どんな場面で起こるかは追加で確認する。
- **伝統理論での整理**：部位による違いを、上下・寒熱という視点で比較する。「上熱下寒」を検討する学習例にはなるが、この情報だけで分類を確定しない。
- **まだ分からないこと**：症状の原因、神経や内分泌機能、病気の有無、適切な治療。伝統的な所見に加えて、必要な医学的評価を考える。

脈や舌の所見を加えたとしても、体内に冷えの原因があることを医学的に確定できるわけではありません。分からない部分を残し、必要な確認につなげる姿勢を身につけましょう。

---

## 5. 理解度セルフチェック課題

- **Q1**: 四診で所見を集めることと、病気の原因を確定することはどう違いますか？
- **Q2**: 伝統的な表・裏や浅部・深部の分類から、安全な刺入深度を決められないのはなぜですか？
- **Q3**: 強い呼吸困難や意識の異常がある場合、標・本や補瀉の学習より先に何を優先しますか？

## 出典と確認範囲

受診を急ぐ目安と鍼の安全上の注意は、上記の公的な案内と安全対策ガイドラインを参照しました。四診や標本の説明は、伝統医学で所見を整理する方法の紹介です。[受診と安全性の案内](/safety)も参照してください。`
      },
      {
  "id": "lecture-yinyang-8",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "yinyang",
  "seriesTitle": "陰陽論",
  "lectureNumber": 1,
  "lessonNumber": 8,
  "title": "陰陽論 レッスン8：総合演習・次章への接続",
  "subtitle": "分類・関係・変化の総合演習、医学的な評価との区別、気血津液論への接続",
  "duration": "15分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "陰陽の見方を用いた情報整理、医療との併用を考える視点、気血津液の基本への接続",
    "canDo": "陰陽論で整理できることと、医学的な評価が必要なことを区別して次章へ進む",
    "goals": [
      "分類・関係・変化の三つの視点で、学習例の情報と不足する事項を整理する",
      "急性期・慢性期だけで医療の担当や効果を決められないことを説明する",
      "陰陽の性質の対比から、気・血・津液の基本役割を学ぶ目的を説明する"
    ]
  },
  "keyPoints": [
    "総合演習では、観察した事実・伝統理論による解釈・未確認の事項を分ける",
    "陰陽の分類だけでは、神経・内分泌機能や症状の原因、治療の効果は判定できない",
    "医療との併用は症状・疾患ごとの根拠と安全性を踏まえて考え、必要な受診を遅らせない",
    "次の気血津液論では、働き・滋養・潤いの基本役割と正常な関係を学ぶ"
  ],
  "summary": "陰陽の分類・関係・変化を学習例で振り返り、観察・解釈・未確認の事項を整理します。医学的な評価との区別を確認し、次の気血津液論へつなぎます。",
  "references": [
    {
      "id": "who-tm-terminology-2007-upper-heat-lower-cold",
      "type": "guideline",
      "title": "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
      "source": "World Health Organization",
      "year": 2007,
      "isbn": "9789290612487",
      "url": "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=125",
      "note": "p.114–115（PDF 124–125ページ）#2.5.59・2.5.60–61の公式検索索引で寒熱錯雑証と上寒下熱証・上熱下寒証の定義を照合。伝統的な用語の定義であり診断精度の根拠ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-29"
    },
    {
      "id": "nci-yin-yang-definition",
      "type": "guideline",
      "title": "NCI Dictionary of Cancer Terms: yin and yang",
      "source": "National Cancer Institute, NIH",
      "url": "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/yin-and-yang",
      "note": "陰陽を中国哲学・伝統医学の概念として説明する用語定義。現代生理学との同一性や治療効果を示す資料ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-03"
    },
    {
      "id": "nccih-acupuncture-effectiveness-safety",
      "type": "guideline",
      "title": "Acupuncture: Effectiveness and Safety",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety",
      "note": "症状・疾患ごとに異なる鍼の研究結果、無治療と偽鍼で比較結果が異なる傾向、非特異的な効果、有害事象、受診を遅らせない原則を参照。陰陽の生理学的同一性や、すべての慢性症状への効果を支持する資料ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-29"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "note": "通常の医療を置き換えたり受診を遅らせたりせず、併用する方法を医療者に伝える原則を参照。急性期・慢性期による一律の担当分けを支持する資料ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-03"
    },
    {
      "id": "medlineplus-medical-emergencies",
      "type": "guideline",
      "title": "Recognizing medical emergencies",
      "source": "MedlinePlus, National Library of Medicine, NIH",
      "url": "https://medlineplus.gov/ency/article/001927.htm",
      "note": "止まらない出血、呼吸や意識の異常、急な強い痛みなどの救急徴候と速やかな医療対応を参照。陰陽や虚実による病因の判定には使用しません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-03"
    },
    {
      "id": "who-tcm-terminologies-2022-yinyang",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "isbn": "9789240042322",
       "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=14",
      "note": "p.2（PDF 14ページ）#11–13の公式検索索引で互根・消長・転化の定義を照合しました。用語の標準化は生理学的な同一性や治療効果の実証を意味しません。PDF本文全体の確認は未完了です。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-25"
    },
    {
      "id": "classic-somon-05-yinyang",
      "type": "classic",
      "title": "『黄帝内経 素問』陰陽応象大論篇 第5",
      "source": "編者・成立年代は要確認",
      "note": "陰陽を自然と身体の変化を捉える枠組みとして論じる古典。底本・編者・成立年代の精査は未完了です。現代の生理機構を実証した資料としては扱いません。",
      "bibliographyStatus": "unverified",
      "claimsStatus": "needs-review"
    },
    {
      "id": "book-toyo-gairon",
      "type": "book",
      "title": "新版 東洋医学概論",
      "authors": "医道の日本社 編集",
      "source": "医道の日本社",
      "asin": "4752910815",
      "note": "伝統理論の学習用参考書。版・刊行年・編者・書誌・対応章は確認が済んでいません。収録内容を確認済みの資料としては扱いません。",
      "bibliographyStatus": "unverified",
      "claimsStatus": "needs-review"
    }
  ],
  "contentMarkdown": "## 導入：陰陽論で学んだ見方を振り返る\n\nここまでに学んだ分類・関係・変化を、顔の熱感や足の冷えなどを訴える架空例で振り返ります。どの部位を比べ、どの関係を候補にし、いつからどう変わったかを分けて記録します。伝統理論で説明できることと、医学的な評価が必要なことも区別します。\n\nこの章で学んだ陰陽の用語は、対になる性質を説明するために用います。[^nci-yin-yang-definition]\n\n---\n\n## 1. 分類・関係・変化の整理\n\n| 視点 | この章で学んだ内容 | 学習するときの問い |\n| :--- | :--- | :--- |\n| **分類** | 上下・表裏、動静・寒熱などを比較する | 何を基準に、何と何を比べているか？ |\n| **関係** | 対立・制約・互根として説明する | 対になる性質をどう関連づけているか？ |\n| **変化** | 消長・転化として説明する | 時間の経過で、どの性質がどう変わったか？ |\n\n### 学習例：顔の熱感、足の冷え、胃もたれ、眠りにくさ\n\n架空の人物が、顔の熱感と足の冷え、食後の胃もたれ、眠りにくさを訴えているとします。\n\n1. **分類する**：顔と足という部位の違い、熱感と冷えという訴えの違いを整理します。伝統理論では、寒と熱が異なる部位に現れる説明を寒熱錯雑の一つとして扱い、上部に熱症状・下部に寒症状を示す分類を「上熱下寒」と呼びます。この二つの訴えや時刻だけで上熱下寒・陰虚陽亢などの分類や病気の原因を確定しません。[^who-tm-terminology-2007-upper-heat-lower-cold]\n2. **関係を考える**：互根や制約の用語を使って、複数の訴えをどう説明するかを学びます。どの二者を組にし、互いを前提とするのか、偏りを抑える関係なのかを説明します。\n3. **変化を確かめる**：いつから、どの時間帯に、どの程度起こるのか、薬や生活の変化と関係するのかを追加で確認します。医学的な評価が必要かも考えます。\n\n分類には「比較の軸」、関係には「結ぶ相手」、変化には「時間の前後」を添えます。三つを同じ「バランスが悪い」という一文へまとめず、それぞれ一文ずつ書くのが演習の目標です。\n\n---\n\n## 2. 医療との併用を考える\n\n「急性期は西洋医学、慢性期は東洋医学」という一律の担当分けはしません。慢性症状にも継続した診察や治療が必要なことがあります。どの方法を用いるかは、症状・疾患、安全性、研究による根拠、本人の希望などを踏まえて検討します。\n\n:::diagram yinyang-east-west-matrix\n\n鍼の研究を読むときは、対象となる症状・疾患と、何と比較したかを確かめます。無治療との比較と、偽鍼との比較では答える問いが異なります。NCCIHは多くの研究で前者との差が後者より大きかったと整理しており、施術に伴う非特異的な効果の関与を示唆しています。個別の研究でも同じ結果になるとは限りません。陰陽の用語理解と、介入による利益・害の評価は、別の問いとして扱います。[^nccih-acupuncture-effectiveness-safety] [研究の読み方](/learn/lectures/reading-evidence)で比較群の考え方を復習できます。\n\n併用を考える場合は、受けている治療や使用している薬、補完的な方法を医療者に伝えます。通常の医療を置き換えたり、必要な受診を遅らせたりしないことが大切です。[^nccih-tcm-overview]\n\n施術や薬の使用後に症状が悪化した場合も、陰陽の変化だけで原因を説明したり、効果が出た合図と決めつけたりしません。有害事象などの可能性を含めて医療者に相談し、追加の刺激や対処を自己判断で選ばないでください。強い呼吸困難、意識の異常などがあれば救急対応を優先します。[^medlineplus-medical-emergencies]\n\n---\n\n## 3. 気血津液論への接続\n\n陰陽論では、対になる性質を比較し、その関係や変化を捉えました。次の[気血津液論](/curriculum/lecture-qiblood-1)では、**気・血・津液**という伝統概念を、働き・滋養・潤いの基本役割から学びます。\n\n次章で注目する問いは「どちらが温かい・活動的か」から、「何を動かし、養い、潤すか」へ変わります。新しい語を覚える際も、その語が答える問いを添えてください。\n\n続く臓腑論と生命機能論で名称・役割・連携を学び、その後の五行論で五つの分類と関係を整理します。まだ学んでいない病機・弁証・治法を、この章の修了条件にはしません。\n\n---\n\n## 4. 理解度セルフチェック課題\n\n- **Q1**: 顔の熱感と足の冷えがある学習例から、記録できることと、まだ分からないことを分けてください。\n- **Q2**: 慢性症状や施術後の症状悪化を、陰陽だけで判断してはいけない理由を説明してください。\n- **Q3**: 陰陽の性質の比較と、気・血・津液の役割の説明を、測定された物質や医学的な機序と区別して説明してください。\n\n## 出典と確認範囲\n\n陰陽の性質、対立・互根・消長・転化の定義はWHO公式PDFの該当項目を照合しました。医療との併用と有害事象への対応は、NCCIHなどの公式情報を参照しています。資料ごとのページと確認範囲は参考資料欄で確認できます。"
},
      {
  "id": "lecture-wuxing-1",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "seriesId": "wuxing",
  "seriesTitle": "第6章 五行論",
  "lectureNumber": 6,
  "lessonNumber": 1,
  "title": "五行論 レッスン1：五行とは何か ― 五つの分類を学ぶ",
  "subtitle": "木火土金水の名称と分類モデルの目的を、既習の基本に接続する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "五行の名称、分類と関係、陰陽・臓腑との学習上の違い",
    "canDo": "五行が何を分類するモデルかを説明し、医学的な因果関係の証明と区別できる",
    "goals": [
      "木・火・土・金・水の五つの名称を挙げる",
      "陰陽は対になる性質を比べ、五行は五つの分類と関係を説明するという違いを示せる",
      "既習の臓腑を五行で整理する学習目的を説明する"
    ]
  },
  "keyPoints": [
    "五行は木火土金水の五つの分類と、その関係・変化を説明する伝統モデル",
    "五つは現代化学の元素や、測定された生体内の五種類の物質ではない",
    "陰陽・気血津液・臓腑・生命機能の基本を学んだ後に、関係を整理する"
  ],
  "summary": "木・火・土・金・水という五つの分類と、相互の関係を説明する伝統モデルの目的を学びます。既習の臓腑の役割を整理する準備として、分類の説明と現代医学の因果関係や治療効果の証明を分けます。",
  "contentMarkdown": "## 導入：五行の分類を学ぶ\n\nこの章では、木・火・土・金・水という五つの分類と、その関係を整理する**五行（ごぎょう）**を学びます。臓腑論や生命機能論で覚えた名称を、別の視点で結び直す章です。[^who-wuxing-terms-2022]\n\n五行は伝統的な分類モデルです。身体に含まれる五種類の物質や、臓器機能を測定した値を表すものではありません。この前提を押さえ、以降は分類・性質・関係の読み方に集中しましょう。\n\n## 第1節：木・火・土・金・水という分類\n\n| 名称 | 読み方 | 次のレッスンで学ぶ代表的な性質 |\n| :--- | :--- | :--- |\n| **木** | もく | 伸びる、伸びやか |\n| **火** | か | 温める、上へ向かう |\n| **土** | ど | 育む、受け入れて変化させる |\n| **金** | ごん | 収める、清粛・下降 |\n| **水** | すい | 潤す、下へ向かう |\n\n古典『尚書（書経）』洪範では、水・火・木・金・土の順に五行を挙げています。[^wuxing-1-shangshu-hongfan] 本教材の木・火・土・金・水の並びは相生の順を覚えるためのものです。古典によって列挙順が違っても、五行の名称自体が異なるわけではありません。関係の矢印は次の段階で加えます。「水は下へ向かう」という性質と、「水は木を生む」という関係は、別の情報です。\n\n## 第2節：陰陽・臓腑との学習上の関係\n\n同じ教材を読む際も、どの問いに答えているかを分けると整理できます。\n\n- **陰陽**：何と何の、どの性質を比べているか。\n- **臓腑**：その名称には、どんな働きが関連づけられるか。\n- **五行**：何をどの行に配当し、行どうしをどう結ぶか。\n\n例えば「肝は木」は五行の配当、「肝は疏泄を主る」は臓腑の役割です。配当だけを覚えると役割の説明が抜けるため、[臓腑論](/curriculum/lecture-zangfu-1)のノートと見比べてください。\n\n## 第3節：分類モデルの説明範囲\n\nこの章では、まず分類表を読み、次に関係の種類と向きを説明します。相生なら「生み支える」、相剋なら「制約する」というように、矢印に動詞を添えます。性質を表す言葉と関係を表す言葉を、一枚のノートで混ぜないことが要点です。\n\n### 理解の確認\n\n「肝は木」「木は火を生む」「木は伸びやかな性質を表す」の三文を、配当・関係・性質に分けてください。**解答例：**順に配当、関係、性質です。次のレッスンから、この三つを一つずつ詳しく学びます。",
  "references": [
    {"id": "wuxing-1-shangshu-hongfan", "type": "classic", "title": "『尚書（書経）』洪範", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/shang-shu/great-plan/zh", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原文の検索索引で「水、火、木、金、土」の列挙順と五行の性質の記述を照合。古典の列挙順を確認する歴史的資料であり、後世の医学理論、臨床効果や診断精度を証明する資料ではありません。"},
    {
      "id": "who-wuxing-terms-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "isbn": "9789240042322",
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28",
      "note": "WHO公式PDFの印刷頁3〜4（PDF 15〜16頁）で、1.2 The five elements の番号28〜39の定義本文を照合。五行は現象の五分類とその関係・変化を表す用語であり、現代化学の五元素や診断精度・治療効果を立証する資料ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-2",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "seriesId": "wuxing",
  "seriesTitle": "第6章 五行論",
  "lectureNumber": 6,
  "lessonNumber": 2,
  "title": "五行論 レッスン2：五行の基本的な性質 ― 曲直・炎上・稼穡・従革・潤下",
  "subtitle": "代表的な性質を分類の手がかりとして学び、身体の機序や病態と区別する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "曲直・炎上・稼穡・従革・潤下の代表的な説明、性質による分類の練習",
    "canDo": "五つの性質を自分の言葉で説明し、比喩と生理機構の証明を分けられる",
    "goals": [
      "曲直・炎上・稼穡・従革・潤下の読み方と、各語がどの五行の性質を表すかを示せる",
      "潤し下へ向かう性質は水の潤下、種をまき収穫するイメージは土の稼穡など、注目した性質と分類を説明できる",
      "性質から所見の原因や治療法を直接導かない"
    ]
  },
  "keyPoints": [
    "木の曲直・火の炎上・土の稼穡・金の従革・水の潤下を基本用語として学ぶ",
    "自然の性質は伝統的な分類の説明で、神経や臓器の作用を測った結果ではない",
    "身体への配当は既習の臓腑の役割と合わせて後のレッスンで整理する"
  ],
  "summary": "曲直・炎上・稼穡・従革・潤下という五つの性質を、自然のイメージから学びます。分類の手がかりと身体の生理機構を区別し、失調の判定や治療の選択を先取りしません。",
  "contentMarkdown": "## 導入：五つの性質を言葉にする\n\n五行の名称に、代表的な性質を結びつけます。読み慣れない語もありますが、まず短い動詞へ言い換え、どの点を似ていると考えたのかを説明してみましょう。\n\n## 第1節：五つの性質の代表的な説明\n\n| 五行 | 用語 | 学習する性質の概観 |\n| :--- | :--- | :--- |\n| **木** | **曲直（きょくちょく）** | 曲がる・まっすぐになる、成長や伸びやかさ |\n| **火** | **炎上（えんじょう）** | 炎が上へ向かう、温かさや上昇 |\n| **土** | **稼穡（かしょく）** | 種をまき収穫する、育み・受け入れ・変化 |\n| **金** | **従革（じゅうかく）** | 変化に応じて形を変える、清粛や下降に関連づける性質 |\n| **水** | **潤下（じゅんか）** | 潤しながら下へ向かう、潤い・下降・蓄える性質 |\n\n五つの用語は古典『尚書（書経）』洪範に記されています。[^wuxing-2-shangshu-hongfan] 表ではWHOの用語集にある伝統医学での性質の説明も加えています。[^who-wuxing-terms-2022] 例えば金の清粛・下降は、従革の字義そのものではなく、金の性質を説明する際に関連づける考え方です。\n\n## 第2節：性質を分類の手がかりにする\n\n「潤し、下へ向かう性質」なら水の潤下、「種をまき収穫する」というイメージなら土の稼穡が手掛かりです。単語を一つ拾うだけでなく、組み合わせを読みましょう。\n\n混同しやすい例は金と水です。どちらも下降という言葉を含みますが、金では清粛・収める側面、水では潤い・蓄える側面も合わせて読みます。同様に、木の伸びやかさと火の上昇も、動く方向が似ていても着目点が違います。\n\n### 比較の練習\n\n教材カードAには「潤し、下へ向かう」、Bには「清粛にし、収める」、Cには「受け入れ、育む」とあります。\n\n**解答例：**Aは水、Bは金、Cは土です。「下」という一語だけで決めず、性質を二つ組にして説明すると違いがはっきりします。\n\n## 第3節：比喩と生理機構を分ける\n\n自然のイメージは、伝統的な分類を覚える比喩です。炎が上がることから心臓の生理を導いたり、金の性質から免疫機能を判定したりする説明とは区別します。\n\nノートには「五行名 → 性質 → その性質を示す語」の順に書きましょう。臓腑への配当や相生・相剋の矢印は、次のレッスンで別の情報として加えます。\n\n### 理解の確認\n\n金と水、木と火から一組を選び、共通する言葉と、読み分ける手掛かりを一つずつ説明してください。",
  "references": [
    {"id": "wuxing-2-shangshu-hongfan", "type": "classic", "title": "『尚書（書経）』洪範", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/shang-shu/great-plan/zh", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原文の検索索引で木の曲直・火の炎上・土の稼穡・金の從革・水の潤下の記載を照合。五行の性質を示す古典的な表現の出典として扱い、診断精度や治療効果を示すものではありません。"},
    {
      "id": "who-wuxing-terms-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "isbn": "9789240042322",
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28",
      "note": "WHO公式PDFの検索索引で、印刷頁3（PDF 15頁）の1.2 The five elements 番号29〜33の定義本文を照合。PDF全文は取得できていません。曲直は曲げることとまっすぐになること、従革は変化に応じることを含みます。伝統用語の説明に限定し、現代生理学との同一性・診断精度・治療効果の根拠には用いません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-3",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "seriesId": "wuxing",
  "seriesTitle": "第6章 五行論",
  "lectureNumber": 6,
  "lessonNumber": 3,
  "title": "五行論 レッスン3：五行の相互関係 ― 相生・相剋・相乗・相侮",
  "subtitle": "相生・相剋の関係の向きと用語の違いを学ぶ。病態や治法への応用は後の章で扱う",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "相生、母子、相剋、制化、相乗・相侮の概観",
    "canDo": "相生・相剋の向きを示し、相乗・相侮との用語上の違いを説明できる",
    "goals": [
      "相生と相剋の二つの関係を向きとともに説明する",
      "木生火では木が母・火が子、火生土では火が母・土が子というように、選ぶ関係によって母子が変わることを説明できる",
      "相乗・相侮を所見から確定したり治法を選んだりしない"
    ]
  },
  "keyPoints": [
    "相生は生み支える関係、相剋は制約する関係として学ぶ",
    "相乗は相剋の向きで過度に制約する説明、相侮は逆向きの制約を説明する用語",
    "制化は相生と相剋の関係をまとめる伝統用語で、現代の恒常性の機序そのものではない"
  ],
  "summary": "相生・相剋の関係を図の向きで整理し、母子の呼び方、制化、相乗・相侮の基本的な意味を学びます。臨床症状から病態や治法を決める課題は後の章に置き、用語の理解を確かめます。",
  "contentMarkdown": "## 導入：関係の種類と向きを分ける\n\n五つの性質を学んだら、行どうしを結ぶ矢印を読みます。大切なのは、**関係の種類・出発点・到着点**を別々に確かめることです。[^who-wuxing-terms-2022]\n\n## 第1節：相生と母子の関係\n\n**相生（そうせい）**は、一方が他方を生み、支えるという関係です。\n\n**木 → 火 → 土 → 金 → 水 → 木**\n\n生み支える側を**母**、支えられる側を**子**と呼びます。木生火では木が母、火が子です。火生土では火が母、土が子です。同じ火でも、比較する相手を変えると子にも母にもなります。\n\n「土の母は何か」と問われたら、土へ入る相生の矢印を探します。火から土へ向かうので火が母です。「土の子」は土から出る矢印をたどり、金と答えます。\n\n## 第2節：相剋と関係の向き\n\n**相剋（そうこく）**は、一方が他方を制約する関係です。\n\n**木 → 土 → 水 → 火 → 金 → 木**\n\n木から出る矢印だけを比べると、相生では火、相剋では土へ向かいます。同じ出発点でも、どの関係を問われているかで到着点が変わります。相剋は正常な関係の用語であり、病気や破壊と同じ意味にはしません。\n\n相生と相剋を合わせて調和を説明する語が**制化（せいか）**です。図を読む際は、支える矢印と制約する矢印の凡例を先に確かめましょう。\n\n## 第3節：相乗・相侮は応用の入り口\n\n| 用語 | 相剋との違い | 向きを読む例 |\n| :--- | :--- | :--- |\n| **相乗（そうじょう）** | 同じ向きで、過度に制約する | 木乗土：木から土 |\n| **相侮（そうぶ）** | 相剋と逆向きになる | 木侮金：木から金。金剋木の逆向き |\n\n「乗」と「侮」を読むときは、元の相剋を一本書いてから比べます。木と土なら元は木剋土です。木乗土は向きを保ち、土侮木は向きが逆になります。\n\nこの矢印は伝統モデルの関係を表します。実際の臓器間を測定した信号や、症状の原因を示す矢印としては扱いません。病態への応用は[病機論](/curriculum/lecture-pathomechanism-1)で学びます。\n\n### 理解の確認\n\n水の母と子、木が相剋で制約する相手を答え、その後に木乗土と土侮木の矢印を描いてください。**解答例：**水の母は金、子は木。木の相剋の相手は土。木乗土は木→土、土侮木は土→木です。",
  "references": [
    {
      "id": "who-wuxing-terms-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "isbn": "9789240042322",
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28",
      "note": "WHO公式PDFの検索索引 p.3–4（PDF15–16頁）で、1.2 The five elements の番号34〜36・38〜41（相生、相剋、制化、相乗、相侮、母子）の定義を確認。PDF全文は取得できていません。伝統用語の説明に限定し、現代生理学との同一性・診断精度・治療効果の根拠には用いません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-4",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "wuxing",
  "seriesTitle": "五行論",
  "lectureNumber": 2,
  "lessonNumber": 4,
  "title": "五行論 レッスン4：既習の五臓を五行で整理する",
  "subtitle": "臓腑論で学んだ名称と役割を、木火土金水の対応から振り返る",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "五臓と五行の配当、既習の正常な役割、現代解剖学との区別",
    "canDo": "肝は木など五臓と五行の対応を示し、既習の役割を表に書き、配当だけでは診断できないことを説明できる",
    "goals": [
      "肝・心・脾・肺・腎と五行の対応を示す",
      "臓腑論で学んだ役割を対応表にまとめる",
      "五行の性質から生理機構や診断を直接導かない"
    ]
  },
  "keyPoints": [
    "五臓の名称と役割は、前の臓腑論・生命機能論で学んだ内容を整理する",
    "木肝・火心・土脾・金肺・水腎は伝統的な配当である",
    "伝統的な臓腑と現代解剖学の同名臓器は一対一には対応しない"
  ],
  "summary": "臓腑論と生命機能論で学んだ五臓の役割を、五行の配当で整理します。五行の性質から現代の生理機構を証明したり、臓器の異常を診断したりすることとは区別します。",
  "contentMarkdown": "## 導入：五臓の基本を振り返る\n\n[臓腑論](/curriculum/lecture-zangfu-1)で学んだ役割を、五行の対応表へ配置します。新しい働きを一つずつ増やすより、すでに知っている働きをどこへ置くか、という見方で読んでください。\n\n## 第1節：五行と五臓の対応\n\n| 五行 | 五臓 | 既習の伝統的な役割の例 |\n| :--- | :--- | :--- |\n| **木** | **肝** | 疏泄・蔵血 |\n| **火** | **心** | 主血脈・蔵神 |\n| **土** | **脾** | 運化・統血 |\n| **金** | **肺** | 宣発・粛降・通調水道 |\n| **水** | **腎** | 蔵精・主水 |\n\n古典『素問』陰陽応象大論篇第五では、木と肝・火と心・土と脾・金と肺・水と腎が関係づけられています。表の左二列はこの伝統的な配当で、右列は臓腑論で学んだ働きの整理です。[^wuxing-4-suwen-yinyang]\n\n「運化」と書かれたカードを置くなら脾の行です。次にその行を左へたどると土になります。五行から臓腑を引く方向だけでなく、役割から臓腑を経て五行へ戻る方向でも練習しましょう。\n\n## 第2節：分類・役割・関係を分ける\n\n一つの臓腑について、三種類の文を作れます。\n\n1. **分類**：「肝は木に配当される」。どこへ置くかを答える文です。\n2. **役割**：「肝は疏泄・蔵血と関連づけられる」。何を担うかを答える文です。\n3. **関係**：「木生火を使い、肝と心の関係を整理する」。相手との結びつきを述べる文です。\n\n脾についても同じ形で書いてみましょう。「土に配当」「運化・統血」「土生金で肺との関係」と、問いを分けて書ければ、表の暗記から説明へ進めます。\n\n## 第3節：現代解剖学と区別する\n\n伝統的な五臓は、現代解剖学の同名臓器と説明する範囲が異なります。例えば脾の運化を、現代医学の脾臓の機能へそのまま置き換えることはできません。配当表を検査値や臓器の病気の判定に用いず、伝統理論の名称・役割・関係を整理する表として使います。\n\n### 理解の確認\n\n「宣発・粛降」「蔵精・主水」を担う五臓と五行を、それぞれ答えてください。**解答例：**前者は肺・金、後者は腎・水です。さらに各行の相生の子をたどると、金→水、水→木となります。",
  "references": [
    {"id": "wuxing-4-suwen-yinyang", "type": "classic", "title": "『黄帝内経素問』陰陽応象大論篇第五", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/wiki.pl?chapter=931130&if=gb", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原典検索索引の26〜30行で五行と五臓の配当を照合。全文は取得できていません。伝統的な配当の歴史的資料であり、現代生理・診断・個々の伝統的な働きの実証根拠には用いません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-5",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "wuxing",
  "seriesTitle": "五行論",
  "lectureNumber": 2,
  "lessonNumber": 5,
  "title": "五行論 レッスン5：五官・五体・五華の伝統的な配当",
  "subtitle": "身体の部位を対応表で整理し、観察と原因の判断を分ける",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "五官・五体・五華の配当と、対応表の使える範囲",
    "canDo": "部位の伝統的な配当を示し、体表の所見から病気を確定しない理由を説明できる",
    "goals": [
      "目・筋・爪を肝に配当する例などで、五官・五体・五華の各項目を五臓と対応させられる",
      "身体の部位とそこに見られる所見を分けて記述する",
      "配当から未習の証や治法を逆引きしない"
    ]
  },
  "keyPoints": [
    "五官・五体・五華の表は、身体の部位を整理する伝統的な対応表",
    "同じ行に配当されることは、共通の医学的原因や臓器障害を証明しない",
    "所見の解釈には経過や診察や検査など別の情報が必要になる"
  ],
  "summary": "五官・五体・五華の伝統的な配当を学びます。身体の部位を整理する表として使い、所見から臓器の異常や証、治療法を自動的に決める表としては扱いません。",
  "contentMarkdown": "## 導入：部位を分類する表として読む\n\n五行には五臓だけでなく身体の部位も配当されます。ここでは**五官・五体・五華**の三つの列を区別し、表を縦にも横にも読めるようにします。\n\n## 第1節：五官・五体・五華の対応\n\n| 五行・五臓 | 五官などの開竅 | 五体 | 五華 |\n| :--- | :--- | :--- | :--- |\n| **木・肝** | 目 | 筋 | 爪 |\n| **火・心** | 舌 | 脈 | 顔色 |\n| **土・脾** | 口 | 肉 | 唇 |\n| **金・肺** | 鼻 | 皮毛 | 毛 |\n| **水・腎** | 耳・二陰 | 骨 | 髪 |\n\n横に読むと一つの五行の組、縦に読むと同じ分類の五つの例になります。例えば木の行は目・筋・爪です。一方、五体の列は筋・脈・肉・皮毛・骨です。WHOの伝統医学用語集では五臓所主・五臓外華・五臓開竅を分け、肺は皮・体毛・鼻、腎は骨・髪・耳と整理しています。五体の皮を皮毛とまとめる教材もあり、古典『素問』金匱真言論には腎と二陰の対応もみられます。表では、まず列名を確認します。[^who-wuxing-body-2022][^wuxing-5-suwen-jinkui]\n\n混同しやすい口と唇は、どちらも土に配当されますが、置かれる列が異なります。耳と髪も同じ水の行にあって、五官などの開竅と五華の違いがあります。\n\n## 第2節：観察した事実と配当を分ける\n\n架空の教材に「目に乾燥感がある」と書かれていれば、それは本人の訴えです。「目は木・肝に配当される」は、表を読んで得た分類です。この二つだけで肝血虚や肝臓病を確定することはできません。\n\nノートでは「記録：目の乾燥感」「配当：五官などの開竅の列、木・肝の行」と分けます。どの列と行を見たかを添えると、表のどこから答えを出したかが明確になります。\n\n## 第3節：診察への応用は後の章で学ぶ\n\nこの講では、部位名から行と列を選べることが目標です。実際の所見の評価は[臨床診断論](/curriculum/lecture-diagnosis-5)で、観察条件や他の情報との照合を含めて学びます。症状が続く場合は、配当表だけで説明を終えず、必要な受診につなげてください。\n\n### 理解の確認\n\n爪・骨・鼻は、それぞれどの五行と分類列に入りますか。**解答例：**爪は木・五華、骨は水・五体、鼻は金・五官などの開竅です。行だけでなく、列も答えてみましょう。",
  "references": [
    {"id": "who-wuxing-body-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=18", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "本文PDFの検索索引 p.6（PDF18頁）WGM2 #60・62・63の五臓所主・五臓外華・五臓開竅の記載を照合。全編は未照合。伝統的分類であり、現代の解剖学的対応や診断・治療効果の証明ではありません。"},
    {"id": "wuxing-5-suwen-jinkui", "type": "classic", "title": "『黄帝内経素問』金匱真言論", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/text.pl?if=gb&node=82251&show=parallel", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原典索引で腎と二陰の伝統的対応を確認。全文は未照合。身体所見から病気を判断する根拠ではありません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-6",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "wuxing",
  "seriesTitle": "五行論",
  "lectureNumber": 2,
  "lessonNumber": 6,
  "title": "五行論 レッスン6：五神・五志の伝統的な配当",
  "subtitle": "精神活動と感情を整理する用語を学び、人格判定や病因の確定と区別する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "魂・神・意・魄・志、怒・喜・思・憂（悲）・恐の配当",
    "canDo": "五神・五志の配当を説明し、精神機能の測定や病気の診断へ読み替えない",
    "goals": [
      "五神は精神活動に関する分類、五志は感情の配当という用語の違いを説明できる",
      "五臓と精神活動・感情の伝統的な配当を示す",
      "感情から性格・臓器の障害・証を決めない"
    ]
  },
  "keyPoints": [
    "五神と五志は、精神活動・感情を五臓と関係づける伝統用語",
    "五神の配当は、精神機能が各臓器に解剖学的に存在することを証明しない",
    "情志による失調の説明は病機論で、必要な情報とともに学ぶ"
  ],
  "summary": "五神は精神活動、五志は感情に関する伝統用語です。五臓との配当を表で確かめ、精神活動が臓器に存在する証明や、感情から病気・人格・治療を判断することと区別します。病態への応用は後の章で学びます。",
  "contentMarkdown": "## 導入：感情と精神活動の用語を整理する\n\n**五神（ごしん）**と**五志（ごし）**は、精神活動や感情を五臓と関連づける伝統用語です。五神の神と、心に配当される神が同じ字なので、まず表全体の名称と個々の項目を分けて読みます。\n\n## 第1節：五神と五志の配当\n\n| 五行・五臓 | 五神 | 五志の代表的な配当 |\n| :--- | :--- | :--- |\n| **木・肝** | 魂（こん） | 怒 |\n| **火・心** | 神（しん） | 喜 |\n| **土・脾** | 意（い） | 思 |\n| **金・肺** | 魄（はく） | 憂・悲 |\n| **水・腎** | 志（し） | 恐 |\n\n五神は精神活動に関する分類、五志は感情の配当です。古典『素問』宣明五気には五臓所蔵、陰陽応象大論には怒・喜・思・憂・恐の配当がみられます。WHOの伝統医学用語集の五臓在志では肺に悲しみ（悲）を置き、驚は七情の一項目です。五志と七情の数や分類を混同しないようにしましょう。[^wuxing-6-suwen-xuanming][^wuxing-6-suwen-yinyang][^who-wuxing-emotions-2022]\n\n## 第2節：配当を機能の測定へ置き換えない\n\n「肝は魂を蔵す」は、五神と五臓の関係を述べる伝統的な表現です。肝臓に魂という物質があることや、創造力が検査できることを示す説明ではありません。\n\n読み分けの練習では、「魂は肝」「怒は肝」の二文を比べます。配当先は同じでも、前者は五神、後者は五志の問いに答えています。「どの臓腑か」だけでなく、「どちらの列を尋ねているか」を先に確認してください。\n\n## 第3節：正常な感情と病態の説明を分ける\n\n感情があること自体は、病気や証の根拠になりません。この表は性格や臓器疾患を判定する表として使わず、伝統用語を理解するために読みます。情志に関連づける失調の説明は、[病機論](/curriculum/lecture-pathomechanism-8)で、生活背景や経過とともに学びます。\n\n### 理解の確認\n\n「脾の五神」「脾の五志」「肺の五神」の答えを順に挙げてください。**解答例：**意、思、魄です。次に「志」という項目が入る行を答え、五志という表の名称と混同していないか確かめましょう。",
  "references": [
    {"id": "wuxing-6-suwen-xuanming", "type": "classic", "title": "『黄帝内経素問』宣明五気", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/wiki.pl?chapter=119172&if=gb", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原典索引の五蔵所蔵の配当を照合。全文は未照合。現代解剖学・精神機能の実証根拠ではありません。"},
    {"id": "wuxing-6-suwen-yinyang", "type": "classic", "title": "『黄帝内経素問』陰陽応象大論篇第五", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/wiki.pl?chapter=931130&if=en", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "原典索引で五志（怒・喜・思・憂・恐）を照合。全文は未照合。感情から病気や証を診断する根拠ではありません。"},
    {"id": "who-wuxing-emotions-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=18", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "PDF検索索引 p.6–7（PDF18–19頁）WGM2 #59・64、p.24（PDF36頁）#284を照合。五臓所蔵、五臓在志、七情の分類のみ確認。全編は未照合。現代の診断や治療効果を証明しません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-7",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "wuxing",
  "seriesTitle": "五行論",
  "lectureNumber": 2,
  "lessonNumber": 7,
  "title": "五行論 レッスン7：季節・気候・五味の伝統的な配当",
  "subtitle": "自然と生活を分類する表を学び、予測や食品による治療と区別する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "五時・五気・五味の配当と、分類から判断できないこと",
    "canDo": "季節・気候・味の代表的な配当を説明し、発病予測や食事処方と分けられる",
    "goals": [
      "季節・気候・味を五行の表で整理する",
      "長夏・土用・梅雨を常に同じ期間とせず、教材によって季節との関係の説明が異なることを示せる",
      "配当から病気の予測や特定の味の治療効果を決めない"
    ]
  },
  "keyPoints": [
    "季節・気候・味は、自然と身体の関係を整理する伝統的な配当",
    "季節の配当は、特定の病気が必ず起こるという予測式ではない",
    "五味の対応は、食品が対応する臓器を治療する根拠や食事量の指示ではない"
  ],
  "summary": "五時・五気・五味を五行の配当表で整理します。季節ごとの発病予測、特定の味や食品の治療効果、食事制限の指示へ読み替えず、応用に必要な根拠は後の章で考えます。",
  "contentMarkdown": "## 導入：自然と生活の分類を学ぶ\n\n季節・気候・味の配当を、三つの列として読みます。五臓の表と合わせると、同じ五行の行に複数の種類の語が並ぶことが分かります。\n\n## 第1節：季節・気候・五味の配当\n\n| 五行 | 季節の代表的な配当 | 気候の性質 | 五味 |\n| :--- | :--- | :--- | :--- |\n| **木** | 春 | 風 | 酸 |\n| **火** | 夏 | 暑・熱 | 苦 |\n| **土** | 長夏 | 湿 | 甘 |\n| **金** | 秋 | 燥 | 辛 |\n| **水** | 冬 | 寒 | 鹹（塩からい） |\n\nWHOの用語集では長夏を夏と秋の間、または各季節の末の18日間と説明します。長夏・土用・梅雨を常に同じ期間とはせず、資料ごとの区分を確認します。五気の火は暑で、『素問』陰陽応象大論には熱と記される箇所もあります。[^who-wuxing-seasons-climate-flavours-2022][^wuxing-7-suwen-yinyang]\n\n## 第2節：対応と予測を分ける\n\n「秋・燥・辛」は金の行を横に読んだ組です。「風・暑・湿・燥・寒」は気候の列を縦に読んだ組です。まず、どの方向へ表を読んだ答えかを説明してみましょう。\n\nこれらは伝統的な配当であり、季節だけから個人の病気や症状の原因を予測する表ではありません。実際の生活記録では、気温、睡眠、食事などの変化と本人の訴えを別々に記録します。\n\n### 表の読み取り練習\n\n架空の教材カード「秋・辛」「夏・苦」「冬・鹹」を、それぞれ同じ行に置けるでしょうか。\n\n**解答例：**順に金・火・水です。対応する気候を加えるなら、燥・暑熱・寒になります。\n\n## 第3節：五味の配当と食品の治療を分ける\n\n五味は味の性質を伝統理論で整理した列です。味の配当と、食べる量や食品の治療効果は別の情報です。この表を根拠に塩分や糖分を増やしたり、食事や薬を制限・変更したりしません。持病や治療に関する個別の指示を優先してください。\n\n五臓・五体・五神などの表と照合するときも、同じ行にある語は「何の種類の項目か」を確かめます。水の行なら、冬は季節、寒は気候、鹹は味、腎は五臓です。\n\n### 理解の確認\n\n土の行から季節・気候・味を一つずつ答え、次に「甘」と「湿」が同じ種類の項目かを説明してください。",
  "references": [
    {"id": "who-wuxing-seasons-climate-flavours-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=17", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "WHO公式PDFの検索索引で印刷p.4・5（PDF p.16・17、WGM2 #45–47・50）の長夏、五時、五気、五味を照合。PDF全体は未取得。伝統的配当の用語定義であり、発病予測や食事療法の根拠ではありません。"},
    {"id": "wuxing-7-suwen-yinyang", "type": "classic", "title": "『黄帝内経素問』陰陽応象大論篇第五", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/wiki.pl?chapter=931130&if=gb", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公開原文の検索索引の該当段落（26～30段落）で五気・五味の配当と火の熱表記を照合。全文は未照合。現代の気象学・治療効果の証明ではありません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-wuxing-8",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "wuxing",
  "seriesTitle": "五行論",
  "lectureNumber": 2,
  "lessonNumber": 8,
  "title": "五行論 レッスン8：関係の説明・根拠・保留の総合演習",
  "subtitle": "既習の役割と配当をまとめ、未習の病機・弁証・治法を決めずに次章へ進む",
  "duration": "14分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "五行の分類・相生相剋の関係、説明の根拠、保留する判断、経絡への接続",
    "canDo": "土生金などの関係を配当と矢印の向きから説明し、その関係だけでは原因や治療効果を判断できないことを示せる",
    "goals": [
      "既習の臓腑・気血津液・五行の関係を言葉で説明する",
      "対応表と実際の因果関係の証明を区別する",
      "証・治法・経穴の選択を保留して経絡の基礎へ進む"
    ]
  },
  "keyPoints": [
    "最終演習は関係と根拠を説明する課題で、治療の選択を求めない",
    "相生相剋の図だけでは、症状の原因や治療効果を確定できない",
    "次章の経絡・経穴の基礎の後に、病機・診断・治療の応用を学ぶ"
  ],
  "summary": "五行の分類と関係を、短い架空例で整理する総合演習です。観察情報、配当と関係の説明、保留する判断を分け、治療決定を先取りせず、次の経絡・経穴の基礎へつなぎます。",
  "contentMarkdown": "## 導入：関係を説明し、判断の範囲を確かめる\n\n最終レッスンでは、別々に覚えた表と矢印を組み合わせます。配当を選ぶ、関係の種類を選ぶ、向きをたどるという三段階で説明しましょう。\n\n## 第1節：分類と関係を説明する\n\n脾と肺を例に考えます。まず脾は土、肺は金へ配当されます。次に相生の順をたどると土→金です。したがって、この関係では土・脾を母、金・肺を子として整理できます。WHOの用語集では、相生で次の行を生む側を母気、生まれる側を子気と説明します。『難経』七十五難にも、水は木の母、火は木の子という記述があります。ここでは関係の向きだけを読み、治法は別に学びます。[^who-wuxing-family-2022][^wuxing-8-nanjing-75]\n\n相剋なら矢印が変わります。土から出る相剋は土→水なので、配当を使えば脾と腎の関係として読めます。「土からどこへ向かうか」だけでなく、相生か相剋かも指定する必要があります。\n\n相乗・相侮は元の相剋と比べます。**木乗土は木→土のまま過度に制約する関係、土侮木は土→木へ逆向きになる関係**です。向きを描いてから語を選ぶと混同を防げます。\n\n## 第2節：架空例で根拠と保留を分ける\n\n> 架空例：学生Bさんが「腎の五行は水。水は木を生むので、相生では肝が母で腎が子」とノートに書きました。\n\nこの文は、配当は正しく、母子が逆です。どこで逆になったかを、矢印を使って直してください。\n\n**解答例：**水→木なので、生み支える側の水・腎が母、木・肝が子です。「腎は水」「肝は木」「水生木」の三つを根拠として添えます。\n\n| 整理する項目 | この演習で書けること |\n| :--- | :--- |\n| **確かめた配当** | 腎は水、肝は木 |\n| **関係の説明と根拠** | 水→木という相生の向きから、腎が母、肝が子 |\n| **保留する判断** | 実際の症状の原因、証、治法、経穴、介入の効果 |\n\nこれは教材上の関係の読み取りです。現実の腎臓病と肝臓病の因果関係や、片方への介入効果を示す説明とは区別します。\n\n### 応用課題\n\n今度は「肺と腎」を同じ三段階で説明してください。**解答例：**肺は金、腎は水。金生水なので、相生では肺が母、腎が子です。腎は相手によって母にも子にもなることを確かめましょう。\n\n## 第3節：次章「経絡・経穴の基礎」への接続\n\n五行では、表の行と列、関係の種類、矢印の向きを学びました。次の[経絡・経穴の基礎](/curriculum/lecture-meridians-1)では、経絡の構成と経穴の名称・番号へ、整理する対象が変わります。\n\n### 理解の確認\n\n相生で金の母と子を挙げ、相剋で金が制約する行を答えてください。さらに木乗土と土侮木の違いを一文で書ければ、この章の主要な関係を説明できています。",
  "references": [
    {"id": "who-wuxing-family-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=16", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公式PDFの検索索引 p.3–4（PDF15–16頁）WGM2 #34–35・38–41の相生、相剋、相乗、相侮、母気、子気を照合。全編は未照合。関係の用語定義であり、臨床の因果・治療効果の証明ではありません。"},
    {"id": "wuxing-8-nanjing-75", "type": "classic", "title": "『難経』七十五難", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/nan-jing/yong-zhen-bu-xie", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公開原典検索索引の七十五難で、水は木の母、火は木の子という関係の例のみ照合。全文および治法の根拠は未照合。現代の臨床効果の証明ではありません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-qiblood-1",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "qiblood",
  "seriesTitle": "気血水理論",
  "lectureNumber": 3,
  "lessonNumber": 1,
  "title": "気血津液論 レッスン1：気・血・津液の概観と気の基本作用",
  "subtitle": "三つの基本役割を比較し、気の五つの作用を正常な働きとして整理する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "気・血・津液の概観、気の推動・温煦・防御・固摂・気化",
    "canDo": "気の働き、血の滋養・滋潤、津液の潤いを比べ、気の五つの作用を役割とともに説明できる",
    "goals": [
      "気・血・津液について、働き・滋養・潤いのどの役割に注目する用語かを説明できる",
      "気の五つの作用を正常な働きの説明として挙げる",
      "現代医学の物質や検査値との同一視を避ける"
    ]
  },
  "keyPoints": [
    "気は働きや活動、血は滋養・滋潤、津液は潤いを整理する伝統概念",
    "推動・温煦・防御・固摂・気化は、気の働きを説明する基本用語",
    "生成・営衛・三焦の詳細は生命機能論、失調の分類は病機論で学ぶ"
  ],
  "summary": "気・血・津液の基本役割と、気の五つの作用を学びます。初めに正常な働きの言葉を整理し、生成や病態の詳細は後の章で扱います。伝統概念をATPや自律神経などと同一視しません。",
  "contentMarkdown": "## 導入：気・血・津液を基本の役割から学ぶ\n\n陰陽論で学んだのは、性質を比べる見方でした。この章では、身体の活動を支える**気（き）**、身体を養う**血（けつ）**、潤いに関わる**津液（しんえき）**へと、注目する役割を変えます。「気血水」という呼び方の水も、ここでは津液に関連する用語として読みます。\n\n## 第1節：気・血・津液の基本役割\n\n三つを覚えるときは、「何という物質か」より「何を説明する言葉か」を問うと整理しやすくなります。\n\n| 用語 | 伝統的な説明で注目する役割 | 文章を読む手掛かり |\n| :--- | :--- | :--- |\n| **気** | 身体の活動や働き | 動かす・温める・守る・保つ・変化させる |\n| **血** | 身体の滋養・滋潤、精神との関係 | 各部を養い、支える |\n| **津液** | 身体の潤いと水分に関する働き | 潤す・巡る・排泄に関わる |\n\nWHOの伝統医学用語集も、気は生命活動を支えるもの、血は脈中を巡り身体を養い潤すもの、津液は津と液の総称として記述しています。[^who-qiblood-terms-2022]\n\nこれらは伝統理論の概念です。気をATPや神経活動、血を血液検査値、津液を特定の体液区分へ置き換えることはできません。\n\n## 第2節：気の五つの作用\n\nここでは気の役割を五つの動詞に整理します。気化は気の活動による諸変化を広く説明する用語で、飲食や津液の変化・排泄は例の一つです。[^who-qiblood-terms-2022][^who-wpro-qi-transformation-2007]\n\n| 作用 | 正常な働きの伝統的な説明 | 覚える動詞 |\n| :--- | :--- | :--- |\n| **推動（すいどう）** | 成長や活動、血・津液の巡りを進める | 進める |\n| **温煦（おんく）** | 身体を温める | 温める |\n| **防御（ぼうぎょ）** | 外界の影響から身体を守る | 守る |\n| **固摂（こせつ）** | 血や汗などを保ち、漏れを防ぐ | 保つ |\n| **気化（きか）** | 気の動きに伴うさまざまな変化（飲食や津液の変化・排泄など） | 変化させる |\n\n特に混同しやすいのが推動と気化です。「巡りを進める」は動きに、「取り込んだものが変わり、利用・排泄に関わる」は変化に注目しています。防御と固摂も、「外からの影響を防ぐ」と「内にあるものを保つ」で向きを分けると覚えられます。\n\n### 理解の確認\n\n架空の教材カードに「身体を温める」「汗などを保つ」「血の巡りを進める」とあります。順にどの作用でしょうか。\n\n**解答例：**温煦・固摂・推動です。次に、選ばなかった防御と気化を、それぞれ一つの動詞で言い換えてみましょう。\n\n## 第3節：詳細を学ぶ順番\n\n次のレッスンでは血、その次では津液を詳しく比較します。続く臓腑論で役割を担う臓腑名、[飲食と呼吸](/curriculum/lecture-lifedynamics-3)・[営衛](/curriculum/lecture-lifedynamics-4)・[三焦](/curriculum/lecture-lifedynamics-5)で連携を学びます。正常な役割が整理できたら、[病機論](/curriculum/lecture-pathomechanism-1)で不足や停滞との違いを考えましょう。",
  "references": [
    {"id": "who-qiblood-terms-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=31", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公式PDFの検索索引 p.19–20（PDF31–32頁）#224–226、230の気・血・津液・気化の定義を照合。五作用の一括定義や現代生理の機序は確認したものではありません。全編未照合。"},
    {"id": "who-wpro-qi-transformation-2007", "type": "guideline", "title": "WHO international standard terminologies on traditional medicine in the Western Pacific Region", "source": "WHO Regional Office for the Western Pacific", "year": 2007, "url": "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=30", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公式PDFの検索索引 p.20（PDF30頁）#1.2.41の気化、精・気・血・津液の相互変化を含む説明に限り照合。現代代謝との同一視はしません。全編未照合。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-qiblood-2",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "qiblood",
  "seriesTitle": "気血水理論",
  "lectureNumber": 3,
  "lessonNumber": 2,
  "title": "気血津液論 レッスン2：血の基本的な役割",
  "subtitle": "滋養・滋潤と精神との関係を、正常な働きの伝統的な説明として学ぶ",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "血の滋養・滋潤、血と精神の関係、現代医学の血液との区別",
    "canDo": "血の基本役割を説明し、伝統用語と医学的な測定を分けられる",
    "goals": [
      "滋養と滋潤という役割を自分の言葉で説明する",
      "血と精神活動の関係を伝統的な説明として読める",
      "血の生成は臓腑・生命機能の章、血虚・瘀血などは病機論で学ぶ内容だと説明できる"
    ]
  },
  "keyPoints": [
    "血は滋養・滋潤と精神活動に関連づけられる伝統概念",
    "伝統的な血の役割は、赤血球などの成分や検査値の定義と一対一には対応しない",
    "血の生成は臓腑と生命機能の章、血虚・瘀血などは病機論で学ぶ"
  ],
  "summary": "伝統概念の「血」を、正常な滋養・滋潤と精神との関係から学びます。生成や病態の詳細は後の章へつなぎ、血液検査や精神症状の原因の判断とは区別します。",
  "contentMarkdown": "## 導入：血の基本役割を確かめる\n\n前のレッスンでは、気の作用を五つの動詞で整理しました。ここでは**血（けつ）**が、身体の各部と精神活動をどのように支えると説明されるかを学びます。\n\n血は現代医学の血液とも関係する語ですが、この講で扱うのは伝統理論の役割です。血液成分や検査項目の定義とは、説明する範囲が異なります。\n\n## 第1節：滋養・滋潤という役割\n\n**滋養（じよう）は各部を養って活動を支えること、滋潤（じじゅん）は潤いを与えること**です。WHOの伝統医学用語集では、血は脈中を巡る赤い液体で、身体を養い潤すものと記述されます。[^who-qiblood-blood-2022] 「筋や目を養う」は、養われる対象に注目した表現として読みます。『黄帝内経 素問』五蔵生成篇には、肝が血を受けて物を見ることができ、足が血を受けて歩くことができる、という記述があります。[^classic-somon-10-wucang] これは伝統的な説明であり、現代の視覚や歩行の生理機構を示すものではありません。\n\n血と津液には潤いという共通点があります。血では養う働きと合わせて、津液では性質・分布・巡りと合わせて学びます。次の[津液のレッスン](/curriculum/lecture-qiblood-3)で、同じ「潤す」を含む概念の違いを比べてください。\n\n## 第2節：血と精神活動の伝統的な関係\n\n伝統理論では、血は心神などの精神活動を支える基盤としても語られます。ここでは「身体の各部」と「精神活動」という、支える対象の広がりを押さえます。心と神の関係は、後の[臓腑論](/curriculum/lecture-zangfu-2)で詳しく学びます。\n\n例えば「目を養う」「心神を支える」という二枚の教材カードがあれば、前者は身体の各部、後者は精神活動との関係を述べています。前者は部位、後者は活動の種類に注目しています。不眠や不安の原因をこの用語だけで決めず、症状の評価とは分けて読みましょう。\n\n## 第3節：生成と病態は後の章で学ぶ\n\nこの講での問いは「血は何を支えるか」でした。血がどう生じ、他の概念とどう関わるかは、[生命機能論](/curriculum/lecture-lifedynamics-2)へ進んでから整理します。血虚・瘀血・血熱・血寒は、正常な役割との違いを[病機論](/curriculum/lecture-pathomechanism-5)で学ぶ用語です。**血虚は貧血、瘀血は血栓の同義語ではありません。**\n\n### 理解の確認\n\n血と津液は、ともに潤いに関わるのに、なぜ同じ概念として一つにまとめないのでしょうか。血の説明に含まれる対象を、身体の各部と精神活動の二つから挙げて説明してください。",
  "references": [
    {"id": "who-qiblood-blood-2022", "type": "guideline", "title": "WHO international standard terminologies on traditional Chinese medicine", "source": "World Health Organization", "year": 2022, "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=32", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "公式PDF検索索引 p.20–21（PDF32–33頁）#225、247の血・血主濡之を照合。伝統的な定義であり、検査値や精神症状の原因、治療効果の根拠ではありません。全編未照合。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "classic-somon-10-wucang",
      "type": "classic",
      "title": "『黄帝内経 素問』五蔵生成篇 第10",
      "source": "中国哲学書電子化計劃（四部叢刊初編本『重広補注黄帝内経素問』電子本文）",
      "url": "https://ctext.org/huangdi-neijing/wu-cang-sheng-cheng/zhs",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-25",
      "note": "電子本文で、肝が血を受けて視覚、足が血を受けて歩行に関わると述べる箇所を照合しました。伝統理論の原文であり、現代医学の生理機構や診断・治療効果を実証する資料ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-qiblood-3",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "qiblood",
  "seriesTitle": "気血水理論",
  "lectureNumber": 3,
  "lessonNumber": 3,
  "title": "気血津液論 レッスン3：津液の基本的な役割",
  "subtitle": "津と液の区分、潤いと正常な巡りを伝統用語として整理する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "津液、津と液、滋潤、正常な巡りと体液評価の違い",
    "canDo": "津と液の伝統的な区分を説明し、水分量の測定や治療指示と区別できる",
    "goals": [
      "津と液を性質と役割で比べる",
      "津液の正常な役割を、生じる・巡り潤す・変化して排泄されるという三つの点から説明できる",
      "伝統的な区分から飲水量や薬の変更を決めない"
    ]
  },
  "keyPoints": [
    "津液は血を除く正常な体内水液をまとめた伝統概念",
    "津と液の区分は、細胞内液・細胞外液などと一対一には対応しない",
    "生成・散布・排泄の臓腑連携は後の生命機能論で扱う"
  ],
  "summary": "津液の基本役割と、津・液の性質の違いを学びます。臓腑や三焦による巡りの詳細、湿・痰・飲などの病態は後の章で扱い、体液量の医学的評価や飲水の指示と分けます。",
  "contentMarkdown": "## 導入：津液を潤いの役割から学ぶ\n\n**津液（しんえき）**は、血を除く正常な体内の水液を総称する伝統概念で、身体の潤いを支えると考えます。[^who-tm-terminology-2007-body-fluids] 血のレッスンでは「何を養うか」を考えました。ここでは「どんな性質で、どこを潤し、どう巡るか」に注目します。\n\n## 第1節：津と液の区分\n\n| 用語 | 学習上の性質の整理 | 関連づける役割 |\n| :--- | :--- | :--- |\n| **津（しん）** | 比較的さらさらし、流動性が高い | 体表などの潤い（例） |\n| **液（えき）** | 比較的濃厚で、深部を潤す | 関節などの深部の潤い（例） |\n\nWHOの2022年用語集では津液は比較的薄い津と濃厚な液の総称です。[^who-tcm-terminology-2022] 『霊枢』決気では津を汗と、液を骨や関節の働き・皮膚の潤いとも結びつけています。[^qiblood3-lingshu-jueqi] 対比の軸は「流動性」と「潤す部位」です。「薄くよく動く」「比較的濃厚で深部に関わる」という説明から、どちらに重点があるかを読み取ります。体表・深部は役割を理解するための例で、所在を二つに限定するのではありません。津が細胞外液、液が細胞内液という定義ではありません。\n\n## 第2節：潤いと正常な巡り\n\n津液は、次の三つの段階で読むと関係を整理できます。\n\n1. **生じる**：飲食物に由来するものとして説明される。\n2. **巡り、潤す**：身体の各部へ行き渡り、潤いに関わる。\n3. **変化し、排泄される**：利用後の変化や、不要なものを外へ出す働きに関わる。\n\n例えば、教材の説明を「飲食に由来する」「各部を潤す」「排泄に関わる」の三枚のカードに分けると、生成・輸布・排泄の順に並びます。潤すという役割だけを覚えるより、入り口から出口までを考えられます。\n\n関連する臓腑は次の臓腑論で学び、[飲食と呼吸](/curriculum/lecture-lifedynamics-3)と[三焦](/curriculum/lecture-lifedynamics-5)で連携を確かめます。この段階では三つの働きを自分の言葉で説明できれば十分です。\n\n## 第3節：水分量の評価と分ける\n\n口の乾きやむくみの訴えを記録する際は、部位、始まった時期、時間による変化を具体化します。津と液の区分は伝統的な性質の対比で、体液量や電解質の状態の測定とは役割が違います。本人の感覚を記録しただけでは、津液の状態や体液量は判断できません。\n\n湿・痰・飲・水滞などの失調は[病機論](/curriculum/lecture-pathomechanism-4)で比較します。水分摂取量や、利尿薬などの使い方を、この教材を根拠に自己判断で変えないでください。\n\n### 理解の確認\n\n「津と液」の表は性質と部位、「生成・輸布・排泄」の整理は過程に注目しています。この二つを混ぜずに、津液について性質を一つ、過程を一つ説明してください。",
  "references": [
    {"id": "qiblood3-lingshu-jueqi", "type": "classic", "title": "『黄帝内経 霊枢』決気", "source": "中国哲学書電子化計劃", "url": "https://ctext.org/huangdi-neijing/jue-qi/zh", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "第1節の原典検索索引で、津と汗、液と骨・関節の働き、皮膚の潤いとの記述を照合。現代生理の機序や診断・治療効果を実証する資料ではありません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=32",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-25",
      "note": "p.20（PDF 32ページ）#226の公式PDF検索索引で、津液が比較的薄い津と比較的濃厚な液の総称であることを照合。現代の体液区分との同一性や治療効果を示す資料ではありません。"
    },
    {
      "id": "who-tm-terminology-2007-body-fluids",
      "type": "guideline",
      "title": "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
      "source": "World Health Organization",
      "year": 2007,
      "isbn": "9789290612487",
      "url": "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=31",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-25",
      "note": "p.21（PDF 31ページ）#1.2.46〜48の公式PDF検索索引で津・液・津液の定義を照合。血を除く正常な水液の総称であり、体表や関節は役割の例です。現代医学の解剖・生理との同一性を示す資料ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-qiblood-4",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "qiblood",
  "seriesTitle": "気血水理論",
  "lectureNumber": 3,
  "lessonNumber": 4,
  "title": "気血津液論 レッスン4：気・血・津液の正常な関係",
  "subtitle": "役割の重なりと相互関係を、伝統的な説明モデルとして理解する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "気為血之帥、血為気之母、気と津液の関係、津血同源",
    "canDo": "三つの正常な関係を説明し、比喩と医学的な機序の証明を区別できる",
    "goals": [
      "気と血の役割を相互に関係づけて説明する",
      "気の働きと津液の生成・巡り・排泄の関係、血と津液の由来や潤いの関係を説明できる",
      "伝統用語から病気や治療効果を確定しない"
    ]
  },
  "keyPoints": [
    "気為血之帥・血為気之母は、気と血の正常な関係を表す伝統用語",
    "気と津液の巡り、血と津液の由来の関係も伝統モデルとして学ぶ",
    "関係図の矢印は、血流・神経活動や病気の因果を測定した結果ではない"
  ],
  "summary": "気・血・津液の基本役割をつなぎ、正常な関係を表す伝統用語を学びます。図や比喩による説明と、医学的な機序・病気の原因・介入の効果を確認する研究を区別します。",
  "contentMarkdown": "## 導入：基本役割を関係づける\n\nここまでに、気・血・津液それぞれの役割を学びました。このレッスンでは、二つずつを組にして、どちらからどちらへの関係を説明しているかを読みます。\n\n## 第1節：気と血の関係\n\n**気為血之帥（きはけつのすい）**は、気が血の巡りを導くという関係、**血為気之母（けつはきのぼ）**は、血が気を養い支えるという関係です。WHOの伝統医学用語集では、前者は血の生成・巡り・保持に関わる気の働きをまとめた語で、後者は血が気を生み、運ぶという説明も含みます。[^who-tcm-terminology-2022]\n\n二つの語は、同じ文の言い換えではありません。主語を気にすると「導く」、主語を血にすると「支える」と、関係の向きと役割が変わります。「帥は導く側、母は支える側」と読んでみましょう。\n\n:::diagram qiblood-triangle\n\n図では一度に一組を選び、矢印の出発点と、その関係を表す動詞を確認します。矢印は伝統理論の関係を示し、血栓の発生など医学的な病態の進行順序を示すものではありません。\n\n## 第2節：気と津液・血と津液の関係\n\n| 組み合わせ | 注目する関係 | 前のレッスンとのつながり |\n| :--- | :--- | :--- |\n| **気と津液** | 気の働きと、津液の生成・巡り・排泄を関連づける | 気の作用と津液の三段階を結ぶ |\n| **血と津液** | ともに飲食に由来し、滋養・滋潤に関わる | 血と津液の共通点を整理する |\n\n**津血同源（しんけつどうげん）**は、血と津液の由来や関係を説明する伝統用語です。WHOの用語集では、飲食に由来することに加え、伝統理論上は血と津液が互いの生成に関わると説明しています。[^who-tcm-terminology-2022] 現代医学での血液・体液の成分や変換を示したものではありません。「同源」の問いは、どこに由来すると説明するかです。「帥」「母」の問いは、相手をどう支えるかです。関係を示す語ごとに、答える問いを変えてください。\n\n## 第3節：関係の説明と医学的な機序を分ける\n\n文章の種類を見分ける練習をしましょう。\n\n1. **用語・モデルの説明**：「気は血の巡りを導く」。伝統理論の中での関係を述べる文です。\n2. **学習上の比喩**：「帥を指揮する役に見立てる」。関係を覚えるために別の場面を借りています。\n3. **測定や研究の結果**：「ある条件で血流量を測り、比較群と比べた」。対象・方法・結果を確かめる文です。\n\n最初の二つは、この講の用語を理解するための説明です。三つ目の文を評価するときは、研究で実際に何を測ったのかを読みます。資料の役割は[概論の資料の読み方](/curriculum/lecture-intro-3)で復習できます。\n\n### 理解の確認\n\n「気が血を導く」「血が気を支える」「血と津液は由来が共通する」を、それぞれ帥・母・同源のどの語と対応づけられますか。主語と関係の向きも添えて答えてください。",
  "references": [
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=34",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28",
      "note": "WHO公式PDFの検索索引でp.22（PDF34頁）、WGM2番号250–260を照合。気為血之帥、血為気之母、気と津液の関係、津血同源の定義を確認しました。PDF全文と原典の訳文は未照合です。伝統用語の標準化は生理学的実体や治療効果の証明ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-qiblood-5",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "seriesId": "qiblood",
  "seriesTitle": "気血水理論",
  "lectureNumber": 3,
  "lessonNumber": 5,
  "title": "気血津液論 レッスン5：基本用語を使う一判断演習",
  "subtitle": "一つの短い架空例で、観察・用語による説明・保留する判断を分ける",
  "duration": "10分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "基本役割と正常な関係の復習、架空例の情報整理、臓腑論への接続",
    "canDo": "架空例の活動と温かさの報告を気の役割で説明し、その根拠と、まだ判断できないことを挙げられる",
    "goals": [
      "観察事実と伝統的な役割の説明を分ける",
      "症状・証・治法を決めずに一つの判断と根拠を示す",
      "臓腑の基本役割を学ぶ次章への目的を説明する"
    ]
  },
  "keyPoints": [
    "演習は基本用語の理解を確かめる架空例で、実際の症例や治療成績ではない",
    "用語を関連づけられても、気血津液の状態や病名を判定したことにはならない",
    "次章では、既習の働きに関連づけられる臓腑の名称と役割を学ぶ"
  ],
  "summary": "気・血・津液の基本役割を、一つの短い架空例で整理します。説明の根拠と保留する判断を確認し、診断・治療の選択を求めず、次の臓腑論へつなぎます。",
  "contentMarkdown": "## 導入：一つの判断を丁寧に説明する\n\n章の最後に、名前を思い出すだけでなく、似た役割を区別できるかを確かめます。短い架空例と教材カードを使い、気の五作用、血の役割、津液の性質、二者の関係を行き来してみましょう。\n\n## 第1節：架空例の情報を三つに分ける\n\n> 架空例：Aさんは普段どおりに散歩をし、「今日は身体を動かして少し温かく感じた」と話しました。体温の測定値や病気の情報は書かれていません。\n\n| 整理する項目 | この例で書けること |\n| :--- | :--- |\n| **観察・記載された事実** | 散歩をしたこと、本人が温かく感じたと述べたこと |\n| **用語による説明** | 活動を進める役割は推動、温める役割は温煦 |\n| **保留する判断** | 体温の実測値、気血津液の状態、病気の有無 |\n\n同じ短い文でも、「動かす」と「温める」では説明する作用が違います。用語を選ぶときは、どの言葉を手掛かりに選んだのかも示します。\n\n## 第2節：一つの判断とその根拠\n\n次の教材カードを、役割の違いが分かるように組み合わせてください。\n\n- カードA：身体を外界の影響から守る。\n- カードB：血や汗などを保ち、漏れを防ぐ。\n- カードC：各部を養う。\n- カードD：比較的さらさらして、体表などを潤す。\n\n**解答例：**Aは気の防御、Bは気の固摂、Cは血の滋養、Dは津です。AとBは「防ぐ」という言葉が似ていますが、外からの影響と内にあるものの保持という違いがあります。血も滋潤に関わりますが、Dでは比較的さらさらした体内水液という性質が津を選ぶ手掛かりです。[^who-tcm-terminology-2022]\n\nさらに、「血が気を生み載せる」は血為気之母、「気が血の生成・巡り・保持を支える」は気為血之帥でした。この二つを逆に覚えていないか、主語を指で追って確認しましょう。\n\n## 第3節：次章「臓腑論」への接続\n\nこの章では、役割を表す動詞と、関係の向きを使って概念を整理しました。次の[臓腑論](/curriculum/lecture-zangfu-1)では、これらと関連づけられる五臓・六腑の名称と基本的な働きを学びます。\n\n順番は**臓腑の基本 → 生命機能の連携 → 五行による整理 → 経絡の基礎**です。ここで混同した用語があれば、すべてを読み返す代わりに、その組だけ比較してください。 [防御と固摂](/curriculum/lecture-qiblood-1)・[血の滋養と滋潤](/curriculum/lecture-qiblood-2)・[津と液](/curriculum/lecture-qiblood-3)・[帥と母](/curriculum/lecture-qiblood-4)\n\n### 振り返り\n\n「防御と固摂」「血の滋養と津の性質」「津と液」「帥と母」から一組を選び、違いが伝わる二つの短い文を書いてください。これができれば、次の章で役割を結びつける準備ができています。",
  "references": [
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=33",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28",
      "note": "WHO公式PDFの検索索引でp.20–22（PDF32–34頁）、WGM2番号225–226・246–249・250–255・258を照合。血の滋養・滋潤、津液の性質、温める働き、血や津液の保持、気血の関係を確認しました。五作用の分類全体の原典照合・PDF全文は未確認です。伝統用語の標準化は生理学的実体や治療効果の証明ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ]
},
      {
  "id": "lecture-lifedynamics-1",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "lectureNumber": 5,
  "seriesId": "lifedynamics",
  "lessonNumber": 1,
  "title": "生命活動を全体として捉える",
  "subtitle": "陰陽・気血津液・臓腑の基本をつなぐ、正常な働きの概観",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "既習の基本用語と正常な連携、営衛・三焦・昇降出入の学習範囲",
    "canDo": "気血津液の役割、営衛の分担、三焦の領域、昇降出入の方向を、異なる説明の視点として区別する",
    "goals": [
      "陰陽は性質の比較、気血津液は基本役割、臓腑は名称と役割を説明するという既習の違いを示せる",
      "気血津液・営衛・三焦・昇降出入が、それぞれ何の役割・分担・領域・方向を説明するかを示せる",
      "五行は関係の整理、病機は失調の説明として後の章で学ぶことを示す"
    ]
  },
  "keyPoints": [
    "前提は陰陽・気血津液・臓腑で、五行による整理は次章で扱う",
    "生命機能論では正常な連携を伝統的な説明モデルとして学ぶ",
    "営衛は分担、三焦は領域、昇降出入は方向という視点を整理する"
  ],
  "nationalExamPoints": [
    "既習の気・血・津液の基本役割と、正常な連携の説明を区別する",
    "営衛は分担、三焦は領域、昇降出入は方向という学習の視点を整理する",
    "伝統的な役割の説明と、現代生理学の測定対象や症状の原因の評価を区別する"
  ],
  "integrativeMedicine": {
    "focus": "働き・滋養・潤いと、生理学の測定対象の違い",
    "explanation": "気・血・津液は伝統的な役割を整理する概念です。ATP、神経伝達、循環血液量、細胞外液などは現代生理学の異なる測定対象であり、それぞれを気・血・津液と一対一に対応させることはできません。働き・滋養・潤いという比較は学習上の視点で、医学的な同一性や症状の原因を示すものではありません。"
  },
  "summary": "陰陽・気血津液・臓腑の基本役割を振り返り、正常な働きの連携を学ぶ目的を確認します。営衛は営養と防衛、三焦は全身の働きや通路、昇降出入は動きの方向に着目する説明として学びます。五行と病機への応用は後の章で扱います。",
  "references": [
    {
      "id": "life-1-who-qi-movement-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=32",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-30",
      "note": "WHO標準用語集の索引本文 p.20（PDF32、WGM2番号225–226・230–231）、p.21（PDF33、番号237・240・245）の定義範囲を確認。古典の逐語照合、現代生理学との同一性、治療効果の検証ではありません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
    }
  ],
  "contentMarkdown": "## 導入：生命機能論とは何か？\n\nここまで、陰陽の性質の比較、気・血・津液の基本役割、臓腑の名称と役割を学びました。この章では、それらの正常な連携を伝統的な説明モデルとして整理します。五行論はまだ学んでいないので、この章の前提にはしません。\n\n## 第1節：既習の基本と正常な連携\n\n- **陰陽論**：何を基準に、どの性質を比べるか。\n- **気血津液論**：働き・滋養・潤いをどう説明するか。\n- **臓腑論**：どの名称に、どの役割を関連づけるか。\n- **生命機能論（本章）**：生成・巡り・排泄などの連携をどう整理するか。\n\nこれらは学習する視点の違いです。気を測定された燃料、臓腑の関係を解剖学的な回路として同一視しません。\n\n## 第2節：四つの概念と、それが答える問い\n\n気血津液、営気・衛気、三焦、昇降出入は、同じ身体について異なる視点から説明する用語です。次の表で、**それぞれが何を説明するか**を比べます。\n\n| 概念 | 答える問い | 学習上の役割 |\n| :--- | :--- | :--- |\n| **気血津液** | **何が働き、何が養い、何が潤すのか？** | 働き・滋養・潤いの伝統的な説明を整理する |\n| **営気・衛気** | **栄養と防御をどう分担するのか？** | 営気は内を養い、衛気は外を守る役割として比べる |\n| **三焦** | **どの領域で働き、どう連携するのか？** | 上・中・下という領域の説明を整理する |\n| **昇降出入** | **どちらへ動き、どう出入りするのか？** | 気機（気の動き）の四つの基本形式を比べる |\n\nWHOの2022年版用語集では、気機（きき）を気の動き、昇降出入をその四つの基本形式としています。気化（きか）は、気の動きに伴うさまざまな変化を指す広い用語です。[^life-1-who-qi-movement-2022] 方向を説明する気機と、変化を説明する気化を区別して読みます。これは伝統理論の用語整理で、臓腑の実測された移動経路や代謝反応を意味しません。\n\n---\n\n## 第3節：隣接する章との役割分担\n\n基本用語を学んだ後、この章では営衛・三焦・昇降出入などの正常な説明を整理します。次章の五行論では、既習の臓腑と関係を木火土金水の配当で振り返ります。\n\n経絡・経穴の基礎を学んだ後、病機論で失調の用語、診断論で情報と仮説、治療戦略論で対応の考え方を学びます。ここでは証や経穴の選択を先取りしません。\n\n---\n\n## 📘 詳しく学ぶ：伝統用語と古典の説明範囲\n\n昇降出入などの語は、伝統理論で生命の働きや連携を説明するために用いられます。古典がこれらを重視したことと、現代生理学の機序が古典によって実証されたことは別です。この講義では古典の底本・原文・訳文の逐語照合は未完了なので、確定した原典引用としては掲載しません。\n\n## ⚠️ 判断の注意点：役割の説明を原因の確定へ広げない\n\n臓腑の役割を関連づけて学ぶことは、消化や呼吸の医学的な機序を証明したことではありません。「脾の運化」「肺の粛降」などの用語は、現代解剖学の同名臓器や神経・代謝の測定値と一対一には対応しません。\n\n複数の働きを関係づけるモデルを学んでも、特定の所見の原因、病気の有無、必要な介入の効果は別の根拠で確認する必要があります。\n\n## 🔬 研究との接点：比較の比喩と研究結果を分ける\n\n「動的平衡」「システム」「ネットワーク」などの言葉で伝統理論と現代の考え方を比較することがあります。この比較は学習の補助となる比喩です。古典の説明が現代のシステム生物学そのもの、あるいはその機序の先行した証明であるとは扱いません。\n\n研究を読むときは、対象・測定・介入・比較条件を確認し、その結果を伝統概念全体の証明へ広げないようにしましょう。WHOの用語資料は標準化の目的、NCCIHは介入ごとの研究と安全性を確認した範囲の資料です。",
  "seriesTitle": "第5章 生命機能論"
},
      {
        id: "lecture-lifedynamics-2",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 2,
        title: "精・気・血・津液・神の関係",
        subtitle: "生命を支える物質・機能・精神活動の関係、先天と後天",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "精・気・血・津液・神の伝統的な関係、先天と後天の精、五神の配当",
  "canDo": "精・気・神の関係を伝統的な説明として述べ、現代の物質や精神疾患の評価と区別できる",
  "goals": [
    "先天の精と後天の精を、生来の要素と飲食による養いの説明として区別する",
    "精・気・神の関係を、働きを支え合う伝統的なモデルとして説明する",
    "心の神・肝の魂・脾の意・肺の魄・腎の志を対応させ、配当と臓器・神経機能や治療効果の測定を区別する"
  ]
},
        keyPoints: [
  "精・気・神は、伝統理論で生命の基盤・活動・精神を関係づける用語",
  "先天と後天の区分を、DNAや測定された残量に置き換えない",
  "精血同源・津血同源は伝統的な関係で、体液の濃度や造血工程の定義ではない",
  "心の神・肝の魂・脾の意・肺の魄・腎の志を配当として整理する",
  "不眠や不安の原因・治療はこの関係図だけでは決まらない"
],
          nationalExamPoints: [
          "気の生成源：先天の気（腎の精気）＋ 後天の気（脾胃の水穀の精気 ＋ 肺の清気）",
          "宗気（胸中・気海に集まり、呼吸と心拍・発声を司る）の出題定義",
          "衛気（脈外を運行し、腠理を開閉して体温調節・外邪防衛を行う）の性質"
],
          integrativeMedicine: {
          "focus": "伝統的な精・気・神と、遺伝子発現の調節",
    "explanation": "精・気・神は成長・活動・精神の関係を説明する伝統用語です。エピジェネティクスはDNA配列を変えずに遺伝子の働きが調節される仕組みで、DNAメチル化やヒストン修飾などを研究します。「先天の精」と遺伝情報を同一視せず、飲食・呼吸から精や宗気が生成されるという伝統説明も、消化・ガス交換の測定結果とは区別します。本文に各参照資料と説明範囲を示します。"
},
        summary: "精・気・血・津液・神の支え合いを伝統理論の中で整理します。先天・後天の精と五神の配当を学び、遺伝情報・脳機能・精神疾患の原因と同一視しません。",
        references: [
  {
    "id": "life-2-who-essence-relations-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=32",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "WHO標準用語集の公式PDFの索引本文 p.19–20（PDF31–32、WGM2番号223–229）と p.22（PDF34、番号260–261）で、精・気・血・津液、先天・後天の精、津血同源・精血同源の定義を確認。古典の逐語照合、現代生理学との同一性、診断精度・治療効果の確認ではありません。"
  },
  {
    "id": "classic-lingshu-benshen-life2",
    "type": "classic",
    "title": "黄帝内経 霊枢 本神第八",
    "source": "識典古籍『新刊黄帝内経霊枢』",
    "url": "https://www.shidianguji.com/zh/book/SDZJ0097/chapter/1k2krlmouorob",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公開検索索引の原文で精・神・魂・魄の記述と肝・脾などの配当を確認し、中国哲学書電子化計劃の索引と照合。底本・異本・訳文全体の精査は未完了です。精神機能の局在や診断精度・治療効果の根拠ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：物質から精神までを貫く生命スペクトラム\n\n精・気・神を、身体の基盤・活動・精神を関連づける伝統用語として学びます。それぞれの役割を比較し、上下の階層や測定された物理量とは区別します。\n\n伝統理論では、身体と精神の関係を**精・気・血・津液・神**の五つの用語で説明します。ここでは、それぞれの役割と支え合う関係を整理します。\n\nまず精・気・神の役割を確認し、次に血・津液との関係、最後に五神の配当を学びます。気・血・津液の基本役割が曖昧な場合は、[気血津液論の概観](/curriculum/lecture-qiblood-1)を先に復習できます。\n\n---\n\n## 第1節：精・気・神の三宝と、それぞれの役割\n\n古典において、生命を構成する最も尊い三つの宝を「精（せい）・気（き）・神（しん）」と呼びます。\n\n### 1. 精（せい）：成長・発育・生殖の基盤を説明する伝統概念\n- **先天の精**: 親から受け継いだものとして説明され、成長・発育・生殖に関連づける伝統概念。DNAや測定された固定の残量ではない。\n- **後天の精**: 生まれた後の臓腑の気化を通じて得られる養いに関する伝統概念。飲食はその材料として学ぶが、消耗速度を測定した説明ではない。[^life-2-who-essence-relations-2022]\n\n### 2. 気（き）：生命活動を支える伝統概念\n精と気の関係は、基盤が活動を支えるという伝統的な説明です。気化という用語を、物質がATPへ変わる測定された反応式とは扱いません。\n\n### 3. 神（しん）：意識・精神・統括知性\n伝統理論では、意識や精神活動を「神」と呼び、精・気・五臓との関係を説明します。ここでいう心は解剖学的な心臓そのものではなく、精神活動を心臓が制御する生理学的な説明には置き換えません。\n\n> **伝統的な関係の整理**：精・気・神を支え合う関係として読む。一方向の必然的な悪化段階や精神疾患の発症式にはしない。\n\n---\n\n## 第2節：血・津液との物質的ネットワーク\n\n血と津液（しんえき）は、養い・潤す働きを説明する伝統用語です。精・気・神との支え合いを学びます。\n\n- **精血同源（せいけつどうげん）**:\n  WHOの用語集では、精気と血はいずれも飲食の精微に由来し、互いを生じるとする伝統的な関係です。精と血が体内で直接変換される生化学反応を示したものではありません。\n- **津血同源（しんけつどうげん）**:\n  血と津液も飲食の精微に由来し、互いを生じるとする伝統的な関係です。血漿の成分や造血の工程を定義する言葉ではありません。[^life-2-who-essence-relations-2022]\n\nこの関係を、精・血・津液が濃度の異なる同じ体液で、直接交換されるという意味にはしません。\n\n---\n\n## 第3節：五臓に宿る精神の知性（五神）\n\n五神（ごしん）は精神活動と五臓を対応させる伝統的な配当です。『霊枢』本神篇では、五臓の名称と、各々が蔵するとされるもの・関係する精神の名称を結びつけています。[^classic-lingshu-benshen-life2]\n\n| 臓 | 蔵すると記されるもの | 五神の配当 |\n| :--- | :--- | :--- |\n| 心 | 脈 | 神（しん） |\n| 肝 | 血 | 魂（こん） |\n| 脾 | 営 | 意（い） |\n| 肺 | 気 | 魄（はく） |\n| 腎 | 精 | 志（し） |\n\n五神の配当は、精神活動と五臓を関係づける伝統的な説明です。表の連想から、集中力の原因や精神疾患の病名、治療効果を決めることはできません。\n\n---\n\n## 📘 詳しく学ぶ：『霊枢』本神篇で精・神・魂・魄を読む\n\n本神篇には、生命の由来を精と呼び、二つの精が交わることを神に関連づけ、魂・魄をそれぞれ神や精との関係で説明する記述があります。ここでは原文の要旨として読みます。受精卵・遺伝プログラム・認知発達の順序を実証した記述ではありません。原典の底本・異本・訳文全体の精査は未完了です。\n\n---\n\n## ⚠️ 判断の注意点：生来の要素から将来を決めない\n\n先天・後天の精を学んでも、生来の要素から本人の将来や寿命を固定しません。疲れという一語から精の残量を推定したり、食事で消耗を何割防げると判断したりもしません。\n\n生活の記録、短期の変化、長い経過を分け、伝統的な説明候補と必要な医学的評価を区別します。\n\n---\n\n## 🔬 現代医学との比較：エピジェネティクスの定義\n\nエピジェネティクスは、DNA配列を変えずに遺伝子の働きが調節される仕組みを研究する分野です。代表例はDNAメチル化やヒストン修飾で、細胞・組織ごとに遺伝子発現の状態が異なります。「先天性遺伝子発現」という意味ではなく、伝統医学の「先天の精」「後天の精」を測定する方法でもありません。\n\n[NIH MedlinePlus Genetics：エピジェネティクスの定義](https://medlineplus.gov/genetics/understanding/howgeneswork/epigenome/)を参照してください。伝統理論の精・気・神は役割を関係づける分類であり、この遺伝子制御の機序と一対一に対応することは示されていません。\n\n---"
      },
      {
        id: "lecture-lifedynamics-3",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 3,
        title: "飲食と呼吸から生命を支える",
        subtitle: "飲食物の受納・腐熟・運化、呼吸との関係",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "飲食物の受納・腐熟・運化、肺の呼吸、宗気の生成と役割の伝統的な説明",
  "canDo": "胃・脾・肺の役割と宗気の関係を述べ、ATPの産生や病名の判断と区別できる",
  "goals": [
    "胃が受け入れ変化させる受納・腐熟と、脾の運化・昇清を、それぞれの役割から説明できる",
    "肺の呼吸と清気・濁気の説明を伝統用語として読む",
    "水穀の精微と清気から宗気を説明するモデルを学び、代謝反応の測定と区別する"
  ]
},
        keyPoints: [
  "胃の受納・腐熟、脾の運化・昇清を異なる役割として整理する",
  "清気と水穀の精微から宗気を説明するのは伝統的な生成モデル",
  "宗気は胸中・呼吸・血行との関係で学ぶ用語",
  "宗気をATPやミトコンドリアの反応の別名にしない",
  "息切れや食欲の変化の原因・治療は、用語の関係だけで決めない"
],
        summary: "飲食と呼吸を胃・脾・肺の役割から関係づけ、宗気の伝統的な説明を読みます。用語のモデルと現代の代謝反応、症状の医学的な原因を区別します。",
        references: [
  {
    "id": "life-3-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=33",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDFの索引本文 p.9（PDF21、WGM2番号92–93）、p.11（PDF23、番号116・118）、p.17（PDF29、番号191–194）、p.21（PDF33、番号236）で肺主気・司呼吸、脾主運化・昇清、胃主受納・腐熟・通降・降濁、宗気の用語定義を確認。現代生理学との同一性、診断精度・治療効果の確認ではありません。"
  },
  {
    "id": "life-3-classic-lingshu-xieke",
    "type": "book",
    "title": "黄帝内経霊枢・邪客第七十一（原文）",
    "source": "四部叢刊本・識典古籍",
    "url": "https://www.shidianguji.com/zh/book/SBCK073/chapter/SBCK073_83",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原文の宗気が胸中に集まり心脈・呼吸に関わる記述と、営気・津液・血の記述を参照。現代の生理学的実体や治療効果を示すものではありません。"
  },
  {
    "id": "life-3-classic-suwen-wucang",
    "type": "book",
    "title": "黄帝内経素問・五藏生成篇第十（原文）",
    "source": "識典古籍・素問集注",
    "url": "https://www.shidianguji.com/zh/book/YCM294300300/chapter/1mgp00vljwj6s",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "五藏生成篇の血と心・気と肺などの対応を原文の検索索引と歴史的版本（国立中央図書館所蔵PDF52ページ）で照合。栄養の時間的順序を列挙した引用ではないことを確認。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：飲食と呼吸を関係づける\n\n飲食と呼吸を別々に暗記するだけでなく、脾胃と肺の役割を関連づけて学びます。「地の気」と「天の気」は伝統的な説明の言葉です。\n\nこの講では、飲食を受け入れ変化させる**脾胃（ひい）**と、呼吸に関わる**肺（はい）**を対比します。どの用語がどの役割を表すかを、節ごとに確認します。\n\n水穀の精微と自然の清気を関係づける宗気の説明までを学びます。伝統的な生成モデルと、実際の吸収・代謝を測定した経路は区別します。\n\n---\n\n## 第1節：脾胃による飲食物の受納・運化\n\n飲食物は、東洋医学では「水穀（すいこく）」と呼ばれます。水穀から身体を養うものを得る働きは、胃と脾が担うという伝統的な説明です。\n\n1. **胃の受納（じゅのう）と腐熟（ふじゅく）**:\n   - 口から入った飲食物を一時的に受け入れる（受納）。\n   - 飲食物を変化させる働きとして腐熟を説明する。胃液や発酵反応そのものの定義ではない。\n   - 胃の気が滞らず下向きに働くことを通降（つうこう）といい、消化途中の飲食物を小腸へ送り、不要物の排出に関わる働きを降濁（こうだく）と説明する。\n2. **脾の運化（うんか）と昇清（しょうせい）**:\n   - 飲食物や津液を変化させ、飲食由来の養い（水穀の精微）を全身へ配ることを運化と説明する。\n   - 飲食由来の養いを心・肺へ上向きに配る働きを昇清と説明する。\n   - WHOの用語集では、昇清には臓器の位置を保つという伝統的な説明も含まれる。[^life-3-who-terminology-scope-2022]\n\n**「胃の降濁」と「脾の昇清」の対比**で、下へ送る役割と上へ養いを配る役割を整理します。ここでいう脾胃は伝統理論の臓腑であり、小腸の栄養吸収や実際の脾臓の機能を説明するものではありません。\n\n---\n\n## 第2節：肺の司呼吸と主気\n\n伝統理論では、肺は呼吸を通じて「自然の清気」を取り込む働きを担うと説明されます。\n\n1. **司呼吸（しこきゅう）**:\n   呼吸で取り込む「自然の清気（せいき）」と、外へ出す「濁気（だっき）」を区別する伝統的な説明です。酸素や二酸化炭素の定義ではありません。\n2. **主気（しゅき）**:\n   肺は全身の気に関わると説明されます。清気と飲食由来の気は、胸中で合わさるとされます。[^life-3-who-terminology-scope-2022]\n\n---\n\n## 第3節：宗気（そうき）の生成と働き\n\n伝統理論では、脾胃からの「水穀の精微」と、肺が取り込む「自然の清気」が胸中で合わさり、**「宗気（そうき）」**が生じると説明します。\n\n- **宗気の二大役割**:\n  1. **呼吸の推進**: 胸中からのどに通じ、呼吸に関わるとされる。呼吸の深さやリズムを宗気から測定するという意味ではない。\n  2. **血行の駆動**: 心・血脈の働きを支えるという伝統的な説明。[^life-3-classic-lingshu-xieke]心の用語を、そのまま心臓の刺激伝導やポンプ作用の定義にしない。\n\n宗気は伝統理論で胸中・呼吸・血行に関連づける用語です。鼓動や呼吸を観察したことから、宗気の量を測定したり、医学的な原因を確定したりはできません。\n\n---\n\n## 📘 詳しく学ぶ：『霊枢』邪客篇の宗気と営気\n\n『黄帝内経霊枢』邪客篇には、宗気が胸中に集まり、のどを通り、心脈と呼吸に関わるという説明があります。また営気については、津液が脈に注ぎ、血に化して全身を養うと記されています。[^life-3-classic-lingshu-xieke]\n\nここで読んでいるのは、宗気と営気の役割を分けた伝統的な説明です。『素問』五臓生成篇の血と心・気と肺などの対応も、取り込んだ栄養が巡る時間的な順序を列挙した記述ではありません。[^life-3-classic-suwen-wucang]いずれの説明も実際の造血過程や血液量の測定と同一視しません。\n\n---\n\n## ⚠️ 判断の注意点：役割の関連と症状の原因を分ける\n\n飲食と呼吸を関係づけて学ぶことと、息切れや食欲の変化の原因を決めることは違います。宗気の説明だけで「胃腸が原因」「呼吸法だけでは治らない」と判断せず、経過・他の症状・医学的な評価を確認します。\n\nここでは胃・脾・肺の役割を比べます。呼吸や食事への具体的な指導、薬や治療の選択は、対象者の状態と根拠を別に確認する課題です。\n\n---\n\n## 🔬 現代医学との比較：消化・吸収とガス交換\n\n現代生理学では、食物は消化管で分解され、小腸が栄養素の多くを吸収します。吸収された栄養素は血液などを介して各組織へ運ばれます。一方、肺胞と毛細血管の間では酸素と二酸化炭素が交換されます。これらは消化管・肺・循環系が担う異なる過程です。\n\n[NIH NIDDK：消化器の働き](https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works)、[NIH NHLBI：呼吸とガス交換](https://www.nhlbi.nih.gov/health/lungs/breathing-benefits)。伝統理論の脾胃・清気・宗気は役割を関連づける分類です。宗気が胸中で生成されるという説明を、胸の中で栄養素と酸素が新しい物質へ結合する反応としては扱いません。\n\n---"
      },
      {
        id: "lecture-lifedynamics-4",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 4,
        title: "営気と衛気の役割",
        subtitle: "栄養・防御・温煦・体表の調節、営衛の違い",
        duration: "22分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "営気と衛気の役割、脈中と脈外という伝統的な説明、営衛協調",
  "canDo": "営気と衛気の役割を対比し、運行の説明と睡眠・免疫の医学的な機序を区別できる",
  "goals": [
    "営気を脈中・滋養に関連づけて説明する",
    "衛気を脈外・防御・温煦・腠理の調節に関連づけて説明する",
    "営衛協調と日夜の運行を伝統的なモデルとして読み、周数の実測や免疫検査と区別する"
  ]
},
        keyPoints: [
  "営気は脈中・滋養、衛気は脈外・防御に着目する伝統用語",
  "脈中・脈外を血管内外の測定結果と一対一に扱わない",
  "衛気の防御・温煦・司開闔は、伝統理論での役割の分類",
  "営衛の周数の記述は古典的なモデルで、実測された循環回数ではない",
  "発汗・寒気・睡眠の訴えから特定の証や処方を確定しない"
],
        summary: "内を養う営気と外を守る衛気を、脈中・脈外と役割で比べます。営衛協調や日夜の運行を、免疫・睡眠の実測された仕組みとは区別して学びます。",
        references: [
  {
    "id": "life-4-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=33",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "p.21（PDF 33ページ目）のWGM2番号237・239・240・241で、営気・衛気の飲食に由来するという説明、脈中・脈外、陰陽の属性を確認。周数や古典原文の根拠は別資料に示し、現代生理学との同一性、診断精度、治療効果の根拠には用いません。"
  },
  {
    "id": "life-4-lingshu-yingwei",
    "type": "book",
    "title": "黄帝内経霊枢 営衛生会第十八",
    "source": "四部叢刊本 黄帝素問霊枢経（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/SBCK073/chapter/SBCK073_24",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "営の脈中・衛の脈外、清濁の対比、中焦と血の生成、営の五十、衛の陰陽各二十五という記述を確認。清濁は現代の物質の純度ではありません。現代の循環回数や睡眠の機序を示す資料ではありません。"
  },
  {
    "id": "life-4-lingshu-bencang",
    "type": "book",
    "title": "黄帝内経霊枢 本蔵第四十七",
    "source": "四部叢刊本 黄帝素問霊枢経（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/SBCK073/chapter/SBCK073_56",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "衛気の分肉を温め、皮膚・腠理を養い、開閉を司るという記述を確認。現代の体温調節・免疫の実証ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：内を養う「営」と、外を守る「衛」\n\n営気は内を養う役割、衛気は外を守る役割に着目する伝統用語です。同じ「気」という言葉でも、説明する役割と運行の場を分けて学びます。\n\n**営気（えいき）**と**衛気（えき）**の役割は、互いに支え合う関係として説明されます。まずそれぞれを確認し、第3節の表で共通点と違いを比較します。\n\n本レッスンでは、脈中・脈外という運行の説明、営気・衛気の作用、営衛協調を学びます。\n\n---\n\n## 第1節：営気（えいき）― 脈中を巡り、身体を養う働き\n\n営気は、「営（いとなみ・養う）」の文字が示す通り、身体の内側を養う働きを表す伝統的な概念です。\n\n- **由来**: 飲食（水穀）から得られる精微に由来し、伝統理論では中焦に関連づける。[^life-4-lingshu-yingwei]\n- **走行空間**: **脈中（みゃくちゅう）**。伝統的な経脈の「内側」と説明される。血管内を測定した物質の経路とは区別する。\n- **陰陽の属性**: 脈中を巡り、柔らかな性質を持つとされ、衛気との対比では**「陰（いん）」**に属する。\n- **主要な作用**:\n  1. **身体の滋養**: 臓腑や組織を養うという伝統的な役割を説明する。\n  2. **血の生成との関係（化生血液）**: 営気と血の生成の関係を説明する。赤血球などの形成過程の定義ではない。[^life-4-lingshu-yingwei]\n\n---\n\n## 第2節：衛気（えき） ― 脈外を巡り、身体を守る働き\n\n衛気は、伝統理論で身体を守る役割を担う気です。「衛」は、守ることや防衛を意味します。\n\n- **由来**: 飲食（水穀）から得る養いに由来する。慓悍（ひょうかん）・滑疾（かっしつ）などは活動的な性質を表す伝統的な言葉で、粒子の性質を測定した分類ではない。\n- **走行空間**: **脈外（みゃくがい）**。経脈の外側、分肉・腠理などに関連づける伝統的な説明。血管壁を通る粒子の経路ではない。\n- **陰陽の属性**: 脈外を巡り活動的な性質とされ、営気との対比では**「陽（よう）」**に属する。\n- **三大作用**:\n  1. **防御（ぼうぎょ）**: 風・寒・暑・湿などの外邪に対する防御を伝統的に説明する。ウイルス・細菌の侵入を衛気で測定・保証するものではない。\n  2. **温煦（おんく）**: 『霊枢』本蔵篇では分肉を温め、皮膚や腠理に関わる働きに結びつける。実測した体温調節機構とは区別する。[^life-4-lingshu-bencang]\n  3. **司開闔（しかいこう）**: 腠理の開閉や発汗との関係を説明する。腠理を一つの毛穴・汗腺の解剖学的構造と同一視せず、神経による発汗調節の機序とは区別する。[^life-4-lingshu-bencang]\n\n---\n\n## 第3節：営衛協調 ― 「如環無端」と役割の比較\n\n営気と衛気は、互いに関係しながら運行すると説明されます。古典ではこれを**「陰陽相貫し、環の端無きが如し（終わりなきリングのように循環する）」**と表現します。\n\n| 項目 | 営気（えいき） | 衛気（えき） |\n| :--- | :--- | :--- |\n| **主な役割** | 栄養・滋養・生血 | 防御・温煦・腠理の開閉 |\n| **走行場所** | 経脈の中（脈中） | 経脈の外（分肉・腠理に関わる伝統的な説明） |\n| **性質** | 穏やか、陰 | 活動的、陽 |\n| **関連する役割** | 臓腑などの滋養 | 分肉・皮膚・腠理の温養 |\n| **関係性** | **内を養う役割** | **表を守る役割** |\n\n『霊枢』営衛生会篇では、飲食に由来する気の清なるものを営、濁なるものを衛と表現します。ここでいう清濁は優劣や老廃物を意味せず、二つの性質を対比する伝統的な説明です。[^life-4-lingshu-yingwei] 内を養う・外を守るという役割は覚え方で、人体を深部と表層に厳密に分割したものではありません。\n\n---\n\n## 📘 詳しく学ぶ：『霊枢』営衛生会篇が語る「日夜の五十周」\n\n『黄帝内経霊枢』営衛生会篇（第十八）の原文では、営が脈中、衛が脈外にあると述べ、営は休まず巡り五十で再び会し、衛は陰・陽をそれぞれ二十五度巡ると説明しています。昼夜と関係づけた古典の記述です。[^life-4-lingshu-yingwei]\n\nこの周数のモデルと、WHO用語集（2022年、p.21）の営気・衛気に関する用語定義は区別して読みます。[^life-4-who-terminology-scope-2022] 古典の周数は生体内で実測した循環回数ではありません。本講では営・衛の相互関係を学び、時刻と経脈の対応を、睡眠や体温が変化する原因の測定値として使いません。\n\n---\n\n## ⚠️ 判断の注意点：「営衛不和」と「単なる寒がり」の混同\n\n営衛不和は、営気と衛気の調和が乱れるという伝統的な説明です。発汗や寒気を記録するときも、その一語から証や処方を確定しません。\n\n桂枝湯などの名称を学ぶことと、実際の処方の適応・安全性を判断することは別の課題です。原因と医学的な評価を確認する前に、用語のモデルから薬の選択を導きません。\n\n---\n\n## 🔬 現代医学との比較：皮膚と免疫細胞の防御\n\n現代免疫学では、皮膚のバリアや抗菌性の物質、好中球・マクロファージなどの自然免疫細胞、B細胞・T細胞などの適応免疫細胞が、それぞれ異なる仕組みで感染防御に関わります。適応免疫には、過去に遭遇した病原体への反応に関わる免疫記憶があります。\n\n[NIH NIAID：免疫系の概要](https://www.niaid.nih.gov/research/immune-system-overview)。衛気の「身体を守る」という役割と話題は重なりますが、衛気を特定の免疫細胞やその活動量と同一視したり、衛気を補うという表現から感染予防効果を保証したりはできません。\n\n---"
      },
      {
        id: "lecture-lifedynamics-5",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 5,
        title: "三焦で全身の働きを整理する",
        subtitle: "上焦・中焦・下焦、気と水液の通路という考え方",
        duration: "22分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "上焦・中焦・下焦、気と水液の通路、空間的な役割の伝統的な区分",
  "canDo": "上焦・中焦・下焦に関連づける領域と役割を一つずつ挙げ、特定の解剖組織や治療効果とは区別する",
  "goals": [
    "上焦を心肺・散布という役割から説明する",
    "中焦を脾胃・飲食の変化という役割から説明する",
    "下焦を排泄に関連する役割から説明する",
    "三焦のモデルと間質・リンパなど現代の組織の定義を区別する"
  ]
},
        keyPoints: [
  "三焦は上焦・中焦・下焦を関係づける伝統用語",
  "霧・漚・瀆は領域の役割を覚える比喩",
  "中焦の漚を、沢という別の字や発酵装置の実在と混同しない",
  "原気・水液の通路という伝統的な説明を学ぶ",
  "むくみ等の原因や治療は三焦という名称だけでは決まらない"
],
        summary: "三焦で上・中・下の領域と役割を整理します。霧・漚・瀆の比喩を学び、間質・リンパなどの解剖学的な実体や症状の原因とは区別します。",
        references: [
  {
    "id": "life-5-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=30",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "pp.18–19（PDF 30–31ページ）のWGM2番号206–207で決瀆の官・三焦の通路と気化、番号208–210で上・中・下焦の領域と関連臓腑、番号211–213で三つの比喩を確認しました。現代の解剖構造、診断精度や治療効果を実証する資料ではありません。"
  },
  {
    "id": "life-5-lingshu-yingwei",
    "type": "book",
    "title": "黄帝内経霊枢 営衛生会第十八",
    "source": "新刊黄帝内経靈樞（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/SDZJ0097/chapter/1k2krlp6c2ivu",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "上焦如霧・中焦如漚・下焦如瀆の原文を確認しました。 現代の解剖・生理や治療効果を検証する記述ではありません。"
  },
  {
    "id": "life-5-suwen-linglan",
    "type": "book",
    "title": "黄帝内経素問 霊蘭秘典論篇第八",
    "source": "王冰次注本 黄帝内経素問 巻三（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/SK1417/chapter/1l94h4dfn8l66",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "三焦と決瀆・水道を結びつける原文を確認しました。 現代の解剖・生理や治療効果を検証する記述ではありません。"
  },
  {
    "id": "life-5-nanjing25",
    "type": "book",
    "title": "難経 二十五難",
    "source": "四部叢刊本 難経集注（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/SBCK074/chapter/1kmdgpt5bhatm",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "心主と三焦の表裏関係、俱有名而無形の記述を確認しました。 現代の解剖・生理や治療効果を検証する記述ではありません。"
  },
  {
    "id": "life-5-nanjing31",
    "type": "book",
    "title": "難経 三十一難",
    "source": "難経本義（中国哲学書電子化計劃）",
    "url": "https://ctext.org/wiki.pl?chapter=897212&if=gb",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公開索引の三十一難本文で上焦と胃上口、中焦と胃中脘、下焦と膀胱上口を関連づける記述を確認しました。WHOの領域区分との読み分けに限定し、底本・異本全体の照合や臓器位置・診断精度・治療効果の確認ではありません。"
  },
  {
    "id": "life-5-nanjing38",
    "type": "book",
    "title": "難経 三十八難",
    "source": "徐大椿 難経経釈 巻下（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/NA07822/chapter/1kyedpafodxrq",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "六腑に三焦を数える問答、有名而無形の記述を確認しました。 現代の解剖・生理や治療効果を検証する記述ではありません。"
  },
  {
    "id": "life-5-nanjing66",
    "type": "book",
    "title": "難経 六十六難",
    "source": "滑寿 難経本義（識典古籍）",
    "url": "https://www.shidianguji.com/zh/book/NA07823/chapter/1l3xazawf6la7",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "腎間の動気と原気之別使、原との関連について原文を確認しました。 現代の解剖・生理や治療効果を検証する記述ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：三焦を領域と働きから理解する\n\n三焦（さんしょう）は六腑の一つとして数えられます。『難経』には形を定めない伝統的な説明があり、現代解剖学の特定の臓器とは同一視できません。\n\nWHOの伝統医学用語集は三焦を、上・中・下焦の総称で、気と水液の通路、気化に関わる腑として説明しています。[^life-5-who-terminology-scope-2022] この講では身体の**領域**と**気と水液の通路**という二つの視点から学びます。\n\n第1節で各領域と役割を比べ、第2節で全身の通路としての説明を確認します。脾胃と肺の役割は、前の[飲食と呼吸の講義](/curriculum/lecture-lifedynamics-3)で復習できます。\n\n---\n\n## 第1節：三焦の空間区分と三大メタファー\n\n『黄帝内経霊枢』営衛生会篇（第十八）には、上焦を霧、中焦を漚、下焦を瀆にたとえる三つの比喩が記されています。[^life-5-lingshu-yingwei] 以下の領域・関連臓腑はWHO用語集（2022年、pp.18–19）に基づく伝統的な整理です。[^life-5-who-terminology-scope-2022]\n\n| 領域 | 象徴する比喩 | 該当領域・関連臓腑 | 伝統的な役割の説明 |\n| :--- | :--- | :--- | :--- |\n| **上焦（じょうしょう）** | **「霧の如し」** | 横隔膜より上、胸郭（心・肺） | 心・肺が気血を行き渡らせる働きを、霧が広がる様子にたとえる。 |\n| **中焦（ちゅうしょう）** | **「漚（おう・あわ）の如し」** | 横隔膜〜臍、上腹部（脾・胃・肝・胆） | 脾・胃が飲食を受けて変化させる働きを、泡立ちや水に浸して変わる様子にたとえる。 |\n| **下焦（げしょう）** | **「瀆（とく・溝・下水）の如し」** | 臍より下（腎・膀胱・大小腸） | 腎・膀胱が水分の排出を調整する働きを、水の通る溝にたとえる。大小腸も下焦の区分に含めて学ぶ。 |\n\n霧は広がる、漚は飲食が変わる、瀆は水が流れ出る、という三つの動詞で整理できます。比喩は実際の器官や物質の移動経路を描いたものではありません。\n\nまた、『難経』三十一難では、上焦を胃の上口、中焦を胃の中脘、下焦を膀胱の上口とも関連づけて説明しています。[^life-5-nanjing31] この伝統的な説明と、WHO用語集の横隔膜・臍による領域区分は同一の解剖学的境界を指すものではありません。\n\n---\n\n## 第2節：気と水液の通路\n\n三焦には、空間の区分に加え、気と水液の通路に関わる二つの伝統的な役割が説明されます。\n\n### 1. 「気化の通路」― 原気の別使（げんきのべっし）\n『難経』六十六難では臍下・腎間の動気を原と名づけ、三焦を原気の別使と説明します。三焦が諸気を通行させ、五臓六腑を巡るという伝統的な考え方と原の名称を関連づけています。[^life-5-nanjing66] 現代の腎臓内に蓄えられた物質やエネルギーが特定の経路を通るという実測結果ではありません。\n\n### 2. 「決瀆の官、水道出づ」― 水路のたとえ\n『素問』霊蘭秘典論では、三焦を「決瀆（けっとく）の官」として、水道に関わる役割を説明します。[^life-5-suwen-linglan] 水路のたとえであって、全身の水分が特定の組織経路を経て膀胱に直接入るという現代生理学の説明ではありません。\n\n---\n\n## 📘 詳しく学ぶ：『難経』における「名有りて形無し」\n\n『難経』二十五難では心主と三焦の表裏を挙げ、両者について名があって形がないと述べています。[^life-5-nanjing25] 三十八難では三焦を六腑に数える理由を問答し、諸気を司るという説明と有名無形の記述を結びつけています。[^life-5-nanjing38]\n\nこの二つの問答は経脈と臓腑の伝統的な数え方を説明する文脈です。三焦の伝統的な区分を、胸腔・筋膜・間質などの特定の解剖構造と同じものだと確定することはできません。\n\n---\n\n## ⚠️ 判断の注意点：三焦の異常を「特定の内臓病」と決めつけない\n\nむくみ・排尿・胸部・腹部の訴えを、部位と経過を分けて記録します。三焦の用語で関連を考えても、それが症状の原因と確認されたことにはなりません。\n\n三焦の説明を理由に個別の病気の可能性や医学的な評価を省いたり、「水道を開けば全身の症状が解消する」と治療効果を保証したりしません。\n\n---\n\n## 🔬 現代医学との比較：間質の組織研究と、三焦の説明の違い\n\nBeniasら（2018）は、胆管の生体内画像と採取した組織などを調べ、コラーゲン束に支えられた液体を含む間質の空間を報告しました。消化管の粘膜下組織、皮膚、筋膜などにも類似の構造を観察した組織学的な研究です。三焦や経絡の存在、津液の運行、鍼灸の効果を検証した研究ではありません。\n\n[参照資料：間質の組織研究と、三焦の説明の違い](https://pubmed.ncbi.nlm.nih.gov/29588511/)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---"
      },
      {
  "id": "lecture-lifedynamics-6",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "lectureNumber": 5,
  "seriesId": "lifedynamics",
  "lessonNumber": 6,
  "title": "臓腑の表裏関係を理解する",
  "subtitle": "六対の表裏関係を、臓腑の役割を整理する伝統モデルとして理解する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "臓と腑の役割の対比、六対の表裏、伝統的な連携と医学的な機序の区別",
    "canDo": "六対の組み合わせと学習上の意味を説明し、病因や効果の確定と区別できる",
    "goals": [
      "臓の蔵する役割と、腑の受け入れ・伝化・排泄の役割を、陰陽の対として説明できる",
      "六対の表裏の組み合わせを示す",
      "表裏から病態の波及や経穴の効果を自動的に導かない"
    ]
  },
  "keyPoints": [
    "表裏は臓腑を対にして役割や連携を説明する伝統的な関係",
    "肺大腸・心小腸・肝胆・脾胃・腎膀胱・心包三焦の六対を学ぶ",
    "表裏の配当は解剖学的な直結や臓器間の因果関係の証明ではない",
    "経絡の詳細は後の経絡章、病態や治法の応用はさらに後の章で学ぶ"
  ],
  "summary": "臓腑論で学んだ基本役割を、六対の表裏関係として整理します。伝統的な連携の説明を、臓器間の物理的な機序や病態の因果、治療の効果と同一視せず、正常な役割の理解を確かめます。",
  "references": [
    {
      "id": "life-6-who-terminology-scope-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=18",
      "note": "p.6（PDF 18ページ目）WGM2番号56–58で六腑・奇恒の腑・臓腑相合（六対の陰・裏と陽・表の関係）の定義を確認しました。現代の解剖学的な連絡や診断精度、治療効果を実証するものではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-30"
    },
    {
      "id": "life-6-suwen-wuzangbielun",
      "type": "book",
      "title": "黄帝内経素問 五藏別論篇第十一",
      "source": "重広補注黄帝内経素問（識典古籍）",
      "url": "https://www.shidianguji.com/book/SBCK072/chapter/1j7xq41679eev_16",
      "note": "五臓の蔵精気・六腑の伝化物の説明と、胆が奇恒の腑に含まれ、伝化の腑は胃・大腸・小腸・三焦・膀胱とされる記述を確認しました。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28"
    },
    {
      "id": "life-6-lingshu-jingmai",
      "type": "book",
      "title": "黄帝内経霊枢 経脈第十",
      "source": "四部叢刊本 黄帝素問靈樞經（識典古籍）",
      "url": "https://www.shidianguji.com/zh/book/SBCK073/chapter/SBCK073_15",
      "note": "肺経が大腸に絡し肺に属すという経脈の記述を確認しました。解剖学的に直結する流路の実証ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-28"
    },
    {
      "id": "life-6-lingshu-benshu",
      "type": "book",
      "title": "黄帝内経霊枢 本輸第二",
      "source": "黄帝素問霊枢集註（Chinese Text Project）",
      "url": "https://ctext.org/wiki.pl?chapter=145922&if=en",
      "note": "本輸篇の五対の臓腑と三焦を孤の府として扱う記述を確認しました。現代解剖学の対応や病態の因果を確定する資料ではありません。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-30"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
    }
  ],
  "contentMarkdown": "## 導入：臓と腑を対にして整理する\n\n表裏関係（ひょうりかんけい）は、臓腑の役割を陰陽の対として関係づける伝統的な説明です。臓腑論で学んだ名称と基本役割を振り返り、六対の組み合わせを学びます。\n\n実際の臓器が一本の管で直結することや、一方への介入で他方の病気が改善することを、この配当が証明しているわけではありません。\n\n## 第1節：臓と腑の根本的な性格の違い\n\n臓は精気などを蔵する役割、腑は飲食物などを受け入れ、伝え、排泄する役割を中心に説明します。陰の臓・陽の腑という対比は、役割を整理する伝統的な見方です。\n\n『素問』五藏別論篇では、五臓は精気を蔵し、六腑は物を伝え変化させると対比します。一方、胆を奇恒の腑に含め、胃・大腸・小腸・三焦・膀胱を伝化の腑として挙げます。六腑と奇恒の腑は重ならない分類ではありません。[^life-6-suwen-wuzangbielun] これは伝統的な役割の対比で、臓器が実際に物質を全く出さない、あるいは全く保持しないという定義ではありません。\n\n## 第2節：六対の表裏関係と伝統的な連携\n\n| 臓の側 | 腑の側 | 正常な役割を振り返る学習の視点 |\n| :--- | :--- | :--- |\n| **肺** | **大腸** | 宣発・粛降と伝導の役割を別に記録する |\n| **心** | **小腸** | 主血脈・蔵神と受盛・分別の役割を振り返る |\n| **肝** | **胆** | 疏泄・蔵血と胆の役割を振り返る |\n| **脾** | **胃** | 運化・昇清と受納・降濁の説明を対比する |\n| **腎** | **膀胱** | 主水と蓄尿・排泄の説明を関係づける |\n| **心包** | **三焦** | 心の保護と上中下焦の領域の説明を整理する |\n\nWHO用語集（2022年、p.6、番号58）は、この六対の対応を「臓腑相合」と呼び、臓（陰・裏）と腑（陽・表）の関係として説明しています。[^life-6-who-terminology-scope-2022] 同じ資料では胆を六腑と奇恒の腑の両方に挙げています。この表は臓腑論の復習と伝統的な配当の学習です。肺の気が腸の蠕動を物理的に押す、心の熱が小腸へ移って症状を起こす、といった実測された医学機序を表しているものではありません。\n\n表裏は六対ですが、五臓に心包を加えた組み合わせです。『霊枢』本輸篇では五臓に対応する五腑を列挙し、三焦は膀胱と関連づけて孤の府と述べています。[^life-6-lingshu-benshu] 古典の章による整理の違いと、六対の標準用語を区別します。\n\n脾の昇清と胃の降濁も、正常な役割を方向で対比する伝統的な説明です。その関係だけで消化の全機序が説明できるわけではありません。\n\n### 経絡との関係は後の章で学ぶ\n\n表裏は経絡の属絡関係とも関連づけて説明されます。例えば『霊枢』経脈篇では肺経が大腸に絡し肺に属すと述べています。[^life-6-lingshu-jingmai] これは経脈についての古典的な記述です。経絡の構成は後の[経絡・経穴の基礎](/curriculum/lecture-meridians-1)で学びます。この段階では、遠隔配穴や特定の経穴の効果を修了課題にしません。\n\n### 判断の注意点：配当から病因や治療を決めない\n\n便秘と呼吸の症状などが併存しても、表裏の配当だけで一方が他方の原因だとは確定できません。排便を促せば喘息が即座に治る、腑への介入で臓の病気が解決するといった治療効果も保証しません。症状の必要な診察や検査を、表裏の学習や自己判断の処置で置き換えないようにします。\n\n現代の臓器間の関連を調べる研究を読む場合も、研究の対象・条件・評価項目と伝統理論の表裏は区別します。似た関係があるという比較だけで、表裏全体や個別の処方の有効性が実証されたとは扱いません。\n\n### 理解の確認\n\n脾と胃の伝統的な組み合わせと役割を説明し、その説明だけでは判断できないことを一つ挙げてください。",
  "seriesTitle": "第5章 生命機能論"
},
      {
        id: "lecture-lifedynamics-7",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 7,
        title: "昇降出入で機能をつなぐ",
        subtitle: "昇る・降りる・出る・入るという運動、各機能の協調",
        duration: "22分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "昇・降・出・入という方向、臓腑の正常な関係、気機の説明と医学的な機序の区別",
  "canDo": "臓腑の役割を昇降出入で関連づけ、物質の経路や薬の適応を直接導かない",
  "goals": [
    "昇降出入の四つの方向を伝統的な説明として区別する",
    "脾の昇清と胃の降濁を対にして説明し、肝と肺、心と腎でも上・下の方向を比べられる",
    "水火既済などのモデルから体温・血流・薬の使用を確定しない"
  ]
},
        keyPoints: [
  "昇降出入は役割を方向から整理する伝統用語",
  "脾の昇清と胃の降濁は上・下の対比として学ぶ",
  "肝と肺、心と腎の関係も体系内の説明として読む",
  "左右・上下の図式を解剖学的な流路や体温の測定と同一視しない",
  "吐き気・下痢等への薬や施術は、方向の分類だけで選択しない"
],
        summary: "昇降出入の四つの方向から臓腑の関係を学びます。脾胃などの対比や水火既済を伝統的なモデルとして説明し、血流・消化の実測された機序とは区別します。",
        references: [
  {
    "id": "life-7-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=32",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "公式PDF検索索引 pp. 20–21（PDF32–33ページ）、用語番号231・245で気機と昇降出入の定義を照合しました。この資料は伝統用語の標準化資料で、物理的エネルギーや治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-who-lung-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=21",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDF検索索引 p.9（PDF21ページ）、WGM2番号94・95。肺の宣発を上・外向き、粛降を下・内向きの働きとする定義を確認しました。用語の照合であり、医学的な機序・治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-who-spleen-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=23",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDF検索索引 p.11（PDF23ページ）、WGM2番号118。脾の昇清を、胃の降濁と対にする定義を確認しました。用語の照合であり、医学的な機序・治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-who-liver-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=25",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDF検索索引 p.13（PDF25ページ）、WGM2番号139。肝の昇発を、陽気が伸びやかに昇る働きとする定義を確認しました。用語の照合であり、医学的な機序・治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-who-stomach-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=29",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDF検索索引 p.17（PDF29ページ）、WGM2番号193・194。胃の通降と降濁に関する定義を確認しました。用語の照合であり、医学的な機序・治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-who-heart-kidney-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=20",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-30",
    "note": "公式PDF検索索引 p.8（PDF20ページ）、WGM2番号84・85。心腎相交と水火既済、心腎不交と水火不済の対応を確認しました。英語定義では心火を上向き、腎水を下向きとし、『周易輯聞』の記述と方向が逆です。本講の方向説明は古典に基づきます。定義の差の理由は未確認です。用語の照合であり、医学的な機序・治療効果の証明ではありません。PDF全文は未取得です。"
  },
  {
    "id": "life-7-suwen-liuwei",
    "type": "book",
    "title": "黄帝内経素問 六微旨大論篇第六十八",
    "source": "原文公開資料",
    "url": "https://ctext.org/wiki.pl?chapter=288844&if=en",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原文公開ページの検索索引52行で出入と昇降の二文を確認しました。"
  },
  {
    "id": "life-7-suwen-cijin",
    "type": "book",
    "title": "黄帝内経素問 刺禁論篇第五十二",
    "source": "原文公開資料",
    "url": "https://www.shidianguji.com/zh/book/CADAL02092694/chapter/1layov223wy68",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原文検索索引で肝生于左・肺藏于右を確認し、昇降を含む引用と区別しました。"
  },
  {
    "id": "life-7-zhouyi-jiwen",
    "type": "book",
    "title": "周易輯聞 巻六",
    "source": "原文公開資料",
    "url": "https://www.shidianguji.com/zh/book/HY2780/chapter/1kpc9rm7gg9ig",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原文検索索引で医家の心火降・腎水升という記述を確認しました。古典の説明であり、医学的な体温調節の実証ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：気の動きを四つの方向から読む\n\n伝統医学でいう**気機（きき）**は、気の動きを表す言葉です。WHOの標準用語資料（2022年、231・245番）では、基本の四つの形を**昇（しょう）・降（こう）・出（しゅつ）・入（にゅう）**と整理しています。[^life-7-who-terminology-scope-2022] 物理学で測定するベクトルやエネルギー量の分類ではありません。\n\nある臓腑の役割を上向きに、別の臓腑の役割を下向きに説明するなど、方向を対比して関係を学びます。この分類から、全身の温度が均一であることや、その調節機序を導くわけではありません。\n\n本レッスンでは、まず四つの方向を確認し、次に脾と胃、肝と肺、心と腎の三組で、方向を対比する説明を学びます。\n\n---\n\n## 第1節：昇降出入の基本概念\n\n1. **昇（しょう）**：上へ向かう。（脾の昇清など）\n2. **降（こう）**：下へ向かう。（胃の降濁や肺の粛降など）\n3. **出（しゅつ）**：内側から外側へ向かう。\n4. **入（にゅう）**：外側から内側へ向かう。\n\n四方向は伝統理論で働きの向きを整理する枠組みであり、血液や熱、臓器間の物質移動の測定結果ではありません。\n\n四つの方向を関連づけて読むことが要点です。方向の偏りだけで血管破裂・内臓下垂・窒息などの病名や原因を決めることはできません。\n\n---\n\n## 第2節：臓腑の働きを三組で比較する\n\nここでは、昇降の関係を三組の臓腑で比較します。\n\n### 1. 中焦：脾の昇清と胃の降濁\n- **脾（昇）**：飲食から得た精微を上へ運ぶとされる働き（昇清）。[^life-7-who-spleen-2022]\n- **胃（降）**：受け入れた飲食物を下へ送るとされる働き（降濁）。[^life-7-who-stomach-2022]\n- **協調の意味**: 脾胃を「ギア（歯車）」にたとえると、受け入れ・運化・送り出しが関係することを覚えやすくなります。これは役割の関係を学ぶ比喩です。\n\n### 2. 肝の昇発と肺の粛降\n- **肝（昇）**：上へ伸びやかに向かうと説明される働き（昇発）。[^life-7-who-liver-2022]\n- **肺（降）**：下・内へ向かうと説明される働き（粛降）。肺には上・外へ広がる宣発もあり、肺の方向が下だけという意味ではありません。[^life-7-who-lung-2022]\n- **古典との区別**：『素問』刺禁論に「肝生於左、肺藏於右」という記述があります。[^life-7-suwen-cijin] これは「肝気は左より昇り、肺気は右より降る」と同じ原文ではありません。昇発・粛降は働きの対比として読み、実際の肝臓・肺の位置や相互に温度等を制御する医学的機序とは区別します。\n\n### 3. 上下の水火調和：心火の下降 ＆ 腎水の上昇（水火既済）\n- **心（降・火）**、**腎（昇・水）**：後世の『周易輯聞』巻六では、心火が降り腎水が昇るという医家の説明が紹介されています。[^life-7-zhouyi-jiwen]\n- **協調の意味**：心腎相交（しんじんそうこう）を、水火既済（すいかきさい）になぞらえた伝統的な説明として読みます。実際に熱・水分が臓器間を上下する経路や体温調節を示すものではありません。資料によって方向の記載が異なります。WHO用語集（2022年、84・85番）の英語定義は心火を上向き、腎水を下向きと記しており、ここでは『周易輯聞』の記述に基づく説明と区別します。[^life-7-who-heart-kidney-2022]\n\n---\n\n## 📘 詳しく学ぶ：『素問』六微旨大論の宇宙動態論\n\n第1講でも触れた『黄帝内経素問』六微旨大論の言葉は、昇降出入を重視する考え方を示しています。\n\n> 「故非出入、則無以生長壮老已。非升降、則無以生長化收藏。」\n\n出入を生まれ・成長し・壮年を経て・老い・終わること、昇降を生・長・化・収・蔵という変化に関係づけた記述です。続いて昇降出入が器に備わると述べます。[^life-7-suwen-liuwei] ここでは自然と生命の変化を結びつけた古典の考え方として読み、健康の測定値や診断基準とは区別します。\n\n---\n\n## ⚠️ 判断の注意点：方向の分類だけで対処を選ばない\n\n胃もたれ・吐き気・下痢などを、気機の方向から整理する候補は考えられます。ただし、用語の方向から原因や薬の適応は確定しません。\n\n胃薬や下痢止めが一律に病態を悪化させるとは扱わず、処方薬を自己判断で変更しません。症状の経過・必要な医学的評価・実際の治療の根拠を別に確認します。\n\n---\n\n## 🔬 現代医学との比較：血液の流れと、昇降出入の説明の違い\n\n現代生理学では、右心室が血液を肺へ、左心室が血液を全身へ送り、心臓の弁が逆流を防ぐ方向に働きます。血液は血管を通る具体的な物質の流れです。伝統用語の昇降出入は働きの方向を整理する表現で、血流の圧力・速度・循環経路を測定した分類ではありません。\n\n[参照資料：血液の流れと、昇降出入の説明の違い](https://www.nhlbi.nih.gov/health/heart/blood-flow)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---"
      },
      {
        id: "lecture-lifedynamics-8",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 8,
        title: "活動と休息のリズムを理解する",
        subtitle: "昼夜・睡眠・覚醒と営衛、活動と回復",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "日夜の営衛の運行、活動と休息の伝統的な説明、観察した睡眠と病因の区別",
  "canDo": "昼の外側と夜の内側という運行の説明を比べ、実際の睡眠時刻・経過の記録と原因の判断を分けられる",
  "goals": [
    "衛気の日夜の運行を、古典的なモデルとして説明する",
    "昼の活動と夜の休息を陰陽の対比として整理し、概日リズムと同一視しない",
    "睡眠の訴えの時刻・経過を記録し、不眠の原因や薬の判断を用語だけで決めない"
  ]
},
        keyPoints: [
  "日夜の営衛運行は伝統理論の説明で、循環周数の実測ではない",
  "陽入于陰・陽出于陰は睡眠・覚醒に関する伝統的な表現",
  "睡眠の長さ・時刻・日中の困りごとを別々に確認する",
  "子午流注の時刻表を腎精の修復時間や医学的な必須条件としない",
  "不眠の原因や薬・対処は、伝統的な説明だけでは決まらない"
],
        summary: "活動と休息を日夜の営衛運行という伝統的なモデルで学びます。古典的な周数や時刻表と体内時計の実測を区別し、睡眠の訴えと未確認の原因を分けます。",
        references: [
  {
    "id": "life-8-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=33",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "p.21（PDF 33ページ目）の237・239・240・241番を営気・衛気の用語の範囲に参照。昼夜の周数・睡眠に関する古典記述は別資料で照合。現代の睡眠機序、診断精度、治療効果の根拠ではありません。"
  },
  {
    "id": "life-8-lingshu-weiqixing",
    "type": "book",
    "title": "黄帝内経霊枢 衛気行第七十六",
    "source": "中国哲学書電子化計劃（黄帝内経 霊枢経）",
    "url": "https://ctext.org/huangdi-neijing/wei-qi-xing/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "一昼夜五十周、昼は陽を二十五周、夜は陰を二十五周し五蔵を巡るという古典記述を確認。現代の循環・睡眠・修復の実測ではありません。"
  },
  {
    "id": "life-8-lingshu-kouwen",
    "type": "book",
    "title": "黄帝内経霊枢 口問第二十八",
    "source": "中国哲学書電子化計劃（黄帝内経 霊枢経）",
    "url": "https://ctext.org/huangdi-neijing/kou-wen/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "欠（あくび）の問答に、陽気と陰気の盛衰を目瞑・寤と関係づけた記述があることを原文で確認。大惑論と引用を混同しません。"
  },
  {
    "id": "life-8-lingshu-dahuolun",
    "type": "book",
    "title": "黄帝内経霊枢 大惑論第八十",
    "source": "中国哲学書電子化計劃（黄帝内経 霊枢経）",
    "url": "https://ctext.org/huangdi-neijing/da-huo-lun/zhs",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "衛気の昼陽・夜陰と臥寤、衛気が陰に入れず陽に留まることと目不瞑を関連づける記述を確認。現代の不眠の原因や診断を示すものではありません。"
  },
  {
    "id": "life-8-lingshu-bencang",
    "type": "book",
    "title": "黄帝内経霊枢 本蔵第四十七",
    "source": "中国哲学書電子化計劃（黄帝内経 霊枢経）",
    "url": "https://ctext.org/huangdi-neijing/ben-cang/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "衛気の分肉を温め、皮膚・腠理を養い、開閉を司るとする説明を確認。腠理は毛穴だけを指す解剖学的名称ではなく、体温調節の実証でもありません。"
  },
  {
    "id": "life-8-nhlbi-sleep-wake",
    "type": "review",
    "title": "How Sleep Works: Your Sleep/Wake Cycle",
    "source": "National Heart, Lung, and Blood Institute (NIH)",
    "url": "https://www.nhlbi.nih.gov/health/sleep/sleep-wake-cycle",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "概日リズム、光などの環境要因と睡眠圧の説明を参照。伝統的な衛気の運行や陰陽の時刻分類を実証する資料ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：時間とともに形を変える生命システム\n\n昼の活動と夜の休息を、伝統理論では外側・内側という関係から説明します。個人の生活時刻には違いがあり、古典の運行モデルを体内時計の測定結果としては扱いません。\n\n伝統的な日夜の説明を学ぶとともに、実際の訴えも時刻・持続・生活との関係を分けて記録します。医学的な検査でも条件や時刻が関係することがあり、伝統分類だけで測定値を置き換えません。\n\n日中の活動と夜の休息を、伝統理論はどのように関係づけるのでしょうか。本レッスンでは、**「衛気の日夜五十周」**という古典的な運行モデルと睡眠・覚醒を関係づける伝統的な説明を読みます。現代の睡眠機構を実証する章ではありません。\n\n---\n\n## 第1節：衛気の日夜五十周 ― 昼の活動と夜の休息\n\n営気と衛気の用語はWHOの標準用語資料（2022年、p.21）で確認できます。[^life-8-who-terminology-scope-2022] 『霊枢』衛気行篇は、衛気が一昼夜に五十周し、昼に陽を二十五周、夜に陰を二十五周して五臓を巡ると説明します。[^life-8-lingshu-weiqixing] これは古典の運行モデルで、人体で実測した循環回数や経路ではありません。\n\n### 1. 昼の運行（太陽が出ている間）：体表・陽経を25周\n- **走行の学習範囲**：ここでは昼の外側・夜の内側という役割を比較する。経穴名や詳細な走行の暗記は、経絡の基礎を学んだ後の課題。\n- **果たす機能**:\n  - 体表の防御に関連づける伝統的な説明。免疫機能の測定ではない。\n  - 『霊枢』本蔵篇は、分肉を温め、皮膚・腠理を養い、その開閉を司る役割を記します。[^life-8-lingshu-bencang] 腠理は一つの毛穴や汗腺と同じ解剖学的名称ではなく、神経や汗腺による体温調節の機序とは区別します。\n\n### 2. 夜の運行（太陽が沈んだ後）：陰（五臓）を25周\n- **走行の学習範囲**：ここでは昼の外側・夜の内側という役割を比較する。経穴名や詳細な走行の暗記は、経絡の基礎を学んだ後の課題。\n- **果たす機能**:\n  - 昼の活動と夜の休息を内外の関係として説明する。\n  - 脳や筋肉の緊張、細胞の修復量、腎精の蓄積時間を測定した説明ではない。\n\n---\n\n## 第2節：睡眠と覚醒の力学 ― 「陽入于陰」\n\n睡眠と覚醒は、陰陽の盛衰と衛気の昼夜の運行に関係づけて説明されます。『霊枢』口問篇はあくびの問答の中で、陽気が尽き陰気が盛んになると目を閉じ、陰気が尽き陽気が盛んになると目覚めると述べます。[^life-8-lingshu-kouwen] 『霊枢』大惑論には別の表現で「陽氣盡則臥、陰氣盡則寤」とあります。[^life-8-lingshu-dahuolun] 「陽入于陰」「陽出于陰」はこの関係を整理する伝統的な表現として読みます。\n\n- **睡眠の説明**：陽が陰へ入る（**陽入于陰**）。\n- **覚醒の説明**：陽が陰から出る（**陽出于陰**）。\n\nこれらは伝統的な関係の表現で、陽気を物質として観察した現象や脳の睡眠・覚醒機構ではありません。\n\n夜の照明・画面の利用や仕事による緊張など、眠りにくかった夜の過ごし方は別々に記録できます。伝統理論では陽不入陰という表現を学ぶことがありますが、これらの生活条件から陽不入陰や不眠症の原因を確定することはできません。\n\n---\n\n## 第3節：活動・休息に関わる訴えと、判断できないこと\n\n以下は訴えを伝統用語と比較する学習例です。決まった順に進む悪化段階でも、症状から証を確定する対応表でもありません。\n\n1. **昼の倦怠感（陽不昇）**:\n   朝の重だるさや目覚めにくさを、陽の活動との関係で考える候補です。伝統的な候補であり、衛気の量や活動を実測したことにはなりません。\n2. **夜の虚熱・不眠（陰虚火旺）**:\n   ほてり・寝汗・眠りにくさを、陰陽の関係と比較して学びます。この組合せだけで陰虚火旺や医学的な原因を確定しません。\n3. **免疫低下と慢性炎症**:\n   営衛の説明から免疫機能や感染の有無を判断することはできません。実際の睡眠・日中の困りごとと必要な医学的評価を別に確認します。\n\n---\n\n## 📘 詳しく学ぶ：『霊枢』大惑論の眠りに関する記述\n\n『黄帝内経霊枢』大惑論には、衛気が陰へ入れず陽に留まることを、陽気と陽蹻の盛んさ、陰気の不足、目が閉じられないことに関係づけた説明があります。[^life-8-lingshu-dahuolun]\n\n衛気・陰陽・陽蹻という語で眠りを説明した歴史的な記述であり、脳や眼の筋肉の医学的機序、不眠の診断や原因を示すものではありません。\n\n---\n\n## ⚠️ 判断の注意点：睡眠の記録と治療の判断を分ける\n\n睡眠の訴えは、入眠・中途覚醒・起床・日中の困りごと、生活の時刻などを具体化します。心血・肝火・心腎の関係は伝統的な候補で、原因や病名を確定する対応表ではありません。\n\n睡眠薬を「神経を麻痺させるだけ」と扱ったり、薬の適応・中止、運動・飲水などをこの分類だけで決めたりしません。子午流注の時刻表も、特定の時間の睡眠が腎精修復に不可欠という根拠ではありません。\n\n---\n\n## 🔬 現代医学との比較：約24時間の体内時計と、陰陽の時間分類\n\n概日リズムは約24時間周期の身体・行動の変化です。ヒトでは脳の視交叉上核が各組織の時計を調整し、眼から入る光の情報はメラトニン産生などに関わります。また、NIHの資料は睡眠を促す生理的な欲求が覚醒時間とともに高まること、環境の光などが体内時計に関係することを説明しています。[^life-8-nhlbi-sleep-wake] 昼夜の陰陽や衛気の運行は伝統的な時間分類であり、メラトニン濃度や各臓腑の機能が特定の時刻に最大になることを、この伝統図から判定するものではありません。\n\n[参照資料：約24時間の体内時計と、陰陽の時間分類](https://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---"
      },
      {
  "id": "lecture-lifedynamics-9",
  "stageId": "stage-1",
  "stageTitle": "身体の基本",
  "lectureNumber": 5,
  "seriesId": "lifedynamics",
  "lessonNumber": 9,
  "title": "季節・環境への適応を理解する",
  "subtitle": "天人相応、季節変化、地域・生活環境・個人差",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "天人相応、春生・夏長・秋収・冬蔵の伝統的な説明、地域・生活環境・個人差",
  "canDo": "季節の伝統的な分類と個人の生活記録を分け、画一的な生活指示を避けられる",
  "goals": [
    "春の生じる、夏の成長、秋の収める、冬の蔵するという特徴を、春生・夏長・秋収・冬蔵の言葉で説明できる",
    "季節との関係を候補として考え、症状の原因や季節病を決めない",
    "地域・空調・照明・仕事などの違いを確認し、同じ季節名から一律の生活指示を作らない"
  ]
},
  "keyPoints": [
  "天人相応は自然環境と人との関係を捉える伝統的な考え方",
  "生・長・化・収・蔵を季節の役割の説明として学ぶ",
  "季節表は気血の深さや病気を測定・予測する一覧ではない",
  "同じ季節でも地域・室内環境・生活背景は異なる",
  "季節の配当から食品・睡眠・治療の一律の指示を作らない"
],
  "summary": "季節を春生・夏長・秋収・冬蔵で整理し、環境と人との関係を学びます。地域・空調・生活背景を確認し、季節の配当と個人の症状・生活指示を区別します。",
  "references": [
  {
    "id": "life-9-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=17",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "p.5（PDF 17ページ）の46・47・48番、p.40（PDF 52ページ）の461・462・464番で五時・五気・五化、春夏養陽・秋冬養陰・四気調神の伝統用語を確認。日本の土用・梅雨との同一性や治療効果を示す資料ではありません。"
  },
  {
    "id": "life-9-lingshu-four-times",
    "type": "classic",
    "title": "黄帝内経霊枢 順気一日分為四時",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/huangdi-neijing/shun-qi-yi-ri-fen-wei/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "春生・夏長・秋収・冬蔵という表現と、一日を四時にたとえる原文の記述を確認。"
  },
  {
    "id": "life-9-suwen-seasonal-spirit",
    "type": "classic",
    "title": "黄帝内経素問 四気調神大論",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/huangdi-neijing/si-qi-diao-shen-da-lun",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "春の発陳と冬の閉蔵、季節に応じた生活の記述、春夏養陽・秋冬養陰を原典で確認。現代の睡眠時間や運動量の指示・予防効果ではありません。"
  },
  {
    "id": "life-9-suwen-zangqi",
    "type": "classic",
    "title": "黄帝内経素問 蔵気法時論",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/wiki.pl?chapter=994399&if=en",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "脾主長夏の記述を確認。古典の月や長夏と現代日本の梅雨・土用の同一性は示していません。"
  },
  {
    "id": "life-9-suwen-taiyin-yangming",
    "type": "classic",
    "title": "黄帝内経素問 太陰陽明論",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/huangdi-neijing/tai-yin-yang-ming-lun/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "脾は各十八日寄治し一つの時を専らにはできないとする別の季節区分を確認。"
  },
  {
    "id": "life-9-dopico-2015",
    "type": "paper",
    "title": "Widespread seasonal gene expression reveals annual differences in human immunity and physiology",
    "source": "Nature Communications 6, 7000",
    "url": "https://www.nature.com/articles/ncomms8000",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原著抄録と血球構成の結果（Fig. 4）を確認。地域によるパターンの違いを含む観察研究で、季節から個人の病因・東洋医学の配当・養生の予防効果は推定できません。",
    "authors": "Dopico XC et al.",
    "year": 2015,
    "doi": "10.1038/ncomms8000",
    "pmid": "25965853"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
  "contentMarkdown": "## 導入：季節の変化と生活の記録\n\n「春になると理由もなくイライラして頭痛がする。梅雨になると身体が鉛のように重くなる。秋になると寂しさを感じて咳が出る。冬になると古傷が痛み、足腰が冷える──季節との関係を考える候補はあるが、同じ季節に現れたことだけで原因が確認されたわけではない。」\n\n**天人相応（てんじんそうおう）**は、自然環境と人の関係を重視する伝統的な考え方です。ここでは、季節の特徴を表す言葉と、個人の生活の記録を分けて学びます。\n\n前のレッスンでは昼夜の過ごし方を学びました。本講では四季の伝統的な説明と、長夏などを加えた五時の分類を学びます。\n\n---\n\n## 第1節：四季と五時を表す伝統的な言葉\n\n『霊枢』順気一日分為四時に「春生、夏長、秋收、冬藏」とあります。[^life-9-lingshu-four-times] WHOの標準用語資料（2022年）では五時（春・夏・長夏・秋・冬）と五化（生・長・化・収・蔵）をそれぞれ整理しています。[^life-9-who-terminology-scope-2022] いずれも伝統的な分類です。\n\n| 季節 | 伝統的な学習表現 | 学ぶ視点 |\n| :--- | :--- | :--- |\n| 春 | 生・昇発 | 生じる、上へ外へという説明 |\n| 夏 | 長・発散 | 成長、外へ広がるという説明 |\n| 長夏 | 化 | 変化するという説明 |\n| 秋 | 収・収斂 | 収める、内へ向かうという説明 |\n| 冬 | 蔵・閉蔵 | 蔵する、蓄えるという説明 |\n\n『素問』蔵気法時論では脾を長夏に配し、[^life-9-suwen-zangqi] 太陰陽明論では四時それぞれの十八日を脾に関連づけています。[^life-9-suwen-taiyin-yangming] このように季節の区切りには異なる整理があり、長夏を日本の梅雨や四季の境目の土用に一対一で対応させることはできません。この表は気血の深さや病気を測定したものではありません。\n\n- **春の「生」**: 生じる・のびるという特徴に注目する。\n- **夏の「長」**: 成長・外への広がりという特徴に注目する。\n- **秋の「収」**: 収めるという特徴に注目する。\n- **冬の「蔵」**: 蔵するという特徴に注目する。\n\n---\n\n## 第2節：季節と体調の関連を観察する\n\n東洋医学では自然環境と人の状態との関係を伝統理論で説明することがあります。ただし、季節との関連を見いだすことと、個人の症状の原因を確定することは別です。\n\n架空の学習例として、Aさんが「梅雨の週に身体が重い」と記録したとします。\n\n- **観察事実**：本人が重さを感じたことと、その週の記録。\n- **説明候補**：伝統理論で湿などとの関係を考える。ただし梅雨という暦だけでは湿を原因として確認できない。\n- **追加確認**：実際の室温・湿度、屋内外の仕事、睡眠、前週からの変化、他の症状。\n\n解答では「梅雨だから脾が麻痺した」とせず、記録と候補を分けます。夏の全エネルギーが体表に集まる、秋風が肺へ直接入るといった比喩を、消化不良や感染症の実際の機序として使いません。\n\n---\n\n## 📘 詳しく学ぶ：『素問』四気調神大論の養生哲学\n\n『黄帝内経素問』の冒頭に位置する「四気調神大論」は、季節に応じた生活態度（調神）を述べた篇です。\n\n- **春（発陳・はっちん）**：古典は天地と万物が生じる季節として、夜に寝て早く起き、庭をゆったり歩き、髪や身体をゆるめて志を伸ばす、と述べます。\n- **冬（閉蔵・へいぞう）**：水が凍り地が裂ける季節として、早く寝て遅く起き、日光を待ち、寒さを避け暖かくして陽を乱さない、と述べます。\n\n同篇には「春夏養陽、秋冬養陰」という説明もあります。[^life-9-suwen-seasonal-spirit] WHOの四気調神などの用語整理は、古典のこうした季節と生活態度の関係を読む手掛かりになります。[^life-9-who-terminology-scope-2022] 現代の予防効果、睡眠時間、運動量を証明する資料ではありません。\n\n---\n\n## ⚠️ 判断の注意点：古典の教えを「一律の命令」にしてはならない\n\n古典に書かれた季節の養生法を、現代の患者にそのまま一律に押し付けてはなりません。\n\n例えば「冬は早く寝て遅く起きるのが良い」からといって、現代のビジネスパーソンに「毎日朝9時まで寝ていなさい」と指示することは現実的ではありません。また、北海道に住む人と沖縄に住む人、エアコンの効いたオフィスで一日中座っている人と屋外で働く農業従事者では、受ける環境負荷が全く異なります。\n季節の表現を学ぶ際も、**本人の生活環境・身体の状態・地域を具体的に確認すること**が大切です。冷房や仕事の状況は確認する情報です。それだけで特定の食品や対処が必要だとは決めません。\n\n---\n\n## 🔬 現代医学との比較：季節と遺伝子発現の観察研究\n\nDopicoら（2015）はヒトの遺伝子発現や血液の細胞構成を解析し、一部に季節との関連を報告しました。血球構成の季節変化は英国とガンビアで異なっていました。[^life-9-dopico-2015]地域・採血条件・測定対象を考慮して読む観察研究で、春は肝、夏は心という五行の配当や、季節の養生法による予防効果を実証したものではありません。\n\n[参照資料：季節と遺伝子発現の観察研究](https://www.repository.cam.ac.uk/items/a6b8fdcd-1bd0-455c-9757-478891e67572)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---",
  "seriesTitle": "第5章 生命機能論"
},
      {
  "id": "lecture-lifedynamics-10",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "lectureNumber": 4,
  "seriesId": "lifedynamics",
  "lessonNumber": 10,
  "title": "正常な調節と、失調の入口を区別する",
  "subtitle": "正気の充足、負荷と回復、虚実への導入",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "生理的な変動と持続する訴え、正気・虚実の伝統的な説明、原因の評価と未確認事項",
  "canDo": "症状の経過や生活への影響を確認し、伝統的な失調の候補と医学的な判断を分けられる",
  "goals": [
    "休息の前後で症状がどう変わり、どのくらい続いたかを記録して、一時的な変化と続く訴えを比べられる",
    "正気を伝統的な働きの説明として学び、病気にならない保証としない",
    "虚実の言葉を病機論への予告として読み、検査結果や薬の適応を決めない"
  ]
},
  "keyPoints": [
  "健康や病気の有無を一つの変化だけで確定しない",
  "正気は適応・防御・回復等を説明する伝統用語で、測定された免疫値ではない",
  "持続・経過・生活への影響は確認する観点で、診断の三条件ではない",
  "検査に異常がないことと、原因や失調を確認したことは違う",
  "解熱剤等の使用・中止を、正邪や虚実の分類だけで決めない"
],
  "summary": "日常の変化と続く訴えを、いつ始まり、休息でどう変わり、生活にどんな支障があるかという点から比べます。正気・虚実の伝統的な説明と、検査結果や医薬品の適応の判断を分けて学びます。",
  "references": [
  {
    "id": "life-10-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=43",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "p.31（PDF 43ページ）の365番で正気、p.96（PDF 108ページ）の944・945番で虚実と虚実弁証の伝統用語を確認。免疫・回復の実測、診断精度、治療効果を示す資料ではありません。"
  },
  {
    "id": "life-10-suwen-cifa",
    "type": "classic",
    "title": "黄帝内経素問遺篇 刺法論",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/text.pl?if=gb&node=82863&show=parallel",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "遺篇として伝わる刺法論の疫病についての問答に「正氣存內、邪不可干、避其毒氣」があることを確認。感染防止や治療効果を実証した資料ではありません。"
  },
  {
    "id": "life-10-suwen-tongping",
    "type": "classic",
    "title": "黄帝内経素問 通評虚実論",
    "source": "中国哲学書電子化計劃（黄帝内経）",
    "url": "https://ctext.org/huangdi-neijing/tong-ping-xu-shi-lun/zhs",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "虚実を問う冒頭の「邪氣盛則實、精氣奪則虛」を確認。調経論ではありません。"
  },
  {
    "id": "life-10-mcewen-1998",
    "type": "review",
    "title": "Protective and Damaging Effects of Stress Mediators",
    "source": "New England Journal of Medicine 338, 171–179",
    "url": "https://www.nejm.org/doi/10.1056/NEJM199801153380307",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "原著の総説でアロスタシス・アロスタティック負荷の概念を確認。伝統用語との同一性や教材の診断精度を実証した研究ではありません。",
    "authors": "McEwen BS",
    "year": 1998,
    "doi": "10.1056/NEJM199801153380307",
    "pmid": "9428819"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
  "contentMarkdown": "## 導入：どこまでが「正常」で、どこからが「病気」なのか？\n\n「全力疾走した後に心臓がバクバクし、汗が吹き出すのは病気だろうか？ 運動に伴う変化という情報を確認する。しかし、椅子から立ち上がっただけで心臓が激しく波打ち、冷や汗が止まらないとしたらどうか？ 経過や他の症状を確認し、医学的な評価を考える必要がある。では、その境界線はどこにあるのか？」\n\n臨床の現場において、患者は多種多様な身体の違和感を訴えます。しかし、その中には「身体が環境に適応しようと健全に奮闘している正常なサイン（生理的代償）」と、「生体の自己調整システムの限界を超えて固定化してしまったサイン（病理的失調）」が混在しています。\n\n本レッスンでは、正気の説明を確認し、日常の変化と持続する訴えを経過から比較します。第2節の表で、記録することと、その情報だけでは決められないことを分けます。\n\n---\n\n## 第1節：健康とは「復元力のあるゆらぎ」である\n\n東洋医学において、「健康」とは検査数値が一定値でピタッと静止していることではありません。\n\n暑さ・寒さや活動などに伴って心拍や発汗が変化することがあります。WHOの伝統医学の標準用語資料（2022年）は、適応・防御・回復など身体の働きをまとめた用語として**「正気（せいき）」**を説明しています。[^life-10-who-terminology-scope-2022] 心拍や発汗の変化から正気の量を測定したり、レジリエンスや免疫の測定値と同一視したりはしません。\n\n『素問』遺篇として伝わる刺法論の疫病に関する問答には「正氣存內、邪不可干、避其毒氣」とあります。[^life-10-suwen-cifa] 正気と病的な要因の関係を述べた古典の表現です。正気が十分なら感染しないという保証ではなく、現在の感染対策や医療を代用するものでもありません。\n\n---\n\n## 第2節：経過を記録する三つの観点\n\n訴えを聞いたら、休息の前後、活動や食事との関係、ほかの変化を確認します。次の表は、経過を記録する三つの観点です。この三点だけで、生理的な調整反応か病理的な失調か、正常か異常かを判定することはできません。\n\n| 確認する観点 | 記録すること | それだけでは決められないこと |\n| :--- | :--- | :--- |\n| **1. 可逆性** | 休息の前後で変化したか、いつまで続いたか。 | 回復したから病気がない、続いたから特定の病機、とは言えない。 |\n| **2. 刺激との関係** | 運動・食事・環境などの前後と、本人の感じ方。 | 刺激と同時だったという情報だけでは原因を確定できない。 |\n| **3. 他の変化** | 食欲・睡眠・排泄など、普段との差があるか。 | 複数の症状があっても、一つの悪循環や同じ原因とは限らない。 |\n\n---\n\n## 第3節：虚実の入口 ― 「偏在」としてのアンバランス\n\n偏在は、部位ごとに異なる不足・過剰を関連づける伝統的な説明です。病気の初期に必ず現れる、あるいは最も多いサインだとは扱いません。\n\n### 1. 上実下虚（じょうじつげきょ）の兆候\n「上に実、下に虚」という異なる部位の関係を表す伝統用語です。のぼせと足の冷えがある場合も、まずそれぞれの訴えと経過を記録します。その二つだけで上実下虚を確定したり、中焦の停滞やエネルギー量を測定したりはできません。\n\n### 2. 本虚標実（ほんきょひょうじつ）の芽生え\n根本となる虚と、表に現れる実の関係を説明する用語です。疲労と肩こりが同時にあることから、虚実挟雑や老廃物の蓄積を証明したとは扱いません。関連づけるには、支持する情報・合わない情報・未確認事項を比較する必要があります。\n\n---\n\n## 📘 詳しく学ぶ：『素問』通評虚実論にみる虚実\n\n『黄帝内経素問』通評虚実論は、虚実を問う冒頭で「邪氣盛則實、精氣奪則虛」と述べます。[^life-10-suwen-tongping]\n\nWHOの標準用語資料（2022年）では、虚実は邪気と正気の相対的な強弱を整理する分類であり、実は病的な要因の盛んな状態、虚は正気の不足を指します。[^life-10-who-terminology-scope-2022] 実は身体全体が元気であることと同義ではありません。虚と実を関連づける説明は後の病機論で学びます。痛みの強さだけで虚実を決めたり、検査に異常がないことから四診で機能的な病気を確認したと扱ったりはしません。\n\n---\n\n## ⚠️ 判断の注意点：症状の分類から薬を判断しない\n\n発熱・発汗などの変化を、正邪や虚実だけで正常・異常に分類しません。症状の経過、他の情報、必要な医学的な評価を確認します。\n\n解熱剤などが「衛気の戦いを妨げ、邪気を深部へ入れて慢性化させる」と判断する根拠に、伝統的な分類は使えません。処方薬の使用・中止を教材から自己判断せず、医学的な適応や医療者の指示を確認します。\n\n---\n\n## 🔬 現代医学との比較：ストレスへの適応と、累積する負担の概念\n\nMcEwen（1998）は、変化によって安定を保つ適応をアロスタシス、ストレスに応答する生理系の累積的な負担をアロスタティック負荷として説明しました。[^life-10-mcewen-1998]急性の応答が身体を守る面と、長期の負担が生じる面を区別する概念の解説です。伝統的な「気虚」「肝鬱」などの診断精度や、教材の点数から個人の負荷を測定できることを示した臨床試験ではありません。\n\n[参照資料：ストレスへの適応と、累積する負担の概念](https://www.nejm.org/doi/abs/10.1056/NEJM199801153380307)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---"
},
      {
        id: "lecture-lifedynamics-11",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 4,
        seriesId: "lifedynamics",
        lessonNumber: 11,
        title: "生命システムを統合して説明する",
        subtitle: "生成・分配・防御・排泄・貯蔵の関係",
        duration: "22分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "生成・分配・防御・排泄・貯蔵の伝統的な役割、複数の臓腑の関係、学習モデルと医学的な因果の区別",
  "canDo": "一つの役割を複数の臓腑に関係づけ、説明したモデルと未確認の因果を分けられる",
  "goals": [
    "生成・分配・防御・排泄・貯蔵の五つの役割について、関連する臓腑の用語を挙げて説明できる",
    "精と身体の諸概念の関係を、遺伝子や発生過程の同一視を避けて読む",
    "五神・五臓の関係を伝統的な配当として学び、症状の因果や治療設計を確定しない"
  ]
},
        keyPoints: [
  "五つの役割は学習の整理で、すべての機能を説明する測定結果ではない",
  "水液の説明で肺・脾・腎・三焦などの関係を比較する",
  "身体形成の図式を遺伝情報から組織が形成される順序と同一視しない",
  "五神の配当や臓腑の関係から、精神症状や治療効果を決めない",
  "ネットワークという比喩と、研究で検証された因果関係を分ける"
],
        summary: "生成・分配・防御・排泄・貯蔵の五つの役割に、学んだ臓腑の用語を当てはめて振り返ります。津液の例で肺・脾・腎・三焦の関係を説明し、その説明だけでは医学的な原因や治療効果は確認できないことを確かめます。",
        references: [
  {
    "id": "life-11-who-terminology-scope-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "公式PDF検索索引のp.6（#59・60 五臓所蔵・五臓所主）、p.11（#116・117 脾主運化・脾主統血）を確認。全文未取得。用語の標準化資料で、現代生理学との同一性、診断精度、治療効果の根拠には用いません。"
  },
  {
    "id": "life-11-suwen-jingmai",
    "type": "classic",
    "title": "『黄帝内経素問』経脈別論篇",
    "source": "中國哲學書電子化計劃",
    "url": "https://ctext.org/huangdi-neijing/jing-mai-bie-lun/zh",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "本文の飲水から胃・脾・肺・膀胱への関連を確認。現代の水分代謝経路や治療効果を検証したものではありません。"
  },
  {
    "id": "life-11-suwen-linglan",
    "type": "classic",
    "title": "『黄帝内経素問』霊蘭秘典論篇第八",
    "source": "中國哲學書電子化計劃",
    "url": "https://ctext.org/wiki.pl?chapter=318321&if=en",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "公開原文の検索索引と関連段落で十二官の配当・相失しない旨を確認。全文ページは取得できていません。官職へのたとえであり現代の臓器関係の実証ではありません。"
  },
  {
    "id": "life-11-barabasi-2011",
    "type": "review",
    "title": "Network medicine: a network-based approach to human disease",
    "source": "Nature Reviews Genetics 12, 56–68",
    "authors": "Barabási AL, Gulbahce N, Loscalzo J",
    "year": 2011,
    "doi": "10.1038/nrg2918",
    "pmid": "21164525",
    "url": "https://www.nature.com/articles/nrg2918",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-28",
    "note": "出版社公開の要旨・Key Points・用語解説を確認。分子ネットワークと疾患の関係の総説で、五臓配当・伝統理論や鍼灸の効果を検証した研究ではありません。"
  },
  {
    "id": "life-nccih-research-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
  }
],
          contentMarkdown: "## 導入：オーケストラとしての生命システム\n\n一つの働きに複数の臓腑が関わることを、オーケストラにたとえて考えます。これは役割の関係を覚える比喩で、医学的な機序が同じだと確認されたことを意味しません。\n\n私たちはここまで、生命機能論の様々な側面──精気血津液神、飲食と呼吸、営気と衛気、三焦、表裏関係、昇降出入、日夜と季節のリズム、そして虚実の境界線を学んできました。\n\nこの講では、生成・分配・防御・排泄・貯蔵の五つの役割に分けて、学んだ用語を整理します。津液の例では、肺・脾・腎・三焦を関連づけて説明する練習をします。\n\n---\n\n## 第1節：五つの役割で整理する\n\nここでは、学んだ役割を生成・分配・防御・排泄・貯蔵の五つの見出しで整理します。人体の全機能を網羅した分類や、測定された反応経路ではありません。\n\n1. **【生成（せいせい）】― 飲食・呼吸から得られるもの**:\n   - 担当：脾胃（水穀の精微）・肺（清気）・腎（原気に関わる伝統的な説明）。\n   - 飲食と呼吸を、気・血・津液・宗気の生成という伝統的な説明と関連づける。\n2. **【分配（ぶんぱい）】― 全身への輸送と供給**:\n   - 担当：心（主血脈）・肺（宣発粛降）・肝（疏泄）・三焦（水道）・脾（統血）。\n   - 巡りに関連する役割を比べる。脾の統血は、血を脈内に保つ働きの伝統的な説明であり、精や血の貯蔵とは区別する。[^life-11-who-terminology-scope-2022]\n3. **【防御（ぼうぎょ）】― 外敵の遮断と内部環境の保護**:\n   - 担当：衛気（体表の防御）・肺（宣発や体表との関係）など。\n   - 外界の影響への防御を伝統的に説明する。感染や免疫の状態を測定する定義ではない。\n4. **【排泄（はいせつ）】― 清濁の区別と排出**:\n   - 担当：大腸（便）＋ 膀胱（尿）＋ 肺（呼気）＋ 皮膚（汗）＋ 腎（気化開閉）。\n   - 濁や水分の排出の伝統的な説明を比べる。濁気を現代医学で測定される特定の代謝産物と同一視しない。\n5. **【貯蔵（ちょぞう）】― 資源の備蓄と次世代への継承**:\n   - 担当：腎（蔵精）・肝（蔵血）。\n   - 腎の蔵精・肝の蔵血など、蔵する役割を比較する。余剰エネルギーの量や生殖能力を測定する定義ではない。\n\n同じ臓腑に複数の役割があることや、一つの働きに複数の臓腑が関連づけられることに注目します。この順に生化学反応が起こると考えるのではありません。\n\n---\n\n## 第2節：津液に関わる複数の役割\n\n伝統理論では、**一つの働きに複数の臓腑を関連づけて説明します。** 以下では、津液の役割を例に比べます。\n\n### 例：津液を変える・配る・調整する\n津液の生成・輸布・排出の役割を、伝統理論では肺・脾・腎などに関連づけます。ここでの腎は、解剖学的な腎臓の定義と同一ではありません。\n- **肺**：通調水道として津液の分布や下降に関わる。\n- **脾**：運化として飲食から得たものを変えて運ぶ。\n- **腎**：主水・気化として水分の扱いや排泄の調整に関わる。\n- **三焦**：水道や上・中・下の領域の働きに関わる。\n\n『素問』経脈別論には、飲水を胃から脾へ、脾から肺へ、通調水道を経て膀胱へ関連づける記述があります。[^life-11-suwen-jingmai] 腎・三焦を含む上の整理は、既習の伝統用語を組み合わせたものです。原文の一文がすべての役割を列挙しているわけではありません。\n\nこの関係は、同じ津液を異なる機能から説明するための整理です。この学習モデルから、特定の臓器の病気を別の臓腑が代わりに補うことや、治療効果を保証することはできません。\n\n---\n\n## 第3節：精と身体の諸概念の関係を振り返る\n\n第2講で学んだ精と身体の諸概念の関係を、次の六つの項目で振り返ります。\n\n1. **精** ➜ 成長・発育の基盤に関連づける。\n2. **髄・髄海** ➜ 精や腎との関係を学ぶ伝統用語。\n3. **骨** ➜ 腎との関係に注目する。\n4. **血脈** ➜ 心との関係に注目する。\n5. **肌肉** ➜ 脾との関係に注目する。\n6. **皮毛** ➜ 肺との関係に注目する。\n\nこの段階の図式は、精と身体の諸概念の関係を学ぶ補助です。精を遺伝情報と同一視したり、組織の実際の発生順序をこの六項目から導いたりしません。WHOの標準用語資料（2022年）では、五臓所主として心と血脈、肺と皮、脾と肉、肝と筋、腎と骨を関連づけています。五臓所蔵の神・魄・魂・意・志も伝統的な配当です。[^life-11-who-terminology-scope-2022]\n\n---\n\n## 📘 詳しく学ぶ：『素問』霊蘭秘典論の「十二官の協調」\n\n『黄帝内経素問』霊蘭秘典論篇第八は、十二の臓の相互関係を官職にたとえて説明します。次は同篇の配当の一部です。[^life-11-suwen-linglan]\n\n- 心は君主、肺は補佐する官、肝は将軍、胆は決断の官にたとえられる。\n- 脾胃は食料を扱う官として一緒に記され、腎は作強の官とされる。\n- 膻中・大腸・小腸・三焦・膀胱も取り上げられている。\n\n同篇は「凡此十二官者、不得相失也」と述べ、互いの役割が失われないことを重視します。官職の比喩は古典の説明であって、現代の臓器の階層や「生命」の医学的な定義、具体的な治療効果ではありません。\n\n---\n\n## ⚠️ 判断の注意点：「原因臓器」を一つに特定しようと焦らない\n\n複数の臓腑の関係を考えるときも、記録された情報と仮説を分けます。「ストレス→脾虚→血虚→不眠」のような連鎖を、記述だけで確定した因果関係にはしません。血虚は貧血や造血障害の同義語ではありません。\n\n支持する情報、合わない情報、未確認事項を比較します。この正常な機能の章では、患者の治療設計や病名の確定へ飛び越えません。\n\n---\n\n## 🔬 現代医学との比較：遺伝子・タンパク質の関係を扱うネットワーク医学\n\nBarabásiら（2011年刊行の総説）は、遺伝子・タンパク質などを要素として、相互作用や疾患関連の情報からネットワークを組み立てる研究の考え方を整理しました。[^life-11-barabasi-2011]例えば、関連する遺伝子を共有する疾患同士を結びつけるモデルがあります。結びつきの根拠と使用データが必要で、すべての線が因果関係を意味するわけではありません。五臓の配当図や「多重サポート」が実際の臓器代償を保証するという根拠にはしません。\n\n[参照資料：遺伝子・タンパク質の関係を扱うネットワーク医学](https://www.nature.com/articles/nrg2918)。ここに紹介する測定・観察・概念の説明を、伝統用語や個別の治療効果の実証へ読み替えないようにします。\n\n---"
      },
      {
  "id": "lecture-lifedynamics-12",
  "stageId": "stage-1",
  "stageTitle": "基礎理論編",
  "lectureNumber": 4,
  "seriesId": "lifedynamics",
  "lessonNumber": 12,
  "title": "総合演習・次章への接続",
  "subtitle": "正常な連携を振り返り、五行で関係を整理する準備をする",
  "duration": "15分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "精気血津液神、飲食と呼吸、営衛・三焦・表裏・昇降出入の復習、五行論への接続",
    "canDo": "正常な働きの伝統的な連携を説明し、次章で整理する関係と未習の応用を分ける",
    "goals": [
      "生成・巡り・排泄から一つ選び、関係する用語と臓腑の役割を添えて説明できる",
      "学習モデルと現代の生理機構を同一視しない",
      "五行論で既習の臓腑と連携を整理する目的を説明する"
    ]
  },
  "keyPoints": [
    "生命機能論で学んだ生成・連携は伝統的な正常機能の説明モデル",
    "モデルの経路は解剖学的な物質の追跡や病気の予測を測定したものではない",
    "次章は五行論で、既習の臓腑と正常な関係を整理する"
  ],
  "summary": "生命機能論で学んだ正常な働きと連携を振り返り、気血津液・臓腑・営衛・三焦などを関係づけて整理します。次の五行論では臓腑などの関係の分類を学びます。病機や治療の推論は、その後の章で扱います。",
  "references": [
    {"id": "life-12-suwen-jingmai", "type": "classic", "title": "『黄帝内経素問』経脈別論篇", "source": "中國哲學書電子化計劃", "url": "https://ctext.org/huangdi-neijing/jing-mai-bie-lun/zh", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "飲水について胃・脾・肺・膀胱の関係を述べ、飲食物一般の説明とは別の記述であることを確認。現代の消化吸収や排泄の経路を検証した資料ではありません。"},
    {"id": "life-12-niddk-digestion", "type": "guideline", "title": "Your Digestive System & How it Works", "source": "National Institute of Diabetes and Digestive and Kidney Diseases (NIH)", "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works", "bibliographyStatus": "matched", "claimsStatus": "source-checked", "sourceCheckedAt": "2026-12-28", "note": "小腸で栄養素の大部分と水分が吸収され、血液・リンパによる運搬と大腸での水分吸収・便の形成が説明されることを確認。伝統用語との同一性を示す資料ではありません。"},
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "方法や対象による研究結果の違いと、安全上の注意を参照しました。通常の医療に代えたり受診を遅らせたりしないことが前提です。伝統理論の実証、症状の原因や個別経穴の効果の判断、特定の薬・施術の推奨には用いません。"
    }
  ],
  "contentMarkdown": "## 導入：正常な連携を振り返る\n\n生命機能論では、精・気・血・津液・神、飲食と呼吸、営衛、三焦、表裏、昇降出入などを学びました。最終レッスンでは、それぞれの役割を一つの正常な説明としてつなげます。\n\n学習モデルを説明できることと、生体内の物質を実測して追跡したこと、症状の原因や治療を判断できることは別です。\n\n## 第1節：生成・巡り・排泄の整理\n\n| 視点 | この章で学んだ用語の例 | 振り返りの問い |\n| :--- | :--- | :--- |\n| **生成** | 飲食と呼吸、水穀の精気・清気 | 何に由来すると説明しているか |\n| **巡り・分配** | 営衛、三焦、昇降出入 | どの役割・領域・方向を説明しているか |\n| **排泄と連携** | 津液、臓腑の役割、表裏関係 | どの働きを相互に関連づけているか |\n\n臓腑論で学んだ名称を用いて、各欄に一つずつ役割を加えてみましょう。生成の説明は細胞の代謝工程、三焦の説明は特定の解剖学的な水路と同一視しません。\n\n## 第2節：ひとつの関係を根拠とともに説明する\n\n例えば「脾の運化は、飲食物の精微を運び変化させる働きとして説明される」と書きます。根拠は教材で学んだ運化の役割です。次に「これは伝統用語の説明で、消化吸収を検査や測定で確認した結果ではない」と、説明の範囲を添えます。\n\n**水分の例で根拠を確かめる：** 『素問』経脈別論には、飲水を胃・脾・肺・膀胱の働きと関連づけた記述があります。[^life-12-suwen-jingmai] これを「受ける・変える・配る・調整する」という学習用の動詞に整理します。古典の食物についての記述とは区別し、食物が胃から脾臓・肺へ移動する道筋や、不要なものがすべて尿になるという説明にはしません。\n\n**現代生理学との比較：** 小腸は栄養素の大部分や水分を吸収し、栄養素は血液やリンパを介して運ばれます。大腸では水分の吸収や便の形成も行われます。[^life-12-niddk-digestion] 古典の臓腑用語とこれらの器官や働きを一対一に対応づけないことが大切です。\n\n正常な連携を知ることは、失調を学ぶ準備になります。ただし、モデルの一部を逆にしただけで、病気の原因や証を確定できるわけではありません。病機の分類、四診の情報整理、治法の考え方は後の章で順に学びます。\n\n## 第3節：次章「五行論」への接続\n\n次の[五行論](/curriculum/lecture-wuxing-1)では、木・火・土・金・水の性質と相生・相剋を学びます。既習の五臓やその正常な役割を、五つの分類と関係で整理することが目的です。\n\nその後に経絡・経穴の基礎を学び、病機論・診断論・治療戦略論へ進みます。未習の弁証・配穴をこの章の修了条件にはしません。\n\n### 理解の確認\n\n生成・巡り・排泄のうち一つを選び、伝統用語による説明、その根拠、まだ確認していないことを分けて書いてください。"
},
            {
  "id": "lecture-pathomechanism-1",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 1,
  "title": "病機とは何か",
  "subtitle": "病因・病機・症状・証を分け、説明の根拠と未確認事項を示す",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "病因・病機・症状・証の違い、循環論法、仮説を見直すための情報",
    "canDo": "架空例の報告と解釈を分け、病機を考えた根拠と、まだ確認していないことを書く。",
    "goals": [
      "残業が増えたという背景の記録と、それが症状の原因だと確かめたことを区別できる",
      "病機を変化の仮説、証を現時点の分類として説明する",
      "循環論法を避け、追加情報と別の説明を確認する"
    ]
  },
  "keyPoints": [
    "症状の報告、観察所見、背景、解釈を分けて記録する",
    "伝統的な病機・証と、検査で確認した機序・医学的な病名を同一視しない",
    "仮説の支持情報だけでなく、合わない点と不足情報を残す"
  ],
  "summary": "残業の増加と食後の張り・げっぷを記した架空例で、病因・病機・症状・証を区別します。本人が話したこと、伝統理論で考えた説明、まだ確認していないことを分けて記録します。",
  "references": [
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：病機を仮説として学ぶ\n\n生命機能論では、気血津液や臓腑の役割、昇降出入などの伝統的な説明を学びました。病機論では、それらの働きの失調をどのように考えるかを扱います。\n\n病機は病気の発生・進行・変化の仕組みを指す伝統用語です。個々の例で病機を説明するときは、得られた情報を整理するための仮説として扱います。伝統用語をつなげて説明できることと、実際の原因や生理機序を確認したことは区別します。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n例えば脾の運化は飲食物の精微の運搬・変化、胃の降濁は下へ送る方向と関連づけて学びました。こうした役割との違いに着目するのが、失調を考える一つの出発点です。\n\nただし、もたれを感じることから胃の運動を実測したことにはなりません。食事、睡眠、服薬、症状の経過などを確認し、伝統的な解釈と医学的な評価を分けて進めます。\n\n## 第2節：病因・病機・症状・証の四層峻別\n\n:::diagram pathomechanism-four-layers\n\n**架空例**：Aさんは「先週から残業が増え、夕食後にみぞおちが張って、げっぷが出る」と話しました。痛みの強さ、服薬、診察・検査結果はまだ記載されていません。\n\n| 用語 | 整理する問い | この例で書けること | 決められないこと |\n| --- | --- | --- | --- |\n| 病因 | 発症・悪化に何が関わったと考えるか | 残業や食事の変化を背景の候補として確認する | 残業が原因だったという確定 |\n| 病機 | どの働きがどう失調したと考えるか | 肝の疏泄と胃の下降の関係などを、伝統的な仮説として検討する | 胃の運動や神経活動を測定したという判断 |\n| 症状・所見 | 何が報告され、観察されたか | 夕食後の張りとげっぷは本人の報告。診察所見は未確認 | 記載のない舌・脈などの補完 |\n| 証 | 現時点の情報をどうまとめるか | 肝気犯胃などの分類が候補になるか、追加情報で比較する | 一つの候補や医学的な病名の確定 |\n\n証は現時点の状態をまとめる分類、病機は変化を説明する仮説として区別します。この例の残業は背景の候補です。残業の増加と症状の時期が分かっても、残業が原因だったと確認されたわけではありません。\n\n## 第3節：失調の起点と「循環論法」の排除\n\n「張るのは気滞だから。気滞と考えたのは張るから」とだけ説明すると、同じ情報と言葉を行き来し、別の根拠が加わりません。因果関係の物語を詳しくするだけでも、この問題は解決しません。\n\n**記録の修正例**：「食後の張りとげっぷを本人が報告。気滞などの伝統分類を候補として考える。食事内容・時刻、服薬、他の症状、発症前後の経過は未確認。追加情報で他の説明と比較する」。\n\n仮説に合う情報だけでなく、合わない情報も残します。忙しくない日にも同じ症状があれば、忙しさだけで説明できるかを見直します。\n\n## 第4節：現れ得る症状・所見と別の可能性（判断の限界）\n\n同じ腹部の不快感でも、部位、性質、食事との関係、経過、他の症状は異なります。伝統分類で気滞・寒・気虚・瘀血などを比較する場合も、候補ごとの根拠と不足情報が必要です。\n\n「寒」を体内が凍結した状態、「瘀血」を検査で血栓が確認された状態として説明しません。症状が長いことだけで、気滞から瘀血へ進んだとも決めません。医学的な原因や必要な評価は、これらの分類とは別に確認します。\n\n**小演習**：Aさんの記録を「本人の報告」「伝統的な解釈」「未確認事項」の三つに分けてください。\n\n**解答例**：本人の報告は残業の増加と夕食後の張り・げっぷ。伝統的な解釈は気滞などの候補。未確認事項は症状の詳細、食事・服薬、診察・検査結果です。未確認を「異常なし」と読み替えません。\n\n## 古典を参照するときの確認事項\n\n病機に関する古典を読む際は、底本、篇章、原文、訳文、前後の文脈を確かめます。本講では病機十九条の逐語照合は未完了のため、確定した原典引用としては掲載しません。古典の分類を学ぶことと、現代の患者の原因や治療効果を確認することは別です。\n\n## 研究との接点：分類と確認された機序を区別する\n\n伝統的な病因・病機・証と、現代医学の原因・病態生理・診断名は、比較することはできても同一の概念区分ではありません。本人の症状の報告と、診察・検査で得た所見も分けて記録します。\n\nWHOの標準用語資料（2022年、31ページ・用語番号364）では、病機を病気の発生・進行・変化の仕組みと定義しています。用語の標準化資料で、個別の病機や診断精度、治療効果を検証した根拠ではありません。\n\n次の[発症を左右する条件](/curriculum/lecture-pathomechanism-2)では、この区別を保ちながら、背景の要因をどう整理するかを学びます。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-2",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 2,
  "title": "発症を左右する条件",
  "subtitle": "外的負荷、身体の状態、生活背景、負荷の強さと持続",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "正気・邪気と発症条件の伝統的な整理、六淫・七情・飲食・労倦の基本、身体の状態と生活背景、観察と解釈の区別",
  "canDo": "病因の基本用語を説明し、生活背景の報告と原因の候補・未確認事項を分けて記録できる",
  "goals": [
    "正気・邪気を伝統的なモデルとして理解し、免疫検査や感染モデルと同一視しない",
    "六淫・七情・飲食・労倦の基本を区別し、環境・経過・身体の状態・生活背景を確かめる",
    "架空例の事実・解釈・要確認事項を分け、生活背景だけで病名や治療を決めない"
  ]
},
  "keyPoints": [
  "正気・邪気は身体の状態と病因を説明する伝統用語で、免疫の測定値や発症予測の計算式ではない",
  "六淫は風・寒・暑・湿・燥・火という分類で、日常の気候をすべて病因にはしない",
  "七情は正常な感情でもあり、飲食や労倦とともに背景・程度・経過を確認する",
  "出来事が症状に先行したことと、原因が確認されたことを区別する",
  "生活背景を理由に本人を責めず、伝統的な候補で必要な医学的評価や通常の医療を置き換えない"
],
  "summary": "正気は身体の正常な働き、邪気は病気に関わる要因を説明する伝統用語です。六淫・七情・飲食・労倦を比べ、出来事と体調の変化を別々に記録します。用語だけで感染の有無や治療を判断しません。",
  "references": [
  {
    "id": "path-onset-who-terms-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-24",
    "note": "公式PDF検索索引のp.23、269–274（病因分類・邪気）、p.24、281・284–288（六淫・七情・七情内傷・飲食失宜・労逸失度）とp.31、365（正気）の定義を確認。PDF全文は取得できていません。伝統用語の説明に限定し、免疫・感染モデルとの同一性、発症予測や治療効果の証明には用いません。"
  },
  {
    "id": "path-overstrain-who-terms-2007",
    "type": "book",
    "title": "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
    "source": "World Health Organization",
    "year": 2007,
    "url": "https://iris.who.int/bitstream/10665/206952/1/9789290612487_eng.pdf#page=54",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "公式PDF検索索引p.44（PDF54ページ）、1.6.73で労倦の定義を確認。全文未取得。現代医学の診断や因果・効果の証明ではありません。"
  },
  {
    "id": "path-nccih-tcm-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "本文の介入ごとに異なる研究結果、通常の医療を置換・遅延しない旨を確認。伝統的な分類そのものの証明や、個別の治療法の推奨には用いません。"
  },
  {
    "id": "path-nccih-reading-research",
    "type": "guideline",
    "title": "Know the Science: How To Make Sense of a Scientific Journal Article",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "url": "https://www.nccih.nih.gov/health/know-science/how-to-make-sense-of-a-scientific-journal-article/overview",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式本文とMethods・Results・Discussion/Conclusionの説明を確認。対象・比較・評価指標・限界を区別する学習に用います。特定の伝統的な病機や効能を証明するための引用ではありません。"
  }
],
  "contentMarkdown": "## 導入：同じ雨に濡れても、なぜ結果が違うのか？\n\n架空の二人が同じ日に雨に濡れ、一人だけ翌日に体調を崩したとします。この記述だけで「雨が原因」「正気が弱かった」と決めることはできません。雨に濡れたという出来事と、その後の体調、原因の解釈を分けて読む必要があります。\n\nこの講では、伝統的な病因の基本と、外的な条件・身体の状態・生活背景を整理する視点を学びます。正気や邪気を知ることは、感染の有無や病名を確定する検査を得ることではありません。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n**正気（せいき）**は、伝統理論で身体の正常な働き、外界への適応、防御、回復などをまとめて説明する用語です。**邪気（じゃき）**は、病気に関わる要因を伝統的な性質で説明するときの用語です。\n\nこれらは免疫細胞数や抗体価の測定結果ではなく、ホメオスタシスや感染モデルの同義語でもありません。衛気の防御作用を学んでも、衛気がウイルスを直接はね返す仕組みや、正気が十分なら病気にならないという保証には読み替えません。\n\n## 第2節：失調の起点 ― 正気と邪気を用いた整理\n\n正気と邪気の関係は、身体の状態と病因の双方を見るための伝統的なモデルです。「外的な条件だけを見る」「本人の体質だけを見る」という偏りを避ける視点として学びます。\n\nただし、邪気の強さに時間を掛け、その値が正気を超えれば発症するという計算式ではありません。二つを測定して発症を予測できるとも、実際の原因を半分ずつに分けられるとも言えません。分類の説明と、個人の発症機序の検証は異なる課題です。\n\n### 病因の基本用語\n\n| 区分 | この教材で学ぶ内容 | 読み違えないための確認 |\n| :--- | :--- | :--- |\n| 六淫（ろくいん） | 風・寒・暑・湿・燥・火という外因の分類 | 日常の気候がすべて病因になるとはしない |\n| 七情（しちじょう） | 喜・怒・憂・思・悲・恐・驚という情志 | 感情そのものを病気としない |\n| 飲食 | 食生活を背景として確認する観点 | 食事一つで原因や証を確定しない |\n| 労倦（ろうけん）・労逸 | 労倦は過度な活動に伴う疲労、労逸失度は過労と身体活動の不足の総称 | 本人の努力不足と解釈しない |\n\n七情は正常な感情を指し、その過度な状態による失調を伝統理論では七情内傷と呼びます。六淫の性質や具体的な病機は、複数の情報をそろえて学びます。これらの名称をウイルス、炎症、精神疾患の名称に一対一で置き換えないことが大切です。\n\n## 第3節：発症を左右する4大ファクター\n\n次の四つは、確認する情報を整理する学習上の枠組みです。すべての病気の原因を説明する一覧ではありません。\n\n| 観点 | 確認する問い |\n| :--- | :--- |\n| 外的な条件の質 | どんな環境・出来事があったか |\n| 強さと持続 | どのくらいの程度で、いつから続いたか |\n| 身体の状態 | 発症前後の体調、既往歴などはどうか |\n| 生活背景 | 食事・睡眠・活動、仕事や介護などの事情はどうか |\n\n出来事が症状に先行したことと、その出来事が原因と確認されたことは違います。生活背景を聞くときも、最初の仮説に合う情報だけを集めず、合わない経過や他の可能性を残します。\n\n## 第4節：現れ得る症状・所見と別の可能性（判断の限界）\n\n伝統理論で外邪や正気の不足を候補として考えても、そこから病名や具体的な治療を選ぶことはできません。発汗・補気などの原則は、後の治則論で学ぶ言葉であり、症状から自動的に選ぶ手順ではありません。\n\n**短い架空例**：学生Dさんは「今週は夜勤が続き、昨日からだるい」と話しました。診察・検査や他の症状の情報はありません。\n\n**解答例**：夜勤の継続とだるさの報告を記録し、関連の候補と不明点を分ける。\n\n- **観察した事実**：本人から夜勤の継続とだるさの報告があった。\n- **伝統的な解釈**：労倦や生活背景との関係を考える候補はある。\n- **要確認事項**：始まった時期、睡眠・活動の実際、他の症状、既往歴、必要な医学的評価。\n\n「夜勤で免疫が下がって感染した」と書くと、未確認の機序と病名を追加してしまいます。この時点で行えるのは情報の整理です。\n\n## 📘 詳しく学ぶ：古典の表現を読む範囲\n\n古典の正邪に関する表現は、その資料の時代・文脈・訳を確かめて読みます。本講では『霊枢』の原文や訳を逐語照合していないため、長い引用やその解釈を根拠として掲載していません。\n\n古典に記された関係を学ぶことと、現代の患者で原因や効果を検証することは区別します。古典の一文から、特定の生活背景なら必ず発症するという法則を導きません。\n\n## ⚠️ 判断の注意点：「原因探し」を患者への説教にしない\n\n夜勤や食事の時間には、仕事、介護、経済的な事情などの背景があります。発症を本人の養生不足や感情のせいにして責めるための分類ではありません。\n\n「何が続いていたか」「どのような制約があるか」を確認し、本人の言葉と学習者の解釈を分けて記録しましょう。必要な診察や通常の医療を、伝統的な説明で置き換えたり遅らせたりしません。\n\n## 🔬 研究との接点：伝統理論と医学的根拠を分ける\n\n六淫・七情・七情内傷・飲食・労逸失度・正気はWHO 2022年版、労倦は2007年版の公式PDF検索索引を照合しました。ページと確認範囲は参考資料欄に示しています。\n\n睡眠やストレスの研究では、何を負荷とし、何の変化を測ったかを確認します。夜勤の日数、睡眠時間、本人のだるさは別の情報です。ある指標の変化から、個人の感染の有無まで一段で結論づけず、研究が答えた問いを具体的に読み取りましょう。",
  "seriesTitle": "第8章 病機論"
},
      {
        id: "lecture-pathomechanism-3",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 5,
        seriesId: "pathomechanism",
        lessonNumber: 3,
        title: "気の不足と運動の失調",
        subtitle: "気虚と、気滞・気逆・気陥・気脱などの関係",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "気虚と気機失調の区別、気滞・気逆・気陥・気脱の意味、伝統的な整理と医学的評価の境界",
  "canDo": "働きの不足と滞り・方向の失調を比べ、本人の訴え、気虚・気滞などの候補、まだ確認していないことを分けて説明できる",
  "goals": [
    "気虚を機能の不足、気滞・気逆・気陥を運動の失調という伝統的な観点で区別する",
    "気脱を日常的な疲れと同じ分類として扱わず、用語だけで緊急性や病名を判断しない",
    "架空例で観察した事実・伝統的な解釈・要確認事項を分け、一つの症状から治療を決めない"
  ]
},
        keyPoints: [
  "気虚は、伝統理論で臓腑の働きや身体の活動を支える機能の不足を説明する用語",
  "気滞は滞り、気逆は上昇の過剰または下降の妨げ、気陥は気虚に伴う持ち上げ支える働きの不足に着目する",
  "気脱は極端な衰えを表す重い病態の用語で、通常の疲労の言い換えではない",
  "気虚と気滞は同時に説明される場合があり、必ず一定の順に進む段階ではない",
  "気の分類はATP量や自律神経の検査結果ではなく、病名や治療選択を自動的に決めない"
],
        summary: "気虚は働きの不足、気滞・気逆・気陥などは滞りや方向、支える働きの違いに着目します。「疲れやすく、食後にお腹が張る」という架空例を使い、本人の訴え・伝統的な候補・追加で確認することを分けます。",
        references: [
  {
    "id": "path-qi-who-terms-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式PDF検索索引のpp.36–37、417・419–425（気機失調・気虚・気脱・気逆・気陥・気滞等）とp.124、1105–1109（関連する証）の定義を確認。PDF全文は取得できていません。用語の説明に限定し、現代医学との同一性・診断精度・治療効果の証明には用いません。"
  },
  {
    "id": "path-qi-sinking-who-terms-2007",
    "type": "book",
    "title": "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
    "source": "World Health Organization",
    "year": 2007,
    "url": "https://iris.who.int/bitstream/10665/206952/1/9789290612487_eng.pdf#page=64",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "公式PDF検索索引p.54（PDF64ページ）、1.7.107–109（気逆・気陥・中気下陥）を確認。全文は未取得。用語の説明であり、診断精度や治療効果の証明ではありません。"
  },
  {
    "id": "path-qi-emergency-fdma",
    "type": "guideline",
    "title": "救急車を上手に使いましょう",
    "source": "総務省消防庁",
    "year": 2025,
    "url": "https://www.fdma.go.jp/publication/portal/items/portal002_japanese.pdf#page=4",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "令和7年10月版4ページの成人の緊急徴候（意識障害・急な呼吸困難）と119番通報の案内を確認。気脱の診断基準ではありません。"
  },
  {
    "id": "path-nccih-tcm-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "本文の介入ごとに異なる研究結果、通常の医療を置換・遅延しない旨を確認。伝統的な分類そのものの証明や、個別の治療法の推奨には用いません。"
  },
  {
    "id": "path-nccih-reading-research",
    "type": "guideline",
    "title": "Know the Science: How To Make Sense of a Scientific Journal Article",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "url": "https://www.nccih.nih.gov/health/know-science/how-to-make-sense-of-a-scientific-journal-article/overview",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式本文とMethods・Results・Discussion/Conclusionの説明を確認。対象・比較・評価指標・限界を区別する学習に用います。特定の伝統的な病機や効能を証明するための引用ではありません。"
  }
],
          contentMarkdown: "## 導入：不足と滞りは、何を比べているのか\n\n「疲れやすい」と「お腹が張る」という二つの訴えがあるとき、どちらも気の異常とだけ書くと、何を考えたのかが伝わりません。気虚は働きの不足、気滞は運行の滞りに着目する伝統用語です。同じ人について両方が候補になることもあります。\n\nこの講では、気血津液・臓腑・生命機能で学んだ正常な役割を手掛かりに、失調を比較します。気の五つの役割は[気の基本作用](/curriculum/lecture-qiblood-1)、動きの方向は[昇降出入](/curriculum/lecture-lifedynamics-7)で復習できます。分類名を覚えるだけでなく、その名前が説明する範囲と、まだ確認していないことを言葉にしましょう。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n気には推動・温煦・防御・固摂・気化という役割があり、気機は昇降出入という活動のあり方を表します。前者は「どのような働きを支えるか」、後者は「どのような動きとして説明するか」という観点です。\n\n臓腑論の脾の昇清、胃の降濁、肺の宣発・粛降も、この体系内での関係です。上へ・下へという説明は気の活動を整理する言葉で、血液・神経信号・胃の内容物の移動を同じものとして記述しているわけではありません。\n\n## 第2節：働きの不足を説明する気虚\n\n**気虚（ききょ）**は、伝統理論で臓腑の働きや身体の活動を支える機能が不足するという説明です。疲れやすさ、話す力の弱さ、自汗などは、その候補を考える際に学ぶ情報です。ただし、それぞれは気虚だけに現れる特徴ではありません。\n\n気虚はATP不足や生体エネルギーの測定値ではありません。「量が少ない」という教材上の表現を見ても、数値で測定した絶対量だと読み替えないことが大切です。食事、活動、休息、発症時期などを確かめ、説明に合わない情報も残します。\n\n## 第3節：運動の失調を区別する\n\n気機失調には複数の用語があります。次の表は概念を比較するためのもので、症状から病名を決める対応表ではありません。\n\n| 用語 | 伝統理論で注目する点 | 学習するときの問い |\n| :--- | :--- | :--- |\n| 気滞（きたい） | 気の運行が滞る | 張る感じの部位・変化・経過はどうか |\n| 気逆（きぎゃく） | 気の上昇が過剰になる、または下降が妨げられる | 上逆に関係する訴えの経過をどう記録したか |\n| 気陥（きかん） | 持ち上げ、支える働きが不足する | 気虚との関係をどう説明するか |\n| 気脱（きだつ） | 気の著しい衰え・離脱として説明する重い状態 | 日常的な疲れと混同していないか |\n\n気逆の説明では、肺・胃などの下降との関係が扱われます。WHOの標準用語資料（2022年、422番）は上昇の過剰と下降の妨げの両方を挙げています。気陥は、2007年版の1.7.108では気虚によって持ち上げ支える働きが十分でなくなる状態として説明されます。したがって気陥は気虚と排他的な分類ではありません。しかし、気逆は胃食道逆流症の同義語ではなく、気滞・気逆・気陥を自律神経の異常や起立性の病気と一対一に対応させることもできません。\n\nまた、気陥や気脱を含めたすべてを、単なる「方向の違い」とだけ整理するのは不十分です。支える働きの不足や状態の重さも区別します。気脱という名称を考えるために、現実の人の急な意識・呼吸の変化への医学的対応を遅らせません。呼びかけに反応しない、意識がもうろうとしている、急に息苦しくなった場合は、分類よりも先に119番へ連絡してください。\n\n## 第4節：現れ得る症状・所見と別の可能性（判断の限界）\n\n気虚と気滞の関係は、伝統理論では不足と停滞が併存する形でも説明されます。一方から必ず他方へ進む経路ではなく、どちらを中心に考えるかも、経過や複数の情報によって変わります。\n\n気虚と気滞を比べるなら、疲れと張りが同じ時期に始まったか、食事や活動で一緒に変わるかを確かめます。補気・理気・降逆といった治法の選択は後の章で扱い、ここでは不足と運行の違いが分かる記録を作ります。\n\n## 第5節：架空例で観察・解釈・要確認を分ける\n\n架空の学生Aさんは「今週は疲れやすく、夕食後にお腹が張る」と話しました。発症前の状態、食事内容、症状の持続、診察・検査の情報はまだありません。この時点でできる一つの判断は何でしょうか。\n\n**解答例：二つの訴えを記録し、気虚と気滞を比較する候補として保留する。**\n\n- **観察した事実**：本人が疲れやすさと食後の張りを訴えた。これは本人の報告で、気を測った結果ではない。\n- **伝統的な解釈**：不足と停滞という異なる観点から整理する候補がある。両方を挙げても、因果関係はまだ分からない。\n- **要確認事項**：いつから、どのくらい続くか、食事・活動との関係、他の症状、既往歴や必要な医学的評価。\n\n追加の質問は「疲れと張りは、いつから、それぞれどの場面で変わりますか」です。二つを一つの原因にまとめる前に、同時に変わるのか別々に変わるのかを確かめます。\n\n## 第6節：参考資料と研究を読む範囲\n\n気機失調・気虚・気逆・気陥・気滞などの定義は、WHO公式PDFの該当項目を照合しました。気陥と気虚の関係は2007年版の公式PDF検索索引を参照しています。ページと項目番号は参考資料欄で確認できます。緊急時の行動は消防庁の救急車利用マニュアルに基づきます。\n\n研究を読む際は、どの用語をどう定義して対象を選んだかに注目します。気虚だけを対象にしたのか、他の分類も含むのかが違えば、同じ研究の問いにはなりません。用語の定義と、測定した指標を分けて読んでください。"
      },
      {
        id: "lecture-pathomechanism-4",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 5,
        seriesId: "pathomechanism",
        lessonNumber: 4,
        title: "津液代謝の失調",
        subtitle: "生成・輸布・排泄の障害、津液不足、水湿・痰飲",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "津液不足と停滞、水湿・痰・飲・水滞の用語の違い、臓腑との関係、一本道の悪化段階としない読み方",
  "canDo": "津液の失調を不足と停滞から比較し、観察した訴えと伝統的な説明を分けて記録できる",
  "goals": [
    "津液が潤す役割と、生成・輸布・排泄に関連づける肺・脾・腎・三焦の役割を説明できる",
    "津液不足、水湿、痰、飲、水滞を区別し、必ず進む悪化段階や検査値に置き換えない",
    "架空例で不足・停滞の候補と要確認事項を分け、水分摂取や薬の調整を用語だけで決めない"
  ]
},
        keyPoints: [
  "津液不足は潤す働きの不足、停滞の分類は巡りや処理の失調に着目する伝統的な説明",
  "肺・脾・腎・三焦の関係は、この体系内で水液を説明するモデル",
  "水湿・痰・飲・水滞は、必ず順番に進む悪化段階ではない",
  "喀出される痰と、伝統理論で広く使う痰の概念を分け、見えない老廃物の存在を断定しない",
  "分類名から脱水・浮腫の原因、体液量・電解質、具体的な治療を確定しない"
],
        summary: "津液の不足と、水湿・痰・飲・水滞による停滞の説明を比べます。「口が乾き、夕方に足がむくむ感じがある」という架空例で、訴えと候補、まだ確認していないことを記録します。これらの用語を悪化の順序や現代医学の病態と同一視しません。",
        references: [
  {
    "id": "path-fluid-who-terms-2007",
    "type": "book",
    "title": "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
    "source": "WHO Regional Office for the Western Pacific",
    "year": 2007,
    "isbn": "9789290612487",
    "url": "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式PDF検索索引のp.45、1.6.79–1.6.83（痰飲・痰・飲・水湿・痰湿）の定義を確認。PDF全文は取得できていません。伝統用語の区別に限定し、必ず進む悪化段階や現代医学の病態を証明する資料とは扱いません。"
  },
  {
    "id": "path-fluid-who-terms-2022",
    "type": "guideline",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=42",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "公式PDF検索索引のp.30、WGM2 #347–348（飲・留飲）の定義を確認。飲は比較的薄く澄んだ水液の停滞、留飲は長期間続く飲の一種。痰への必然的な進行を示す資料ではありません。"
  },
  {
    "id": "path-fluid-nhs-oedema",
    "type": "guideline",
    "title": "Swollen ankles, feet and legs (oedema)",
    "source": "NHS",
    "url": "https://www.nhs.uk/conditions/oedema/",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "原因不明の片側の腫れ、急激・強い腫れや痛み、赤み・熱感のある腫れは急ぎ相談するという受診案内を確認。伝統的な病機を判断する根拠ではありません。"
  },
  {
    "id": "path-fluid-fdma-urgent",
    "type": "guideline",
    "title": "救急車利用マニュアルの作成",
    "source": "総務省消防庁",
    "url": "https://www.fdma.go.jp/publication/ugoki/items/2306_01.pdf#page=15",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "急な息切れ・呼吸困難や胸中央の圧迫される痛みが数分続く場合の119番の案内を確認。"
  },
  {
    "id": "path-nccih-tcm-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "本文の介入ごとに異なる研究結果、通常の医療を置換・遅延しない旨を確認。伝統的な分類そのものの証明や、個別の治療法の推奨には用いません。"
  },
  {
    "id": "path-nccih-reading-research",
    "type": "guideline",
    "title": "Know the Science: How To Make Sense of a Scientific Journal Article",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "url": "https://www.nccih.nih.gov/health/know-science/how-to-make-sense-of-a-scientific-journal-article/overview",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式本文とMethods・Results・Discussion/Conclusionの説明を確認。対象・比較・評価指標・限界を区別する学習に用います。特定の伝統的な病機や効能を証明するための引用ではありません。"
  }
],
          contentMarkdown: "## 導入：潤いの不足と停滞を分けて考える\n\n口の乾きと足のむくみを同じ人が訴えたら、「水が足りないのか、余っているのか」と迷うかもしれません。津液の病機を学ぶ際は、潤す働きの不足と、巡りや処理の停滞という異なる観点を分けます。どちらか一方の名称ですべてを説明する必要はありません。\n\n正常な潤いと巡りは[津液の基本役割](/curriculum/lecture-qiblood-3)で復習できます。この講では「潤いが届くか」と「巡りや処理が滞るか」を別の問いとして、失調の用語を比較します。\n\n### 水滞という用語の位置づけ\n\n「気血水」とまとめる学習では、**水滞（すいたい）**を、津液の巡りや処理が滞るという伝統的な説明を整理する呼び方として用います。水湿・痰飲も津液の失調に関する用語ですが、教材によって区分やまとめ方は異なります。\n\n水滞は、体液量や電解質の測定結果を表す名称ではありません。水湿・痰・飲とすべて同義だとしたり、水滞が必ず痰へ進む段階だとしたりせず、その教材が何に着目しているかを確認します。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n津液は、伝統理論で身体を潤し養う役割を担います。生成・輸布・排泄には、脾の運化、肺の宣発・粛降、腎の主水、三焦の通路という説明が用いられます。これは臓腑どうしの関係を学ぶための整理です。\n\n生成・輸布・排泄のどこに注目した説明かを示すと、不足と停滞を分けやすくなります。三つの過程を一つの「水の量」にまとめないことが要点です。\n\n## 第2節：潤す働きの不足と津液不足\n\n**津液不足（しんえきふそく）**は、潤す働きが足りないという伝統的な説明です。口や皮膚の乾きなどを手掛かりとして学びますが、乾きの訴えだけで津液不足を確定することはできません。いつから、どの部位で、何とともに現れるかを確かめます。\n\n津液不足は脱水の同義語ではありません。伝統的な不足の説明を、体液量・電解質や病気の検査結果に置き換えないようにします。陰液の不足や乾燥を扱う他の用語との関係も、定義と確認した情報を分けて読む必要があります。\n\n## 第3節：水湿・痰・飲を比較する\n\n次の表は、伝統理論が停滞をどのように表現するかを整理したものです。検査で一種類の物質を同定した表ではありません。\n\n| 用語 | 学習上の区別 | 混同しやすい点 |\n| :--- | :--- | :--- |\n| 水湿（すいしつ） | 水・湿に関わる病理的な要素の説明 | むくみがあればすべて水湿、としない |\n| 痰（たん） | 粘り・濁りを伴う病理産物としての説明 | 喀出される痰だけを指すとは限らない |\n| 飲（いん）・水飲 | 比較的さらりとした水液の停滞の説明 | 特定の医学的な貯留液と同じ名称ではない |\n| 痰飲（たんいん） | 痰と飲を関連づけて扱う用語 | 痰と飲の使い分けは資料の定義を読む |\n\n**水湿・痰・飲・水滞は、必ずこの順番で進む悪化段階ではありません。** 正常な津液が水湿になり、煮詰まって痰となり、最後は腫瘍や血管の病変に固定する、という一本道の説明にはしません。複数の用語が併用される場合も、何を根拠に説明したのかを確かめます。WHOの2022年用語集では、長期間続く飲を留飲（りゅういん）とする区分があります。期間だけで痰に変わったと判断するものではありません。\n\n「無形の痰」という表現を学んでも、検査に映らない老廃物が存在する証拠にはなりません。伝統的な説明の対象と、実際に観察・測定されたものを区別します。\n\n## 第4節：現れ得る症状・所見と別の可能性（判断の限界）\n\n重だるさ、乾き、むくみなどは、どの部位にいつ現れ、何に伴って変わるかを記録します。同じ訴えでも原因や経過は一つに限られず、伝統用語だけで医学的な病名を決めることはできません。痰飲を胸水・肺水腫などの同義語として扱うこともできません。\n\n原因が分からない片脚の腫れや、急に生じた強い腫れ・痛み、赤みや熱感のある腫れは、早急に医療機関へ相談します。急な息切れ・呼吸困難、胸中央の圧迫される痛みが数分続く場合は119番を優先します。\n\n不足と停滞が併存する説明を学ぶことは、単純な分類を避ける助けになります。ただし、そこから直ちに「水を増やす」「水を抜く」「温める」といった対応は選べません。水分摂取や薬の調整は、この教材の分類結果だけで決める課題ではありません。\n\n## 第5節：架空例で観察・解釈・要確認を分ける\n\n架空のBさんは「夕方に足がむくむ感じがあり、口も乾く」と話しました。外見の確認、経過、現在の治療、診察・検査の情報はありません。学習者が今できる一つの判断を考えましょう。\n\n**解答例：二つの訴えを分けて記録し、不足・停滞の候補と確認事項を残す。**\n\n- **観察した事実**：本人から口の乾きと足のむくむ感じの報告があった。体液量を測定したわけではない。\n- **伝統的な解釈**：潤いの不足と水液の停滞という観点を比較できる。ただし、どちらも候補であり、原因は未確定である。\n- **要確認事項**：始まった時期、部位と時間による変化、他の症状、既往歴、服薬や診察・検査の情報。\n\n次の記録では、口の乾きと足の変化を別々に追います。水分摂取量や薬の調整は、この分類だけで決めず、病気や服薬を含めて医療者に確認します。\n\n## 第6節：参考資料と研究を読む範囲\n\n痰・飲・水湿の区別は、WHOの2007年用語集の公式PDF検索索引で確認した範囲です。2022年用語集の公式PDF検索索引でも飲と留飲を確認しました。全文と、津液不足・水滞を含む全定義の照合は未完了です。確認範囲は参考資料欄に示しています。\n\n資料を比較するときは、まず「痰飲」をまとめて使うのか、痰と飲を分けているのかを確認します。同じ日本語の分類名でも、採用した定義が違えば対象の集め方が変わるためです。"
      },
      {
        id: "lecture-pathomechanism-5",
        stageId: "stage-1",
        stageTitle: "基礎理論編",
        lectureNumber: 5,
        seriesId: "pathomechanism",
        lessonNumber: 5,
        title: "血の失調と瘀血の形成",
        subtitle: "血虚・瘀血、気・寒熱・外傷などとの関係",
        duration: "20分",
        isPublished: true,
        whatYouWillLearn: {
  "topics": "血虚と瘀血の区別、気・寒熱・外傷との伝統的な関係、症状と検査所見の違い、複数の候補を保つ学習演習",
  "canDo": "血の不足と停滞を伝統理論で比較し、貧血・血栓等との同一視を避けて説明できる",
  "goals": [
    "血虚を滋養・滋潤の不足、瘀血を血の停滞という異なる観点から説明する",
    "気滞・気虚・寒熱・外傷との関係を伝統的な説明として比較し、血液の物理的な凝固と読み替えない",
    "架空例で記録した訴え・伝統的な候補・要確認事項を分け、痛み方だけで病名や治療を決めない"
  ]
},
        keyPoints: [
  "血虚は、血が臓腑や組織を十分に養い潤さないという伝統的な説明",
  "血虚は貧血の同義語ではなく、血の絶対量や検査値だけで表す分類ではない",
  "瘀血は血の停滞に関する伝統概念で、血栓や微小循環障害の同義語ではない",
  "気・寒熱・外傷との関係には複数の説明があり、すべてを気滞やストレスに帰さない",
  "固定した痛みや色調などの情報は候補を比べる手掛かりで、単独の確定診断や治療選択には用いない"
],
        summary: "血虚は養い潤す働きの不足、瘀血は血の停滞に着目する伝統用語です。気・寒熱・外傷との関係を比べ、架空例の痛みの記録から言えることと確認が必要なことを分けます。貧血・血栓・微小循環障害とは区別します。",
        references: [
  {
    "id": "path-blood-who-terms-2022",
    "type": "book",
    "title": "WHO international standard terminologies on traditional Chinese medicine",
    "source": "World Health Organization",
    "year": 2022,
    "isbn": "9789240042322",
    "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "公式PDF検索索引のp.30、350（瘀血）、p.37、427–435（血虚・血瘀・血寒・血熱・気血の関係）、p.125、1111–1113（関連する証の記述）を確認。PDF全文は取得できていません。用語の説明に限定し、現代医学との同一性・診断精度・治療効果の証明には用いません。"
  },
  {
    "id": "path-blood-emergency-fdma",
    "type": "guideline",
    "title": "救急車を上手に使いましょう",
    "source": "総務省消防庁",
    "url": "https://www.fdma.go.jp/publication/portal/items/portal002_japanese121.pdf#page=4",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-12-26",
    "note": "成人の緊急徴候（突然の胸・背中の激痛、持続する激しい腹痛、吐血）を確認。伝統分類の診断根拠とは区別します。"
  },
  {
    "id": "path-nccih-tcm-scope",
    "type": "review",
    "title": "Traditional Chinese Medicine: What You Need To Know",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "year": 2019,
    "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "本文の介入ごとに異なる研究結果、通常の医療を置換・遅延しない旨を確認。伝統的な分類そのものの証明や、個別の治療法の推奨には用いません。"
  },
  {
    "id": "path-nccih-reading-research",
    "type": "guideline",
    "title": "Know the Science: How To Make Sense of a Scientific Journal Article",
    "source": "National Center for Complementary and Integrative Health (NIH)",
    "url": "https://www.nccih.nih.gov/health/know-science/how-to-make-sense-of-a-scientific-journal-article/overview",
    "bibliographyStatus": "matched",
    "claimsStatus": "source-checked",
    "sourceCheckedAt": "2026-10-08",
    "note": "公式本文とMethods・Results・Discussion/Conclusionの説明を確認。対象・比較・評価指標・限界を区別する学習に用います。特定の伝統的な病機や効能を証明するための引用ではありません。"
  }
],
          contentMarkdown: "## 導入：不足と停滞という二つの観点\n\n血の失調を学ぶときは、「血が少ないか、多いか」だけでは整理できません。血虚は養い潤す働きの不足、瘀血は停滞に着目する伝統用語です。同じ訴えから複数の候補を考える場合もあり、名前だけで原因を決めないことが大切です。\n\nこの講では正常な血の役割を復習し、気や寒熱などとの関係を比較します。滋養・滋潤の用語は[血の基本役割](/curriculum/lecture-qiblood-2)で復習できます。伝統的な説明を理解しながら、現代医学の検査所見や病名との違いも確認します。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n伝統理論では、血は臓腑・組織を滋養し滋潤する役割を持ち、心の主血脈、脾の統血、肝の蔵血などの関係で説明されます。これらは臓腑の機能体系を学ぶ用語です。\n\n血の生成と運行には気との関係も説明されます。しかし、「血」という伝統概念を赤血球数や血液量だけに置き換えたり、夜に血が肝臓へ戻って浄化される仕組みだと説明したりはしません。何を伝統理論で述べ、何を医学的に測ったのかを区別します。\n\n## 第2節：養い潤す働きの不足と血虚\n\n**血虚（けっきょ）**は、伝統理論で血が臓腑・組織などを十分に養い潤さないという説明です。顔色や唇の色、目のかすみ、乾きなどは、その候補を考える際に学ぶ情報ですが、一つの所見だけで分類を確定することはできません。\n\n**血虚は貧血の同義語ではありません。** 血虚は伝統的な分類で、貧血は医学的な診察・検査に基づいて評価される病態です。両方の評価が同じ人に行われることはあっても、どちらかの名称からもう一方の有無を決めることはできません。\n\n生成の不足、消耗、喪失という背景を比較するときは、時系列を作ります。「以前から続く」「ある出来事の後に始まった」「最近変化した」を分けると、追加で確かめる点が具体的になります。\n\n## 第3節：瘀血と複数の背景を比較する\n\n**瘀血（おけつ）**は、血の停滞に関する伝統概念です。WHOの2022年用語集は「血瘀」（p.37、428）を血の巡りが滞る状態、「瘀血」（p.30、350）をその滞りなどに伴う病理産物と区別しています。日本語教材では近い意味で使われることもあるため、本講では表記の違いを確かめつつ停滞という観点を学びます。どちらも現代医学の血栓を確認したという意味ではありません。\n\n| 関係する概念・背景 | 伝統的な説明で注目する点 | 学習上の注意 |\n| :--- | :--- | :--- |\n| 気滞 | 気の運行の滞りと血の停滞の関係 | すべてをストレスが原因としない |\n| 気虚 | 推動する働きの不足との関係 | 疲労があるだけで血の停滞を断定しない |\n| 寒 | 凝滞という性質との関係 | 血液が凍ったりゼリー化したりする説明にしない |\n| 熱 | 血や津液への影響としての説明 | 体温から血液の濃縮や血栓を推定しない |\n| 外傷 | 受傷や血の停滞を関連づける説明 | 既往の手術痕があるだけで原因を決めない |\n\n表の左列は背景、中央は注目する関係、右列は読み違えやすい点です。例えば気虚と気滞は、血の停滞に関連づける場合でも、不足と運行という異なる説明から入っています。\n\n**瘀血は血栓や微小循環障害の同義語ではありません。** それらとの関係を検討する研究があっても、対象・分類基準・検査方法を読まずに同じものとは言えません。画像検査に異常がないことから、見えない瘀血の存在が確認されたとも言えません。\n\n## 第4節：現れ得る症状・所見と別の可能性（判断の限界）\n\n固定した痛み、刺すような痛み、色調などは、瘀血を考える際に比較する情報です。ただし、その情報だけで瘀血や医学的な病名を確定することはできません。夜間に痛いことから、副交感神経や血流速度の異常を説明することもできません。\n\n痛み方だけでなく、始まった時期、場所の変化、受傷との関係、活動・休息との関係、他の症状を記録します。候補に合う情報と合わない情報の両方を残すことで、最初の思い込みを見直せます。突然の激しい胸・背中の痛みや持続する激しい腹痛、吐血などがあれば、弁証より119番を優先します。\n\n補血・活血・化瘀などは、後の治則論で学ぶ伝統的な原則の名称です。血虚・瘀血という候補から、施術や薬、瀉血などの具体的な方法を選ぶことは、この講の到達目標ではありません。\n\n## 第5節：架空例で観察・解釈・要確認を分ける\n\n架空のCさんは「一週間前から同じ場所が痛み、夜に気になることが多い」と話しました。受傷の有無、痛みの強さ、他の症状、診察・検査の情報はありません。この時点でできる一つの判断を選びましょう。\n\n**解答例：部位と時間の訴えを記録し、瘀血を比較する候補にとどめる。**\n\n- **観察した事実**：本人から、同じ場所の痛みと夜に気になるという報告があった。血の停滞や凝固を測定したわけではない。\n- **伝統的な解釈**：固定性という観点から瘀血を比較する候補はあるが、それだけで分類は確定しない。\n- **要確認事項**：経過、強さ、受傷・活動との関係、他の症状、既往歴や必要な医学的評価。\n\n追加の質問は「昼間にも同じ場所が痛むか」「夜のどんな場面で気になるか」です。部位の固定性と時間帯の変化を別々に記録し、次に得た情報と比較できる形にします。\n\n## 第6節：参考資料と研究を読む範囲\n\n血虚・血瘀・瘀血・血寒・血熱と、気血の関係について、WHO公式PDF検索索引に表示される定義と照合しました。ページと項目番号は参考資料欄に示しています。\n\n研究では、血瘀をどの所見の組み合わせで分類したかを先に読みます。固定性の痛み一つで分類した研究と、複数の所見を条件にした研究は、対象の選び方が違います。ある検査値との関連を読む際も、その定義と比較条件を確認してください。"
      },
      {
  "id": "lecture-pathomechanism-6",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 6,
  "title": "寒熱と陰陽の失調",
  "subtitle": "寒熱の形成、陰陽の偏盛・偏衰、複合状態",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"寒熱と虚実の二軸、実熱・虚熱・実寒・虚寒、寒熱錯雑と真仮の伝統的な説明","canDo":"寒熱と虚実を別々の観点で比較し、訴え・測定・説明候補・不明点を分けられる","goals":["寒熱と虚実を同義にせず、四分類の違いを伝統用語で説明する","顔の熱感と足の冷えなど、部位ごとの訴えを残し、上熱下寒を候補にとどめて説明できる","真仮の分類から原因・緊急性・薬の使用を決めない"]},
  "keyPoints": ["寒熱は熱感や冷えなど、虚実は不足や偏盛などを比較する伝統的な観点","実熱は陽の偏盛、虚熱は陰の不足に関連づける説明","実寒と虚寒も、陰の偏盛と陽の不足という異なる整理","熱感と測定した体温、足の冷えと医学的な原因は別の情報","分類から冷却・加熱・薬・施術の順序は決まらない"],
  "summary": "寒熱は熱や冷えの傾向、虚実は不足や過剰という別の観点で比べます。実熱・虚熱・実寒・虚寒と、寒熱が混在する場合や見かけと解釈が異なる場合を学び、本人の訴えと測定値を分けて記録します。",
  "references": [
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：「寒熱」と「虚実」をごちゃ混ぜにしていませんか？\n\n「顔は熱く感じるが、足先は冷たい」という訴えを、熱か寒かの一語にまとめると情報を落とします。本講では、部位・時間によって異なる訴えを保ちながら、寒熱と虚実という二つの観点で比較します。\n\n四分類の違いが曖昧な場合は、[陰陽の偏り](/curriculum/lecture-yinyang-6)の過剰・不足の比較に戻って確認できます。この講では、その二軸を使って複数の部位に異なる寒熱がある例へ進みます。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n陰陽論では温かい・冷たい、活動・休息などを、比較する基準を示して整理しました。生命機能論の水火既済は心と腎の関係を学ぶ伝統モデルです。心火や腎水が、測定された熱や体液を上下へ運ぶ仕組みを示すわけではありません。\n\n「顔が熱いと感じる」「額で体温を測った」「足先を冷たいと感じる」は別々に記録します。部位、測定方法、時刻、環境も確認し、これらから神経活動や脳血流の量を推定しません。\n\n## 第2節：寒熱の形成 ― 陰陽の偏盛と偏衰（四象限マトリクス）\n\n:::diagram pathomechanism-thermo-quadrant\n\n| 分類 | 伝統的な説明 | 比較する観点 | 治法の学習用語 |\n| :--- | :--- | :--- | :--- |\n| 実熱 | 陽・邪気の偏盛 | 過剰に関連づける熱の傾向 | 清熱瀉火 |\n| 虚熱 | 陰の不足に伴う相対的な熱 | 不足に関連づける熱の傾向 | 滋陰清熱 |\n| 実寒 | 陰・寒邪の偏盛 | 過剰に関連づける寒の傾向 | 散寒・温中 |\n| 虚寒 | 陽の不足 | 不足に関連づける寒の傾向 | 温陽・益気 |\n\n同じ熱感でも、理論上は偏盛と不足の二つの説明があります。WHOの2022年用語集では、陽の偏盛による実熱、陰の偏盛による実寒、陽の不足による虚寒、陰の不足に伴う相対的な虚熱を区別しています。火と水の図はこの違いを覚える比喩です。陽の絶対量、陰液の量、体温を測定した表ではありません。治法名も分類内の対応であり、実際の薬や施術を選ぶ指示ではありません。\n\n舌・脈・飲水の好みを比べることは伝統分類を学ぶ材料になりますが、どれか一つを決定打にしません。虚熱という分類から、抗菌薬・消炎鎮痛剤が身体の潤いを破壊すると判断することもできません。\n\n## 第3節：寒熱錯雑 ― 「上熱下寒」を学習例として比較する\n\n:::diagram pathomechanism-thermo-xushi\n\n寒熱錯雑は、異なる部位や側面に寒と熱の傾向を関連づける説明です。上熱下寒はその学習例で、全員の標準的な病態という意味ではありません。上熱下寒と上実下虚は、寒熱と虚実という異なる軸の表現で、常に同じ分類にはなりません。\n\n架空のAさんは「仕事の後に顔が熱く感じ、足は冷たい」と述べました。\n\n- **事実**：二つの訴えがあること。測定した体温・血圧・血流はまだない。\n- **解釈候補**：上下で異なる寒熱の傾向として比較する。\n- **要確認**：始まった時期、持続、室温・衣服・活動、他の症状、受けている医療。\n\n解答では「中焦が詰まり脳血流が過剰になった」と因果を確定しません。どちらの訴えも記録し、別の説明と必要な医学的評価を残します。\n\n## 📘 詳しく学ぶ：『素問』調経論の陰陽寒熱論\n\n調経論は、陰陽と寒熱の関係を読むために参照する古典です。ここでは陰陽の偏盛・偏衰という分類の意味を学びます。原文・訳の逐語照合は未完了であり、古典の記述を現在の体温調節や薬の作用の実証としません。\n\n## ⚠️ 判断の注意点：「真寒仮熱（しんかんかねつ）」の罠\n\n真寒仮熱などの真仮は、見かけの傾向と全体の解釈が異なると考える伝統概念です。顔色・手足の温度・飲水の好み・舌脈から緊急性や病気を確定する規則ではありません。\n\n急な悪化、意識・呼吸の異常などでは[受診の目安](/safety)を確認し、分類や施術で受診を遅らせません。冷却、加熱、飲水、処方薬の使用・中止は、状態や医学的な適応を別に確認します。\n\n## 🔬 研究との接点：自律神経失調、末梢血管攣縮、熱放散障害\n\n研究を比較するなら、測定部位、方法、環境、対象者、比較条件を確認します。皮膚の温度差だけで脳血流や神経活動、陰陽の量を確認したことにはなりません。\n\n本講ではサーモグラフィなどの個別原著を照合していません。図の色は分類の比較で、実測の熱画像ではありません。[WHOの2022年用語集](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=46)の公式PDF検索索引（p.34、用語番号396・398・400・401）で、陰陽の偏盛・不足と寒熱の四分類の定義を照合しました。PDF全文は未取得であり、生理機序や治療効果の実証とは分けます。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-7",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 7,
  "title": "外的要因から病態を考える",
  "subtitle": "六淫・疫癘などの基本概念、侵入と伝変の考え方",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"六気と六淫、表・裏などの説明、六経弁証と衛気営血弁証の学習範囲","canDo":"外感の伝統的な分類を説明し、固定の侵入経路や感染症の確定と区別できる","goals":["風・寒・暑・湿・燥・火を自然環境の分類として整理する","表裏や伝変を一本道の悪化段階にしない","六経弁証の六つの名称と、衛気営血弁証の四つの名称を挙げ、別の体系として区別できる"]},
  "keyPoints": ["六気と六淫は、自然の変化と病因の説明を区別する用語","外邪はウイルス・細菌など一つの病原体と同義ではない","表・半表半裏・裏は解剖学的な侵入深度の実測ではない","六経と衛気営血は異なる伝統的な整理の体系","分類から抗菌薬・漢方薬・発汗・施術の適応を決めない"],
  "summary": "風・寒・暑・湿・燥・火と、六経弁証・衛気営血弁証の分類を学びます。「昨日は寒気、今日は熱感」という記録から分かる経過と、まだ確認できない伝変を区別します。これらの分類で感染経路・病原体・重症度は判断しません。",
  "references": [
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：環境と生体が衝突するフロンティア\n\n気温や湿度などの環境と身体の関係を、伝統理論はどのように説明するでしょうか。外感の分類を学ぶ際は、環境の記録・症状の記録・解釈を別にします。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n営衛の章では、内を養う営と外を守る衛を対比しました。営と衛の役割は[営気と衛気](/curriculum/lecture-lifedynamics-4)で復習できます。衛気の防御は伝統的な役割の説明です。免疫の検査値や感染を防げる確率、病原体が皮膚を通る経路の測定ではありません。\n\n## 第2節：六気から六淫へ ― 自然環境を捉える六つの分類\n\n風・寒・暑・湿・燥・火は、自然界の変化を整理する六つの言葉です。六淫は、これらを病因として説明する文脈の用語です。\n\n| 用語 | 学習上注目する性質 |\n| :--- | :--- |\n| 風 | 動き、変化、遊走 |\n| 寒 | 冷え、収引という説明 |\n| 暑 | 暑さ、夏の環境との関係 |\n| 湿 | 重さ、粘り、停滞という説明 |\n| 燥 | 乾燥という説明 |\n| 火・熱 | 熱、上へ向かう傾向の説明 |\n\nこれらは所見を考える手掛かりで、寒を血液の凝固、熱を炎症検査の値と同義にしません。風邪の「風邪」はここでは「ふうじゃ」という伝統用語で、一般にいうかぜや特定ウイルスの名称とは区別します。\n\n## 第3節：侵入と伝変の多様性（一本道モデルの脱却）\n\n:::diagram pathomechanism-pathogen-invasion\n\n表・半表半裏・裏は、所見の関係を整理するために学ぶ分類です。皮膚から経絡を経て内臓へ必ず進む三段階の感染経路ではありません。番号は比較の順で、同じ人が順に悪化する意味ではありません。\n\n架空のAさんの記録に「昨日は寒気、今日は熱感」とあっても、二つの時点の訴えが分かっただけです。伝変の候補を考える際には、他の症状、実際の体温、生活や環境の変化、薬の使用などを追加で確認します。経過だけで病原体や分類を確定しません。\n\n## 第4節：二大外感体系 ― 傷寒論と温病論\n\n- **六経弁証**：太陽・陽明・少陽・太陰・少陰・厥陰という名称を用いる体系。発熱性の病の経過だけでなく、ほかの病の分類にも用いられます。六つを固定の進行段階として暗記しません。\n- **衛気営血弁証**：衛分・気分・営分・血分という名称で流行性の発熱性疾患の経過を整理する温病の体系。現代の免疫細胞・サイトカイン・凝固検査の値と一対一には対応しません。\n\n二つは関連を比較できますが、同じ分類の別名ではありません。本講では名称と体系の違いを学び、全ての証の確定や処方を扱う課題にはしません。\n\n## 📘 詳しく学ぶ：明代・呉又可の『温疫論』と「異気」の発見\n\n温疫論と異気は、流行する病の捉え方を歴史として学ぶ話題です。古典本文・訳の逐語照合は未完了です。古典の記述を病原体の同定、受容体、感染症治療の実証として紹介しません。\n\n## ⚠️ 判断の注意点：外邪の侵入経路を「一律の固定図式」に当てはめない\n\n寒気・発熱・咳などの訴えは、特定の分類や感染症にだけ現れるとは限りません。表・裏を読むことと、感染症の有無・緊急性を医学的に評価することは別です。[受診の目安](/safety)を確認し、発汗や漢方薬・鍼灸を自己判断する表にはしません。\n\n## 🔬 研究との接点：病原体毒力、宿主受容体、サイトカインストーム\n\n病原体や宿主反応の研究を参照しても、その結果が六経や衛気営血と同じ機序を証明したとは言えません。対象病原体、研究対象、測定項目、比較条件を特定する必要があります。本講の個別原著は未照合です。\n\n[WHO用語集の公式紹介](https://www.who.int/publications/i/item/9789240042322)は標準化の目的・書誌に限って確認しました（2026年10月8日）。古典本文や感染症の診断精度を確認したものではありません。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-8",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 8,
  "title": "情志・飲食・労倦から病態を考える",
  "subtitle": "感情、飲食、活動と休息などの関与",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"七情、飲食失宜（飲食不節・飲食偏嗜・飲食不潔）、労逸失度、感情・生活・身体の関連を検討する仮説","canDo":"生活背景を記録し、伝統的な説明候補と未確認の因果を分けて比較できる","goals":["怒を気上、思を気結、恐を気下に関連づける例で、七情と気機の伝統的な関係を説明できる","飲食・活動・休息の記録を原因の確定と区別する","心身の関係を一方向の悪化段階や本人の責任にしない"]},
  "keyPoints": ["感情は自然な反応で、それ自体を病因として決めつけない","七情と気機の関係は伝統用語で、神経・ホルモンの測定値ではない","飲食失宜は飲食不節・偏嗜・不潔を含む広い概念、労逸失度（労逸不均）は活動と休息の偏り","気滞・痰湿・瘀血は、必ずこの順番に進む悪化の段階ではない","身体・心理・環境・医療の情報を分け、支持情報と別の説明を比べる"],
  "summary": "七情・飲食・労逸を、感情・食事・活動と休息に関する伝統的な病因の説明として学びます。忙しさ、眠りにくさ、不規則な食事を記した架空例で、出来事と症状の時期を確かめ、前後関係だけで原因を決めない練習をします。",
  "references": [
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：生活背景と身体の関係を考える\n\n人間関係、食事、活動と休息は、訴えの背景として尋ねる情報です。「生活の歪みが病気の八割を起こす」という割合を示す根拠は本講にありません。生活習慣だけに病因を集約せず、病気になったことを本人の責任としません。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n脾胃の受納・運化、五神の配当、活動と休息は、生命機能論で学んだ役割の説明です。五神と五志の用語の違いは[五神・五志の配当](/curriculum/lecture-wuxing-6)で確認できます。生活が規則的なら病気にならないという保証ではなく、精・気・血を測定された残量としても扱いません。\n\n## 第2節：七情内傷（感情と気機の関係）\n\n七情は喜・怒・憂・思・悲・恐・驚という感情を整理する言葉です。感情は自然な反応であり、特定の感情を持ったことだけで失調を決めません。\n\n伝統的には「怒則気上」「喜則気緩」「思則気結」「悲則気消」「恐則気下」「驚則気乱」など、気機の方向や性質と関係づけます。憂・悲も関連する文脈で説明されます。原文・訳の逐語照合は未完了です。この配当から血圧、コルチゾール、臓器の働きを推定したり、脳卒中やがんの原因を決めたりしません。\n\n## 第3節：飲食不節（飲食の偏りを考える）\n\nWHOの用語集では、飲食に関わる広い病因の分類を「飲食失宜」とし、次の観点を区別します。\n\n- **飲食不節（いんしょくふせつ）**：過度の空腹や過食など、食事の節度の偏り。\n- **飲食偏嗜（いんしょくへんし）**：特定の食べ物・味や酒などに偏ること。\n- **飲食不潔（いんしょくふけつ）**：汚染された食べ物などを摂ること。\n\n表記と定義は[WHO用語集 p.24](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=36)および[同 p.28](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=40)に基づきます。現代医学の食中毒や栄養評価とは別の分類です。\n\nこれらの分類を、消化酵素の凍結、体内での腐敗や発酵、脂肪肝や動脈硬化の確定原因とはしません。食事量・時刻と訴えを具体的に記録し、食事内容だけから病機を決めないことが要点です。\n\n## 第4節：労逸不均（過労と過度の安静）\n\n労逸不均は活動と休息の偏りを扱う観点です。WHOの用語集では「労逸失度」を過労と活動不足（過逸）の総称とし、過労を身体的・精神的・性的な過度の負担に分けています。通常の活動や性生活だけで気虚・血虚・腎精不足を決めません。\n\n同じ活動でも、程度・持続・休息・本人の状態は異なります。疲労感の記録と、気血や臓腑との関係を解釈したことを分けます。\n\n## 第5節：心身の悪循環ループ（感情と身体の双方向性）\n\n:::diagram pathomechanism-emotion-cascade\n\n架空のAさんは「忙しい週に眠りにくくなり、食事も不規則だった」と述べました。\n\n1. **事実**：本人が述べた忙しさ、睡眠、食事の変化。\n2. **候補**：生活と心身の関連を考え、伝統理論では情志・飲食・労逸の観点を比較する。\n3. **要確認**：それぞれが始まった時期、持続、普段との違い、薬や他の症状、必要な医学的評価。\n\n解答では「肝が脾を攻撃し、造血不足から不眠が起きた」と因果を確定しません。関連を検討することと、気滞から痰湿・瘀血へ必ず悪化すると予測することは違います。\n\n## 📘 詳しく学ぶ：『素問』宣明五気篇の「五労所傷」\n\n五労所傷は、見る・臥す・坐す・立つ・行くことの偏りと、血・気・肉・骨・筋を関連づける伝統的な説明です。古典本文と訳の逐語照合は未完了で、画面注視で血が減る、立位で骨が損傷するという医学的な実測や、人間工学の法則を実証した記述ではありません。\n\n## ⚠️ 判断の注意点：感情だけに原因を集約しない\n\n身体的な病気、労働条件、生活環境、受けている医療なども確認します。訴えを「すべて気の持ちよう」と説明せず、心理的な原因だけを探すことも避けます。身体への鍼や灸で必ず悪循環を断ち切れるという結論にも進みません。\n\n## 🔬 研究との接点：ストレス脆弱性モデルと精神神経免疫学\n\n感情と身体の研究を比べる場合、対象者・状況・測定した結果・他の要因を確認します。相関は原因の確定と同じではありません。本講では、ホルモン、腸内細菌、免疫などの個別原著を照合しておらず、内傷論が完全に実証されたとは扱いません。\n\n[WHO用語集の公式紹介](https://www.who.int/publications/i/item/9789240042322)は用語の標準化を目的とする資料です。[NCCIHの鍼の案内](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)も、作用機序や症状ごとの研究を分けて説明しています。確認は2026年10月8日で、本講の全古典・全定義の照合ではありません。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-9",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 9,
  "title": "病理が波及する仕組み",
  "subtitle": "気滞・痰湿・瘀血を必ず進む段階として扱わない",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "気滞・痰湿・瘀血を必ず進む段階として扱わない、母病及子・子病犯母・相乗・相侮の方向を比較する、時間的な前後と医学的な因果を区別する",
  "canDo": "発症順をそのまま記録し、気血津液・五行の関係図で考えた波及の候補と分けて書ける",
  "goals": [
    "気滞・痰湿・瘀血を必ず進む段階として扱わない",
    "母病及子・子病犯母・相乗・相侮の方向を比較する",
    "時間的な前後と医学的な因果を区別する"
  ]
},
  "keyPoints": [
  "気滞・痰湿・瘀血を必ず進む段階として扱わない",
  "母病及子・子病犯母・相乗・相侮の方向を比較する",
  "時間的な前後と医学的な因果を区別する"
],
  "summary": "母病及子・子病犯母・相乗・相侮について、五行モデル内の関係の向きを比べます。食欲低下が先、不眠が後という架空の記録を使い、発症順が分かることと、一方が他方の原因と分かることを区別します。",
  "references": [
    {
      "id": "path-five-element-relations-who-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "isbn": "9789240042322",
      "url": "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-24",
      "note": "公式PDFの検索索引でpp.3–4のWGM2番号34–35（相生・相剋）と38–43（相乗・相侮・母子関係・母病及子・子病犯母）の定義を確認しました。PDF全文は取得できていません。伝統モデル内の関係の説明に限定し、現代医学的な因果関係や診断・治療効果の証明には用いません。"
    },
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：関係図と実際の経過を分ける\n\n前講では情志・飲食・活動と休息を背景として確認する方法を学びました。この講では、複数の不調をどう関連づけるかを学びます。一つの不調が必ず次の臓腑へ波及する、という決まった経過ではありません。\n\n## 第1節：正常な関係の復習\n\n気・血・津液、臓腑の関係は、伝統理論の中で働きの連携を説明するものです。関係があることから、実際の病気の原因や悪化の順序が分かるわけではありません。\n\n## 第2節：気血津液の複数の側面\n\n:::diagram pathomechanism-fluid-domino\n\n気滞、気虚、水湿・痰湿、瘀血などは、異なる側面を説明する候補です。**気滞から痰湿、瘀血、腫瘍へ必ず進む段階ではありません。** ある分類名から検査値が正常か、器質的な病変があるかも決められません。\n\n例えば「頭が重い」「固定した場所が痛い」という報告を、痰湿や瘀血の候補に関連づける場合も、各報告の時期・部位・条件と、他の説明を記録します。\n\n## 第3節：臓腑間波及の五行モデルとその活用\n\n| 用語 | モデル内の方向 | 方向を覚える例 |\n| --- | --- | --- |\n| 母病及子 | 相生の母から子 | 木から火 |\n| 子病犯母 | 相生の子から母 | 火から木 |\n| 相乗 | 相剋の方向に過度な制約 | 木から土 |\n| 相侮 | 相剋と逆向きの関係 | 土から木（木が土を抑える通常の向きと反対） |\n\n木と土の同じ組み合わせで、相乗と相侮の違いを比べます。通常の相剋は木から土、相乗もその方向、相侮は土から木です。この表は伝統モデル内の方向の比較です。伝統上の肝・心・脾などと、解剖学的な臓器の病変を同一視しません。モデルの方向は、発症する確率や時間間隔を示す値でもありません。\n\n## 第4節：五行モデルの限界 ― 「当てはめゲーム」の罠\n\n**架空例**：4月に食欲低下、6月に眠りにくさが始まったとの報告があります。\n\n- 書けること：本人が報告した発症順。\n- 候補として考えること：二つの症状に共通する背景や関係があるか。\n- まだ分からないこと：食欲低下が不眠を起こしたか、同じ原因があるか、別々の問題か。\n\n仕事、睡眠、服薬、受診歴などを確かめ、関係図に合わせて発症順を並べ替えません。必要な医学的評価を優先し、五行の対応だけで予防のための薬や施術を勧めないようにします。\n\n**小演習**：食欲低下が先なら「脾の不調が心へ伝わった」と確定できますか。\n\n**解答例**：できません。前後関係は報告された経過、波及は説明候補です。現代医学の多臓器連関や脳腸相関が研究されていても、それが五行モデル全体と同一であることを意味しません。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-10",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 10,
  "title": "慢性化と複合病態",
  "subtitle": "虚実夾雑、本虚標実、寒熱錯雑、悪循環",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"虚実夾雑・本虚標実・寒熱錯雑、発症前後・増悪軽減・持続に関わる背景の区分","canDo":"併存する訴えをそれぞれ記録し、発症前後の出来事、現在症状が変わる条件、症状が続く背景を比べて候補を見直せる","goals":["発症前後の出来事、増悪軽減、持続する背景を区別して記録する","本虚標実を伝統的な関係モデルとして説明する","併存から一つの因果や薬害・治療効果を確定しない"]},
  "keyPoints": ["虚実夾雑は虚と実の併存、寒熱錯雑は寒と熱の併存を説明する伝統用語","発症・増悪軽減・維持に関わる要因は同じことも異なることもある","本虚標実の樹木は学習比喩で、根腐れや病理物質の沈殿の実測ではない","鎮痛剤等の適応・使用を本標の分類だけで判断しない","支持情報・合わない情報・不明点を比べ、改善と負担を記録して見直す"],
  "summary": "発症前後の出来事、症状が変わる条件、症状が続く背景を分けて確かめます。疲労と痛み、熱感と冷えなどが併存する場合も、それぞれを記録し、伝統的な説明の候補を一つの原因や治療の保証に置き換えません。",
  "references": [{"id":"who-tcm-2022-mixed-deficiency-excess","type":"guideline","title":"WHO international standard terminologies on traditional Chinese medicine","source":"WHO","year":2022,"url":"https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=45","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-12-25","note":"WHO公式PDFの検索索引 p.33（PDF 45ページ）、番号381の虚実夾雑を確認。正気の不足と邪気が盛んな状態の併存を示す伝統用語の参照です。本虚標実そのものの定義や医学的な因果、診断精度、治療効果の根拠ではありません。PDF全文は取得できていません。"},{"id":"pathomechanism-mixed-cold-heat-who-2022","type":"guideline","title":"WHO international standard terminologies on traditional Chinese medicine：寒熱錯雑証","source":"World Health Organization","year":2022,"url":"https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=117","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-12-25","note":"臨床診断論第7講で公式PDF検索索引 p.105（PDF117ページ）、番号999の寒熱錯雑証を確認済み。同じ病態の段階で寒証と熱証が併存する伝統用語。全文未取得。診断精度や治療効果の根拠ではありません。"},"meta-musculoskeletal-pain-yuan-2016",{"id":"classic-reisu-30-jueqi","type":"classic","title":"『黄帝内経 霊枢』決気篇 第30","source":"前漢・編者未詳","year":"紀元前1世紀頃","note":"「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、生命活動の基本要素が同一のエネルギー代謝から分化することを論じた根本古典。"},{"id":"book-kiketsusui-standard","type":"book","title":"気血水で解く東洋医学（基礎理論から臨床診断まで）","authors":"日本東洋医学会 監修","source":"メディカルユーコン","year":2019,"asin":"4904011400","note":"気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"},{"id":"nhs-asthma-safety","type":"guideline","title":"Asthma","source":"NHS","year":2025,"url":"https://www.nhs.uk/conditions/asthma/","note":"公式ページの喘息発作の緊急性と医療対応の必要性を確認。英国の具体的な薬剤使用手順を本講で指示するための引用ではありません。","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-10-08"}],
  "contentMarkdown": "## 導入：複数の側面を保って考える\n\n疲労、張る感じ、熱感と冷えなどが併存する記録を、一つのラベルに押し込めず整理します。複合病態はそのための伝統用語です。「全員が複合病態」「慢性疾患の九割が本虚標実」という頻度は、本講では確認されていません。\n\n## 第1節：正常な働きの確認（生命機能論の復習）\n\n生命機能論では、変化の持続、刺激との関係、生活への影響を記録しました。正気を免疫値や復元力の測定結果とは扱いません。慢性化も、特定の復元ループが切れたという説明だけで原因が決まるわけではありません。\n\n## 第2節：「始まった原因」と「続いている理由」を分ける3大視点\n\n:::diagram pathomechanism-chronic-three-factors\n\n| 観点 | 記録する問い | 判断の範囲 |\n| :--- | :--- | :--- |\n| 発症前後 | 最初の訴えが始まる前後に何があったか | 前後関係だけで原因を確定しない |\n| 増悪・軽減 | 現在、何の前後で訴えが変わるか | 一度の変化だけで機序や治療効果を確定しない |\n| 持続・維持 | 続く症状と生活・医療にどのような関係があるか | 支持情報と別の説明を比較する仮説 |\n\n同じ要因が三つに関わる場合も、別の要因がある場合もあります。「雨の日に重い」「休息後に軽い」などは、そのまま記録します。雨を湿の確定原因、休息で軽くなることを気虚の確定所見に読み替えません。\n\n## 第3節：本虚標実（ほんきょひょうじつ）の樹木モデル\n\n:::diagram lifedynamics-dynamic-xushi\n\n本虚標実は、根本と考える虚（正気の不足）と、現れる実（邪気が盛んな状態）を関連づける伝統的な説明です。本は根本、標は現れを考える視点で、単に深い組織と浅い組織の位置を指すわけではありません。\n\n虚実夾雑（きょじつきょうざつ）は正気の不足と邪気が盛んな状態の併存を表す伝統用語です。本虚標実では、その複数の側面を本（根本）と標（現れ）の関係から整理します。寒熱錯雑（かんねつさくざつ）は寒と熱の性質が同じ病態の段階で併存すると説明する、別の観点の用語です。[^pathomechanism-mixed-cold-heat-who-2022]熱感と冷えがあるだけで証を確定せず、[八綱弁証](/curriculum/lecture-diagnosis-7)で寒熱と虚実を分けて復習します。\n\n樹木の根と枝葉は、二つの側面を覚える比喩です。疲労と局所の痛みがあることから、栄養不足、血栓、炎症、老廃物の沈殿を証明したことにはなりません。標本兼治も伝統的な方針を学ぶ語で、鎮痛剤や対症療法が必ず本虚を悪化させるという根拠にはしません。\n\n## 第4節：悪循環の自己組織化（自走する病態）\n\n架空のAさんは「痛みが続き、眠りにくく、活動も減った」と述べました。\n\n- **事実**：痛み・睡眠・活動についての記録。\n- **説明候補**：三つの関連を考える。ただしどれが原因か、相互に影響するかは未確認。\n- **追加確認**：各変化の時期、程度、本人の目標、医療・薬・生活との関係。\n\n解答では、ストレスから胃腸の麻痺・痰湿・血栓までの連鎖を作りません。悪循環の図式は候補を比較するための補助で、組織の機序を確認した測定結果ではありません。\n\n## 📘 詳しく学ぶ：『素問』標本論の治療大原則\n\n「急則治其標、緩則治其本」は、急迫した訴えと背景の問題の優先順位を考える伝統的な表現です。原文・訳の逐語照合は未完了です。\n\n強い呼吸困難や激しい喘息発作などは、必要な救急対応・医学的評価を優先します。[^nhs-asthma-safety] 分類や鍼灸の応急処置で受診を遅らせません。緊急性を確認したうえで、背景と現在の訴えをどう整理するかを学びます。\n\n## ⚠️ 判断の注意点：「体質だから治らない」と諦めない・諦めさせない\n\n長く続く訴えを体質の一言で説明せず、本人の記録と希望、医学的な評価を確かめます。同時に、生活を整えれば必ず回復するとも約束しません。仮説は変化や負担を記録しながら見直し、薬を教材から自己判断で変更しないようにします。\n\n## 🔬 研究との接点：中枢性感作と慢性炎症回路\n\n慢性痛や炎症の研究を比較する際は、どの対象・測定・比較を扱ったかを確かめます。中枢性感作や炎症性サイトカインを、気滞・痰湿・瘀血・本虚標実の別名にしません。個別原著は本講では未照合です。\n\n[WHO用語集（2022年）](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=45)の公式PDF検索索引では、虚実夾雑の定義（p.33、番号381）を確認できます。本虚標実そのものの定義や医学的な因果関係を直接確認したものではありません。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-11",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 11,
  "title": "病機の仮説を比較する",
  "subtitle": "支持する情報の数だけで候補を決めない",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "支持する情報の数だけで候補を決めない、矛盾があれば取得条件と別の説明を確認する、経過の変化を原因や治療効果の確定と区別する",
  "canDo": "同じ症状について候補ごとに合う情報・合わない情報・未確認事項を書き、追加情報で判断を見直せる",
  "goals": [
    "支持する情報の数だけで候補を決めない",
    "矛盾があれば取得条件と別の説明を確認する",
    "経過の変化を原因や治療効果の確定と区別する"
  ]
},
  "keyPoints": [
  "支持する情報の数だけで候補を決めない",
  "矛盾があれば取得条件と別の説明を確認する",
  "経過の変化を原因や治療効果の確定と区別する"
],
  "summary": "「身体が重だるい」という架空例で、気虚と湿熱の候補を比べます。候補に合う情報、合わない情報、まだ聞いていない情報を分けて書き、追加の確認によって最初の判断を見直す練習をします。",
  "references": [
    {"id":"pathomechanism-competing-patterns-who-2022","type":"guideline","title":"WHO international standard terminologies on traditional Chinese medicine：脾虚湿熱証","source":"World Health Organization","year":2022,"url":"https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=154","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-12-26","note":"WHO公式PDFの検索索引 p.142（PDF154ページ）、番号1206の脾虚湿熱証を確認。脾気虚と内湿熱の併存を説明する伝統分類で、重だるさの原因・診断精度や治療効果を示す資料ではありません。PDF全文は未取得。"},
    "meta-musculoskeletal-pain-yuan-2016",
    {
      "id": "classic-reisu-30-jueqi",
      "type": "classic",
      "title": "『黄帝内経 霊枢』決気篇 第30",
      "source": "前漢・編者未詳",
      "year": "紀元前1世紀頃",
      "note": "「精・気・津・液・血・脈、余意を以てこれを聞くこと、一気なり」と述べ、精・気・津・液・血・脈を一気として論じる古典的記述の参照です。現代のエネルギー代謝の実証ではありません。原文・訳の逐語照合は未完了です。"
    },
    {
      "id": "book-kiketsusui-standard",
      "type": "book",
      "title": "気血水で解く東洋医学（基礎理論から臨床診断まで）",
      "authors": "日本東洋医学会 監修",
      "source": "メディカルユーコン",
      "year": 2019,
      "asin": "4904011400",
      "note": "気血津液の生理作用、気虚・気滞・瘀血・水滞の臨床弁証モデルを体系的に解説した必携成書。"
    }
  ],
  "contentMarkdown": "## 導入：判断を更新できる形にする\n\n前講までの病機の用語は、情報を整理するための候補です。候補に合う情報だけを集めず、合わない点と未確認事項を残します。本講では、それを短い比較表にします。\n\n## 第1節：正常な働きとの比較\n\n気の推動や津液の輸布など、正常な役割と対比して失調の語を学びました。一つの症状に複数の候補が関わる場合がありますが、症状名だけではどの候補か決められません。\n\n## 第2節：短絡的断定の罠 ― 同一症状の複数仮説モデル\n\n:::diagram pathomechanism-competing-hypotheses\n\n**架空例**：「身体が重だるい」と話す人について、気虚と湿熱を伝統分類の候補として比較します。\n\n| 候補 | 比較する情報の例 | この情報だけでは決めないこと |\n| --- | --- | --- |\n| 気虚 | 疲労、活動と休息での変化、声や脈の記述 | ATPや栄養の不足、薬の必要性 |\n| 湿熱 | 重さ、熱感、口の不快感、苔などの記述 | 体内の物質が詰まる機序、臓器疾患 |\n\n気虚と湿熱は、どちらか一方に限定される候補ではありません。WHO用語集には脾虚湿熱証（脾気虚と湿熱の併存を説明する伝統分類）も掲載されています。[^pathomechanism-competing-patterns-who-2022] 比較表では併存や別の説明も残し、片方と合わない所見が出たことだけでもう片方を確定しません。[前講の虚実夾雑](/curriculum/lecture-pathomechanism-10)も復習しましょう。\n\n同様に「疲れると頭痛が増す」と「夜に固定した場所が痛む」は、気虚や瘀血などの候補を考える材料になっても、どちらか一つを確定する十分な情報ではありません。\n\n## 第3節：支持情報と「反証」の力学\n\n- **支持情報**：候補の説明と合う情報。\n- **反証となり得る情報**：予想と食い違い、候補を見直す理由になる情報。\n- **不足情報**：まだ聞いていない、観察条件が分からないなど、判断に必要な情報。\n\n候補に合う情報が何件あるかだけで決めません。本人の報告か観察所見か、いつどの条件で得たか、その情報が候補を見直す理由になるかを確かめます。「休むと楽か未確認」は、「休んでも変わらない」と確認したこととは異なります。\n\n### 反証による仮説修正のステップ\n\n1. 何を根拠に候補を挙げたかを書く。\n2. 合わない情報の時期・条件を再確認する。\n3. 別の候補、複数の要因、医学的な評価の必要性を検討する。\n4. 保留する点と、次に確かめることを書く。\n\n**解答例**：「冷えに関係する候補を考えていたが、本人は温めるとつらいと話した。温め方・部位・時間経過を確認し、最初の候補を保留する」。直ちに反対の証へ確定したり、症状を再現させる試行を求めたりしません。\n\n## 第4節：変化をどこまで解釈できるか\n\n施術後に改善しなかった場合は、計画を見直す情報です。ただし、仮説だけが誤っていたのか、自然経過や他の要因が関わったのかは別に検討します。悪化は好転反応で片付けず、安全性の確認を先にします。\n\nベイズ推論との比較は、追加情報で判断を更新する考え方の参考になります。しかし伝統的な各所見について、検証済みの確率や尤度がこの教材で与えられているわけではありません。数値がないところに確率を作らないようにします。",
  "seriesTitle": "第8章 病機論"
},
      {
  "id": "lecture-pathomechanism-12",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 8,
  "seriesId": "pathomechanism",
  "lessonNumber": 12,
  "title": "総合演習・次章への接続",
  "subtitle": "発生・波及・維持の統合、判断に必要な情報",
  "duration": "25分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "発生・波及・維持という仮説の整理、支持情報と不足情報、臨床診断論への接続",
    "canDo": "病機の説明を仮説として整理し、次章で確認する情報と保留する判断を示せる",
    "goals": [
      "発生はいつ何が変わったか、波及は複数の訴えの関係、維持は続く背景として、架空例の記録を分けられる",
      "伝統的な関係図と実際の病気の因果を分ける",
      "支持する情報・反証・不足情報を診断論へ渡す"
    ]
  },
  "keyPoints": [
    "三つの軸は学習例の仮説を整理する視点で、原因が確定した図ではない",
    "気血津液や臓腑間の関係は、同じ順序で必ず病気が進むという法則ではない",
    "四診の所見を照合しても、病気の原因や機序は伝統分類だけでは確定できない",
    "次の臨床診断論では、判断の根拠と保留する点を記録する"
  ],
  "summary": "病機論の学習例を、発生・波及・維持の三つの視点で整理します。関係図を必然的な因果として扱わず、支持情報・反証・不足情報を、次の臨床診断論で確認する問いへつなぎます。",
  "references": [
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-26",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-26",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    }
  ],
  "contentMarkdown": "## 導入：病機の説明を確認する問いへつなぐ\n\n病機論では、正常との違いを伝統用語で説明する考え方を学びました。最終レッスンでは、その説明を仮説として整理し、次の臨床診断論で確認する情報と保留する判断につなぎます。\n\n説明に筋が通ることと、実際の病気の原因や経過が確認されたことは別です。学習例の支持情報だけでなく、合わない情報や未確認の事項も挙げましょう。\n\n## 第1節：病機論の「3大統合軸」総まとめ\n\n| 軸 | 仮説を整理する問い | 確認する情報の例 |\n| :--- | :--- | :--- |\n| **発生** | いつ、何が変化したと記載されているか | 発症時期、生活の変化、服薬、診察や検査 |\n| **波及** | 複数の訴えをどう関係づけているか | それぞれの開始時期、同時性、別の原因の可能性 |\n| **維持** | 続いている状態に何を関連づけているか | 経過、生活背景、治療歴、未確認の事項 |\n\n気滞・水湿・痰濁・瘀血などを関係図に置く場合も、必ずその順で進行する悪化段階とは扱いません。気滞から器質的な病変が必然的に生じる、生活負荷だけで慢性症状が維持される、といった医学的因果は、この図から確定できません。\n\n母病及子・相乗・相侮・表裏などの関係も、伝統モデルによる仮説の整理です。現実の症状が一つの連鎖で説明できるとは限らず、複数の原因や別々の経過を保留して考えます。WHO用語集の刊行目的も、伝統医学の用語による意思疎通の標準化です。[^who-tcm-terminology-2022]\n\n**架空例**：月曜に食欲が落ち、木曜から寝つきも悪くなり、土曜に食欲は戻ったが、その夜の寝つきは未確認です。発生は食欲の変化が始まった月曜、波及の問いは寝つきの変化がいつ加わり食欲の変化とどう重なったか、維持の問いは食欲が戻った後も眠りづらさが続くかです。土曜の睡眠をまず確認します。後から始まったことは因果の証明ではなく、未確認は「変化なし」と書きません。\n\n## 第2節：病機仮説から「診断の問い」への変換\n\n| 伝統的な分類の候補 | 追加で確認する問い | 保留する判断 |\n| :--- | :--- | :--- |\n| **脾胃虚寒という候補** | 冷えの訴えと消化に関する訴えはいつから、どう変化したか | 消化の症状の医学的な原因、証や治法の確定 |\n| **肝火上炎という候補** | 熱感や気持ちの変化はどの程度で、ほかに何があるか | 血圧や神経・内分泌の状態、病気の原因 |\n| **瘀血という候補** | 痛みの部位・性質・期間、既往や検査について何が分かるか | 血栓や循環障害の有無、施術の適応 |\n\n舌や脈などを候補と照合することは、伝統的な情報整理の学習です。所見が候補に合ったことだけで病名や機序が確定したとは扱いません。記録した所見、解釈、医学的な評価の結果を分けます。\n\n## 第3節：次章「臨床診断論」への接続\n\n身体の基本を学んだステージ1に続き、ステージ2では病機・診察・治療の考え方を扱います。次の[臨床診断論](/curriculum/lecture-diagnosis-1)で、四診の情報、支持する所見と反証、不足情報、判断の見直しを学びます。\n\n正常との違いを伝統用語で説明できることは、診療能力の認定や実際の原因の確認を意味しません。伝統医学を理由に必要な通常医療を代替・先延ばしにしないという注意も踏まえ、[^nccih-tcm-overview] 保留する選択を含めて次章へ進みましょう。\n\n### 理解の確認\n\n病機の候補を一つ選び、その支持情報と、まだ確認する必要のある情報を別々に書いてください。",
  "seriesTitle": "第8章 病機論"
}
    ]
  },
  {
    id: "stage-2",
    stageNumber: 2,
    title: "臨床診断・治法編",
    subtitle: "四診弁証アルゴリズム・治療戦略設計",
    description: "望聞問切から八綱弁証・臓腑弁証へ落とし込む思考手順と、生命システムを再起動する八法・配穴設計を体系化します。",
    lectures: [
      {
                "id": "lecture-diagnosis-1",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 1,
                "title": "診断・弁証の目的と全体像",
                "subtitle": "報告・所見と伝統理論による解釈を分ける",
                "duration": "20分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "報告・所見と伝統理論による解釈を分ける、証の候補から実施方針を自動的に決めない、新しい情報に応じて前の段階へ戻る",
  "canDo": "病名・症状・病機・証・治療方針を区別し、安全確認から再評価までの学習手順を説明する。",
  "goals": [
    "報告・所見と伝統理論による解釈を分ける",
    "証の候補から実施方針を自動的に決めない",
    "新しい情報に応じて前の段階へ戻る"
  ]
},
                "keyPoints": [
  "報告・所見と伝統理論による解釈を分ける",
  "証の候補から実施方針を自動的に決めない",
  "新しい情報に応じて前の段階へ戻る"
],
                "summary": "本人の報告、観察した所見、医学的な病名、伝統的な病機・証、治療方針を区別します。安全確認から情報収集、候補の比較、記録と再評価へ進み、新しい情報が出たときに何を確かめ直すかを学びます。",
                "contentMarkdown": "## 導入：病機論から情報の整理へ\n\n病機論では、正常な働きとの違いを伝統用語で整理しました。この章では、本人から得た情報や観察所見をどのように記録し、判断につなぐかを学びます。安全性の確認と、医学的な診断・評価を伝統分類で置き換えないことが前提です。\n\n## 第1節：病名・症状・病機・証・治療方針の5層ピラミッド\n\n:::diagram diagnosis-five-layers\n\n| 区分 | 何を記すか | 架空例 |\n| --- | --- | --- |\n| 病名 | 医学的に評価された疾患名。情報源を確認する | 医療機関で緊張型頭痛と説明されたとの申告 |\n| 症状・所見 | 本人の報告と観察・測定した特徴 | 「夕方に痛む」、観察した姿勢 |\n| 病機 | 伝統理論で成り立ちを説明する候補 | 気の巡りの滞りという説明 |\n| 証 | 伝統理論に基づく、ある時点の病態（病位・病因・性質など）の要約 | 肝気鬱結を候補として検討 |\n| 治療方針 | 次に何を確かめ、どう対応するか | 安全情報を追加確認し、本人と目標を相談 |\n\n病名も証名も、単なる症状の言い換えではありません。四診で得た情報を総合して証を検討する過程を弁証といいます。証は経過とともに見直す対象であり、固定した体質の名称とは区別します。また、証の候補があっても、施術の適否、方法、安全性、本人の希望は別に検討します。現代医学は臓器の形だけ、伝統医学は全体だけを見るという二分法にはしません。\n\n## 第2節：診断の順序は「基本形」であり、一方通行ではない\n\n:::diagram diagnosis-feedback-loop\n\n### 診断プロトコルの6段階\n\n1. 安全確認：緊急対応や受診を優先する必要はあるか。\n2. 情報整理：何が報告され、何を観察したか。\n3. 仮説形成：どんな説明候補があるか。\n4. 追加確認：候補を比べるために何が不足するか。\n5. 統合：支持・反証・不明点を含めてどう要約するか。\n6. 再評価：新しい情報で判断をどう変えるか。\n\n頭痛の聞き取り中でも、突然激しい頭痛が起きたり、片側の手足に急に力が入らなくなったりした場合は、弁証を続けず119番へ連絡します。安全確認は最初だけで終わるものではありません。緊急性がない場面で所見が候補に合わなければ、取得条件や別の候補を確認します。\n\n## 第3節：説明の一貫性と根拠を区別する\n\n「気滞だから痛む」「痛むから気滞だ」という説明は、同じ情報を根拠として繰り返しています。症状の時期や条件、他の所見、別の説明を検討する必要があります。複数の所見が合っても、医学的な機序や治療効果を証明したことにはなりません。\n\n**小演習**：「頭痛は気滞だと思う。だから気滞用の方法を実施する」という記録に何を補いますか。\n\n**解答例**：候補の根拠、合わない情報、安全情報と不足事項、本人の困りごと、計画を選ぶ理由です。次の[安全確認](/curriculum/lecture-diagnosis-2)から具体的に学びます。"
        },
        {
                "id": "lecture-diagnosis-2",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 2,
                "title": "安全性と対応範囲を先に確認する",
                "subtitle": "緊急性、医療機関との連携、判断を保留する条件とレッドフラッグ",
                "duration": "22分",
                "isPublished": true,
                "whatYouWillLearn": {
                        "topics": "緊急評価が必要な症状の認識（レッドフラッグ）、医療機関連携プロトコル、触診禁忌、判断保留の基準",
                        "canDo": "弁証の前に確認する症状の経過・急変・持病・服薬・診察や検査を挙げ、適切な受診勧奨、施術の保留、紹介時の情報共有ができる",
                        "goals": [
                                "東洋医学の適応範囲と限界を理解し、見逃してはならない危険兆候（レッドフラッグ）を即座に想起できる",
                                "腹部・循環器の危険兆候があるとき、触診や施術で確かめようとせず、医療機関の評価につなぐ判断ができる",
                                "診断がつかない場合や症状が急速に進行する場合に、独断せず判断を保留して医療機関へ繋ぐ判断基準を持つ"
                        ]
                },
                "keyPoints": [
                        "東洋医学の臨床では、何ができるかを考える前に、避けるべき行為と医療対応を優先する状況を確認する",
                        "急な激しい頭痛や胸・腹部の激痛、急な片側の脱力、吐血・血便・真っ黒な便などは救急対応を優先する。原因不明の体重減少なども医療機関へ相談する",
                        "東洋医学だけですべてに対応できるとは考えず、必要な受診や救急対応を優先する",
                        "施術の保留と受診案内も臨床判断である。緊急性が疑われる状況で経過観察を優先しない"
                ],
                "summary": "弁証の前に、緊急評価が必要な徴候と、確認できていない安全情報を確かめます。触診で避けるべき行為、医療機関への相談、判断を保留する条件を学びます。",
                "contentMarkdown": "## 弁証より先に安全性を確認する\n\n症状の始まり方、急な変化、持病・服薬、医療機関での評価を確認します。舌・脈や証だけで重い病気の有無を判定することはできません。\n\n## すぐに119番に連絡する症状\n\n急激な頭痛で痛みが非常に強い、片側の手足に急に力が入らない、話しにくい、胸・背中の急な激痛、胸の強い圧迫感、急な呼吸困難、突然または持続する激しい腹痛、吐血・血便・真っ黒な便、意識が戻らないなどの場合は、すぐに119番へ連絡してください。胸痛が一定時間続くまで待つ、ツボで軽くなるか先に試す、といった判断は避けます。正常な呼吸がない場合は119番通報、AEDと心肺蘇生を優先し、通信指令員の指示に従います。\n\n参考：[厚生労働省「こんな時は迷わず119へ」](https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html)。\n\n## 腰痛と新たな排尿・感覚の異常\n\n脚に広がる強い腰痛に、新たな排尿・排便・性機能の異常（尿が出ない、漏れるなど）、または会陰部の感覚低下が伴う場合は、馬尾症候群などの評価へ直ちにつなぎます。診断や手術の要否・時期は医療機関で判断します。一律の手術時間制限や、この所見だけによる診断確定は示せません。\n\n参考：[NICE NG127 1.7.3](https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16)。英国の紹介基準を国内の診察や検査への案内として説明しています。\n\n## 受診が必要な他の状況\n\n緊急徴候がなくても、症状が長引く、悪化する、普段と違う場合は医療機関へ相談します。腹部大動脈瘤が疑われる所見（拍動性のしこりなど）がある場合は、施術で確かめようとせず医療機関の評価につなぎます。新たな腹部・背部の痛みや意識消失を伴って破裂が疑われる場合は救急対応を遅らせません。[NICE NG156 1.1.6–1.1.9](https://www.nice.org.uk/guidance/ng156/resources/abdominal-aortic-aneurysm-diagnosis-and-management-pdf-66141843642565#page=9)は医療機関での評価に関する英国の指針です。夜間痛や体重減少は確認する情報ですが、一項目で悪性腫瘍と断定したり、項目がないことだけで除外したりしません。\n\n## 施術を保留する判断\n\n妊娠、抗凝固薬、感染症・発熱、人工関節や植込み型機器などを確認します。必要時は主治医へ相談し、薬を自己判断で止めるよう求めません。紹介時には、症状の経過、観察した所見、服薬、すでに行った対応を伝えます。\n\n## 学習課題\n\n救急症状で弁証を後回しにする理由、馬尾症候群を疑うことと確定することの違い、施術を保留する判断をそれぞれ説明してください。\n\n## 出典と確認範囲\n\n[全日本鍼灸学会：鍼灸安全対策ガイドライン2025年版](https://safety.jsam.jp/img/file.pdf)（印刷頁11–14、33、35）。一般の安全原則を確認した説明です。個別の実技条件は専門家確認待ちです。[受診と安全性の案内](/safety)も参照してください。"
        },
        {
                "id": "lecture-diagnosis-3",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 3,
                "title": "主訴と時間軸を整理する",
                "subtitle": "優先する困りごとを本人に尋ねる",
                "duration": "20分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "優先する困りごとを本人に尋ねる、発症順を原因や証の確定と分ける、痛みの程度と生活への支障を具体的に記す",
  "canDo": "主訴を本人と確認し、発症・経過・増悪軽減・生活への支障を時間軸で要約する。",
  "goals": [
    "優先する困りごとを本人に尋ねる",
    "発症順を原因や証の確定と分ける",
    "痛みの程度と生活への支障を具体的に記す"
  ]
},
                "keyPoints": [
  "優先する困りごとを本人に尋ねる",
  "発症順を原因や証の確定と分ける",
  "痛みの程度と生活への支障を具体的に記す"
],
                "summary": "本人が最も困っていることを聞き、いつ始まり、何の前後で症状が変わり、生活にどう影響するかを記録します。「仕事がつらい」を「約20分で作業を中断する」のように具体化し、追加で聞くことを決めます。",
                "contentMarkdown": "## 導入：複数の訴えから優先課題を共有する\n\n頭痛、肩こり、不眠などが重なっているとき、何を最も困っているかは本人に確認します。主訴を絞ることは、他の訴えや危険徴候を捨てることではありません。\n\n## 第1節：主訴を絞り込む対話プロトコル\n\n:::diagram diagnosis-chief-complaint-focus\n\n1. 「困っていることを教えてください」と全体を聞く。\n2. 「その中で、生活に最も支障があるのはどれですか」と尋ねる。\n3. 「今回は夕方の頭痛と仕事への支障を中心に相談しましょう」と要約して確認する。\n\n突然の激しい頭痛など救急を要する徴候があれば、主訴の聞き取りを続けず119番への連絡を優先します。ほかの危険徴候や悪化も[前講の安全確認](/curriculum/lecture-diagnosis-2)に戻り、医療機関での評価が必要かを確認します。\n\n## 第2節：時間軸（タイムライン）の展開\n\n:::diagram diagnosis-timeline-chart\n\n| 項目 | 質問例 |\n| --- | --- |\n| 発症 | いつ、突然か徐々にか |\n| 前後の出来事 | そのころ生活・仕事・服薬に変化はあったか |\n| 経過 | 増えているか、波があるか、性質は変わったか |\n| 増悪・軽減 | どの活動・時間・条件で変わるか |\n\n急性だから表証、慢性だから裏証とは決めません。出来事が症状より先でも、原因と確定したわけではありません。\n\n## 第3節：増悪・軽減因子のデコード表\n\n| 報告 | 追加で具体化すること |\n| --- | --- |\n| 夕方に疲れると肩が張る | 作業時間、休憩、休日の変化 |\n| 朝にこわばり、動くと軽い | 続く時間、部位、他の症状 |\n| 温めると楽 | 部位、温め方、持続、他の条件 |\n\nこの情報は寒熱・虚実などを検討する材料になりますが、一つの報告から分類や医学的な原因を確定しません。動くと楽だから気滞、押すと楽だから虚、と一対一に読み替えないようにします。\n\n## 第4節：生活への支障と本人の考え\n\n痛みの強さは、本人が答えやすければ0（痛みなし）～10（想像できる最大の痛み）の数値評価尺度（NRS）で尋ねます。「今の痛み」か「この1週間の平均」か、安静時か活動中かを区別し、同じ本人の同じ条件で経過を比べます。答えられないときは未確認と記録し、0とは扱いません。数字だけで原因・証・緊急性は決まりません。\n\n「仕事がつらい」を「画面を約20分見ると中断する」と具体化します。本人の不安、原因についての考え、希望も別に記録します。「病院で診断された」という話は、本人の自己判断とは区別し、診断名と情報源を確認します。\n\n**要約例**：「半年前から頭痛。ここ2か月は夕方の作業中に増悪し、約20分で中断するとの報告。痛みの強さと評価条件、休息時の変化、服薬詳細は未確認」。次の[問診の設計](/curriculum/lecture-diagnosis-4)で追加質問を選びます。"
        },
        {
  "id": "lecture-diagnosis-4",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 9,
  "seriesId": "diagnosis",
  "lessonNumber": 4,
  "title": "問診を設計する",
  "subtitle": "答えを誘導せず本人の言葉を確認する",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "答えを誘導せず本人の言葉を確認する、服薬・既往・生活背景を時期とともに記録する、問診と観察の一致だけで原因を確定しない",
  "canDo": "開かれた質問と具体的な確認を組み合わせ、候補に合う情報と合わない情報を集める。",
  "goals": [
    "答えを誘導せず本人の言葉を確認する",
    "服薬・既往・生活背景を時期とともに記録する",
    "問診と観察の一致だけで原因を確定しない"
  ]
},
  "keyPoints": [
  "答えを誘導せず本人の言葉を確認する",
  "服薬・既往・生活背景を時期とともに記録する",
  "問診と観察の一致だけで原因を確定しない"
],
  "summary": "「だるい日の様子を教えてください」から始め、時期・頻度・活動との関係を具体的に聞く練習をします。候補に合う答えへ誘導せず、合わない情報も集め、服薬・既往歴・生活背景を記録します。",
  "contentMarkdown": "## 導入：質問で何を確かめたいかを考える\n\n前講で未確認だった発症時期や症状が変わる条件について、質問を選びます。安全性と本人の希望を確認し、最初の候補に合う情報だけでなく、別の候補と比べるための情報も集めます。\n\n## 第1節：質問の漏斗（ファネル）モデル\n\n:::diagram diagnosis-interview-funnel\n\n1. **開かれた質問**：「だるさがある日の様子を教えてください」。\n2. **具体化**：「いつから、週に何日、どんな活動で困りますか」。\n3. **確認**：「その日は休んでも同じでしたか」。\n\n閉じた質問も確認に役立ちます。開かれた質問だけが正しいわけではなく、目的に応じて使い分けます。緊急性の確認が必要なら、具体的な安全質問を先に行います。最後に要点を本人に返し、誤解や聞き漏らしがないか確かめます。[^nice-cg138-patient-communication]\n\n## 第2節：誘導を避ける言い方\n\n「冷えますよね」ではなく「温かさや冷たさはどう感じますか」と尋ねます。「夕方は疲れるでしょう」ではなく「つらい時間と楽な時間はありますか」と比較します。分かりにくい答えは、決めつけず本人の意味を確認します。\n\n## 第3節：仮説を「支持する質問」と「反証（否定）する質問」のペアリング\n\n:::diagram diagnosis-competing-hypothesis\n\n**例**：活動後のだるさから気虚を候補にした場合、休息時の変化、食事との関係、熱感など別の情報も確認します。気虚と湿熱の候補を比べるとしても、一つの回答だけで確定・否定するものではありません。\n\n「気虚なら絶対にこの所見はない」とするより、「この候補では説明しにくい点は何か」と考えます。支持・反証・未確認を分け、併存する問題や医学的な評価も検討します。\n\n## 第4節：既往歴・服薬・生活背景（土壌の聴取）\n\n| 確認する項目 | 記録する内容 |\n| --- | --- |\n| 薬・サプリメント | 処方薬・市販薬・漢方薬・サプリメントの名称、使い方・量・頻度、開始・変更・中断時期、処方元（該当する場合） |\n| 薬による体調変化 | アレルギーを指摘された経験、使用後に起きた症状・時期、未確認なら未確認 |\n| 既往・手術・受診 | 内容と時期、現在の治療、確認した資料と本人の申告の違い |\n| 生活 | 睡眠、食事、活動、仕事・育児などの制約 |\n\nお薬手帳や薬の包装なども確認できれば参照し、記載にない市販薬なども本人に尋ねます。[^mhlw-medicine-record-safety] 薬の使用後に症状が出ても、因果関係は別に検討します。自己判断で中止・減量を指示せず医師・薬剤師に相談します。手術痕があるから経絡が断裂している、幼少期の病歴から腎や肺の弱さが確定する、といった解釈は加えません。\n\n**小演習**：「最近だるい」という報告に、服薬情報を一つ追加質問してください。\n\n**解答例**：「現在使っている処方薬・市販薬・漢方薬・サプリメントと、最近変更したものを教えてください」。次の[望診・聞診](/curriculum/lecture-diagnosis-5)では、報告と観察を分けて記録します。",
  "seriesTitle": "第9章 臨床診断論"
},
        {
                "id": "lecture-diagnosis-5",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 5,
                "title": "望診・聞診で観察する",
                "subtitle": "見た特徴と考えた意味を別欄に記す",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "見た特徴と考えた意味を別欄に記す、舌質と舌苔を分け、照明や飲食の条件を確認する、顔色・声・体格だけで病態や予後を決めない",
  "canDo": "望診・聞診で得た特徴を、取得条件・解釈・別の説明・追加確認とともに記録する。",
  "goals": [
    "見た特徴と考えた意味を別欄に記す",
    "舌質と舌苔を分け、照明や飲食の条件を確認する",
    "顔色・声・体格だけで病態や予後を決めない"
  ]
},
                "keyPoints": [
  "見た特徴と考えた意味を別欄に記す",
  "舌質と舌苔を分け、照明や飲食の条件を確認する",
  "顔色・声・体格だけで病態や予後を決めない"
],
                "summary": "舌の色や苔、声・呼吸など、見聞きした特徴を記録します。「赤く見えた」と「熱を考えた」を別に書き、照明や直前の飲食などの条件と、次に確認することを添えます。",
                "contentMarkdown": "## 導入：観察の記録から始める\n\n「顔が赤く見えた」は観察、「熱を考える」は伝統分類の解釈です。この二つを分けると、後から条件や根拠を見直せます。本人の訴えも観察所見も、互いの正しさを決めるためではなく、異なる情報として扱います。\n\n## 第1節：四診共通の記録形式（5大プロトコル）\n\n:::diagram diagnosis-observation-template\n\n| 項目 | 記載例 |\n| --- | --- |\n| 得られた情報 | 舌が赤く見えた |\n| 取得条件 | 暖色の照明。直前の飲食は未確認 |\n| 考えられる意味 | 伝統分類の熱の候補と比較する |\n| 別の説明 | 照明や飲食、個人差などの影響 |\n| 追加確認 | 条件を確認し、他の訴え・所見と照合する |\n\n## 第2節：全体から局所へ観察する\n\n:::diagram diagnosis-observation-layers\n\n表情、反応、姿勢、動き、顔色などを具体的に記録します。「生体エネルギーが残っている」という測定値には置き換えません。声が大きいから実証、痩せているから陰虚、顔色がよいから予後良好などの断定を避けます。意識や呼吸の異常があれば、伝統分類より先に医療対応を考えます。\n\n## 第3節：舌の特徴を分けて観察する\n\n:::diagram diagnosis-tongue-separation\n\n### 舌質と舌苔の役割分担\n\n- **舌質**：舌そのものの色、形、歯痕や裂紋など。\n- **舌苔**：表面の苔の色、厚さ、潤い、分布など。\n\n両者は伝統的に異なる側面と関連づけますが、舌質が病態の本質、舌苔が一時的な変化を必ず表す、という区分にはしません。\n\n### 舌診の外乱因子（観察条件の確認）\n\n照明、撮影条件、直前の飲食、舌の清掃などを確認します。前回との違いは、条件の違いと身体の変化の両方を検討します。舌の色・形だけで貧血、熱、臓器疾患などを確定しません。\n\n## 第4節：聞診で得る音声・呼吸・におい\n\n:::diagram diagnosis-listening-smelling\n\n声量、会話の続き方、咳、呼吸音などを、聞こえた特徴として記します。においは主観や環境の影響もあるため、特定のにおいを一つの証や病名へ直結させません。急に息苦しくなった場合や呼吸困難がある場合は、聞診の記録や伝統分類を続けず119番への連絡を優先します。[^diagnosis-observation-emergency-mhlw]\n\n**小演習**：「舌が赤いから熱が確定した」を、五つの記録項目に分けてください。\n\n**解答例**：「赤く見えた／照明と飲食は未確認／熱の候補／条件や個人差もあり得る／条件を確かめ他の情報と比較」。次の[切診](/curriculum/lecture-diagnosis-6)でも同じ分け方を使います。"
        },
        {
                "id": "lecture-diagnosis-6",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 6,
                "title": "切診の情報を扱う",
                "subtitle": "脈の深さ・速さ・幅・力や緊張度を別々に記録する",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "脈の深さ・速さ・幅・力や緊張度を別々に記録する、腹部・経穴の反応だけで臓器疾患を確定しない、本人の同意と観察条件、再現性の限界を確認する",
  "canDo": "切診で触れた特徴と伝統的な解釈を分け、取得条件と他の情報を照合する。",
  "goals": [
    "脈の深さ・速さ・幅・力や緊張度を別々に記録する",
    "腹部・経穴の反応だけで臓器疾患を確定しない",
    "本人の同意と観察条件、再現性の限界を確認する"
  ]
},
                "keyPoints": [
  "脈の深さ・速さ・幅・力や緊張度を別々に記録する",
  "腹部・経穴の反応だけで臓器疾患を確定しない",
  "本人の同意と観察条件、再現性の限界を確認する"
],
                "summary": "脈の深さ・速さ・幅・力や、腹部・経穴で触れた特徴を記録します。安静や体位、触れる圧などの条件を添え、伝統的な解釈と分けて他の四診情報と比べます。",
                "contentMarkdown": "## 導入：触れた特徴と解釈を分ける\n\n切診は、脈診・腹診・体表の触診などから情報を得る方法です。「張る感じがする」という観察と、「肝気鬱結を考える」という解釈は別に記録します。触診は血流量や自律神経活動、臓器機能を直接測定する検査ではありません。\n\n## 第1節：脈を複数の観察軸で記録する\n\n:::diagram diagnosis-pulse-four-gauges\n\n### 脈の四つの観察軸\n\n| 観察軸 | 記述例 | 分けて考えること |\n| --- | --- | --- |\n| 深さ | 軽く触れたときに明瞭、圧を加えて明瞭など | 浮沈の分類と臓器の位置は同じではない |\n| 速さ | 一定時間の拍動を数えた値 | 数値と遅数の伝統分類、医学的な循環評価を分ける |\n| 幅・形 | 幅、滑らかさなどの触れ方 | 血管径や血液粘度を測定したことにはならない |\n| 力・緊張度 | 押し返す力、張る印象など | 虚実・弦などの語と病名・自律神経の状態を直結しない |\n\n### 脈診の手順と標準化\n\n体位、安静の程度、直前の運動、服薬などを確認して記録します。検者や指の圧によって印象が変わるため、条件をそろえて再確認します。拍動数は実測値として残し、固定した数値だけで寒熱や正常・異常を決めないようにします。実際の触診手技は指導のある実習で学びます。\n\n## 第2節：腹診は場所と反応を整理する\n\n:::diagram diagnosis-abdominal-topology\n\n### 主要な腹証と記録の区別\n\n| 伝統用語 | 学習上の説明 | 記録で分けること |\n| --- | --- | --- |\n| 心下痞硬 | みぞおちのつかえと抵抗に関連する語 | 本人が感じるつかえと、触れて得た抵抗 |\n| 胸脇苦満 | 季肋部の張り・不快感などに関連する語 | 部位、本人の訴え、観察条件 |\n| 小腹不仁 | 下腹部の力が乏しい状態などを説明する語 | 触れた特徴と、腎虚などの解釈 |\n\nこれらを特定の薬の適応や臓器疾患の確定に置き換えません。腹痛が急に激しくなった場合や、激しい痛みが続く場合は触診を中止し、119番への連絡を優先します。\n\n## 第3節：体表・経穴の反応を記録する\n\n:::diagram diagnosis-acupoint-palpation\n\n圧痛は本人が感じた痛み、硬結は触れて硬く感じた部分として、場所と条件を記します。経穴の位置の基準と、その人に触れて得た反応を区別します。背部兪穴や募穴の反応だけで、対応する臓腑の疾患や施術効果を確定しません。\n\n例えば天枢（ST25）は、腹部に位置する足の陽明胃経の経穴で、大腸の募穴という伝統分類を持ちます。「天枢の付近を押すと痛む」という本人の反応と、「大腸の疾患がある」という医学的な診断は別です。位置・反応・解釈を分ける練習に用い、分類だけから原因を決めません。\n\n## 第4節：切診の再現性の限界と照合原則\n\n**例**：来院直後と休息後で脈の印象が違った場合、どちらかを捨てず、時点と条件を記録します。運動や緊張などの別の説明を確認し、問診・望診・聞診と比較します。\n\n触診には事前説明と同意が必要です。痛みや不快感を本人が伝えられるようにし、中止の希望を尊重します。複数の所見がそろっても、触診だけで循環器疾患などの医学的評価を代替できるわけではありません。\n\n**小演習**：「脈が張るので交感神経が過緊張である」と書いた記録を直してください。\n\n**解答例**：「脈が張る印象を得た。体位・直前の活動を確認し、他の所見と照合する」。自律神経活動を測定したとは記しません。"
        },
        {
                "id": "lecture-diagnosis-7",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 7,
                "title": "八綱で病態を整理する",
                "subtitle": "表裏・寒熱・虚実は異なる問いとして比較する",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "表裏・寒熱・虚実は異なる問いとして比較する、発症日数だけで表裏を決めない、分類が不明なときも医療上の安全判断は保留しない",
  "canDo": "表裏・寒熱・虚実と陰陽の総括を区別し、混在や判定保留を根拠とともに記録する。",
  "goals": [
    "表裏は病位、寒熱は病性、虚実は正気の不足と邪気の強さの関係を考える問いとして、根拠を別々に示せる",
    "発症日数だけで表裏を決めない",
    "分類が不明なときも医療上の安全判断は保留しない"
  ]
},
                "keyPoints": [
  "表裏・寒熱・虚実は異なる問いとして比較する",
  "発症日数だけで表裏を決めない",
  "分類が不明なときも医療上の安全判断は保留しない"
],
                "summary": "表裏は病位、寒熱は病性、虚実は正気の不足と邪気の強さの関係、陰陽は全体のまとめ方として学びます。顔の熱感と足の冷えを記した架空例で、部位ごとの訴えと、根拠が足りず判断を保留する点を記録します。",
                "contentMarkdown": "## 導入：八綱を複数の問いとして読む\n\n八綱は、表裏・寒熱・虚実・陰陽から病態を整理する伝統的な枠組みです。体温、代謝量、臓器の深さを数値で測る座標ではありません。陰陽は他の綱をまとめる総綱であり、四つを完全に独立した測定軸と考えないようにします。\n\n## 第1節：八綱の観点を分ける\n\n:::diagram diagnosis-eight-principles-axes\n\n| 観点 | 伝統理論内の問い | 注意点 |\n| --- | --- | --- |\n| 表裏 | 病位をどう整理するか | 解剖学的な深度や感染経路と同一ではない |\n| 寒熱 | 病性を寒・熱の観点でどう捉えるか | 体温や代謝の実測値と同一ではない |\n| 虚実 | 正気の不足と邪気が盛んな状態の関係はどうか | 声量や体格だけで決めない |\n| 陰陽 | 全体をどう総括するか | 重症度や予後を単独で判定しない |\n\n## 第2節：「急性＝表、慢性＝裏」という単純化の罠\n\n:::diagram diagnosis-surface-interior-pitfall\n\n「今日始まった」は時間の情報で、表証と確定する情報ではありません。発症の仕方、部位、随伴症状などを比較します。突然の激しい症状は、安全性と医療対応を先に考えます。\n\n## 第3節：寒熱錯雑と虚実夾雑\n\n:::diagram diagnosis-mixed-patterns\n\n- **寒熱錯雑**：寒と熱の証が同じ病態の段階で併存する分類。\n- **虚実夾雑**：正気の不足と邪気が盛んな状態が併存する分類。\n- **本虚標実**：根本にある虚と現れている実を関連づけた伝統的な説明。\n\n顔の熱感と足の冷えがあっても、上熱下寒、虚実、原因を一度に確定しません。部位、時間、取得条件、他の所見を分けて確認します。\n\n## 第4節：判定保留（グレーゾーン）の臨床プロトコル\n\n:::diagram diagnosis-gray-zone-protocol\n\n「寒と熱の両方に関わる報告があり、寒熱の判定は保留。虚実を判断する情報は不足」と記録できます。次に確認する情報と時期を示し、安全性に不明点があれば実施を保留します。平性の薬や低刺激の施術を選べば安全という意味ではありません。\n\n## 真寒仮熱・真熱仮寒の学習上の位置づけ\n\n:::diagram diagnosis-true-false-patterns\n\n真寒仮熱は本質を寒、見かけを熱とする説明、真熱仮寒はその逆です。単一の冷えや赤みだけでこの分類に決めず、重い症状の理由を伝統用語で説明して受診を遅らせないようにします。温める・冷やすなどの具体的な対処を、分類名から指示しません。\n\n**小演習**：「顔が熱く足が冷たい。虚実は不明」をどう記録しますか。\n\n**解答例**：本人の部位別の報告を残し、寒熱の混在を候補として検討する。虚実は保留し、他の情報と医学的な評価の必要性を確認します。"
        },
        {
                "id": "lecture-diagnosis-8",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 8,
                "title": "気血津液の異常を検討する",
                "subtitle": "不足・停滞・逆行の鑑別と所見のクラスター化",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {"topics":"気・血・津液の不足や停滞などの候補、所見の組合せ、観察条件と診断指標の限界","canDo":"複数の所見を残し、気血津液の候補ごとに合う点・合わない点・まだ確認していないことを書いて比べられる","goals":["単一症状や所見の組合せだけで証・病名を確定しない","不足・停滞・方向の違いから気血津液の候補を比較する","感度・特異度には検証条件が必要と理解し、参考所見を決定打にしない"]},
                "keyPoints": ["所見のクラスターは候補を比べる材料で、診断を確定する検査ではない","気虚・気滞・気逆・気陥は伝統的な役割や方向の説明","血虚は貧血、瘀血は血栓・血液の凝固と同義ではない","津液不足・陰虚・水湿・痰飲は重なることがあるが同じ名称ではない","感度・特異度を言うには対象集団・判定基準・比較の検証が必要"],
                "summary": "気・血・津液の不足や停滞の候補を、症状の組合せや観察条件から比べます。本人の原因についての考え、実際の訴え、観察した特徴を別に記録し、候補に合う点・合わない点・不明点を残します。貧血や血栓などの医学的評価とは区別します。",
                "contentMarkdown": "## 導入：「頭痛＝瘀血」という短絡を捨てよ\n\n頭痛や疲労は、それぞれ複数の説明があり得る訴えです。単一の言葉から逆引きせず、部位・性状・時期・生活への影響などを具体化します。複数の所見が集まることも、証や病名の確定と同じではありません。\n\n## 第1節：気の動態鑑別 ― 不足か、運動失調か\n\n:::diagram diagnosis-qi-patterns-cluster\n\n| 候補 | 伝統的な比較の観点 | 参考にする記録の例 |\n| :--- | :--- | :--- |\n| 気虚 | 働きの不足 | 疲れやすさ、声、息切れ、活動前後の変化 |\n| 気陥 | 昇挙・保持の働きが失われ、下がる状態 | 下がる感じなどと、気虚の候補に関わる情報 |\n| 気滞 | 巡りの停滞 | 張る感じ、部位や情緒との関係 |\n| 気逆 | 本来の方向との違い | 咳・悪心など、訴えの方向と経過 |\n\n気の量を測定した分類ではなく、気滞を内圧上昇、気逆を交感神経の暴走と同一視しません。息切れや咳などは医学的な原因と安全性を別に評価する情報です。\n\n## 第2節：血の動態鑑別 ― 枯渇か、停滞か\n\n:::diagram diagnosis-blood-patterns-cluster\n\n血虚は養い・潤す働きの不足、瘀血は巡りの停滞、血熱・血寒は寒熱との関係を説明する伝統用語です。血虚は貧血や造血障害、瘀血は血栓や凝固した血の同義語ではありません。\n\n顔色、乾燥、痛みの性状、部位、時間的な変化、舌や脈を比べることは候補の検討材料です。固定痛・夜間痛・暗紫色の舌が揃っても、血栓や微小循環異常を確認した検査結果にはなりません。\n\n## 第3節：津液の異常を、不足と停滞の両面から考える\n\n:::diagram diagnosis-bodyfluid-patterns-cluster\n\n潤す働きの不足と、輸布・排出の停滞を別の観点で比べます。口や皮膚の乾燥、重さ、浮腫、排泄の変化などを記録します。津液不足と陰虚は関連して説明されますが、常に同じ分類ではありません。水湿・痰・飲も、必ず順に進む悪化段階ではありません。\n\n浮腫があっても乾燥の訴えがないとは限らず、飲水量だけで体液の不足・過剰を決めません。所見と飲水、薬、医学的な評価を分けて確認します。\n\n## 第4節：所見の「重み付け」― 特異度と感度の使い分け\n\n感度・特異度は対象集団と判定基準を定めた検証が必要な指標です。本講は各所見の数値を示していないため、参考所見を「特異度の高い決定打」としません。\n\n所見の重みを考えるときは、取得条件、本人の普段との差、支持する情報・合わない情報、別の説明を確認します。疲労を訴える人が多いことと、検証された感度が高いことも別です。候補を絞れない場合は保留します。\n\n## 📘 詳しく学ぶ：気血津液の複合病態を比較する\n\n:::diagram diagnosis-qiblood-complex-network\n\n気虚血瘀・気滞湿阻・気陰両虚などは、異なる側面の関係を説明する伝統用語です。一つの所見が別の失調を必ず起こすという因果の証明や、補気などの治療が不可欠という指示にはしません。\n\n架空のAさんに疲労と固定した痛みの記録があれば、両方を保ちます。「気虚が血栓を作った」とせず、不足と停滞の候補を比較し、経過・他の所見・医学的な評価を確認することが解答です。\n\n## ⚠️ 判断の注意点：「患者の自己申告」に引きずられない\n\n本人の「血行が悪い気がする」「水分不足だと思う」は、大切な説明として記録します。ただし、本人の原因の解釈と、症状の訴えや観察したことは分けます。\n\n「一日三リットル飲む」という一語や、白い舌・歯痕から水分過剰や臓器の働きを確定しません。量、時刻、他の飲食・薬・訴えの経過を確認し、教材から一律に飲水制限や増量を指示しないようにします。\n\n## 🔬 研究との接点：微小循環と「瘀血」を比較する際の注意\n\n瘀血分類と血液・微小循環の研究を比較するには、分類の判定法、対象者、測定項目、比較群、結果、限界を確認する必要があります。関連が示された研究があっても、瘀血全体が微小循環障害そのものだと証明された意味にはなりません。\n\n本講では、毛細血管・血液粘度等の個別原著や診断精度を照合していません。「多数の試験で高い相関が確認」「客観指標が解明済み」と総括する根拠にはしません。[WHO用語集（2022年、p.37、#423・424・427・428）](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=49)と[気の証（p.124、#1105〜1108）](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=136)の公式PDF検索索引で、気陥・気滞・血虚・瘀血および気虚・気逆の用語の定義を確認しました。用語の参照であり、症状ごとの感度・特異度や診断精度を検証した資料ではありません（全文未取得）。\n\n## 気虚・陽虚・血虚は、何が違う？\n\n三つとも不足を説明する伝統用語ですが、何の働きに着目するかが違います。\n\n| 候補 | 着目する働き |\n| --- | --- |\n| 気虚 | 身体を動かし保つ「気」の働きの不足 |\n| 陽虚 | 身体を温め動かす「陽」の働きの不足 |\n| 血虚 | 身体を養う「血」の働きの不足 |\n\nこの表は言葉の意味を比べるためのものです。三つの候補を一つの症状で選び分ける診断表ではありません。\n\n例えば架空例に「疲れやすい」とだけ書かれていれば、まず本人の訴えとして記録します。その一語から気虚と確定せず、経過、ほかの所見、候補に合わない情報、必要な医学的評価を確認します。\n\n[気の不足と運動の失調を詳しく確認する](/curriculum/lecture-pathomechanism-3)。用語の短い定義は[用語辞典](/glossary)で読み直せます。\n"
        },
        {
                "id": "lecture-diagnosis-9",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 9,
                "title": "臓腑・経絡との関係を検討する",
                "subtitle": "臓腑の役割と解剖学的な臓器の病変を区別する",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "臓腑の役割と解剖学的な臓器の病変を区別する、経絡の走行と症状の分布を比較し、原因確定に使わない、複数の臓腑の候補に支持・反証・不足情報を添える",
  "canDo": "臓腑の役割と経絡の走行を症状の部位・経過・他の所見と比べ、候補にした理由と不明点を書ける",
  "goals": [
    "臓腑の役割と解剖学的な臓器の病変を区別する",
    "経絡の走行と症状の分布を比較し、原因確定に使わない",
    "複数の臓腑の候補に支持・反証・不足情報を添える"
  ]
},
                "keyPoints": [
  "臓腑の役割と解剖学的な臓器の病変を区別する",
  "経絡の走行と症状の分布を比較し、原因確定に使わない",
  "複数の臓腑の候補に支持・反証・不足情報を添える"
],
                "summary": "臓腑の役割と経絡の走行を、症状の記録と比べる方法を学びます。例えば側頭部の痛みを少陽の部位と関連づけても、その位置だけでは医学的な原因や治療する経穴は決まらないことを確認します。",
                "contentMarkdown": "## 導入：臓腑論・経絡の基礎を判断に使う\n\n[臓腑の基本役割](/curriculum/lecture-zangfu-1)と[経絡の基礎](/curriculum/lecture-meridians-1)で学んだ内容を、情報の整理に使います。部位が一致することだけで、臓器の病変や神経の障害、治療すべき経穴が決まるわけではありません。\n\n## 第1節：臓腑の役割から候補を考える\n\n:::diagram diagnosis-zangfu-core-signs\n\n| 伝統上の臓腑 | 役割の復習 | 分類候補の例 |\n| --- | --- | --- |\n| 肝 | 疏泄・蔵血 | 肝気鬱結、肝血虚 |\n| 心 | 血脈・神との関係 | 心気虚、心血虚 |\n| 脾 | 運化・統血 | 脾気虚 |\n| 肺 | 宣発・粛降 | 肺気虚、肺陰虚 |\n| 腎 | 蔵精・主水・納気 | 腎陰虚、腎陽虚 |\n\n症状一つを各欄へ振り分ける表ではありません。例えば疲労だけで脾気虚、腰痛だけで腎虚とは判断せず、経過と他の情報を比較します。\n\n## 第2節：経絡弁証 ― 痛みの部位と三陰三陽の関係を考える\n\n:::diagram diagnosis-meridian-pathways\n\n頭痛の部位を、前額・眼窩上部は陽明、両側のこめかみは少陽、後頭部へ広がる痛みは太陽などと関連づける伝統的な整理があります。[WHO用語集（2022年、p.73–74、#770〜775）](https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=85)では、頭頂部に関わる厥陰頭痛なども収録されています（公式PDF検索索引で確認、全文未取得）。これは伝統的な分類の用語例であり、気血が物理的に詰まった場所を測定したものではありません。\n\n片頭痛でも片側・両側のどちらの場合もあります。医学的な評価では痛む場所に加えて、痛み方、持続時間、随伴症状などを確認します。参照：[NICE CG150・表1](https://www.nice.org.uk/guidance/cg150/resources/headaches-in-over-12s-diagnosis-and-management-pdf-35109624582853#page=8)。伝統的な部位の対応だけで、医学的な頭痛の分類は決まりません。\n\n**記録例**：「右側頭部が夕方に痛むとの申告。少陽の部位との関係を学習上比較する。頭痛の医学的原因、他の症状、受診の必要性は別に評価する」。\n\n## 第3節：外候と観察の区別\n\n目・爪と肝、口唇と脾などの配当は、伝統理論内の関係です。爪の変化や目の乾燥から、対応する臓器疾患を診断する表ではありません。具体的な特徴、経過、取得条件を記録します。\n\n## 第4節：臓腑相関 ― 複数の臓腑の関係を考える\n\n:::diagram diagnosis-zangfu-correlation\n\n肝脾不和、心腎不交、脾肺気虚、肝腎陰虚などは、複数の臓腑の関係を説明する語です。医学的な疾患名と一対一に対応するものではありません。\n\n**架空例**：「仕事の緊張が増えた時期に胸脇の張りとげっぷが増えた」。肝気犯胃などを候補に考える場合も、関連する時期の報告と原因の確定を分けます。受診歴、服薬、食事、他の症状と安全性を確認します。\n\n## 研究との接点と限界\n\n関連痛や内臓と体表の関係を研究することと、経絡全体が神経反射の経路と一致すると証明することは別です。経絡の走行との類似から、臓器疾患を除外したり、施術の効果を保証したりしません。\n\n次の[矛盾の扱い方](/curriculum/lecture-diagnosis-10)で、合わない所見が出た場合の比較を練習します。"
        },
        {
                "id": "lecture-diagnosis-10",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 10,
                "title": "仮説を比較し、矛盾を扱う",
                "subtitle": "所見の多数決で仮説を確定しない",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "所見の多数決で仮説を確定しない、再観察と仮説の正しさの証明を区別する、認知バイアスを点検し、判断の保留と次の確認を書く",
  "canDo": "仮説と合わない情報を残し、観察条件・別の候補・不足情報を見直す。",
  "goals": [
    "所見の多数決で仮説を確定しない",
    "再観察と仮説の正しさの証明を区別する",
    "認知バイアスを点検し、判断の保留と次の確認を書く"
  ]
},
                "keyPoints": [
  "所見の多数決で仮説を確定しない",
  "再観察と仮説の正しさの証明を区別する",
  "認知バイアスを点検し、判断の保留と次の確認を書く"
],
                "summary": "舌の色が照明によって違って見えるなど、最初の候補と合わない情報を扱います。観察条件を確かめ、別の候補と比べ、まだ分からない点と次に確認することを書いて判断を見直します。",
                "contentMarkdown": "## 導入：合わない情報も判断材料にする\n\n一つの候補で説明しにくい情報が出たら、所見を捨てず記録します。複合した分類を追加すれば必ず説明できる、という考え方にも注意します。\n\n## 第1節：鑑別仮説マトリクス\n\n:::diagram diagnosis-competing-matrix\n\n| 候補 | 支持する情報 | 合わない情報 | 不足情報 |\n| --- | --- | --- | --- |\n| A | 候補と合う報告・所見 | 候補では説明しにくい報告・所見 | 未確認の観察条件・経過・他の所見 |\n| B | 候補と合う報告・所見 | 候補では説明しにくい報告・所見 | 未確認の観察条件・経過・他の所見 |\n\n**例**：候補Aに支持が二つ、反証が一つあっても、多数決でAを確定しません。各情報の確かさ、他の説明、安全性への影響を比較します。\n\n## 第2節：矛盾に遭遇したときの「3大行動規範」\n\n:::diagram diagnosis-resolving-contradictions\n\n### ステップ1：観察条件・外乱の再確認（手技と環境を疑う）\n\n舌の色なら照明や飲食、脈なら安静や直前の活動などを確認します。舌の画像の研究では、照明による色の違いに加え、舌を出した長さや撮影角度によって見える特徴が変わる例も報告されています（Loら、2012年）。条件をそろえて同じ所見が得られても、それだけで病態が確定するわけではありません。\n\n### ステップ2：別の候補や混在を検討する\n\n冷えの報告と熱を示すと解釈した所見がある場合、部位や時間が違うのか、取得条件の違いか、別の説明があるかを比較します。寒熱錯雑は候補の一つで、矛盾を消すための答えではありません。\n\n### ステップ3：判断を見直し、保留点を書く\n\n「最初の候補は支持が不十分。服薬と症状の時間関係を確認する」など、何を変えたかを書きます。説明できないから施術して反応を見る、という進め方にはしません。\n\n## 第3節：臨床家の目を曇らせる「4大認知バイアス」\n\n:::diagram diagnosis-cognitive-biases\n\n- **アンカリング**：最初の情報に引きずられる。\n- **利用可能性**：思い出しやすい例をもとに、起こりやすさを見積もる（最近見た例や印象の強い例に偏ることがある）。\n- **確証バイアス**：支持する情報を重く、反対情報を軽く扱う。\n- **サンクコスト**：すでに費やした時間や手間を理由に判断を変えにくくなる。\n\n分類を知るだけで誤りを防げるわけではありません。「見落としはないか」「他の説明は何か」「受診を急ぐ情報はないか」を計画前に確認します。\n\n**小演習**：舌の色が照明によって変わって見えた場合、何を先に記しますか。\n\n**解答例**：異なる条件と観察結果を記録し、条件を確認します。仮説に都合のよい色を採用しません。次の[SOAP記録](/curriculum/lecture-diagnosis-11)へ不確実性を引き継ぎます。"
        },
        {
                "id": "lecture-diagnosis-11",
                "stageId": "stage-2",
                "stageTitle": "臨床診断・治法編",
                "lectureNumber": 6,
                "seriesId": "diagnosis",
                "lessonNumber": 11,
                "title": "証を統合し、判断を記録する",
                "subtitle": "主証・兼証と本標を異なる整理軸として扱う",
                "duration": "24分",
                "isPublished": true,
                "whatYouWillLearn": {
  "topics": "主証・兼証と本標を異なる整理軸として扱う、確信度を診断の確率や実施許可に置き換えない、S・Oの情報、Aの評価、Pの計画を分ける",
  "canDo": "主な候補と併存する候補、その根拠と不確かな点を書き、SOAPの各欄に報告・所見・評価・計画を分けられる",
  "goals": [
    "主証・兼証と本標を異なる整理軸として扱う",
    "確信度を診断の確率や実施許可に置き換えない",
    "S・Oの情報、Aの評価、Pの計画を分ける"
  ]
},
                "keyPoints": [
  "主証・兼証と本標を異なる整理軸として扱う",
  "確信度を診断の確率や実施許可に置き換えない",
  "S・Oの情報、Aの評価、Pの計画を分ける"
],
                "summary": "主な候補、同時に考える候補、判断の不確かさを記録します。頭痛と胃もたれの架空例を、S：本人の報告、O：観察所見、A：評価・解釈、P：計画に分けて書く練習をします。",
                "contentMarkdown": "## 導入：証は現在の情報からの要約\n\n証は伝統医学の枠組みで病態をまとめる概念です。証名が詳しいほど、原因が確実に分かっているとは限りません。根拠、合わない情報、未確認事項を併記し、更新できる形で記録します。\n\n弁証論治は、所見を伝統医学の枠組みで整理して証を考える「弁証」と、それに応じて治療の方針を検討する「論治」をつなぐ考え方です。証名が決まれば方法も自動的に決まるのではなく、医学的な評価、個別の安全性、本人の希望を併せて確認します。\n\n## 第1節：主証・兼証と本標を整理する\n\n:::diagram diagnosis-pattern-hierarchy\n\n- **主証**：現在の主訴との関係を重視して整理した主要な候補。\n- **兼証**：同時に検討する併存候補。主証から生じたと断定する必要はない。\n- **本標**：背景・持続する要因と現在の症状などの関係を見る軸。主証・兼証を、そのまま本・標に置き換えない。\n\n例えば頭痛と胃もたれが併存していても、どちらかが他方の原因と確定したわけではありません。候補を並べ、どの情報を説明し、何が残るかを書きます。\n\n## 第2節：本標緩急の考え方と安全性\n\n:::diagram diagnosis-root-branch-rules\n\n「急なれば標を治す」「緩なれば本を治す」「本標兼治」は、伝統的な優先順位の考え方です。緊急性の判断や救急対応を、この分類に置き換えません。強い脱水が疑われる、呼吸が苦しいなどの場合は、鍼灸による標治を先に行うのではなく、必要な受診を優先します。\n\n## 第3節：診断確信度の導入\n\n| 学習記録での表現 | 併記する内容 |\n| --- | --- |\n| 比較的支持が多い | 支持する所見、他の候補との違い、残る不明点 |\n| 一部支持される | 合う点と合わない点、追加確認の予定 |\n| 判断を保留 | 情報不足や矛盾、先に確認する安全情報 |\n\nこれは検証済みの確率尺度ではありません。「確信が高いから実施してよい」「保留だから低刺激ならよい」とは判断しません。個別の安全性と本人の同意は別に確認します。\n\n## 第4節：東洋医学版SOAPカルテ記述フォーマット\n\n:::diagram diagnosis-soap-format\n\n### 学習用SOAPの例\n\n頭痛と胃もたれがある架空例を、次のように記録します。\n\n| 欄 | 記録例 |\n| --- | --- |\n| S：本人の報告 | 「午後に頭が重く、食後にもたれる」。部署異動後に残業が増えたという |\n| O：観察した所見 | 会話中にため息を2回認めた。舌は淡い色。照明・直前飲食は記録不足 |\n| A：評価・解釈 | 肝気鬱結と脾気虚を伝統分類の候補として比較。支持は症状の組合せ。睡眠・服薬と症状の関係が未確認で、医学的原因は確定しない |\n| P：計画 | 安全情報と未確認事項を追加確認する。本人の生活目標を相談し、症状と支障を同じ指標で再評価する |\n\n**記録の注意**：本人が「痛みは7」と話せばSです。数値であっても身体所見の実測とは異なります。医療機関での検査結果を本人から聞いた場合も、原資料を確認したかを区別します。[^maryland-acupuncture-soap-documentation]\n\n## 次章へ渡すもの\n\n分類名だけでなく、支持情報・反証・不足情報、安全上の確認、本人の希望、判断を見直す条件を引き継ぎます。次の[診断論の総合演習](/curriculum/lecture-diagnosis-12)で、これらを7項目の記録にまとめます。Aは事実そのものではなく情報に基づく評価、Pは次の行動です。同じ候補名でも必要な確認や計画は変わります。"
        },
        {
  "id": "lecture-diagnosis-12",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 9,
  "seriesId": "diagnosis",
  "lessonNumber": 12,
  "title": "総合演習・次章への接続",
  "subtitle": "段階的情報開示症例、判断の自己更新と治法論への引き継ぎ",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "5段階の架空例、所見と仮説の照合、支持と反証、7項目の学習記録、治則・治法への引き継ぎ",
    "canDo": "追加情報に応じて仮説を見直し、診察や検査と不足情報を含めた学習記録を作成できる",
    "goals": [
      "記載された事実・伝統的な分類・原因の仮説を分ける",
      "限られた所見で緊急性や原因を除外・確定しない",
      "判断の根拠と保留する点を7項目にまとめて次章へ渡す"
    ]
  },
  "keyPoints": [
    "演習は架空例で、実際の診療録や治療効果の報告ではない",
    "陰性の所見がいくつかあっても、それだけで重大な病気や緊急性を除外しない",
    "サプリ使用後の変化は因果確定ではなく、製品・量・時期・薬との併用の確認が必要",
    "舌・脈・腹の記述は伝統的な候補と照合する情報で、医学的な機序の証明ではない",
    "次章へは、支持と反証、不足情報、安全性、見直す条件を渡す"
  ],
  "summary": "診断論の全12レッスンを、5段階の情報が示される架空例で振り返ります。原因や緊急性を短い所見から確定せず、事実・分類候補・不足情報を整理し、7項目の学習記録を治則・治法の章へつなぎます。",
  "contentMarkdown": "## 導入：追加情報で判断を見直す\n\n診断論の最終レッスンでは、この章のレッスン1〜11を振り返り、情報が段階的に示される**架空の学習例**を整理します。実際の診療録や治療成績、教材だけで実際の診断や治療を決める手順ではありません。\n\nこの演習の目的は、証名を確定することより、**観察・記載された事実、伝統的な分類候補、まだ分からないこと**を分けて記録することです。\n\n## 第1節：修了時に書けるようにする「診断記録（7項目）」\n\nこのレッスンでは、次の7項目を学習用の記録としてまとめます。Webで記録を書けることと、実際の診療技能の認定を区別します。\n\n| 項目 | 記録する内容 |\n| :--- | :--- |\n| **1. 主訴と生活への影響** | 本人の訴えと困っていること |\n| **2. 経過と重要な所見** | いつから、何が変わり、何が記載されたか |\n| **3. 安全上の確認事項・連携** | 未評価の点、診察や検査の必要性、相談先 |\n| **4. 病態候補と支持情報・反証** | 伝統的な候補と、合う記述・合わない記述 |\n| **5. 暫定的な証と病機の説明** | 学習上の候補として説明し、確定と分ける |\n| **6. 不明点・追加確認事項** | 原因や判断に必要な未確認の情報 |\n| **7. 判断を見直す条件** | 症状の変化や新たな情報で何を再検討するか |\n\n## 第2節：5段階情報開示シミュレーション演習\n\n### 【Stage 1：主訴と基本情報】\n\n架空例：42歳女性、公認会計士。繁忙期で残業が続き、「2週間ほど身体が重く、仕事中のめまいと頭痛で倒れそうになる」と話します。\n\n**課題**：この時点で、記録できることと、安全性の確認に不足している情報を分けてください。\n\nこの短い訴えだけでは、原因や緊急性は判断できません。発症の速さ、強さ、変化、ほかの症状、既往、服薬、受診や検査の有無を確認する必要があります。いくつかの神経症状の記載がないことを、重大な病気が除外された根拠にはしません。\n\n突然の強い痛み、意識や呼吸の異常などの救急徴候がある場合は、学習上の分類や施術の検討で対応を遅らせず、救急の医療対応を優先します。[^medlineplus-medical-emergencies] 例えば、突然の激しい頭痛、急に支えなしで立てないほどのふらつき、片側の手足の力が入らない、話しにくいなどの救急徴候では、日本では119番への通報を優先します。[^fdma-emergency-adult-2025] この例では必要な評価が未記載なので、「救急搬送は不要」と確定しません。\n\n### 【Stage 2：発症・経過・生活背景】\n\n追加の教材情報：浮くようなめまいと締め付けるような頭の重さが午後に強い。食後のもたれ、軟便、足腰の冷え、顔のほてり、気持ちの張りつめを訴えます。食事と睡眠が不規則だと話しました。\n\n**課題**：訴えと生活背景を別々に記録し、伝統分類を検討する際に不足している情報を挙げてください。\n\n学習上は脾気虚、肝気鬱結、痰濁などとの関連を候補として比較できます。ただし、生活背景や訴えから「エネルギーが枯れた」「自律神経が失調した」「水湿が頭を覆った」と医学的な機序を確定しません。同じ訴えから複数の候補を考えられるため、現時点では一つに決めません。\n\n### 【Stage 3：望診・聞診・切診の客観所見】\n\n教材上の所見の記述：舌は淡く胖大で歯痕があり、苔は白く薄い。声はやや弱く、ため息がある。脈は沈細無力と記され、腹力は弱いとされています。これは架空例の記述で、診断精度が検証された検査結果ではありません。\n\n**課題**：各候補に関連づける記述と、候補に合わない記述を分けてください。\n\n気虚に関連づける所見が複数あるため、教材上の候補として脾気虚を検討できます。ただし、歯痕や脈の記述が証を「完璧に証明」することはありません。厚い苔や滑脈が記載されないことだけで、ほかの候補や医学的な原因を完全に棄却しないようにします。\n\n所見を確認する条件や一致しない情報、医学的な評価が不足しています。候補の順位を見直すことと、原因や診断を確定することを分けましょう。\n\n### 【Stage 4：予想と合わない追加情報】\n\n追加の教材情報：本人が「3日前から高麗人参のエキス、ニンニク卵黄サプリ、カフェイン入りの栄養ドリンクを使い、使用後に胃の不快感やイライラを感じる」と話しました。製品名、成分、量、ほかの薬は不明です。\n\n**課題**：これまでの仮説をそのまま確定せず、確認する項目を追加してください。\n\n記録できるのは、使用と症状の変化が時間的に関連しているという本人の訴えです。サプリが原因と確定したことや、伝統理論の中焦が「パンク」したことを示す情報ではありません。製品・成分・量・時期、薬との併用、症状の経過を確認し、医師や薬剤師へ相談するための情報をまとめます。持参できる製品の容器や表示、薬・サプリの一覧も確認材料になります。[^nccih-medication-supplement-disclosure]\n\n教材の分類から中止・再開、薬の変更、生薬や鍼灸の処方を指示しません。NCCIHの案内も、補完的な方法の使用を医療者に伝え、必要な通常の医療を代替・遅延しないことを求めています。[^nccih-tcm-overview]\n\n### 【Stage 5：統合と診断記録（7項目）の作成】\n\nここまでの情報を統合しても、病名、サプリとの因果、緊急性を確定する情報は揃っていません。記録の例を次に示します。\n\n1. **主訴と生活への影響**：身体の重さ、めまい、頭痛と仕事の困難を本人の訴えとして記録する。\n2. **経過と重要な所見**：2週間の経過、午後の変化、舌・脈・腹などの教材上の記述をまとめる。\n3. **安全と連携**：原因と緊急性の医学的な評価は未記載。必要な受診を優先し、変化に応じた相談・救急対応を確認する。\n4. **候補と根拠**：脾気虚などを伝統的な学習候補として検討し、支持する記述と合わない点を併記する。\n5. **暫定的な説明**：気血津液・臓腑の用語で説明できる範囲を示し、医学的な病因の確認と区別する。\n6. **不明点**：発症の詳しい経過、持病・服薬、製品と使用量、診察・検査結果などを挙げる。\n7. **見直す条件**：症状の変化、新しい医学的評価、所見や使用歴の追加があれば仮説と対応を再検討する。\n\n## 第3節：診断論から「治則・治法（第10章）」への引き継ぎ\n\n次の[治則・治法](/curriculum/lecture-treatment-1)へ、支持情報と反証、不足する情報、安全上の確認、判断を見直す条件をまとめて渡します。\n\nこの架空例では、必要な診察や検査が未確認なので、経穴や刺激量、生薬を決める段階には進みません。証名から介入の適応や効果が自動的に導かれるとせず、説明できる範囲と保留する判断を引き継ぎます。\n\n## 📘 詳しく学ぶ：省察的実践家への道\n\n学習例を整理した後、何を根拠に判断したか、どの情報を飛ばしたか、別の説明が可能かを振り返ります。説明のもっともらしさと、確認された事実を区別することが、見直しの中心です。\n\n## 診断論 全12レッスン 修了セルフチェックリスト\n\n- [ ] 本人の訴え、所見の記述、伝統分類の候補、医学的な評価を分けたか。\n- [ ] 限られた陰性所見だけで、安全性や原因を除外しなかったか。\n- [ ] 支持情報だけでなく、反証や不足する情報を記録したか。\n- [ ] 使用した製品と症状の時間的関連を、因果確定に読み替えなかったか。\n- [ ] 7項目の記録と、次章へ渡す保留事項を自分の言葉で示したか。\n\n## 出典と確認範囲\n\nMedlinePlusと消防庁の救急徴候・医療対応、NCCIHの併用情報の共有・医療を代替または遅延しない原則を確認しました。WHOは用語標準化の公式紹介を確認した範囲です。この架空例の診断精度、特定製品の原因、個別介入の効果を検証した出典ではありません。",
  "seriesTitle": "第9章 臨床診断論",
  "references": [
    {
      "id": "who-tcm-terminology-2022",
      "type": "guideline",
      "title": "WHO international standard terminologies on traditional Chinese medicine",
      "source": "World Health Organization",
      "year": 2022,
      "url": "https://www.who.int/publications/i/item/9789240042322",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "WHO公式の刊行紹介で、用語の定義・意思疎通の標準化を目的とする資料であることを確認。本文PDFは取得できず、各用語の定義や原典の訳文は未照合です。刊行は、気血水と生理学的実体の同一性や治療効果の証明を意味しません。"
    },
    {
      "id": "nccih-tcm-overview",
      "type": "guideline",
      "title": "Traditional Chinese Medicine: What You Need To Know",
      "source": "National Center for Complementary and Integrative Health, NIH",
      "url": "https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式解説の研究・安全性・通常の医療を代替または遅延しないという注意点を確認。研究結果は介入や対象によって異なります。伝統的な分類の正しさ、症状の原因、個別経穴の効果を証明する資料としては扱いません。"
    },
    {
      "id": "medlineplus-medical-emergencies",
      "type": "guideline",
      "title": "Recognizing medical emergencies",
      "source": "MedlinePlus, National Library of Medicine, NIH",
      "url": "https://medlineplus.gov/ency/article/001927.htm",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-10-08",
      "note": "公式本文の突然の強い痛み・めまい、意識や呼吸の異常などの救急徴候と速やかな医療対応を確認。伝統分類、めまいの個別診断、特定サプリメントの有害事象の因果判定には用いません。"
    }
  ]
},
      {
  "id": "lecture-treatment-1",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 1,
  "title": "治療の目的と適応範囲",
  "subtitle": "痛みの点数だけでなく具体的な活動を確認する",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "痛みの点数だけでなく具体的な活動を確認する、目標・評価時期・実行上の制約を話し合う、必要な診察や検査を伝統医学の介入で置き換えない",
  "canDo": "本人の希望を症状・生活機能・参加の目標に分け、評価方法と対応範囲を共有する。",
  "goals": [
    "痛みの点数だけでなく具体的な活動を確認する",
    "目標・評価時期・実行上の制約を話し合う",
    "必要な診察や検査を伝統医学の介入で置き換えない"
  ]
},
  "keyPoints": [
  "痛みの点数だけでなく具体的な活動を確認する",
  "目標・評価時期・実行上の制約を話し合う",
  "必要な診察や検査を伝統医学の介入で置き換えない"
],
  "summary": "本人の希望を、症状の軽減、仕事や家事のしやすさ、趣味などの再開という目標に分けます。いつ、何を比べて目標の達成を確かめるかと、対応できる範囲を本人と相談する練習をします。",
  "contentMarkdown": "## 導入：診断論から目標の共有へ\n\n前章から引き継ぐのは、確定した証名だけではありません。支持・反証・不足情報、安全性、本人の希望を含む暫定的な評価です。この章では、それを目標・選択肢・評価計画へつなげます。\n\n## 第1節：治療の3層ゴールモデル\n\n:::diagram treatment-three-tier-goals\n\n| 観点 | 目標に関わる問い |\n| --- | --- |\n| 症状 | 痛みなどの苦痛がどの程度あるか |\n| 生活機能 | 歩行、家事、仕事など何が難しいか |\n| 参加・本人が大切にすること | 趣味や家族との時間など、何を再開したいか |\n\n症状が軽くなっても活動や生活への参加が戻るとは限りません。WHOの国際生活機能分類（ICF）では、活動は課題・行為の実行、参加は生活場面への関わりとして区別しますが、両者は重なることがあります。本講の3層は学習用の整理で、達成の順序やICFの正式な分類ではありません。本人の言葉と、環境や周囲の支援も確認します。\n\n## 第2節：本人の希望（ナラティブ）とSMARTゴールの統合\n\n:::diagram treatment-smart-goals\n\n「元気になる」という希望を聞いたら、再開したい仕事・家事・趣味などの活動を尋ねます。その活動を実行できるか、本人にとって大切か、いつ何を比べて確かめるかを相談します。\n\n**例**：「4週間後、休憩を挟みながら夕方の準備作業を進められたかを、作業時間と中断回数で比べる」。これは改善期限を保証する約束ではありません。負担や経過に応じて目標と方法を見直します。通院回数を先に固定して達成を約束しないようにします。必要な医療を遅らせず、鍼灸を追加しない選択も含め、利点・不利益と評価時期を本人と話し合います。\n\n## 第3節：対応範囲と医療連携\n\n:::diagram treatment-boundaries-and-referral\n\n### 介入の適応と限界の境界線\n\n緊急徴候や進行する症状では受診を優先します。補完的な介入を考える場合も、対象となる疾患・症状、根拠、方法、個別リスク、通常の治療との関係を確認します。「検査で異常がないから東洋医学の対象」と自動的に決めません。\n\n器質的な疾患がある人では、必要な標準治療を続けながら、苦痛や生活への支障について担当医療者と相談することがあります。ただし、補完という呼び方だけで有効性・安全性が保証されるわけではありません。\n\n[NCCIHの鍼の解説](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)も、医療機関への相談を遅らせないよう案内しています。一般的な紹介から特定の疾患への優位性を断定しません。\n\n**小演習**：「肩をよくしたい」と話す人に、生活機能について何を尋ねますか。\n\n**解答例**：「着替え、仕事、睡眠などで、どの動作や場面が最も困りますか」。次の[証から治則・治法への接続](/curriculum/lecture-treatment-2)では、目標と方法を区別します。"
},
{
  "id": "lecture-treatment-2",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 2,
  "title": "証から治則・治法へつなぐ",
  "subtitle": "証・治則・治法・配穴・手技・評価を区別して考える",
  "duration": "22分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "証・治則・治法・配穴・操作と刺激量・評価の6段階、病態の判断と具体的な方法の選択の違い",
    "canDo": "証の候補と、治則・治法・配穴・手技を選ぶ理由を分けて説明できる",
    "goals": [
      "証・治則・治法・配穴・操作と刺激量・評価について、それぞれ何を検討する段階か説明する",
      "同じ証の候補でも、体調・服薬・本人の不安などが違えば、治則・治法を選ぶ理由も変わることを説明できる",
      "カルテのAssessmentに証の判断、Planに治法・配穴の計画を分けて記録する"
    ]
  },
  "keyPoints": [
    "この講義では、証・治則・治法・経穴や方法・操作と刺激量・評価の六つに分けて、検討する内容を整理する",
    "「肝鬱気滞証なら太衝」と一対一に覚えるだけでは、個別の状態に応じた選択や安全性の確認が不十分になる",
    "治則は補瀉・寒熱・本標などの優先順位を示し、治法は益気・理気・清熱など、伝統理論の中で着目する働きを示す",
    "各段階で「なぜその選択をしたのか」を記録すると、判断の過程を振り返り、他者と検討しやすくなる"
  ],
  "summary": "証は病態についての判断、治則は方針、治法は方法の方向を表します。配穴、操作・刺激量、評価を含む6つの段階を区別し、証名だけで具体的な方法が決まらない理由を説明する練習をします。",
  "contentMarkdown": "## 導入：証名から施術を自動的に決めない\n\n症状名や証名から、決まった経穴・手技へ直結させないことが本講義の課題です。状態の仮説、本人の目標、介入の候補、評価の方法を順に分けます。伝統分類を理解することと、その介入の有効性・安全性を確かめることは別の問いです。\n\n---\n\n## 第1節：治療設計の6階層ピラミッド\n\n:::diagram treatment-six-layers-pyramid\n\nまず、本人の報告と観察した所見を記録し、まだ確認していないことを書きます。そのうえで、次の表の六つの問いを検討します。受診が必要な場合は優先し、追加情報があれば前の問いに戻ります。\n\n| 階層 | 考える問い |\n| --- | --- |\n| 証 | どの伝統分類が説明の候補になるか |\n| 治則 | 何を優先するか |\n| 治法 | どの働きに着目するか |\n| 経穴・方法 | 目的に合う候補と根拠・制約は何か |\n| 操作・刺激量 | 実技の条件と安全性を指導のある場で確認できるか |\n| 評価 | どの指標で変化・負担を確かめるか |\n\n個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は、この教材から指定しません。実際の施術は資格、実技研修、解剖、安全評価、本人の同意が前提です。\n\n---\n\n## 第2節：治則と治法の違い ― 「戦略」と「戦術」\n\n:::diagram treatment-principles-vs-methods\n\n### 治則（大方針・戦略）\n\n治則は、急ぐ課題、本と標、補と瀉などの優先順位を示す大方針です。安全確認と必要な診察や検査を先に置きます。\n\n### 治法（伝統的な目的・進め方）\n\n治法は、益気・理気・清熱など、伝統的な説明の中で選ぶ方針です。例えば、治則「本標兼治」と治法「健脾益気・疏肝理気」は、説明の階層が異なります。治法名だけで手技や量は決まりません。\n\n---\n\n## 第3節：同一の「証」から異なる「処方」が導かれる理由\n\n### 例：同じ「肝気鬱結証」に対する2つの異なるアプローチ\n\n架空の例として、活動量の多い成人と、疲れやすく施術への不安が強い高齢者を比べます。同じ証名を候補にしても、体調、既往、服薬、本人の希望、解剖学的条件、過去の反応は異なります。\n\n- 成人例：体格や年齢から強刺激を選ばず、症状の経過と対応範囲を確認する。\n- 高齢者例：年齢だけで方法を固定せず、脆弱性や併存疾患、負担、同意を確認する。\n- 共通課題：理気などの方針を選ぶ理由と、その仮説に合わない情報を書き出す。\n\n特定の経穴が年齢や証名だけで一律に禁忌・安全になるとは説明しません。個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は、この教材から指定しません。実際の施術は資格、実技研修、解剖、安全評価、本人の同意が前提です。\n\n---\n\n## 📘 詳しく学ぶ：伝統医学の「理・法・方・薬」と鍼灸の対応\n\n「理・法・方・薬」は、理論から方法・組み合わせ・用いるものへ進む伝統的な整理です。鍼灸では、証、治則・治法、配穴、方法の検討という対応で読めます。薬物と鍼灸の効果や用量が同じという意味ではありません。\n\n---\n\n## ⚠️ 判断の注意点：「治法名のインフレ」を警戒せよ\n\n治法名を増やす前に、それぞれがどの情報に基づき、何を改善したいのかを説明します。説明できない治法は保留し、仮説と不足情報を記録します。変化がない場合に刺激を追加するだけで済ませず、安全性と診察や検査の必要性を再確認します。\n\n---\n\n## 🔬 臨床判断学：クリニカル・パスウェイと意思決定ツリー\n\nWHOの鍼灸実践ベンチマークでは、弁証と治則、処方と本人の同意、実施内容と反応、転帰と偶発事象、必要な追跡を記録する項目として区別しています。この6階層は、本教材の学習上の整理モデルです。現代のクリニカル・パスウェイと同一ではなく、科学的な有効性や安全性を保証するものでもありません。判断の分岐点と見直す条件を記録し、対象・比較条件・有害事象を含めて研究を読みます。\n\n[NCCIH：鍼の効果と安全性](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序の未解明な点、研究条件による結果の違い、不適切な施術による有害事象を説明しています。一般の説明を、ここで示す経穴や個人の効果の証明へ広げません。"
},
{
  "id": "lecture-treatment-3",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 3,
  "title": "補瀉・寒熱の原則を理解する",
  "subtitle": "補虚瀉実と熱者清之・寒者温之の基本を説明する",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "補虚瀉実と熱者清之・寒者温之の基本を説明する、正治と反治を見かけと本質の関係から区別する、補瀉と刺激の強弱、自律神経の作用を一対一に結びつけない",
  "canDo": "補瀉・温清・正治と反治の伝統的な意味を比較し、実際の方法や安全性の判断と区別する。",
  "goals": [
    "補虚瀉実と熱者清之・寒者温之の基本を説明する",
    "正治と反治を見かけと本質の関係から区別する",
    "補瀉と刺激の強弱、自律神経の作用を一対一に結びつけない"
  ]
},
  "keyPoints": [
  "補虚瀉実と熱者清之・寒者温之の基本を説明する",
  "正治と反治を見かけと本質の関係から区別する",
  "補瀉と刺激の強弱、自律神経の作用を一対一に結びつけない"
],
  "summary": "不足を補う補法と、過剰・停滞を取り除く瀉法、寒熱への対応を比べます。正治と反治の意味を確かめ、これらの伝統的な方針から実際の手技・刺激量や安全性が自動的に決まるわけではないことを学びます。",
  "contentMarkdown": "## 導入：治法の方向と具体的な方法を分ける\n\n前の[証から治則・治法への接続](/curriculum/lecture-treatment-2)で、判断・方針・方法・評価の段階を学びました。ここでは「補う・瀉す」「温める・清する」という伝統的な方向を比較します。測定したエネルギー量や体温を操作する工学的な指示ではありません。\n\n## 第1節：補虚瀉実の基本\n\n:::diagram treatment-buxie-mechanics\n\n### 補法と瀉法の対比\n\n| 方針 | 伝統的な目的 | 区別すること |\n| --- | --- | --- |\n| 補法 | 不足を補う方向 | エネルギーの注入や弱刺激そのものと同一ではない |\n| 瀉法 | 過剰・停滞を取り除く方向 | 強刺激・深刺・排出を一律に指すのではない |\n\n「虚虚実実」は、不足をさらに損ない、過剰や停滞を助長する対応を戒める言葉です。これだけで有害事象の原因が説明できるわけではなく、実際には方法・部位・全身状態・服薬などを別に確認します。\n\n## 第2節：寒熱への対応 ― 熱者清之・寒者温之\n\n:::diagram treatment-cold-heat-control\n\n伝統理論では、熱には清、寒には温という方向を基本にします。「寒いと感じるから灸を行う」「熱感があるから清法」と直ちに結論づけず、虚実、経過、他の所見と比較します。寒熱の分類と、発熱・低体温などの医学的な評価は別です。\n\n## 第3節：正治と反治を比較する\n\n:::diagram treatment-zhengzhi-fanzhi\n\n| 分類 | 意味 | 学習上の例 |\n| --- | --- | --- |\n| 正治（逆治） | 判断した病態の性質と逆の方向で対処する | 寒に温、熱に清、虚に補、実に瀉 |\n| 反治（従治） | 見かけと本質が異なるという判断のもと、見かけに従う形で対処する | 熱因熱用、寒因寒用、塞因塞用、通因通用 |\n\n例えば真寒仮熱に対する熱因熱用は、表面の熱の徴候と、寒と判断した本質を分ける伝統的な説明です。『素問』至真要大論には正治と反治の区別があり、熱因寒用・寒因熱用という表記もあります。現代の伝統医学の用語整理では熱因熱用・寒因寒用を仮熱・仮寒に対応する原則として区別します。古典の表記と現代用語を同じ引用として扱わず、温清は物理的な加温・冷却を直接指示する言葉ではないと理解します。反治は「熱ければ温めてもよい」という一般則ではありません。矛盾する情報を都合よく説明したり、重い症状や悪化を軽視したりするために使いません。\n\n## 判断の注意点：痛みの強さと刺激量を直結しない\n\n痛みの点数は苦痛の情報であり、実証の程度や安全な刺激量を示す数値ではありません。喜按・拒按などの反応も、個別のリスク確認に代わるものではありません。\n\n得気は、刺鍼中に本人が感じる重だるさなどの感覚や、施術者が感じる抵抗を伝統的に説明する用語です。本人の感覚と施術者の触知は分けて記録します。得気の有無や強さだけで、適切な刺激量、安全性、症状の改善を判断しません。\n\n**小演習**：「痛みが強いので、実証と決めて強い刺激を加える」という計画で不足する判断は何でしょうか。\n\n**解答例**：医学的な評価の必要性、他の所見、個別の安全条件、本人の希望・同意、方法の選択理由と評価方法です。\n\n## 研究との接点：補瀉の分類と作用機序\n\n補瀉を副交感神経・交感神経の切り替えと同一視したり、迎随の方向を神経伝導の方向と同じと断定したりしません。刺激と反応の関係を研究する場合も、対象・部位・方法・比較条件・評価指標の確認が必要です。\n\n[NCCIHの鍼の解説](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序には未解明な点があると説明しています。一般的な機序の研究を、個別の補瀉手技や安全性の証明に広げないようにします。"
},
{
  "id": "lecture-treatment-4",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 4,
  "title": "本治・標治と優先順位",
  "subtitle": "緊急性・苦痛・生活影響・併存問題の重み付けと動的配分",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "本治と標治の目的、緊急性・苦痛・生活上の支障、全身状態と負担、経過による優先順位の見直し",
    "canDo": "複数の病態が併存する症例で、何を先に扱い何を後にするか、その根拠と見直す時期を示せる",
    "goals": [
      "本治と標治のどちらを優先するかを一律に決めず、本人の状態・目標と安全性に応じて検討する",
      "急則治標・緩則治本・標本兼治（本標兼治）の伝統的な意味を区別し、安全性を優先して方針を考える",
      "本治と標治の比率を固定せず、症状・生活機能・負担の変化から計画を見直す理由を説明する"
    ]
  },
  "keyPoints": [
    "本治と標治に一律の優劣はない。背景に着目するか、現在の症状や支障に着目するかを、本人の状態と目標に応じて検討する",
    "脾虚を背景として考えていても、眠れないほどの痛みや生活への支障、緊急性の評価を後回しにしない",
    "優先順位を考える四つの観点：①緊急性、②苦痛と生活機能、③全身状態と負担、④経過と評価",
    "経過に応じて症状・生活機能・負担を確認し、本治と標治の優先順位や、継続・変更・終了の判断を見直す"
  ],
  "summary": "本治は背景や持続要因、標治は現在の症状や支障に着目する方針です。緊急性、苦痛と生活機能、全身状態と負担、経過と評価の4つの観点から、何を先に確認し、いつ方針を見直すかを考えます。",
  "contentMarkdown": "## 導入：本治と標治を分けて考える\n\n「本治だから根本的に治る」と約束せず、本と標を整理する目的を学びます。現在の苦痛と生活上の支障、背景の仮説、安全性を別々に記録します。\n\n---\n\n## 第1節：本治と標治の定義と役割分担\n\n:::diagram treatment-root-branch-roles\n\n| 概念 | 学習上の役割 |\n| --- | --- |\n| 本治 | 背景や持続要因に着目する方針 |\n| 標治 | 現在の症状や支障に着目する方針 |\n| 標本兼治（本標兼治） | 必要に応じて症状と背景の両方に同時に対応する方針 |\n\n急則治標は急迫した症状への対応を先に考えること、緩則治本は状態が落ち着いてから背景に対応することを表す伝統的な治則です。背景に関する仮説は、医学的に確認した原因とは区別します。標本兼治は二つの目標を分けて記録することだけではなく、必要に応じて両方に同時に対応するという考え方です。医療上の緊急性があれば受診や救急対応を優先し、鍼灸で代替しません。例えば激しい嘔吐や下痢が続いて水分を取れない場合は、速やかに医療機関で評価を受ける必要があります。意識の変化など緊急性の高い徴候があれば救急対応を優先します。本治は再発しない身体を保証する名称ではありません。標治も、原因や重大な疾患の確認を省く意味ではありません。\n\n---\n\n## 第2節：優先順位を決める「4大評価軸」\n\n:::diagram treatment-priority-matrix\n\n### 4大評価軸のチェックリスト\n\n1. 緊急性：今の症状に受診を優先する徴候があるか。\n2. 苦痛と機能：本人が最も困る症状と生活上の支障は何か。\n3. 全身状態と負担：体調、既往、服薬、本人の希望に配慮できるか。\n4. 経過と評価：同じ指標で何を確かめ、どの条件で方針を見直すか。\n\n---\n\n## 第3節：病期に応じた「動的配分スライダーモデル」\n\n:::diagram treatment-dynamic-slider\n\n### 本標配分のタイムライン設計\n\n| 検討する局面 | 優先する問い |\n| --- | --- |\n| 症状が強いとき | 緊急性、苦痛、生活への支障を確認したか |\n| 経過を見るとき | 症状・機能・負担はどう変わったか |\n| 目標に近づいたとき | 継続・変更・終了のどれが妥当か |\n\nこれは日数や比率を定めた標準手順ではありません。急性・慢性という区分だけで本治と標治の割合を指定せず、追加情報と本人の目標から見直します。改善がない、悪化する、新しい症状がある場合は予定した回数を待ちません。\n\n---\n\n## 📘 詳しく学ぶ：『傷寒論』の「先表後裏」と「先裏後表」を文脈に沿って読む\n\n「先表後裏」「先裏後表」は、古典の文脈で優先順位を読むための用語です。条文の対象と条件を確認し、現代の急性症状への固定手順へ置き換えません。便秘や冷えなど一つの所見だけで緊急性を判断しないことが大切です。\n\n---\n\n## ⚠️ 判断の注意点：説明と評価を切り離さない\n\n説明の都合で「根本」を持ち出し、変化がないことや負担を軽視しないようにします。本人と共有した目標、評価時期、変更・終了の条件を明記し、必要な受診を遅らせません。\n\n---\n\n## 🔬 プライマリ・ケアにおける段階的介入\n\n段階的に評価し直すという考え方は比較できますが、伝統医学の本標分類と現代医学の診療指針は同じものではありません。具体的な適応と効果は疾患・介入ごとの根拠で確かめます。\n\n[NCCIH：鍼の効果と安全性](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序の未解明な点、研究条件による結果の違い、不適切な施術による有害事象を説明しています。一般の説明を、ここで示す経穴や個人の効果の証明へ広げません。"
},
{
  "id": "lecture-treatment-5",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 5,
  "title": "気への治法を整理する",
  "subtitle": "補気・理気・降気・昇提・固摂の統一フォーマット比較",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "補気・理気・降気・昇提・固摂の目的、気虚と気滞の違い、気の動きの方向を表す伝統的な説明",
    "canDo": "気の不足・停滞・上逆・下陥・固摂の失調に対する伝統的な治法の目的と、互いに重なる名称を説明できる",
    "goals": [
      "気の治法について、対象となる失調、治法の目的、所見による根拠、名前だけでは決められない条件を表で比べられる",
      "補気と理気の関係を伝統理論の中で説明し、理気法には降逆も含む広い意味があることを理解する",
      "「補気滞気」の伝統的な意味を説明し、悪化時に確認する事項として、用いた方法・症状の経過・全身状態などを挙げられる"
    ]
  },
  "keyPoints": [
    "気への治法として、補気・理気・降気・昇提・固摂を比較する。理気法は気の働きを整える広い分類であり、降逆なども含まれる。これらは実測した量や移動を表すものではない",
    "治法を学ぶ際は、単なるツボの羅列ではなく「定義・想定病態・判断情報・比較・介入例・評価・限界・出典」の統一枠組みで整理する",
    "「補気滞気」は、補気によって気の滞りが強まるとする伝統的な説明である。気滞を腹腔内圧や頭蓋内圧の上昇と同一視しない。急に始まった激しい頭痛、意識の変化、片側の脱力などがあれば、治法の調整より救急評価を優先する",
    "吸気では横隔膜が収縮して下がり、胸腔が広がることで空気が肺へ入る。これは呼吸生理学の説明であり、理気・降気という伝統用語の機序を実証したものではない"
  ],
  "summary": "補気・理気・降気・昇提・固摂の5つの治法を、伝統的な目的と気の失調の説明から比較します。不足と滞り、上逆と下陥などの違いを確認し、治法名だけで処方や施術を決められない範囲を学びます。",
  "contentMarkdown": "## 導入：気の失調と治法の目的を比べる\n\n補気・理気・降気・昇提・固摂を、気の働きや方向に着目する伝統用語として整理します。不足・滞り・上逆・下陥の違いは、[気の不足と運動の失調](/curriculum/lecture-pathomechanism-3)で復習できます。方向の比喩から、神経・血流・消化管運動の変化が測定できるわけではありません。\n\n---\n\n## 第1節：気の五つの治法を比較する\n\n:::diagram treatment-qi-methods-matrix\n\n| 治法 | 伝統的に着目すること |\n| --- | --- |\n| 補気（益気） | 気の不足を補う方針 |\n| 理気（理気行滞など） | 気の働きや巡りを整える方針。気滞に対しては滞りを解く目的 |\n| 固摂 | 漏出など固摂の失調に着目する方針 |\n| 降気（降逆） | 上逆という説明に対して下へ整える方針 |\n| 昇提 | 下陥という説明に対して支え上げる方針 |\n\nこの五つは学習用の整理で、互いに排他的な分類ではありません。[WHOの伝統中国医学標準用語（2022）](https://www.who.int/publications/i/item/9789240042322)では、理気法（2359）の具体例に理気行滞（2360）や行気降逆（2366）があり、補気（2429）のほか、補気固摂（2560）や昇提固渋（2563）という組み合わせもあります。用語の参照であって鍼灸の効果の証明ではありません。\n\n経穴との関係は、伝統的な説明の例として比較します。内関（PC6）は理気・降気、百会（GV20）は昇提、関元（CV4）は補気・固摂に関連づけて学ぶ例です。これは症状からその経穴を一律に選ぶ処方ではありません。各経穴の位置・分類・安全上の注意は経穴辞典で確認し、効果は介入と対象ごとの研究で別に検討します。\n\n名称を覚えた後は、どの所見がその候補を支持するかを説明します。個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は、この教材から指定しません。実際の施術は資格、実技研修、解剖、安全評価、本人の同意が前提です。\n\n---\n\n## 第2節：補気と理気をどう比較するか\n\n:::diagram treatment-buqi-vs-liqi\n\n### 不足と滞りを別々に考える\n\n食後のもたれと疲れを訴える架空例を考えます。疲れは気虚、張りは気滞という候補に関連づけられますが、脾気虚の伝統的な説明にも食後の張りと疲れが含まれます。それぞれ一つの症状だけで証や治法を確定できません。経過、食事、服薬、全身状態と必要な診察や検査を追加確認します。\n\n「気虚7割」のような測定していない比率は用いません。候補の支持情報、反対情報、不足情報を並べ、補気と理気を選ぶ理由を文章で示します。配穴や薬物を一律に処方する演習にはしません。\n\n---\n\n## 第3節：気の昇降と現代医学を区別する\n\n:::diagram treatment-ascent-descent-control\n\n昇・降は、伝統的な働きを方向で整理する表現です。脾の昇清、胃の降濁、肺の宣発・粛降を関連づけ、正常な働きと気逆・気陥という失調の説明を区別します。嘔吐、呼吸困難、意識の変化などの症状を方向の分類だけで処理せず、診察や検査の必要性を確認します。\n\n---\n\n## 📘 詳しく学ぶ：横隔膜の運動と、呼吸法の臨床研究\n\n吸気では横隔膜が収縮して下がり、胸腔が広がって肺へ空気が入ります。安静時の呼気では横隔膜などが弛緩し、肺・胸郭の弾性によって空気が出ます。[NIH NHLBI：呼吸の仕組み](https://www.nhlbi.nih.gov/health/lungs/breathing-benefits)。\n\nBalbanら（2023）の遠隔ランダム化比較試験では、108人を呼吸練習3群（84人）と同時間のマインドフルネス瞑想群（24人）に割り付け、毎日5分・28日間比較しました。呼気を重視した反復のため息呼吸群では、肯定的な感情の増加と呼吸数の低下が瞑想群より有意に大きく報告されました。一方、呼吸練習群全体と瞑想群の状態不安・否定的感情の変化に有意差はなく、安静時心拍数・心拍変動や睡眠にも有意な群間差はありませんでした。\n\n参加者の多くは大学の心理学授業から募集され、一定の健康上の条件がある人は除外されています。短期の遠隔試験であり、気や理気・降気の機序、疾患の治療効果を測った研究ではありません。\n\n[原著：Brief structured respiration practices enhance mood and reduce physiological arousal](https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/)。呼吸法・対象者・期間の条件を保って読み、症状の原因や施術の適応をこの研究から決めません。\n\n## ⚠️ 判断の注意点：治法名だけで適応・禁忌を決めない\n\n昇提という名称から、頭痛・めまいなどを一律に治療対象または禁忌にしません。症状の急変、程度、随伴症状、既往、服薬を確認し、実際の方法の適応・禁忌は個別に評価します。個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は、この教材から指定しません。実際の施術は資格、実技研修、解剖、安全評価、本人の同意が前提です。\n\n---\n\n## 🔬 伝統用語と検査値：中気下陥と胃電図\n\n胃電図などの測定値と「中気下陥」という伝統分類は別の情報です。両者の関連を主張するには、対象、分類方法、測定条件、比較群、結果と限界の確認が必要です。胃電図と中気下陥が同一とする研究結果は本講義では提示していません。\n\n[NCCIH：鍼の効果と安全性](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序の未解明な点、研究条件による結果の違い、不適切な施術による有害事象を説明しています。一般の説明を、ここで示す経穴や個人の効果の証明へ広げません。"
},
{
  "id": "lecture-treatment-6",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 6,
  "title": "血・津液への治法を整理する",
  "subtitle": "血の不足と停滞、津液の不足と停滞を区別する",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "血の不足と停滞、津液の不足と停滞を区別する、伝統的な治法名から検査値や薬の効果を予測しない、症状の変化と安全性を個別に確認する",
  "canDo": "養血・活血・滋陰生津・利水化痰の目的を比較し、医学的な診断や個別の介入と区別する。",
  "goals": [
    "血の不足と停滞、津液の不足と停滞を区別する",
    "伝統的な治法名から検査値や薬の効果を予測しない",
    "症状の変化と安全性を個別に確認する"
  ]
},
  "keyPoints": [
  "血の不足と停滞、津液の不足と停滞を区別する",
  "伝統的な治法名から検査値や薬の効果を予測しない",
  "症状の変化と安全性を個別に確認する"
],
  "summary": "養血は不足、活血は停滞に着目するという目的の違いを比べます。潤いの不足を扱う滋陰・生津と、停滞を扱う利水・化痰についても学び、治法名から検査値や個別の薬・施術の適否を決めないことを確認します。",
  "contentMarkdown": "## 導入：不足と停滞という違いを比べる\n\n気血津液論で学んだ役割を、治法の目的から振り返ります。不足と停滞の違いは、[血の失調](/curriculum/lecture-pathomechanism-5)と[津液の失調](/curriculum/lecture-pathomechanism-4)で比べられます。ここでの血・津液は伝統概念です。血虚を貧血、瘀血を血栓、津液の失調を特定の体液量の異常と同一視しません。\n\n## 第1節：血・津液の治法を比較する\n\n:::diagram treatment-blood-fluid-matrix\n\n| 治法 | 伝統的な目的 | 比較する情報 | この名称だけでは分からないこと |\n| --- | --- | --- | --- |\n| 養血（補血） | 滋養の不足を補う | 不足を考えた根拠、他の所見 | ヘモグロビン値、貧血の原因や治療 |\n| 活血化瘀 | 血の停滞を扱う | 痛みの部位・性質・経過など | 血栓の有無、薬や刺鍼の安全性 |\n| 滋陰 | 陰の不足を養う | 乾きなどの所見、ほかの症状 | 脱水・電解質の状態 |\n| 生津 | 津液の不足に着目して補う | 乾きの部位・時期・随伴症状 | 必要な飲水量 |\n| 利水 | 水湿の停滞を扱う | むくみの部位・変動 | 原因、利尿薬の適否 |\n| 化痰 | 伝統的な痰の停滞を扱う | 痰の性質や関連所見 | 呼吸器疾患の診断、薬の適否 |\n\n## 第2節：養血・活血と気との関係\n\n:::diagram treatment-blood-mechanics\n\n### 活血と養血の目的の違い\n\n養血は不足、活血は停滞という異なる観点です。ただし、WHOの伝統医学用語集（2022年、2374）は活血養血、2371は活血行滞を記載しています。血の不足と停滞を一方に決めつけず、複数の観点を併せて考える伝統用語もあります。「祛瘀生新」は停滞を除き新たな血の生成を助けるという伝統的な説明ですが、血栓を取り除けば造血できるという医学的な機序ではありません。\n\n「気は血の帥」などの関係から、理気と活血の組合せが説明されます。これは伝統理論上の選定理由であって、全員に同じ経穴や薬を組み合わせる根拠ではありません。\n\n### 配穴の用語と効果の判断を分ける\n\n四関は、左右の合谷（LI4）と太衝（LR3）を組み合わせた呼び名です。三陰交（SP6）は足の太陰脾経の経穴で、伝統分類では脾・肝・腎の三陰経の交会穴として学びます。これらの名称や分類は、全身の不調に共通して使える処方や、血流・ホルモンを正常化する効果の証明ではありません。具体的な方法の選択には、対象とする症状、研究の条件、個別のリスクの確認が必要です。\n\n## 第3節：津液の不足と停滞を分ける\n\n:::diagram treatment-fluid-separation\n\n**架空例**：「口が乾く」と「夕方に足がむくむ」という二つの報告がある場合、各症状の経過・服薬・他の症状を確認します。少数の訴えだけで、全身の水分が多いか少ないかを決めません。\n\n滋陰と生津、利水と化痰はそれぞれ着目する対象が異なります。例えば潤燥化痰（2492）は、乾きを潤す観点と痰を扱う観点を組み合わせた伝統用語です。痰は日常語の喀痰そのものとは限りません。伝統分類では不足と停滞を同時に検討する場合がありますが、それだけで医学的な体液量の分布や原因が分かったことにはなりません。水分摂取や薬の変更をこの表から指示しないようにします。\n\n原因が分からない片脚の腫れ、急に強くなった腫れや痛みは、速やかに医療機関へ相談する目安です。脚の腫れに急な息苦しさや胸痛を伴う場合は、施術に進まず救急要請（日本では119）を優先します。これは血栓などを自分で診断するためではありません。\n\n## 安全性と研究の読み方\n\n妊娠、出血傾向、服薬などの条件は、具体的な方法を検討する際に確認します。「活血」という名前だけで一律に安全・禁忌を判定せず、方法・部位・全身状態に応じた評価が必要です。\n\n養血法による造血因子の変化や、五苓散・経穴とアクアポリンの関係は、研究の対象・方法・結果を個別に確認しなければ説明できません。本講では「余分な水分だけを排出する」「脱水時にも安全」といった作用を確認済みとして扱いません。\n\n**小演習**：「口の乾きがあるから利水は不要」と決める前に、何を分けて確認しますか。\n\n**解答例**：乾きとむくみの経過・部位・左右差、医学的な原因や服薬、緊急の受診を要する徴候、伝統分類の候補です。治法の名前から処方を決めるのではなく、未確認の情報と必要な診察や検査を残します。"
},
{
  "id": "lecture-treatment-7",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 7,
  "title": "臓腑の役割から治法を考える",
  "subtitle": "臓腑別治法・機能間連携・五行相関の活用",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"五臓の治法名、臓腑相関治法、五行穴の伝統的な規則、研究と効果の確認範囲","canDo":"治法名がどの伝統的な役割を対象とするか説明し、病因・選穴・効果の確定と分けられる","goals":["臓腑名や症状から一つの治法・経穴を固定して選ばない","疎肝健脾・交通心腎・培土生金・滋水涵木の関係を体系内で説明する","五行穴の規則と実際の刺激・安全性・効果の評価を分ける"]},
  "keyPoints": ["臓腑治法は伝統理論内の働き・関係を対象とする説明","治法名と具体的な経穴・刺激の適応は別に検討する","相生・相剋を神経・内分泌・免疫の回路と同一視しない","五行穴の母子規則は伝統的な選穴の考え方で、効果を保証しない","研究は対象・方法・比較・結果の範囲を確認して読む"],
  "summary": "五臓の働きと治法名を対応させ、疎肝健脾や培土生金などがどの臓腑の関係を説明するかを比べます。五行穴の母子規則と、実際の方法・効果・安全性の確認を分けて学びます。",
  "contentMarkdown": "## 導入：臓腑の役割と治法の関係を学ぶ\n\n「胃が痛いから足三里」という一対一の対応では、症状の原因、安全性、本人の目標、治法を検討する情報が不足します。本講では臓腑の伝統的な役割と治法名の意味を比べます。臓腑名を現代医学の臓器や神経系の別名として扱いません。\n\n## 第1節：五臓の中核治法マトリクス\n\n:::diagram treatment-zangfu-methods-matrix\n\n| 臓腑 | 伝統的に関連づける役割 | 治法名の例 | 用語を読む視点 |\n| :--- | :--- | :--- | :--- |\n| 肝 | 疏泄・蔵血 | 疎肝理気・養血柔肝 | 巡りと養いのどちらに注目するか |\n| 心 | 主血脈・蔵神 | 補益心気・養心安神 | 血脈・神との関係 |\n| 脾 | 運化・統血 | 健脾益気・温中健脾 | 運化などの働きと寒熱の関係 |\n| 肺 | 宣発粛降・通調水道 | 宣肺・粛降肺気・滋陰潤肺 | 宣発・降・潤いのどれに注目するか |\n| 腎 | 蔵精・主水・納気 | 温補腎陽・滋補腎陰 | 陽・陰など異なる側面の説明 |\n\n表は治法の語を理解するための対応です。不正出血、喘息、高血圧、不眠などの病名・症状から、そのままこの表で治療を選ぶことはできません。代表的な経穴名の暗記より、どの役割を説明しているかを先に述べます。\n\n## 第2節：臓腑の関係から考える四つの治法\n\n:::diagram treatment-zangfu-correlation-methods\n\n### 1. 抑木扶土（よくぼくふど）／ 疎肝健脾\n\n肝と脾の関係を、疏泄と運化、木と土の制約関係から整理する伝統的な説明です。精神ストレスから肝気犯胃、過敏性腸症候群などを同じ病態として確定する表ではありません。\n\n### 2. 交通心腎（こうつうしんじん）と水火既済の区別\n\n水火既済は心と腎の水火が調和するという状態の説明（WHO 2022、84番）です。交通心腎（2590番）は不調和に対して調和を図る治法であり、状態の名称とは区別します。自律神経の中枢と末梢の同期が測定された意味ではなく、のぼせと足の冷えだけで心腎不交や治法を決めません。\n\n### 3. 培土生金（ばいどせいきん）／ 健脾補肺\n\n脾の土から肺の金への相生関係を用いる治法で、WHO 2022の2436番（補脾益肺・培土生金）は脾と肺の気を補う目的を示します。呼吸器疾患の根本原因が消化機能の低下と確認された意味でも、アレルギーの体質を必ず変えられるという保証でもありません。\n\n### 4. 滋水涵木（じすいかんぼく）／ 滋腎養肝\n\n腎の水と肝の木の関係から、養いの側面を説明する用語です。更年期症状や高血圧の原因・介入効果は、別の医学的な評価と研究に照らして検討します。\n\n## 第3節：五行穴の学習規則 ― 「虚則補其母、実則瀉其子」\n\n:::diagram treatment-five-elements-points\n\n五行穴は、五兪穴の井・滎・兪・経・合を五行と関連づける分類です。井滎兪経合と木火土金水の対応は陰経・陽経で異なるため、先に辞典の分類・経脈名・経穴コードを確認します。\n\n「虚則補其母、実則瀉其子」は、母子関係から考える伝統的な選穴規則です。例えば陰経の木である肝経では、木の母である水、子である火という関係を理論上比較します。これは施術の手順・刺激量や効果の確認ではありません。難経六十九難の原文・訳の逐語照合は未完了です。\n\n## 📘 詳しく学ぶ：脳腸相関と「抑木扶土法」を比較する範囲\n\n脳腸相関の研究と肝脾の伝統的な関係を比べても、同じ機序だと実証されたことにはなりません。太衝と足三里という名前から、扁桃体の抑制や蠕動の正常化を確認したとは扱いません。\n\n[Liuらの2021年原著](https://www.nature.com/articles/s41586-021-04001-4)では、マウスの足三里（ST36）付近への低強度の電気刺激で、天枢（ST25）付近とは異なる迷走神経・副腎を介した反応が報告されました。特定の感覚神経細胞を除去するとこの反応と細菌内毒素による炎症の抑制が失われました。一方、高強度で誘発された脊髄性交感神経反射は別の結果でした。これは動物の刺激条件と神経回路の研究であり、人の過敏性腸症候群への配穴効果や木克土の同一性を証明しません。人に用いる刺激量の指示でもありません。\n\n## ⚠️ 判断の注意点：五行の図式を「教条化」するな\n\n架空のAさんに「仕事の忙しさと腹部の張り」が記録されていても、忙しさが原因と確認されたわけではありません。時期・経過・食事・他の症状・受けている医療を確かめ、候補を比較します。\n\n「単独の臓腑を扱うと必ず再発する」「母子穴を使えば治る」と保証せず、実際の介入は目標、根拠、安全性、本人の意向、評価方法を別に検討します。\n\n## 🔬 神経・内分泌・免疫の研究と、臓腑の伝統的な説明を区別する\n\n神経・内分泌・免疫の研究は、測定できる構造や指標を対象とします。五臓をこれらの機能モジュールと同一視し、相生・相剋を実測されたフィードバック回路としません。\n\n[NCCIHの鍼の公式案内](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、機序が完全には理解されていないことと、症状・比較条件ごとの研究を説明しています（2026年10月8日確認）。用語の意味、古典の原文、実際の治療効果の確認範囲を分けて読むことが本講の到達目標です。"
},
{
  "id": "lecture-treatment-8",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 8,
  "title": "経絡・経穴を選択する",
  "subtitle": "局所・遠隔・要穴の選び方と四総穴歌",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {"topics":"局所穴・遠隔穴の選定理由、三陰三陽経絡走行に基づく選穴、特殊要穴（主客・兪募・郄会・四総穴）の論理的組み合わせ、選穴根拠と作用機序仮説の峻別","canDo":"症例で複数の配穴候補を挙げ、局所・遠隔・要穴のどの考え方で選んだか、その理由を説明できる","goals":["局所・遠隔・特殊要穴の分類を使い、学習例の選穴根拠を説明する","伝統的な経絡の対応と、経穴の解剖学的位置の確認を分ける","伝統的な選穴理由、作用機序の研究、実際の効果と安全性の確認を区別する"]},
  "keyPoints": ["局所・遠隔・特殊要穴は候補を整理する枠組みであり、一律の優劣をつけない","原絡配穴・兪募配穴などの伝統的な組み合わせを、作用機序の実証と区別する","所属経絡、経穴の位置、解剖上の安全性を別々に確認する","選んだ理由、未確認の点、評価する変化を記録し、穴数だけで刺激量を判断しない"],
  "summary": "局所・遠隔・特殊要穴による候補の整理を学び、選穴の伝統的根拠と現代の作用機序研究を区別します。効果や安全性を保証する配穴処方としてではなく、根拠・未確認事項・評価目標を説明する練習を行います。",
  "contentMarkdown": "## 導入：ツボの効能事典（単純暗記）を脱却せよ\n\n「肩こりには肩井、腰痛には委中」のように経穴名だけを覚えると、なぜその候補を選ぶのか、何が分からないのかを説明できません。この講では、伝統的な選穴の根拠、医学的な作用機序の研究、実際の効果・安全性の確認を分けて学びます。\n\n経絡を神経や筋膜そのものと同一視せず、経穴を刺激すれば狙った作用が必ず起こると考えないことが出発点です。ここで扱う組み合わせは学習用であり、実際の刺鍼位置・深さ・技能は資格と指導のある実習で学びます。\n\n---\n\n## 学習の前提：要穴の分類を先に確認する\n\n[経絡・経穴の基礎](/learn/lectures/meridians-and-points)で、経絡の所属、位置、コードと実技の違いを振り返ってから読みます。\n\n| 用語 | この講義で使う意味 |\n| --- | --- |\n| 原穴 | 各経の原気に関連づける伝統的な要穴の分類 |\n| 絡穴 | 絡脈との関連や表裏の経の関係を読む分類 |\n| 背部兪穴・募穴 | 臓腑との対応を背部・胸腹部の経穴で整理する分類 |\n| 郄穴 | 気血が深く集まると説明される要穴の分類 |\n| 八会穴 | 臓・腑・気・血・筋・脈・骨・髄に対応づける八つの経穴 |\n| 四総穴 | 腹・腰背・頭項・面口と遠隔穴を対応づける学習用の歌訣 |\n\n原絡は原穴と絡穴、兪募は背部兪穴と募穴、郄会は郄穴と八会穴を組み合わせて読む方法です。これらの伝統的な分類・対応は、効果や安全性の証明とは区別します。位置や具体的な所属は[経穴辞典](/tsubo)で確認します。\n\n---\n\n## 第1節：配穴の3大基本ディメンション\n\n:::diagram treatment-acupoint-dimensions\n\n| 選び方 | 伝統理論での根拠 | 候補の例 | 確認すること |\n| :--- | :--- | :--- | :--- |\n| **局所配穴** | 訴えの部位や局所所見を手掛かりにする | 風池、肩井、天宗、阿是穴など | 局所への介入が適切か、解剖上の位置・安全性、本人の希望 |\n| **遠隔配穴** | 訴えの部位を通る経絡などを手掛かりにする | 合谷、太衝、委中、列欠、後渓など | 経絡との対応、候補を選ぶ理由、効果を確かめる目標 |\n| **特殊要穴配穴** | 原穴・絡穴・兪穴・募穴などの分類と関係を使う | 原絡配穴、兪募配穴など | どの理論による組み合わせか、別の候補とどう比較するか |\n\n局所・遠隔は訴えの部位との位置関係、特殊要穴は伝統的な分類という異なる観点です。同じ候補が両方の観点に当てはまることもあります。局所と遠隔に一律の優劣はありません。遠隔穴であることだけで安全性や持続効果が保証されるわけでもありません。経穴の位置と所属経絡を混同しないよう、経穴辞典や標準資料を確認します。\n\n---\n\n## 第2節：特殊要穴を組み合わせる伝統的な考え方\n\n:::diagram treatment-special-points-circuits\n\n### 1. 原絡配穴（げんらくはいけつ：主客配穴）\n病変を検討する経絡の原穴を「主」、表裏関係の経絡の絡穴を「客」として組み合わせる伝統的な方法です。学習例は肺経の太淵と大腸経の偏歴です。実際の疾患での有効性をこの対応だけで結論づけません。\n\n### 2. 兪募配穴（ゆぼはいけつ）\n背部兪穴と募穴を組み合わせる方法です。胃兪と中脘は胃に関する伝統的な対応を学ぶ例です。腹背を「挟む」という比喩は、臓器の自律神経反射が実証されたことを意味しません。\n\n### 3. 郄穴と八会穴を用いた学習例\n郄穴と八会穴の分類を利用する組み合わせを学びます。梁丘と中脘、外丘と陽陵泉などが学習上の例です。分類が急な痛みへの確実な効果を意味するわけではありません。急な激痛では必要な診察や検査を先に考え、分類を救急処置の指示として用いません。\n\n---\n\n## 第3節：四総穴歌（しそうけつか）と原文の読み方\n\n:::diagram treatment-four-command-points\n\n四総穴歌は、部位と遠隔穴の伝統的な対応を覚える手掛かりです。\n\n1. **肚腹三里留**：腹部と足三里の対応。\n2. **腰背委中求**：腰背部と委中の対応。\n3. **頭項尋列缺**：頭と首の後ろと列缺（LU7）の対応。\n4. **面口合谷收**：顔と口と合谷（LI4）の対応。\n\nここでは『鍼灸聚英』巻四の電子本文にある第3・第4句を用います。[^treatment-four-command-juying] [四総穴の復習](/articles/four-command-points-review)には『鍼灸大成』1601年刊本の所蔵画像と、別資料に見られる「面目」の読み方もまとめています。古典を引用するときは参照した版を示しましょう。\n\nこの対応を、各経穴が特定の神経経路を介して疾患を確実に改善する証拠と読み替えません。解剖学的な位置を確認することと、伝統的な選穴理由を説明することは別の学習です。\n\n---\n\n## 📘 詳しく学ぶ：トーマス・マイヤースの「アナトミー・トレイン（筋膜経線）」と経絡\n\n筋膜の連続性を説明するモデルと経絡の走行を比較することは、研究上の問いになります。ただし、両者が完全に一致することや、遠隔配穴の効果が筋膜張力で証明されたことを前提にしてはいけません。\n\n走行を比べるときは、一致する部位と異なる部位、比較に使った資料や測定を示します。走行が似ているという仮説と、症状や生活への支障が軽くなったかという効果の評価は、別々に確かめます。\n\n---\n\n## ⚠️ 判断の注意点：多穴刺鍼の陥穽 ― 過剰刺激（ドーゼオーバー）の回避\n\n穴数だけで適切な刺激量や安全性を決めません。目的、部位、方法、本人の状態、負担を含めて検討し、施術後の悪化を当然の「好転反応」としないことが大切です。実際の刺鍼は指導のある実習・臨床で学びます。\n\n学習課題では、選んだ候補ごとに「根拠」「未確認の点」「評価する変化」を書き、穴数を増やすことを改善の代わりにしないようにします。\n\n---\n\n## 🔬 神経生理学：ゲートコントロール説と下行性疼痛抑制系\n\n神経系への作用は、鍼の作用機序に関する研究領域の一つです。一方、NCCIHは作用機序が完全には解明されていないこと、組織への作用や非特異的な効果も検討されていることを説明しています。[^nccih-acupuncture-effectiveness-safety]\n\nゲートコントロールや下行性疼痛抑制の概念を学ぶことと、「この遠隔穴で全身の痛覚伝達をブロックできる」と結論づけることは別です。伝統的な選穴理由、研究される機序の仮説、この学習例で観察した変化を区別して説明してください。\n\n## 出典と確認範囲\n\nNCCIH公式ページの作用機序、有効性の対象・比較条件、安全性に関する説明を確認しました。個々の伝統的配穴の有効性や、経絡と筋膜・神経の同一性を検証したという意味ではありません。四総穴歌は『鍼灸聚英』巻四の電子本文で第3・第4句を照合しました（所蔵画像は今回未照合）。その他の伝統的配穴の細部の照合は継続課題です。\n"
,
  "references": [{"id":"nccih-acupuncture-effectiveness-safety","type":"guideline","title":"Acupuncture: Effectiveness and Safety","source":"National Center for Complementary and Integrative Health, NIH","url":"https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety","note":"公式ページの作用機序が完全には解明されていない旨、有効性の対象・比較条件による違い、有害事象と受診を遅らせない原則を確認。個別の配穴や伝統分類の生理学的同一性を実証する資料ではありません。","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-10-08"},{"id":"treatment-four-command-juying","type":"classic","title":"鍼灸聚英 巻四「四總穴歌」","source":"識典古籍（CADAL02055060 電子本文）","url":"https://www.shidianguji.com/zh/book/CADAL02055060/chapter/1l85vsi1zzfhw","note":"電子本文の第3・第4句「頭項尋列缺，面口合谷收」を照合。底本画像は今回未照合。歴史的記録であり、治療効果や適応を示す臨床研究ではありません。","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-12-27"}]
},
{
  "id": "lecture-treatment-9",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 9,
  "title": "介入方法・刺激量の検討事項と限界",
  "subtitle": "個別の施術条件を決める前に、確認・保留することを整理する",
  "duration": "24分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "施術前の確認、本人の希望と負担、局所の安全評価、中止・保留と医療連携",
  "canDo": "架空例で介入方法・刺激量を検討するための確認事項と、実施を保留する条件を説明できる。",
  "goals": [
    "方法・部位・本人の状態を分け、未確認の条件を列挙する",
    "少ない刺激や過去の施術経験だけで安全性を保証しない理由を説明する",
    "異常時の中止と必要な受診を優先し、指導下の実技で確認する範囲を示す"
  ]
},
  "keyPoints": ["方法・部位・刺激条件と個別の安全評価を分けて考える","刺激量は公式ではなく、方法・条件・過去の反応・希望・制約・直後の反応で検討する","強い刺激で効果が増すとは限らず、不調を正気の消耗だけで説明しない","既往・服薬・解剖・体格・体位・同意を確認し、保留も検討する"],
  "summary": "方法・部位・本人の状態ごとに、施術前に確認することを書き出します。情報が足りないときに実施を保留する理由も説明します。個別の刺激量の決定や実技技能の習得は、この講の目標に含めません。",
  "references": [
    {
      "id": "jsam-acupuncture-safety-2025",
      "type": "guideline",
      "title": "鍼灸安全対策ガイドライン2025年版（改訂第2版）",
      "source": "全日本鍼灸学会 臨床情報部 安全性委員会",
      "year": 2025,
      "url": "https://safety.jsam.jp/img/file.pdf",
      "note": "印刷頁1「安全対策に関する用語の定義と分類」、35「気胸（血胸を含む）」、41「副作用（有害反応）」により、因果関係未確定の有害事象との区別と受診・救急搬送の目安を確認しました。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-12-27"
    },
    {
      "id": "mhlw-when-to-call-119",
      "type": "guideline",
      "title": "こんな時は迷わず119へ",
      "source": "厚生労働省",
      "url": "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html",
      "note": "急な息切れや呼吸困難があるときの119番通報と、通報時に指令員が状況を尋ねる流れを参照しました。",
      "bibliographyStatus": "matched",
      "claimsStatus": "source-checked",
      "sourceCheckedAt": "2026-11-23"
    }
  ],
  "contentMarkdown": "## 介入方法と刺激量の検討\n\n伝統医学では補瀉や虚実で治療の考え方を整理します。ただし、証だけから鍼の太さ、深さ、時間、灸の量を自動的に決めることはできません。性別・季節・痛みの強さも、安全な刺入条件を一律に決める基準にはなりません。\n\n## 施術前の確認\n\n主訴の経過と診察や検査、服薬・出血傾向・妊娠・感染症・植込み型機器、局所解剖・体格・体位、本人の不安と同意を確認します。禁忌と注意事項を区別し、必要時は施術を保留・中止して医療機関へつなぎます。\n\n抗凝固薬の使用だけで、すべての鍼灸が一律に可・不可と決まるわけではありません。出血リスクを評価し、必要時は主治医に相談します。通電は機器の添付文書と植込み機器の注意事項を確認し、安易に実施しません。\n\n## 小さい刺激でも安全の保証にはならない\n\n浅い刺入、細い鍼、少ない穴数なら無条件に安全ということではありません。感覚が鈍いことを理由に深刺・強刺激・多壮灸へ切り替えることも避けます。熱傷、感染、神経・臓器損傷を考え、施術しない選択も計画に含めます。\n\n## 胸背部・頸部の解剖学的リスク\n\n斜刺・横刺、筋肉をつまむ方法、骨の存在だけで気胸や損傷を防げるとは限りません。圧迫・体位・個人差によって組織との距離は変わります。模式図や骨度分寸から固定の安全深度を導かず、具体的な実技は原典と資格を持つ指導者による実地指導で確認します。\n\n## 施術中の変化\n\n痛み、冷汗、気分不良、意識や呼吸の異常が起きた場合は施術を中止して状態を確認します。失神と決めつけません。正常な呼吸がない場合は119番通報、AEDと心肺蘇生を優先します。意識が戻らない、胸痛・呼吸困難・麻痺などがある場合も救急対応を優先します。胸背部施術後の胸痛や息苦しさは気胸を含む診察や検査へつなぎます。\n\n有害事象とは、施術中・施術後に生じた好ましくない医学的な出来事で、施術との因果関係が確定している必要はありません。施術後に生じたという時間関係だけで、施術が原因とも無関係とも決めず、症状の経過と評価結果を記録します。\n\n## 学習課題と記録\n\n目的、方法の選定理由、リスク、保留した方法、本人への説明、反応の確認方法を整理してください。症状が軽くなったことだけで、安全だった、病気が治ったと判断しないことも評価の一部です。\n\n## 出典と確認範囲\n\n[全日本鍼灸学会：鍼灸安全対策ガイドライン2025年版](https://safety.jsam.jp/img/file.pdf)（印刷頁1、11–14、33、35、41）。一般の安全原則を確認した説明です。個別の実技条件は専門家確認待ちです。[受診と安全性の案内](/safety)も参照してください。"
},
{
  "id": "lecture-treatment-10",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 10,
  "title": "生活背景・病因への対応を組み込む",
  "subtitle": "生活背景を原因と決めつけず経過を記録する",
  "duration": "12分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "生活背景を原因と決めつけず経過を記録する、仕事・育児などの制約に合う選択肢を相談する、改善しない・悪化する場合は回数を待たず対応を見直す",
  "canDo": "生活と症状の関係を確認し、本人が選べる小さな調整と医療連携を計画に含める。",
  "goals": [
    "生活背景を原因と決めつけず経過を記録する",
    "仕事・育児などの制約に合う選択肢を相談する",
    "改善しない・悪化する場合は回数を待たず対応を見直す"
  ]
},
  "keyPoints": [
  "生活背景を原因と決めつけず経過を記録する",
  "仕事・育児などの制約に合う選択肢を相談する",
  "改善しない・悪化する場合は回数を待たず対応を見直す"
],
  "summary": "仕事・育児・睡眠・服薬と症状の経過を確認し、本人が実行できる生活の調整を相談します。短い休憩を試す架空例で、続けられるか、症状や作業への支障が変わるかを記録し、必要な医療連携を計画します。",
  "contentMarkdown": "## はじめに：生活背景も一緒に確認する\n\n症状は診察室の外でも変化します。睡眠、仕事、食事、活動、服薬などを確認しますが、「生活が悪いから治らない」と本人に責任を負わせる説明にはしません。変えにくい環境や、別の医学的な原因も考えます。\n\n## 1. 生活背景を整理する\n\n| 領域 | 確認すること |\n| --- | --- |\n| 環境 | 室温、騒音、作業場所など |\n| 活動・休息 | 連続作業、休憩、睡眠、負担の大きい動作 |\n| 飲食・服薬 | 時間、量、変更時期、症状との関係 |\n| 社会的背景 | 仕事・育児・介護、費用、周囲の支援 |\n\n### 生活背景と症状を時間軸で整理する\n\n関連を調べる候補を具体化するための記録です。「夕方に痛む」なら、作業開始・休憩・服薬・症状の時刻を記録します。時間帯だけから自律神経や気血の機序を断定しません。\n\n## 2. 本人が選べる調整を相談する\n\n一度に多くを変える指示では、本人の制約や希望が反映されない場合があります。\n\n**対話例**：「夜勤と育児で睡眠時間を変えるのは難しいのですね。今の生活で調整できそうな時間や、頼れる支援はありますか」。\n\n**架空の合意例**：「まず1週間、夕方の作業途中に短い休憩を取れるか試し、頭痛と作業中断、実行の負担を記録する」。休憩で治ると約束するのではなく、続けられるかと変化を確認します。本人が選ばない場合は、今は変更しない選択も含めて相談します。各案の利点・負担・不確かさを説明し、本人が何を重視して選んだか、いつ見直すかを記録します。予定より早い見直しや選択の変更もできます。必要な医療相談を遅らせる計画にはしません。英国NICEの[共同意思決定指針（NG197）](https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making-pdf-66142087186885#page=11)（1.2.9〜1.2.17、11〜12頁）の対話の考え方を参照しています。\n\n## 3. 自宅での対応と安全性\n\nセルフケアは必要な受診や薬に代わるものではありません。経穴名だけで適応を決めず、具体的な刺激や温熱の使用は体調・皮膚・感覚・製品条件などを確認します。痛みや熱さを我慢させず、新しい症状や悪化があれば中止して相談します。灸から温熱シートに替えれば安全、という判断もしません。\n\n## 4. 他職種との連携\n\n診察や検査、服薬の相談、運動機能や生活環境の支援など、必要な専門性につなげます。新しい危険徴候や悪化があれば、あらかじめ決めた施術回数を終えるまで待ちません。緊急徴候では救急対応を優先します。\n\n**情報共有の例**：「いつからどの症状があり、どの活動で困るか。観察した変化、既に行った対応、現在の懸念、相談したい内容」を本人の同意とともに整理します。伝統的な分類名だけで紹介先に判断を求めません。\n\n## 5. 振り返り\n\n**問い**：「休日に頭痛が戻ったのは生活習慣が原因」と言い切れるでしょうか。\n\n**解答例**：言い切れません。時間関係、活動・睡眠・服薬の変化、新しい症状を確認し、他の原因や診察や検査を検討します。次の[再評価と終了判断](/curriculum/lecture-treatment-11)にこの記録を渡します。"
},
{
  "id": "lecture-treatment-11",
  "stageId": "stage-2",
  "stageTitle": "臨床診断・治法編",
  "lectureNumber": 7,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法（治療原則・方法・刺激量・計画）",
  "lessonNumber": 11,
  "title": "評価・継続・変更・終了を設計する",
  "subtitle": "症状や生活への影響を比べる指標と時期を決め、継続・変更・中断・終了、必要な医療機関への紹介、有害事象への対応を考えます。",
  "duration": "13分",
  "isPublished": true,
  "whatYouWillLearn": {
    "topics": "評価の時期、本人の報告と観察指標、継続・変更・終了の判断基準、有害事象への対応",
    "canDo": "本人の報告と観察を区別して記録し、次の行動を相談する",
    "goals": [
      "直後の変化、一過性の反応、日常生活で続く変化を分けて再評価する時期を設計できる",
      "本人が評価する痛みの尺度、身体所見、生活機能の指標を区別し、目的に合う評価方法を選べる",
      "継続・変更・中断・終了を検討する際に確認することと、医療機関への紹介が必要な状況を説明できる",
      "悪化を好転反応と決めつけず、有害事象と病状変化の評価・紹介を説明できる"
    ]
  },
  "keyPoints": [
    "直後の変化、一過性の反応、日常生活で続く変化を分けて再評価する時期を設計できる",
    "本人が評価する痛みの尺度、身体所見、生活機能の指標を区別し、目的に合う評価方法を選べる",
    "継続・変更・中断・終了を検討する際に確認することと、医療機関への紹介が必要な状況を説明できる",
    "悪化を好転反応と決めつけず、有害事象と病状変化の評価・紹介を説明できる"
  ],
  "summary": "症状、できる動作、睡眠や仕事への影響を、いつ、どの指標で比べるかを決めます。直後の変化と日常生活で続く変化を分け、継続・変更・終了・他科紹介のどれを検討するかを学びます。悪化を好転反応と決めず、有害事象と病状の変化も確認します。",
  "contentMarkdown": "## 反応を評価して次の行動を決める\n\n治療前に、本人が困っている活動、症状の強さ、生活への影響を記録し、再評価の方法を共有します。すぐに感じた変化と、日常生活で続く変化を分けて確認します。効果を断定するには、自然経過、併用治療、期待や測定のばらつきも考慮する必要があります。\n\n## 評価に使う情報\n\n痛みの尺度、できる動作、睡眠や仕事への影響、本人の目標を組み合わせます。痛みを0〜10で尋ねる数値評価尺度（NRS）は本人の報告であり、客観的な検査結果ではありません。0は痛みなし、記録がない場合は未確認とし、同じ場面・条件で比較します。慢性疼痛の臨床試験に関するIMMPACTの[原著による推奨](https://pubmed.ncbi.nlm.nih.gov/14659516/)では、痛みだけでなく身体機能、心理面、本人が感じる改善・満足、有害事象、継続状況なども区別しています。臨床試験の評価枠組みを参考にするもので、個別の施術回数や効果判定を決める基準ではありません。\n\n**架空の比較例**：夕方の座位での痛みが施術前7、直後3、翌夕7。作業できる時間は翌夕30分のままなら、「直後は軽くなったが、翌夕に持続する変化や作業の改善は確認できなかった」と記録します。数値だけで原因や施術の効果を断定せず、本人が重視する活動と負担を確認します。評価時期と継続期間は経過に応じて相談し、全疾患に共通の回数や治癒期限を設けません。改善だけで想定した証や作用機序が証明されたとは扱いません。\n\n## 継続・変更・中断・終了\n\n改善が続く場合は目標と負担を確認し継続や終了を相談します。改善が乏しい場合は見立て・評価方法・診察や検査の必要性を見直し、本人が希望するなら変更・中断・終了も相談します。慢性疼痛の英国NICE[NG193](https://www.nice.org.uk/guidance/ng193/resources/chronic-pain-primary-and-secondary-in-over-16s-assessment-of-all-chronic-pain-and-management-of-chronic-primary-pain-pdf-66142080468421#page=9)（1.1.22〜1.1.23、9〜10頁）は症状変化時の再評価、計画の見直し、新症状の検討を勧めています。対象は16歳以上の慢性疼痛であり、すべての症状を同じ基準で扱う意味ではありません。新しい症状や悪化がある場合は施術を中断し、有害事象や病状変化を評価します。\n\n## 悪化を好転反応と決めつけない\n\nだるさ、痛み、発熱などを、時間経過や性質だけで『良い反応』と判定する根拠はありません。効いている証拠として我慢を求めず、内容・程度・持続、服薬、感染や損傷などを確認し、必要時は医療機関へつなぎます。\n\n胸背部施術後の胸痛や息苦しさでは気胸などの診察や検査が必要です。強い呼吸困難では救急要請を優先します。出血は状態に応じた止血と評価を行い、一律の秒数で十分と決めません。意識や呼吸の異常は救急対応を優先します。\n\n## 学習用ケース\n\n施術後に痛みが増えた患者を想定してください。『刺激不足』『好転反応』と説明する前に、新しい症状、診察や検査が必要な所見、施術との時間的関係を確認します。再施術を保留する理由、本人への説明、紹介時の情報を整理してください。この情報だけで原因や証を確定しません。\n\n## 記録と振り返り\n\n症状の経過、観察した事実、説明・同意、連絡や受診の案内を記録します。事実と解釈を分け、有害事象を含めて手順を見直します。次の[初期計画書の総合演習](/curriculum/lecture-treatment-12)では、評価の指標・時期と変更・終了の条件を記録します。\n\n## 出典と確認範囲\n\n[全日本鍼灸学会：鍼灸安全対策ガイドライン2025年版](https://safety.jsam.jp/img/file.pdf)（印刷頁11–14、33、35）。一般の安全原則を確認した説明です。個別の実技条件は専門家確認待ちです。[受診と安全性の案内](/safety)も参照してください。"
},
{
  "id": "lecture-treatment-12",
  "stageId": "stage-2",
  "stageTitle": "病態と診察・治療",
  "lectureNumber": 10,
  "seriesId": "treatment",
  "seriesTitle": "第10章 治則・治法",
  "lessonNumber": 12,
  "title": "総合演習・次章への接続",
  "subtitle": "架空の相談記録から、未確認事項を残した初期計画書を書く",
  "duration": "15分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "判断根拠の不足、7項目の初期計画、確認手段の比較、別症例への応用",
  "canDo": "記載された情報だけを使い、保留する判断・確認する内容・評価の方法を記入した初期計画書を作れる。",
  "goals": [
    "本人の報告と観察所見を区別し、記載のない所見を補わない",
    "証・治法・方法を決められない段階も、保留の理由を具体的に書く",
    "医療機関で何を調べたか確かめることと活動記録を読むことについて、それぞれ何が分かり何は分からないかを比べ、本人の希望と安全性を優先する",
    "次章では別症例の情報を読み直し、前の例の判断を持ち込まない"
  ]
},
  "keyPoints": ["四診の観察事実、仮説、反対情報、不足情報を分ける","目標・候補・制約・評価・変更と終了の条件を計画書で整理する","同じ証でも本人の希望や個別の制約に応じて計画を比較する","改善だけで伝統理論や作用機序が証明されたとは考えない"],
  "summary": "44歳男性の架空例で、本人の報告と未確認事項を分け、7項目の初期計画書を作ります。判断を保留する理由、次に確認すること、変化を評価する方法を記入します。次章では別の43歳女性の症例を読み、判断を更新する練習をします。",
  "contentMarkdown": "## はじめに：治法論の総決算\n\nこの講では、相談の初期段階で書ける計画を作ります。全項目を埋めるとは、証や施術方法を無理に決めることではありません。「保留する理由」と「次に確認すること」も記入内容です。以下の人物・数値は学習用の架空設定で、診断や施術の指示ではありません。\n\n## 1. 治療計画書：判断を整理する7つの項目\n\n| 項目 | 書く内容 |\n| --- | --- |\n| 優先課題 | 本人の困りごと、緊急性、希望 |\n| 判断根拠 | 報告・観察・仮説・不足情報 |\n| 治則・治法 | 方針の候補と根拠、保留の理由 |\n| 介入の候補 | 確認手段、代替案、実施の前提 |\n| 安全制約 | 既往、服薬、局所評価、説明・同意 |\n| 評価 | 指標、条件、比較する時期 |\n| 変更・終了 | 状態の変化や目標達成時の対応 |\n\n計画を説明するときは、目的、分かっていないこと、選択肢と負担、見直す時点を本人と共有します。署名だけを理解の確認の代わりにしません。\n\n## 2. 総合ケーススタディ演習\n\n### 【症例提示】\n\n架空の44歳男性が、次のように話しました。すべて本人の報告であり、診察・検査の結果ではありません。\n\n- 「4週間ほど前から、夕方に締め付けられるような頭痛と眼の疲れがある」。\n- 「直近7日間は4日痛みがあり、痛い日の夕方は0〜10で5くらい」。\n- 「PC作業は45分ほどで中断したくなる。昨日の午後は2回中断した」。\n- 「市販鎮痛薬を週4回ほど使う。仕事を続けやすくしたい」。\n\n突然始まったか、急な悪化や神経症状・発熱があるか、既往、薬の種類・量・使用期間、医療機関での評価は未確認です。安全確認を先に行い、緊急性があれば下記の記録課題を待たず医療対応を優先します。\n\n市販薬を週4回使ったという報告は、服薬した日数や薬の成分、使用が続いた期間を確認するきっかけになります。英国NICE CG150の1.2.7では、3か月以上の使用と頭痛の出現・悪化を前提に、トリプタン・オピオイド・エルゴタミン系・配合鎮痛薬では月10日以上、アセトアミノフェン・アスピリン・NSAIDs（単独または組み合わせ）では月15日以上の使用を注意すべき目安としています。この例は4週間の頭痛と服薬回数しか示されておらず、薬剤の使用過多による頭痛とは確定できません。薬の変更・中止を独自に指示せず、医療機関や薬剤師に相談するための情報を整理します。\n\n## 3. 診断から治療計画書の作成プロセス\n\n### Step 1：候補を決める前に根拠を点検する\n\n学生は「肝気鬱結と脾気虚ではないか」と考えました。しかし、この記録には緊張との変動、食欲・便、舌・脈などの情報がありません。頭痛と眼の疲れだけでは、その二つを主要な候補に選ぶ根拠が足りません。\n\n| 情報の扱い | この例での記入 |\n| --- | --- |\n| 本人の報告 | 夕方の頭痛・眼の疲れ、直近7日の頭痛4日、作業中断、市販薬の使用 |\n| 観察所見 | この教材では未提示。舌・脈や局所所見を補わない |\n| 伝統的な候補 | 現時点では絞らない。学生の案は検討前の仮説として保留 |\n| 次に確認 | 安全情報と診察や検査、服薬、作業・休息との関係、睡眠や食事など |\n\n「未確認」は「異常なし」と同じではありません。候補に合う答えを誘導せず、まず本人の経過を聞きます。\n\n### Step 2：記入済みの初期計画書（7項目）\n\n| 項目 | この架空例での記入例 |\n| --- | --- |\n| 優先課題 | 頭痛により午後のPC作業を中断すること。本人は仕事の継続を希望。緊急性は未確認のため先に確認する |\n| 判断根拠 | 頭痛4日／直近7日、痛い日の夕方5／10、昨日午後の中断2回は本人の報告。診察・検査所見は未提示で、病名・証は保留 |\n| 治則・治法 | 支持所見と安全情報が不足しているため未選定。本標や治法名を先に当てはめない |\n| 介入の候補 | 初動は安全情報・服薬と受診状況の確認。必要な医療相談を優先する。施術の経穴・方法・刺激量は未選定 |\n| 安全制約 | 薬の名称・成分・量・月ごとの服薬日数・使用期間、既往、危険徴候、局所の評価、本人の希望・理解・同意が未確認。薬の増減は指示せず医師・薬剤師への相談につなぐ |\n| 評価 | 医療相談を遅らせない範囲で、同じ夕方の痛み0〜10、頭痛日数／7日、午後の作業中断回数、服薬日を記録する案を本人と相談。7日分の比較は記録練習の設定で、受診や安全確認を7日待つ意味ではない。医療機関で頭痛の診断を補助するために用いる日誌（NICE CG150では少なくとも8週間）とは区別する |\n| 変更・終了 | 新しい症状や急な悪化は記録期間を待たず再評価。目標は「仕事を続けやすい」の具体的な状態を本人と相談して設定し、達成と負担を確認して終了を含めて見直す |\n\nこれは確認・記録の初期計画です。施術計画が承認・実施されたという設定ではありません。個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は指定しません。\n\n## 4. 比較演習：確認する手段の目的と限界\n\n安全情報の確認と生活の記録は、知りたいことが異なります。どちらか一方だけで確認を済ませず、次の表で、それぞれ何が分かり、何は分からないかを比べます。\n\n| 手段 | この例で確かめること | それだけでは分からないこと |\n| --- | --- | --- |\n| 現在の状態と医療機関で何を調べたか確かめる | 発症の仕方、新症状、既往、薬の内容、受診結果 | 仕事中の変動や本人の負担の全体像 |\n| 本人の活動記録を読む | 同じ条件の痛み、作業中断、休息、服薬日の推移 | 医学的な原因、施術の適応や安全条件 |\n\n**小演習**：「痛み5／10なので理気を選び、昨日より下がれば原因も確認できた」と書いた計画を直してください。\n\n**解答例**：「5／10は本人の痛みの報告で、証や原因の確定ではない。安全情報・経過・他の所見を確認するまで治法は保留。同じ条件で変化を比べても、原因や介入の効果の確定とは分ける」。\n\n## 5. 科学的態度：「改善したこと」で理論が証明されたと過信しない\n\n記録上の改善には、自然経過、休息、併用治療、期待、測定条件の違いも関わり得ます。単一の前後比較で証や作用機序を証明したとはしません。変わらない点、好ましくない変化、本人の負担も残します。\n\n## 6. 次章「第11章 統合症例・再評価」への展望\n\nこの講の44歳男性とは別に、次章は43歳女性の頭痛症例を扱います。次章内では同じ人物の情報を段階的に追加します。年齢・性別・服薬・所見を、この例から引き継いだと解釈しないでください。\n\n[統合症例・再評価の第1講](/curriculum/lecture-practice-1)で手順を確認し、第2講から新しい記録を読みます。共通して引き継ぐのは人物の設定ではなく、報告・仮説・不足情報を分けて判断を更新する方法です。\n\n## 出典と確認範囲\n\n[NCCIH：鍼の効果と安全性](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序の未解明な点、研究条件による結果の違い、安全性を説明する資料です。この架空例の診断や施術効果を裏付ける資料ではありません。\n\n[NICE CG150：頭痛の診断・管理](https://www.nice.org.uk/guidance/cg150/chapter/Recommendations)の1.1.4、1.2.7、1.3.1を参考に、頭痛と服薬日の記録、薬剤の使用過多を疑うための情報を区別しました。英国の指針であり、個別の薬の中止や診断を決める資料ではありません。\n\n[受診と安全性の案内](/safety)も確認してください。人物・数値・計画書は本サイトの記録練習用で、個別の実技条件は掲載していません。"
},
    ]
  },
  {
    id: "stage-3",
    stageNumber: 3,
    title: "臨床実践編",
    subtitle: "臨床推論・自己修正アルゴリズムの完結",
    description: "情報を構造に変換し、操作を自己修正ループへ落とし込む臨床運用の完全プロトコル。全11章体系の統合実践。",
    lectures: [
      {
  "id": "lecture-practice-1",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 1,
  "title": "臨床の全体プロセスを確認する",
  "subtitle": "安全確認を初回だけで終えず、変化があれば戻る",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "安全確認を初回だけで終えず、変化があれば戻る、各講の追加情報を使い、判断を更新する、Webでの推論練習と実際の施術技能を区別する",
  "canDo": "共通症例で、情報収集から計画の見直しまでの判断手順を説明する。",
  "goals": [
    "安全確認を初回だけで終えず、変化があれば戻る",
    "各講の追加情報を使い、判断を更新する",
    "Webでの推論練習と実際の施術技能を区別する"
  ]
},
  "keyPoints": [
  "安全確認を初回だけで終えず、変化があれば戻る",
  "各講の追加情報を使い、判断を更新する",
  "Webでの推論練習と実際の施術技能を区別する"
],
  "summary": "43歳女性の頭痛の架空例を、この章の各講で順に追います。情報が増えるたびに、安全性、説明の候補、目標と計画を見直す手順を確認します。Webで判断の理由を書く練習と、実際の施術技能を区別します。",
  "contentMarkdown": "## はじめに：知識を判断の手順につなぐ\n\nここまでの章では、陰陽・気血津液・臓腑などの用語、所見の整理、治則・治法を学びました。この章では一つの架空例を追い、情報が増えるたびに「何が分かったか」「何はまだ分からないか」「次に何をするか」を更新します。\n\n前章の計画書演習の44歳男性とは別の症例を扱います。前章の情報や仮説を持ち込まず、第2講から新しい記録を読みます。\n\nこの章の43歳女性・頭痛の症例は、判断の練習用に作成した架空例です。経過や数値は治療成績や効果の予測ではありません。\n\n## 1. 臨床意思決定の10段階プロセス（全体像）\n\n1. 安全性と対応範囲を確認する。\n2. 本人の報告・観察所見・解釈を分ける。\n3. 追加確認、医療相談、施術の保留など初動を決める。\n4. 複数の候補を比較できる質問を選ぶ。\n5. 支持する情報、合わない情報、不足情報を照合する。\n6. 本人と目標・評価時期を相談する。\n7. 方法の候補と個別の安全条件を比べる。\n8. 利点・限界・リスク・代替案を説明し、合意を記録する。\n9. 症状・生活機能・好ましくない反応を評価する。\n10. 継続・変更・終了・中止と医療連携を検討する。\n\n### 臨床で最も重要な2つのステップ\n\nこの章で特に練習するのは「説明・合意」と「再評価」です。他の段階を省いてよいという意味ではありません。本人が理解し選べる説明と、予想と違う結果も含めた見直しを、症例の最後まで続けます。\n\n## 2. 手順の遵守（プロトコル）と自己修正ループ\n\n前の段階へ戻ることは、手順の失敗ではありません。例えば、新しいしびれが加われば、安全性を再確認します。突然の激しい頭痛、急に片側の手足に力が入らなくなる、ろれつが回らないといった症状があれば、施術を行わずすぐに119番へ連絡します。以前の検査結果や暫定的な見立てを急な異常の除外に用いず、分かる範囲で発症時刻を伝えます。痛みが軽くなっても仕事の支障が変わらなければ、目標や評価方法を見直します。説明の理解に食い違いがあれば、実施前に話し合います。\n\n## 3. Web推論（設計判断）とベッドサイド実技の峻別\n\n本教材で練習するのは、記載された情報から判断と理由を書くことです。診察や刺鍼・施灸の技能を認定するものではありません。実際の施術には資格、指導のある実習、解剖・衛生・個別リスクの確認が必要です。低刺激や遠隔穴を選ぶことだけでは、安全性は保証されません。\n\n## 4. 本講（実践論）の学習の進め方：縦断的ケース追跡\n\n| 講 | 新しく検討すること | 次へ渡す記録 |\n| --- | --- | --- |\n| 2〜3 | 基本情報・安全情報 | 要約、未確認事項、初動の理由 |\n| 4〜5 | 問診・所見と仮説比較 | 支持情報、合わない点、暫定候補 |\n| 6〜8 | 目標・計画・説明 | 評価指標、選択肢、合意した内容 |\n| 9〜11 | 直後・1週間後・長期の経過 | 変化、負担、変更理由、終了条件 |\n| 12 | 別の症例への応用 | 判断の根拠と残る課題 |\n\n**小演習**：施術直後に「楽になった」と報告されたとき、まだ分からないことを二つ挙げてください。\n\n**解答例**：変化がどのくらい続くか、日常の作業が楽になったか。好ましくない反応や他の治療・生活の変化も、以後の評価で確認します。\n\n次は[症例の基本情報](/curriculum/lecture-practice-2)を、報告と解釈に分けて読みます。"
},
{
  "id": "lecture-practice-2",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 2,
  "title": "症例情報を読み解く",
  "subtitle": "本人の痛みや不安を主観情報として尊重して記録する",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "本人の痛みや不安を主観情報として尊重して記録する、申告と測定・観察した所見を区別する、空欄を異常なしと読み替えない",
  "canDo": "頭痛の症例を、本人の報告・観察所見・原因についての考え・未確認事項に分けて要約する。",
  "goals": [
    "本人の痛みや不安を主観情報として尊重して記録する",
    "申告と測定・観察した所見を区別する",
    "空欄を異常なしと読み替えない"
  ]
},
  "keyPoints": [
  "本人の痛みや不安を主観情報として尊重して記録する",
  "申告と測定・観察した所見を区別する",
  "空欄を異常なしと読み替えない"
],
  "summary": "43歳女性の頭痛の記録を、本人の訴え、観察所見、原因についての本人の考え、未確認事項に分けます。薬の名前などが書かれていない場合に、何を追加で聞くかも記録します。",
  "contentMarkdown": "## はじめに：語られたことと確認したことを分ける\n\n「夕方に頭が痛む」「薬を週に数回飲む」「更年期のせいかもしれない」。どれも本人から得た大切な情報ですが、症状の報告と原因の推測は分けて記録します。痛みや不安が主観情報であることは、それらを軽く扱う理由にはなりません。\n\n## 1. 事実と解釈の峻別フレームワーク\n\n| 情報の種類 | 記録例 | 注意点 |\n| --- | --- | --- |\n| 本人の報告 | 「夕方に痛む」「薬を週2〜3回飲む」 | 報告された内容。観察済みの身体所見とは別にする |\n| 観察・測定した所見 | 診察中の姿勢、測定した体温など | 誰が、いつ、どの条件で得たかを添える |\n| 本人の原因についての考え | 「更年期のせいかもしれない」 | そう考える理由を尋ね、原因確定とは分ける |\n| 気持ち・希望 | 「病気ではないかと不安」「仕事を続けたい」 | 本人の体験として記録し、目標の相談に使う |\n| 施術者の解釈 | 気滞などの候補 | 根拠と不明点を添え、報告・所見と混ぜない |\n\n## 2. 「分からない情報」を無理に捨てない（保留の技術）\n\n記載がないことは「異常なし」ではありません。薬の名前が不明なら「製品名・成分・1回量・使用日数は未確認」、睡眠欄が空白なら「睡眠状況は未聴取」とします。今の仮説に合わない訴えも残し、安全性や次の質問に関わるかを検討します。\n\n頭痛薬を飲んだ回数と飲んだ日数は別です。例えば架空の1週間で月曜に2回、水曜に1回飲んだら、使用は3回・2日です。頭痛が起きた日数とはさらに区別します。診断の補助として英国NICE CG150は頭痛日誌を用いる場合、8週間以上、痛みの頻度・持続時間・強さ、随伴症状、処方薬・市販薬、きっかけの候補、月経との関係を記録することを勧めています。これは記録項目の参考で、受診を日誌の完成まで待つ指示ではありません。症状が変わっている場合は医療機関への相談を優先し、急な危険徴候は第3講の安全確認に進みます。\n\n## 3. 【共通模擬症例：第1段階 開示】\n\nこの章の43歳女性・頭痛の症例は、判断の練習用に作成した架空例です。経過や数値は治療成績や効果の予測ではありません。\n\n- 43歳、女性、会社員。半年ほど前から頭の重い痛みと首肩こりがあると話す。\n- ここ2か月は夕方に締め付けられる感じが増え、画面を見る作業に支障があると話す。\n- 残業が増え、帰宅後の家事が負担。週末に休んでも疲れが残ると話す。\n- 市販の頭痛薬を週2〜3回使用し、服用後は2〜3時間軽くなるという。製品名・成分・1回量・月あたりの使用日数は未確認。\n- 大きな既往はないとの申告。受診歴、新しい症状、服薬全体などは次に確認する。\n\n**要約例**：「43歳女性。半年続く頭痛がここ2か月は夕方に増え、仕事と家事に支障。市販薬を週2〜3回使用との申告。発症時の状況、危険徴候、受診・服薬詳細は未確認」。現時点では身体所見も原因も確定していません。\n\n**小演習**：「不安で眠れない」と話したことは、客観的な病因の確認でしょうか。\n\n**解答例**：本人の不安と睡眠についての報告です。不安が不眠の唯一の原因だと確定したわけではなく、時期や他の要因を追加確認します。\n\n次の[初動の判断](/curriculum/lecture-practice-3)では、安全性に関わる不足情報を優先します。"
},
{
  "id": "lecture-practice-3",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 3,
  "title": "最初の対応を決める",
  "subtitle": "急な激しい頭痛や新しい神経症状では救急対応を優先する",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "急な激しい頭痛や新しい神経症状では救急対応を優先する、過去の検査結果と現在の安全性を分ける、服薬の中断理由を確認し、医師・薬剤師への相談につなぐ",
  "canDo": "現在の症状と未確認の安全情報から、緊急対応・医療相談・追加確認を区別する。",
  "goals": [
    "急な激しい頭痛や新しい神経症状では救急対応を優先する",
    "過去の検査結果と現在の安全性を分ける",
    "服薬の中断理由を確認し、医師・薬剤師への相談につなぐ"
  ]
},
  "keyPoints": [
  "急な激しい頭痛や新しい神経症状では救急対応を優先する",
  "過去の検査結果と現在の安全性を分ける",
  "服薬の中断理由を確認し、医師・薬剤師への相談につなぐ"
],
  "summary": "頭痛の症例に受診歴と服薬の情報を加え、現在の安全性を確認します。過去のMRI結果だけで現在も安全だと判断せず、緊急対応・医療相談・追加確認のどれを優先するか、その理由を説明する練習をします。",
  "contentMarkdown": "## はじめに：施術の前に現在の安全性を確認する\n\n症状が長く続いていても、新しい危険徴候を確認します。本人が施術を希望していることや、伝統的な証の候補が挙がることだけでは、対応範囲内と判断できません。\n\n## 1. 頭痛におけるレッドフラッグ（危険信号）のチェックリスト\n\n次は確認の例であり、重大な病気を除外するための完全な一覧ではありません。\n\n| 状況の例 | 優先する対応 |\n| --- | --- |\n| 突然の激しい頭痛、急な片側の脱力・ろれつが回らない、意識の異常 | すぐに119番へ連絡する |\n| 発熱と強い頭痛、首の硬さ、全身状態の悪化 | 速やかな診察や検査。意識の異常など緊急徴候があれば救急要請 |\n| これまでと違う頭痛、進行する悪化、外傷後の頭痛など | 経過と現在の状態を確認し、医療相談を優先 |\n\n英国NICE CG150の1.1.1・1.3.2では、頭痛の診断後も、頭痛の特徴が大きく変わるなどの徴候が出れば再評価し、必要な検査や紹介を検討するとしています。特定の病名を当ててから連携するのではありません。緊急徴候があれば、対応を遅らせないことが優先です。[厚生労働省の119案内](https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html)も確認してください。\n\n## 2. 【共通模擬症例：第2段階 開示】\n\n前講の43歳女性から、次の報告を得たという設定です。\n\n- 突然始まった激痛ではなく、徐々に始まった。ここ2か月で頻度が増えた。\n- 現時点で脱力・しびれ・ろれつの異常・複視・発熱・嘔吐はないとの申告。\n- 1か月前に脳神経外科を受診し、MRIで異常を指摘されず、緊張型頭痛と説明されたという。診療情報そのものは未確認。\n- 処方薬で眠気を感じ、現在は服用していないという。製品名、中断時期、処方医への相談の有無は未確認。\n\n**判断例**：報告された範囲では急な危険徴候は挙がっていませんが、現在の安全性を確定するには不十分です。受診前からの悪化と受診後の変化を分け、服薬詳細を確かめます。頭痛が大きく変化していれば医療相談を優先し、未確認なら以前と同じ状態とは決めつけません。眠気や服薬中断は処方医・薬剤師への相談事項とし、この教材から再開・中止・減量を指示しません。\n\n**分岐演習**：問診中に突然ろれつが回らなくなったらどうしますか。\n\n**解答例**：過去のMRI結果で安心せず、すぐに119番へ連絡してください。過去の検査と新しい症状は別の情報です。\n\n次の[追加問診](/curriculum/lecture-practice-4)は、必要な診察や検査を省くための作業ではありません。新しい安全情報が出れば、ここへ戻って対応を見直します。"
},
{
  "id": "lecture-practice-4",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 4,
  "title": "問診と観察を進める",
  "subtitle": "自由な語りの後に時期・条件・頻度を具体化する",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "自由な語りの後に時期・条件・頻度を具体化する、支持する質問と合わない情報を確かめる質問を組み合わせる、伝統分類を医学的な原因と同一視しない",
  "canDo": "共通症例で複数の伝統的な候補を挙げ、候補を比較する質問と記録を作る。",
  "goals": [
    "自由な語りの後に時期・条件・頻度を具体化する",
    "支持する質問と合わない情報を確かめる質問を組み合わせる",
    "伝統分類を医学的な原因と同一視しない"
  ]
},
  "keyPoints": [
  "自由な語りの後に時期・条件・頻度を具体化する",
  "支持する質問と合わない情報を確かめる質問を組み合わせる",
  "伝統分類を医学的な原因と同一視しない"
],
  "summary": "頭痛の症例で肝気鬱結・脾気虚・血虚・痰湿を候補として比べます。仕事の日と休みの日、活動と休息の前後などを聞き、候補に合う情報も合わない情報も集める質問を作ります。",
  "contentMarkdown": "## はじめに：質問の目的を決める\n\n「ストレスがありますよね」と尋ねると、本人が質問に合わせた答えをしやすくなります。まず「どんなときに困りますか」と尋ね、その後に時間帯・活動・休息などを具体化します。安全性の確認はこの段階でも続けます。\n\n## 1. 慢性頭痛における代表的な対立仮説\n\n次は伝統分類を比較する学習用の候補です。頭痛の医学的な原因を列挙した表ではなく、この四つですべてを説明できるわけでもありません。\n\n| 候補 | 比較する情報 | 質問例 |\n| --- | --- | --- |\n| 肝気鬱結 | 緊張・気分と張りや痛みの変動 | 「仕事のある日と休みの日で、痛みはどう違いますか」 |\n| 脾気虚 | 疲労、食後のもたれ、便の状態 | 「食事や休息の前後で、体調はどう変わりますか」 |\n| 血虚 | めまい・乾燥などの訴えと他の情報 | 「目のかすみ以外に、いつどんな不調がありますか」 |\n| 痰湿 | 重さ、胃の不快感、苔などの情報 | 「重い感じはいつ出て、何で変わりますか」 |\n\n例えば緊張した日だけでなく、落ち着いている日にも痛むかを確認します。支持する情報だけを集めず、候補に合わない経過も記録します。\n\n## 2. 【共通模擬症例：第3段階 開示】\n\n前講までの43歳女性に追加で尋ねたところ、次の報告が得られたという設定です。\n\n- 朝は比較的軽い。午後3時ごろから重くなり、退勤前には締め付けられる感じが強い。\n- 長いPC作業で悪化し、静かに休む週末は軽くなる。\n- 食欲はあるが食後にみぞおちが張る。軟便が多い。\n- 部署異動後に責任が増え、寝床で仕事を考え、寝付くまで1時間ほどかかる。\n- 月経前に乳房の張りと頭痛の増悪を感じる。夕方に目がかすみ、首肩もつらい。\n\nここまでは本人の報告です。姿勢・顔色・声・呼吸などを観察した場合は、観察条件とともに別に記録します。印象から本人の痛みの真偽を判断しません。\n\n**質問の組み立て例**：「仕事の日の様子を教えてください」から始め、「連続して作業する時間」「休憩の前後の変化」「休みの日にも症状があるか」を確認します。\n\n**次に残す問い**：睡眠時間と就寝時刻、PC以外の活動時の症状、服薬日と症状の関係はどうか。疲労や月経前の変動があるだけでは、一つの原因や証に決められません。\n\n月経との関連は、月経開始日を基準に何日前・何日後に頭痛が出るか、周期ごとの再現性、月経と無関係な日にも痛むかを尋ねます。英国NICE CG150（1.2.5–1.2.6）は、片頭痛が月経開始の2日前から3日後に主に出現する周期が連続3周期中2周期以上あれば、月経関連片頭痛を疑い、少なくとも2周期分の頭痛日誌で診断を検討するとしています。これは医療機関で評価するための参考で、この架空例を片頭痛と決めたり、日誌がそろうまで相談を遅らせたりする指示ではありません。\n\n次の[仮説比較](/curriculum/lecture-practice-5)では、追加所見と合わせて候補を整理します。"
},
{
  "id": "lecture-practice-5",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 5,
  "title": "仮説を比較して弁証する",
  "subtitle": "所見一つから証や病名を確定しない",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "所見一つから証や病名を確定しない、支持・反証・不足情報を候補ごとに比較する、次の計画へ渡す暫定判断と見直す条件を書く",
  "canDo": "頭痛の共通症例について、候補ごとの支持情報・合わない点・不足情報を比較し、暫定的な要約を書く。",
  "goals": [
    "所見一つから証や病名を確定しない",
    "支持・反証・不足情報を候補ごとに比較する",
    "次の計画へ渡す暫定判断と見直す条件を書く"
  ]
},
  "keyPoints": [
  "所見一つから証や病名を確定しない",
  "支持・反証・不足情報を候補ごとに比較する",
  "次の計画へ渡す暫定判断と見直す条件を書く"
],
  "summary": "頭痛の症例に舌・脈・頸肩部の観察記録を加え、四つの候補を表で比べます。各候補に合う点・説明しきれない点・確認が必要な点を書き、次の計画へ渡す暫定的な要約を作ります。",
  "contentMarkdown": "## はじめに：候補を比較してから要約する\n\n最初に思いついた候補だけで説明しようとすると、合わない情報を見落としがちです。前講の四つの候補を残し、追加情報でどこまで説明できるか比べます。\n\n## 1. 【共通模擬症例：第4段階 開示】\n\n43歳女性の架空例に、次の観察記録を追加します。記録された所見であって、気血の状態や臓器機能を直接測定した数値ではありません。\n\n- 診察中は前方に頭を出した座位。会話の途中にため息を認めた。\n- 舌は淡い色でやや大きく、辺縁に歯痕。苔は薄白。照明と直前飲食の条件は記録不足。\n- 脈は全体に弱く感じ、左関は張る印象と記録。体位・押す力の条件は再確認が必要。\n- 頸肩部には触れて硬い部分があり、本人は押されると痛いと話した。\n\n### 候補の比較表\n\n| 候補 | 支持する情報 | 合わない点・まだ足りない情報 |\n| --- | --- | --- |\n| 肝気鬱結 | 緊張や月経前と変動、張り、ため息 | 疲労や食後のもたれをこれだけでは説明しきれない |\n| 脾気虚 | 疲労、食後のもたれ、軟便、淡い舌など | 舌・脈の取得条件、睡眠や服薬の影響が未確認 |\n| 血虚 | 目のかすみ、淡い舌など | 症状の組合せと経過が不足。貧血の有無とも区別する |\n| 痰湿 | 頭の重さ、胃の不快感 | 苔は薄白と記録され、厚い苔という支持所見とは合わない。苔の粘りや滑脈の有無は未記載。観察条件も不足し、これだけで否定はできない |\n\n所見が「記載されない」「本人がないと話した」「観察して認めなかった」は別です。反証と不足情報も区別します。薄白苔という記録は厚い苔という所見と区別し、記載のない滑脈を「認めなかった」と書き換えません。舌苔の厚さを写真で評価した研究（2012年、PMID 22863646）では、判定の一致率が高い24名の評価者でも評価者間の一致は中等度でした（κ=0.56）。観察を再確認する理由の一つであり、証や頭痛の病名を判定する精度を示す研究ではありません。\n\n### 次へ渡す暫定的な要約\n\n**解答例**：「教材上は肝気鬱結と脾気虚を主要な候補として比較する。緊張との変動、食後のもたれなどが根拠。ただし睡眠・服薬と症状の関係、舌・脈の観察条件は未確認。血虚・痰湿なども候補として残し、医学的な評価の必要性も引き続き確認する」。\n\n**見直す条件**：新しい危険徴候、支持した所見の再確認での変化、候補で説明できない経過が加わった場合。候補名は、次の目標や方法を自動的に決める答えではありません。\n\n次の[目標設定](/curriculum/lecture-practice-6)では、この暫定判断と本人の困りごとを別々に扱います。"
},
{
  "id": "lecture-practice-6",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 6,
  "title": "治療目標と優先順位を決める",
  "subtitle": "希望と達成を保証する約束を区別する",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "希望と達成を保証する約束を区別する、痛みの点数と生活への支障を同じ条件で記録する、薬を使わないこと自体を達成目標にしない",
  "canDo": "本人の希望を、具体的な活動・指標・評価時期を含む目標に置き換える。",
  "goals": [
    "希望と達成を保証する約束を区別する",
    "痛みの点数と生活への支障を同じ条件で記録する",
    "薬を使わないこと自体を達成目標にしない"
  ]
},
  "keyPoints": [
  "希望と達成を保証する約束を区別する",
  "痛みの点数と生活への支障を同じ条件で記録する",
  "薬を使わないこと自体を達成目標にしない"
],
  "summary": "「来週のプレゼン準備を進めたい」という本人の希望から、生活目標と評価方法を相談します。夕方の痛み、作業時間、中断回数をいつ比べるかを決め、達成を保証する約束と区別します。",
  "contentMarkdown": "## はじめに：候補名から目標を決めない\n\n前講では肝気鬱結・脾気虚などを暫定候補として整理しました。ここでは証名を変えることではなく、本人がどんな活動を取り戻したいかを確認します。医学的な原因、伝統的な説明、生活目標は分けて記録します。\n\n## 1. 【共通模擬症例：第5段階 開示】\n\n43歳女性は「来週火曜のプレゼン準備を進めたい」「休日にヨガを再開したい」と話しました。夕方の頭痛は直近1週間の代表値としてNRS 7/10との申告です。NRSは0を痛みなし、10を想像できる最悪の痛みとして本人が評価する尺度です。\n\n- 現在、夕方の作業は約20分で中断するという。\n- 土曜なら相談の時間を取れるが、毎週の通院は負担もある。\n- 鍼が初めてで不安が強い。受けない選択肢も含めて相談したい。\n- 「薬を減らせるか心配」と話す。製品と使用状況を確認し、医師・薬剤師との相談事項にする。\n\n## 2. 短期目標と中長期目標の二層設計\n\n次は本人と相談して決める架空の目標例です。達成や回復時期を保証するものではありません。\n\n| 時期 | 生活目標 | 比較する指標 |\n| --- | --- | --- |\n| 発表前（本人と相談）・1週間後 | 休憩を挟んで夕方の準備作業を進められるか確認 | 同じ夕方の痛みNRS、作業を続けられた時間、中断回数 |\n| 4週間後 | 休日の活動を無理なく再開できるか相談 | 頭痛のある日数、仕事・家事への支障、活動後の負担 |\n| 毎回 | 不安と好ましくない反応を確認 | 症状の程度・持続時間、本人の希望、相談の必要性 |\n\n例えば「体質を良くする」だけでは評価しにくいため、「発表前に本人が記録した夕方の作業時間と中断回数を見直し、1週間後にも振り返る」と具体化します。発表が来週火曜なので、1週間後の確認だけでは準備中に目標を見直せない可能性があります。通院を増やすことを前提にせず、いつ・何を・誰と見直すか、早めに相談したい場合の連絡先も本人と決めます。本人は途中で希望や選択を変えられます。痛みが下がっても、活動や負担が変わらない可能性があります。\n\n服薬日数は経過の情報として記録しますが、薬を使わないこと自体を目標にしません。処方薬の変更は処方医等に相談し、薬を使ったことを失敗と評価しないようにします。\n\n**小演習**：「来週までに頭痛を半分にしてください」という希望にどう答えますか。\n\n**解答例**：「準備を進められることを目標に相談しましょう。痛みがどれだけ変わるかは約束できません。作業への支障と症状を記録し、発表前に見直せる時期を相談して、1週間後にも振り返ります」。\n\n次の[計画の比較](/curriculum/lecture-practice-7)へ、目標・不安・生活上の制約を引き継ぎます。"
},
{
  "id": "lecture-practice-7",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 7,
  "title": "方法の候補と施術前の確認事項を比較する",
  "subtitle": "治則から具体的選択肢の展開・目的と選定理由の比較（共通ケース⑥）",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "目標・候補・個別の安全条件を分けて比較する、施術を保留する選択肢も本人と共有する、次の説明と再評価へ未確認事項を引き継ぐ",
  "canDo": "本人の生活目標、局所・全身に着目する二つの案、各案で確認する安全条件を分けて比べられる",
  "goals": [
    "夕方の作業への支障を目標に、プランA・Bで何を確認し、どの変化を評価するかを比べられる",
    "施術を保留する選択肢も本人と共有する",
    "次の説明と再評価へ未確認事項を引き継ぐ"
  ]
},
  "keyPoints": [
  "目標・候補・個別の安全条件を分けて比較する",
  "施術を保留する選択肢も本人と共有する",
  "次の説明と再評価へ未確認事項を引き継ぐ"
],
  "summary": "共通症例の方法・配穴・刺激条件を、目標・候補・個別の安全条件に分けて比べます。施術を保留する選択肢も共有し、未確認事項を次の説明と再評価へ引き継ぎます。",
  "contentMarkdown": "## はじめに：「ツボの正解当てクイズ」からの脱却\n\n共通模擬症例の介入計画を、目的・候補・制約に分けて比べます。証名から一つの正解の配穴を当てる演習ではありません。架空例の反応を、実際の効果予測へ広げないようにします。\n\n---\n\n## 1. 介入設計の3つの階層\n\n| 階層 | 検討する内容 |\n| --- | --- |\n| 治則・治法 | 現在の苦痛と背景の仮説、優先する目標 |\n| 経穴・方法の候補 | 目的に結びつく理由、代替案、根拠の限界 |\n| 個別の安全評価 | 解剖、全身状態、既往、服薬、本人の希望・同意 |\n\n個別の刺入深度・角度・鍼の規格・通電・留置時間・灸の量は、この教材から指定しません。実際の施術は資格、実技研修、解剖、安全評価、本人の同意が前提です。\n\n---\n\n## 2. 【共通模擬症例：第6段階 開示】\n\n共通模擬症例は43歳女性・頭痛の架空例です。初めての施術への不安と、頭痛・食後のもたれ・仕事の支障をどう扱うか考えます。\n\n| 比較 | プランA：局所の課題に着目 | プランB：全身と生活背景も検討 |\n| --- | --- | --- |\n| 主な問い | 頭痛と頸部の所見はどう関連するか | 随伴症状と生活負荷をどう整理するか |\n| 確認すること | 診察や検査、局所の解剖、本人の不安 | 診察や検査、全身状態、本人の負担 |\n| 評価すること | 症状と生活上の支障、好ましくない変化 | 症状と生活上の支障、好ましくない変化 |\n\nいずれも施術前の検討案です。プランAの即効性やプランBの安全性・自律神経への効果を断定しません。刺激が小さくても、感染、熱傷、解剖学的リスクなどの確認は必要です。胸郭周囲の鍼では気胸の危険もあり、同じ経穴でも局所解剖や体格・体位による個別の確認が必要です。\n\n**演習**：現時点で選べる方針と、選ぶ前に不足している情報をそれぞれ書いてください。\n\n**解答例**：まず受診後の変化、服薬詳細、本人の不安を確認する。局所と全身のどちらか一方を正解とせず、前講で決めた夕方の作業・症状を評価できる計画を相談する。施術を見送り、医療相談と経過の記録を先にする選択肢もある。二つの案を示すだけでなく、本人が重視する発表準備への支障、負担、効果が分からない点も比べて相談する。\n\n**次講への設定**：以後は、必要な医療相談と個別の施術前確認を済ませ、本人が説明を受けたうえで施術を選んだという架空の分岐を扱います。その確認を省略してよいという意味ではありません。具体的な経穴や手技の処方は固定せず、説明・記録・経過の評価を練習します。\n\n---\n\n## 関連する基礎レッスンへのリンク\n\n- [介入方法と刺激量の考え方](/curriculum/lecture-treatment-9)\n- [経絡・経穴を選ぶ理由](/curriculum/lecture-treatment-8)\n\n---\n\n## 出典と確認範囲\n\n[NCCIH：鍼の効果と安全性](https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety)は、作用機序の未解明な点、研究条件による結果の違い、不適切な施術による有害事象を説明しています。一般の説明を、ここで示す経穴や個人の効果の証明へ広げません。\n\n[全日本鍼灸学会：鍼灸安全対策ガイドライン2025年版（改訂第2版）](https://safety.jsam.jp/img/file1.pdf#page=44) の気胸の項では、胸郭周囲の鍼のリスクと体格・局所解剖を考慮する必要性が示されています。個別の安全性や安全な刺入深度を保証する資料ではありません。\n\n受診の目安は[受診と安全性の案内](/safety)で確認できます。本ページは個別の実技手順を指定しません。"
},
{
  "id": "lecture-practice-8",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 8,
  "title": "説明・合意・記録を行う",
  "subtitle": "分かりやすく言い換える際も未確認の機序を付け足さない",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "分かりやすく言い換える際も未確認の機序を付け足さない、本人が受けない・中止する選択肢を含めて理解を確認する、S・O・A・Pを分けた具体的な記録を作る",
  "canDo": "目的・限界・リスク・選択肢を本人に説明し、共通症例のSOAP記録を作る。",
  "goals": [
    "分かりやすく言い換える際も未確認の機序を付け足さない",
    "本人が受けない・中止する選択肢を含めて理解を確認する",
    "S・O・A・Pを分けた具体的な記録を作る"
  ]
},
  "keyPoints": [
  "分かりやすく言い換える際も未確認の機序を付け足さない",
  "本人が受けない・中止する選択肢を含めて理解を確認する",
  "S・O・A・Pを分けた具体的な記録を作る"
],
  "summary": "夕方の頭痛と仕事への支障をどう評価するか、不確かな点やリスク、他の選択肢を本人に説明する練習をします。本人との合意と、報告・観察・評価・計画を分けたSOAP記録を作ります。",
  "contentMarkdown": "## はじめに：本人が選べる説明をする\n\n説明の目的は同意の署名を得ることだけではありません。本人が、期待できることと不確かなこと、リスク、他の選択肢を理解して決められるようにします。\n\n## 1. 専門用語を日常語に翻訳する技術\n\n「肝気鬱結」は肝臓の病気が確定したという意味ではありません。「自律神経が壊れている」と言い換えることも、未確認の原因を加えてしまいます。\n\n**説明例**：「緊張に伴う変動や食後のもたれを、伝統医学の枠組みで整理しています。ただし、頭痛の原因や臓器の異常が確定したという意味ではありません。まず、夕方の仕事への支障をどう減らせるか相談しましょう」。\n\n## 2. 予後と不確実性の正直な伝達（リスクコミュニケーション）\n\n- 目的と評価方法：夕方の症状と作業への支障を、同じ指標で比較する。\n- 不確かな点：変化の程度や持続、何が原因かは一度の反応で確定しない。\n- リスクと対応：方法に応じた痛み・出血・感染・熱傷などのリスクと対応を個別に説明する。症状の悪化を当然の好転反応としない。\n- 選択肢：施術を受けない、保留する、途中で中止する、医療相談を優先することも選べる。\n- 理解の確認：説明を短く区切り、「私の説明が伝わったか確認したいので、今日の予定と困ったときの連絡先を、ご自身の言葉で教えていただけますか」と尋ねる。行き違いがあれば説明を変え、再確認する。患者の暗記を試すのではない。\n\n## 3. 【共通模擬症例：第7段階 開示】\n\n前講で示した、必要な確認の後に本人が施術を選んだ架空の分岐です。次は学習用の記録抜粋であり、実際の診療録の全項目を示すものではありません。\n\n| 欄 | 記録例 |\n| --- | --- |\n| S：本人の報告 | 夕方の頭痛NRS 7/10、作業は約20分で中断。来週の準備を進めたい。鍼への不安がある |\n| O：観察した所見 | 診察時に頭を前方へ出した座位。舌は淡く歯痕あり。舌の照明・飲食条件は記録不足 |\n| A：評価・解釈 | 肝気鬱結・脾気虚を伝統分類の暫定候補として比較。頭痛の原因はこれだけで確定しない。観察条件と症状経過の確認を続ける |\n| P：計画 | 目的・限界・個別リスク・代替案を説明。本人は中止できることを自分の言葉で確認し、発表準備を重視して施術を選択。直後・発表前・1週間後の振り返りを相談し、悪化時の相談先と早めに見直す選択を共有 |\n\n実際の記録では、安全評価の内容、方法、実施条件、本人が同意した範囲も具体的に残します。上の例に書かれていない項目を「確認済み」と補って読まないでください。本人が何を大切にして選んだか、説明後も残る疑問も記録し、合意した内容の控えを希望に応じて共有します。英国の[NICE NG197 1.2.11・1.2.14–19](https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=11)は、説明の理解を確かめ、本人の価値観と合意・見直しの予定を記録する方法の参考です。日本の法定記録項目を示すものではありません。\n\n**小演習**：「痛みは7」と本人が話したことと、「脾気虚が主な候補」という判断はどの欄でしょうか。\n\n**解答例**：痛みの報告はS、暫定的な評価はAです。点数で表していても、NRSは本人の主観情報です。\n\n次の[反応評価](/curriculum/lecture-practice-9)では、ここで決めた指標を使います。[SOAPの基礎](/curriculum/lecture-diagnosis-11)も参照してください。"
,
  "references": [{"id":"nccih-acupuncture-effectiveness-safety","type":"guideline","title":"Acupuncture: Effectiveness and Safety","source":"National Center for Complementary and Integrative Health, NIH","url":"https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety","note":"公式ページの作用機序が完全には解明されていない旨、有効性の対象・比較条件による違い、有害事象と受診を遅らせない原則を確認。個別の配穴や伝統分類の生理学的同一性を実証する資料ではありません。","bibliographyStatus":"matched","claimsStatus":"source-checked","sourceCheckedAt":"2026-10-08"}]
},
{
  "id": "lecture-practice-9",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 9,
  "title": "実施中・実施後の反応を評価する",
  "subtitle": "痛みの報告と身体所見を分けて比較する",
  "duration": "18分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "痛みの報告と身体所見を分けて比較する、急な不調では実施を中止し状態確認を優先する、直後の変化から持続や作用機序を確定しない",
  "canDo": "施術直後の反応を同じ条件で比較し、症状の軽減と安全性を別々に評価する。",
  "goals": [
    "痛みの報告と身体所見を分けて比較する",
    "急な不調では実施を中止し状態確認を優先する",
    "直後の変化から持続や作用機序を確定しない"
  ]
},
  "keyPoints": [
  "痛みの報告と身体所見を分けて比較する",
  "急な不調では実施を中止し状態確認を優先する",
  "直後の変化から持続や作用機序を確定しない"
],
  "summary": "同じ座位で尋ねた痛みの点数などを、施術の直前と直後で比べます。痛みが軽くなったことと、新しい不調がないかの確認を分け、持続時間や日常の作業への影響は後で確かめます。",
  "contentMarkdown": "## はじめに：変化を期待した方向だけで見ない\n\n前講までに決めた指標で、軽減・不変・悪化をいずれも記録します。本人が眠った、足が温かく感じた、といった一つの変化を、頭痛の軽減や原因の証明の代わりにはしません。\n\n## 1. 施術直後評価の3ステップ\n\n1. **安全性を確認する**：新しい痛み、吐き気、冷汗、顔色、意識・呼吸などの変化を確認する。\n2. **同じ条件で比較する**：痛みNRSや同じ動作時の訴えを比較する。触診の印象は条件を添えて別に記録する。\n3. **帰宅後の確認方法を共有する**：頭痛の出た時刻・持続時間・強さ、伴う症状、頭痛に使った薬と日常活動、好ましくない反応を記録し、連絡・受診の条件を確認する。\n\n施術中に急な吐き気・冷汗・顔面蒼白などが出た場合、原因を決めつけず実施を中止し、安全に抜鍼して反応と正常な呼吸を確認します。正常な呼吸がないなど緊急時は、119・AED・心肺蘇生を含む救急対応を優先します。これは救命講習や現場の安全手順に代わる説明ではありません。\n\n## 2. 【共通模擬症例：第8段階 開示】\n\n43歳女性が施術を選んだ架空の分岐について、次の結果を追加します。特定の配穴や手技の効果を示す報告ではありません。\n\n| 指標 | 直前 | 直後 | まだ分からないこと |\n| --- | --- | --- | --- |\n| 同じ座位で尋ねた頭痛NRS | 7/10 | 3/10 | 持続時間、自然な変動や休息の影響 |\n| 首を回したときの本人の訴え | つっぱる | 少し軽い | 日常の作業への影響 |\n| 仕事の継続時間 | 約20分で中断との報告 | 診察室では未評価 | 夕方の実作業でどうなるか |\n| 好ましくない反応 | 施術前の状態を確認 | この時点では新たな訴えなし | 帰宅後の変化 |\n\n**評価例**：「直後の本人の痛み報告は軽減した。持続と生活目標の達成は未評価。新たな訴えはこの時点で確認されなかった」。完治や配穴の有効性、初期の証が正しいことまでは結論づけません。\n\n**分岐演習**：帰宅後に強いだるさが出たという連絡があったら、直後に軽減していたから問題なしとできますか。\n\n**解答例**：できません。発症時刻・程度・持続・他の症状を確認し、必要な受診につなげます。改善の徴候や刺激過多と決めつけません。急に激しい頭痛が起きた、片側の手足に力が入らない、急に話しにくくなったときは、次回を待たず119番へ連絡します。\n\n頭痛日記の項目は[英国NICEの患者向け資料](https://www.nice.org.uk/guidance/cg150/resources/headaches-pdf-243935625157#page=4)も参考になります。頭痛の診断・経過把握を補助する資料で、1週間で施術の効果を判定する基準ではありません。[厚生労働省の救急車を呼ぶ目安](https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html)も確認しましょう。\n\n次の[1週間後の再評価](/curriculum/lecture-practice-10)へ、直前7・直後3という点数と、未評価の生活機能を渡します。"
},
{
  "id": "lecture-practice-10",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 10,
  "title": "次回の計画を修正する",
  "subtitle": "異なる時点と条件の数値を混ぜない",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "異なる時点と条件の数値を混ぜない、一時的な軽減と生活目標の達成を分ける、継続・変更・終了・中止と医療連携の理由を記録する",
  "canDo": "直後と1週間後の経過を比べ、安全性・目標・本人の希望から次の計画を修正する。",
  "goals": [
    "異なる時点と条件の数値を混ぜない",
    "一時的な軽減と生活目標の達成を分ける",
    "継続・変更・終了・中止と医療連携の理由を記録する"
  ]
},
  "keyPoints": [
  "異なる時点と条件の数値を混ぜない",
  "一時的な軽減と生活目標の達成を分ける",
  "継続・変更・終了・中止と医療連携の理由を記録する"
],
  "summary": "直後の痛みの軽減と、1週間後の夕方の症状・作業時間を比べます。残る症状、通院の負担、服薬や仕事の変化も記録し、本人の希望と安全性を踏まえて次の計画を見直します。",
  "contentMarkdown": "## はじめに：経過を使って計画を更新する\n\n前講では直前NRS 7、直後3という変化を確認しました。今回は日常生活に戻ってからの情報です。軽減が続いたかだけでなく、生活への影響、負担、他の治療・服薬・活動の変化も比べます。\n\n## 1. 経過分析の3つの視点：何が良く、何が戻ったか？\n\n1. **時点**：直後、翌日、数日後、現在を分ける。\n2. **指標と条件**：同じ時間帯のNRS、作業時間、中断回数などを比較する。\n3. **別の説明と負担**：休息、仕事量、服薬、自然経過、好ましくない反応を確認する。\n\n不変と悪化は区別します。悪化は、まず安全性と有害事象・病状変化を確認する理由になります。好転反応と決めたり、直ちに刺激を追加したりしません。\n\n## 2. 【共通模擬症例：第9段階 開示】\n\n43歳女性の1週間後の架空の記録です。\n\n| 項目 | 新しい情報 |\n| --- | --- |\n| 頭痛 | 翌日の夕方はNRS 3、週後半は5、受診前日の夕方は4との記録 |\n| 生活目標 | 火曜は休憩を挟み約30分ずつ準備作業を進められたという |\n| 背景 | 週後半に残業が増えた。市販薬を1回使用。製品・量・使用時刻を確認する |\n| 負担 | 新たな強い不調は申告されなかったが、通院の時間的負担を感じるという |\n\n**判断例**：生活目標に一部前進がある一方、頭痛は残っています。施術だけによる変化かは分かりません。本人と、記録を続ける期間、休憩の取り方、医療相談や施術の継続・変更・終了を相談します。今回の結果だけで証を確定しません。\n\n### 次の計画の書き方\n\n「夕方のNRSと作業時間を引き続き同じ条件で記録。生活負荷と服薬時刻も確認する。次の評価日と相談先を本人と決める」。継続・変更・休止・終了は本人が大切にしていることと負担を踏まえて相談し、選んだ理由を記録します。本人が希望すれば、悪化がなくても早めに計画を見直せます。漫然と回数だけを増やさず、何を確かめるための期間かを明示します。\n\n**別の分岐**：「翌日まで重だるくて起きられなかった」場合は、上の継続案をそのまま使いません。程度・時間経過・他の症状と現在の安全性を確認し、再施術の保留や診察・検査を検討します。これまでと大きく違う頭痛や新たな症状は、予定していた評価日を待たずに医療機関へ相談します。急に激しい頭痛が出た、片側の手足に力が入らない、急に話しにくくなった場合は、すぐに119番へ連絡します。\n\n次の[経過全体の管理](/curriculum/lecture-practice-11)では、短い変化だけでなく本人の目標と負担を再確認します。"
},
{
  "id": "lecture-practice-11",
  "stageId": "stage-3",
  "stageTitle": "統合と実践演習",
  "lectureNumber": 11,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価",
  "lessonNumber": 11,
  "title": "経過全体を管理する",
  "subtitle": "固定の回数や証名だけで通院の必要性を決めない",
  "duration": "20分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "固定の回数や証名だけで通院の必要性を決めない、目標達成・残る支障・負担をまとめて評価する、終了時にも再相談や受診の条件を共有する",
  "canDo": "経過と本人の希望に応じて、継続・間隔変更・終了と再相談の条件を話し合う。",
  "goals": [
    "固定の回数や証名だけで通院の必要性を決めない",
    "目標達成・残る支障・負担をまとめて評価する",
    "終了時にも再相談や受診の条件を共有する"
  ]
},
  "keyPoints": [
  "固定の回数や証名だけで通院の必要性を決めない",
  "目標達成・残る支障・負担をまとめて評価する",
  "終了時にも再相談や受診の条件を共有する"
],
  "summary": "8週間後の症例の記録で、生活目標、残る症状、通院の負担、本人の希望を確かめます。継続・間隔変更・終了の理由と、症状が変わったときの再相談や受診の条件を話し合う練習をします。",
  "contentMarkdown": "## はじめに：終了も計画の一部にする\n\n症状が落ち着いてきたら、続ける必要性をあらためて相談します。反対に、改善が乏しいときも同じ計画を自動的に続けません。目標、変化、負担、本人の希望、必要な診察や検査から判断します。\n\n## 1. 治療終了（卒業）への4フェーズ・ロードマップ\n\n以下は検討する観点であり、全員が同じ順番・回数で進む計画ではありません。\n\n| 観点 | 確認すること |\n| --- | --- |\n| 初期の目標共有 | 何に困り、何をいつ評価するか |\n| 経過の再評価 | 症状・生活機能の変化と、好ましくない反応・負担 |\n| 自宅での対応と相談先 | 無理なく続く生活調整、悪化時の連絡・受診方法 |\n| 終了・間隔変更の相談 | 残る必要性と本人の希望。定期通院を終える選択肢 |\n\n継続が必要な場合も、目的と次に見直す時期を示します。脈や舌の印象だけを理由に、本人の希望と生活上の改善を無視して引き延ばさないようにします。\n\n## 2. 【共通模擬症例：第10段階 開示】\n\nこの章の43歳女性・頭痛の症例は、判断の練習用に作成した架空例です。経過や数値は治療成績や効果の予測ではありません。 前講から相談と評価を重ね、8週間後に次の報告を得たという分岐です。特定の回数・施術内容でこの結果になるという設定ではありません。\n\n- 直近2週間、頭痛は仕事を中断するほどではなかったとの報告。\n- 休憩を取りながら夕方の作業を続け、休日の活動を一部再開できたという。\n- 軽い頭重感が残る日もある。服薬状況は引き続き記録し、必要時は医師・薬剤師に相談する。\n- 本人は「定期的な通院をいったん終えたい」と希望。\n\n**判断例**：最初に共有した生活目標を振り返り、残る症状について必要な診察・検査が済んでいるか、追加の評価が必要かを確かめてから、定期通院の終了を相談する。症状が戻ったときは同じ証と決めつけず、あらためて状態を確認する。\n\n**再相談の説明例**：「仕事への支障が戻ったら相談してください。これまでと大きく違う頭痛や新たな症状は医療機関へ相談します。突然の激しい頭痛、片側の手足の急な脱力、急に話しにくくなったときは、すぐに119番へ連絡してください」。終了の理由、残る症状、再相談の目安、相談先を本人が読み返せるよう短く記録します。\n\n**別の分岐**：8週間後も生活への支障が変わらない場合は、予定回数の延長ではなく、診察や検査、仮説、方法、負担、本人の希望を見直します。定期施術が再発予防に必須とは決めません。\n\n最終の[総合演習](/curriculum/lecture-practice-12)で、異なる症例にも同じ判断手順を使えるか振り返ります。"
},
{
  "id": "lecture-practice-12",
  "stageId": "stage-3",
  "stageTitle": "臨床実践編",
  "lectureNumber": 8,
  "seriesId": "practice",
  "seriesTitle": "第11章 統合症例・再評価（臨床推論・自己修正アルゴリズムの完結）",
  "lessonNumber": 12,
  "title": "総合ケース演習・修了課題",
  "subtitle": "架空例の判断理由を振り返り、受講記録と実際の診療能力の評価を区別する",
  "duration": "25分",
  "isPublished": true,
  "whatYouWillLearn": {
  "topics": "異なる架空例で安全性を優先する判断を説明する、判断の根拠と不確実性を自分の言葉で書く、Webの受講記録と実際の資格・技能を区別する",
  "canDo": "68歳男性の架空例で、肩への施術より先に受診を優先する理由と、次に取る行動を説明する",
  "goals": [
    "異なる架空例で安全性を優先する判断を説明する",
    "判断の根拠と不確実性を自分の言葉で書く",
    "Webの受講記録と実際の資格・技能を区別する"
  ]
},
  "keyPoints": [
  "異なる架空例で安全性を優先する判断を説明する",
  "判断の根拠と不確実性を自分の言葉で書く",
  "受講済みの記録は、記述課題の自動採点や実際の資格・技能の認定ではない"
],
  "summary": "異なる架空例で、安全性を優先する判断とその根拠を説明する修了課題です。不確かな点と次に学ぶことを振り返り、Webの受講記録と実際の資格・技能を区別します。",
  "contentMarkdown": "## はじめに：全11章の学びを振り返る\n\n最終講義では、全11章で学んだ用語と判断の手順を振り返ります。\n\n1. **第1章 東洋医学概論（4講）**：学び方と用語の読み方を知る\n2. **第2章 陰陽論（8講）**：対になる性質と変化を比べる\n3. **第3章 気血津液論（5講）**：働き・滋養・潤いの基本を学ぶ\n4. **第4章 臓腑論（5講）**：臓腑の名称と伝統的な役割を知る\n5. **第5章 生命機能論（12講）**：正常な働きの連携を整理する\n6. **第6章 五行論（8講）**：既習の臓腑を五つの関係で整理する\n7. **第7章 経絡・経穴の基礎（4講）**：経絡の構成と経穴の表記を知る\n8. **第8章 病機論（12講）**：正常との違いを仮説として整理する\n9. **第9章 臨床診断論（12講）**：所見・解釈・不足情報を分ける\n10. **第10章 治則・治法（12講）**：治法の考え方と評価の条件を学ぶ\n11. **第11章 統合症例・再評価（12講）**：架空例で判断の根拠と見直しを練習する\n\nこれまでの用語を使って記録を読み、安全性を確認し、判断と計画の理由を説明します。新しい情報が出たら、その記録に戻って判断を見直します。\n\n共通模擬ケースで練習した手順を使い、七つの状況で何を確認するかを考えます。続く修了課題では、**68歳男性の別の架空例**について、判断と根拠を書きます。\n\n---\n\n## 1. 異なる判断が求められる7つの臨床パターン\n\n臨床の現場には、教科書通りの成功例ばかりが訪れるわけではありません。以下の7つのパターンにおいて、それぞれ異なる臨床判断が要求されます。\n\n:::card\n異なる判断が必要な7つの臨床シナリオ\n:::\n\n:::card\n**① 急に発症した激しい症状**\n弁証を急がず、緊急徴候の確認と医療機関への連携を最優先\n:::\n\n:::card\n**② 長期間続く慢性不調**\n仕事・家事などの負担と症状の経過を確認し、本人が実行できる生活の調整を相談する\n:::\n\n:::card\n**③ 複数の症状が併存している**\n全てを1つの証に無理に押し込まず本標関係と優先順位を階層化する\n:::\n\n:::card\n**④ 情報が食い違う（矛盾）**\n性急な断定を避け、判断を保留して追加の確認項目を選定する\n:::\n\n:::card\n**⑤ 初回改善したが持続しない**\n直後と数日後の変化を分け、生活背景と経過を再評価する\n:::\n\n:::card\n**⑥ 改善しない・悪化する**\n改善がない場合は、見立てや評価方法、診察や検査の必要性を見直す。悪化した場合は施術を中断し、安全性と診察や検査の必要性を先に確認する\n:::\n\n:::card\n**⑦ 目標が完全に達成された**\n漫然と通院を続けず、残る症状と本人の希望、必要な診察・検査が済んでいるかを確かめたうえで、定期通院の終了を相談する\n:::\n\n---\n\n## 2. 最終修了課題：臨床意思決定シミュレーション\n\n以下の症例概要を読み、あなたの臨床判断を記述してください。\n\n### 【修了課題 症例提示】\n- **患者**: 68歳 男性 無職\n- **主訴**: 1週間前からの右肩関節の激しい夜間痛と挙上困難。\n- **経過**: 特に転倒や外傷の記憶はない。夜間、肩の激痛で何度も目が覚める。動かそうとすると痛む。\n- **追加情報（診察で判明した事実）**:\n  1. 血圧は160/95mmHgと高め。\n  2. 問診中、患者が「そういえば数日前から、少し階段を上がっただけで胸が締め付けられるような息苦しさがある」と呟いた。\n  3. 右肩関節の他動的可動域は全方向に保たれており、五十肩（拘縮）のような可動域制限はない。\n\n【設問】\nQ1. あなたはこの患者に対し、直ちに肩への鍼灸施術を行いますか？ それとも別の対応をとりますか？\nQ2. その判断を下した「決定的な根拠」と、次にとるべき具体的行動を述べてください。\n\n\n---\n\n#### 【解説と模範解答】\n\n**Q1**：肩への施術を先に行わず、胸の症状と現在の状態、治まっていれば最後に出た時刻と持続時間を確かめ、受診を優先します。症状を再現するために階段を上らせたりしません。\n\n**Q2の根拠**：階段で胸が締め付けられ、息苦しいという情報は、心血管疾患などを含めて診察や検査が必要な徴候です。肩の可動域が保たれていることだけで、肩の局所疾患を除外したり、心筋虚血による関連痛の確率を断定したりはできません。\n\n**次の行動**：今も胸の圧迫感や急な息切れなどがあるときは、すぐに119番へ連絡してください。症状がいったん治まっていても安全とは限りません。最後の発作時刻や持続時間、随伴症状を伝え、緊急性に応じた速やかな医療評価につなぎます。胸部症状が再び現れた場合は緊急対応へ切り替えます。施術を優先しない理由は、必要な診察や検査や救急対応を遅らせないためです。肩への施術が心臓に負荷をかけるという機序は、ここでは断定しません。\n\n[厚生労働省：こんな時は迷わず119へ](https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html)の胸部症状・呼吸の緊急徴候を確認してください。\n\n---\n\n## 3. 自分で振り返る6つの観点\n\n架空例について、自分の判断と理由を書いてから、以下の6つの観点で解答例と比べます。これは自分の学習を振り返るための目安であり、このページで記述課題を自動採点したり、6つの能力を認定したりするものではありません。説明できたことと未確認のことを分け、次に読み直す講義や練習を選びましょう。\n\n:::card\n架空例の判断と理由を振り返る6つの観点\n:::\n\n:::card\n**1. 安全性**\n優先すべきレッドフラッグを見落とさず、適切な連携・紹介ができるか\n:::\n\n:::card\n**2. 情報整理**\n事実と推論・患者の解釈を明確に区別して客観的に記述できるか\n:::\n\n:::card\n**3. 推論力**\n単一仮説に固執せず、支持情報と反証を公平に照合できるか\n:::\n\n:::card\n**4. 計画性**\n治療目標と介入手段（配穴・手技）が一貫した論理でつながっているか\n:::\n\n:::card\n**5. 患者共有**\n専門用語を日常語に翻訳し、希望と制約を考慮した合意形成ができるか\n:::\n\n:::card\n**6. 自己修正**\n治療結果（不変・悪化）に謙虚に向き合い責任を持って仮説を更新できるか\n:::\n\n---\n\n## 学習の修了と次の学び\n\n全11章の講義と確認問題、Web上の演習を振り返り、説明できること・まだ確認できないことを書き出してください。\n\n講義画面の「受講済みにする」と確認クイズの合格は、講義の受講記録に反映されます。この記録は、上の記述課題を評価した結果や、6つの観点すべてを達成した判定ではありません。国家資格、臨床研修の修了、実際の診療技能の認定とも区別します。実際の診療に必要な資格・研修・技能と、Web上の受講記録や学習上の理解を分けて考えます。\n\n出典や新たな研究を確認し、必要に応じて説明や判断を見直すことを、次の学びにつなげましょう。"
}
    ]
  }
];

/** 本文はサーバーで保持し、軽量な章構成の順序で既存・新規の講義を組み立てる。 */
const STAGE_DEFINITIONS: Omit<CurriculumStage, "lectures">[] = [
  { id: "stage-0", stageNumber: 0, title: "学習の導入", subtitle: "学び方・用語・根拠・安全", description: "伝統理論と現代医学の違い、出典の読み方、学習の範囲を確認する。" },
  { id: "stage-1", stageNumber: 1, title: "身体の基本", subtitle: "正常な役割と関係", description: "陰陽・気血津液・臓腑・生命機能・五行・経絡の順に、基本用語と正常な関係を学ぶ。" },
  { id: "stage-2", stageNumber: 2, title: "病態と診察・治療", subtitle: "仮説・不足情報・対応の考え方", description: "病機・診断・治療戦略を学習例で整理し、伝統分類と実際の診察や検査や適応を区別する。" },
  { id: "stage-3", stageNumber: 3, title: "統合と実践演習", subtitle: "模擬例で判断を振り返る", description: "安全確認、情報整理、仮説、計画と見直しを統合する。Web学習は資格や実際の診療技能の認定ではない。" },
];

const sourceLectures = [...EXISTING_CURRICULUM_DATA.flatMap(stage => stage.lectures), ...FOUNDATION_LECTURES];
const lecturesById = new Map(sourceLectures.map(lecture => [lecture.id, lecture]));
const plannedIds = new Set(CURRICULUM_CHAPTERS_META.flatMap(chapter => chapter.lectureIds));
if (lecturesById.size !== sourceLectures.length) throw new Error("Duplicate curriculum lecture ID");
if (sourceLectures.length !== CURRICULUM_TOTAL_LESSONS || sourceLectures.some(lecture => !plannedIds.has(lecture.id))) {
  throw new Error("Curriculum lectures do not match the chapter outline");
}

export const CURRICULUM_DATA: CurriculumStage[] = STAGE_DEFINITIONS.map(stage => ({
  ...stage,
  lectures: CURRICULUM_CHAPTERS_META.filter(chapter => chapter.stageId === stage.id).flatMap(chapter =>
    chapter.lectureIds.map((id, lessonIndex) => {
      const lecture = lecturesById.get(id);
      if (!lecture) throw new Error(`Missing curriculum lecture: ${id}`);
      return {
        ...lecture,
        stageId: stage.id,
        stageTitle: stage.title,
        seriesId: chapter.seriesId,
        seriesTitle: chapter.title,
        lectureNumber: chapter.chapterNumber,
        lessonNumber: lessonIndex + 1,
        references: getCurriculumReferences(id, chapter.seriesId, lecture.references),
        evidenceScope: getCurriculumEvidenceScope(chapter.seriesId),
      };
    }),
  ),
}));

export interface PlannedLessonItem {
  seriesId: string;
  lessonNumber: number;
  title: string;
  subtitle: string;
}

export const PLANNED_UNPUBLISHED_LESSONS: Record<string, PlannedLessonItem[]> = {};

/**
 * 全カリキュラムの集計データ（SSOT: Single Source of Truth）
 */
export function getCurriculumStats() {
  const allLectures = CURRICULUM_DATA.flatMap((stage) => stage.lectures);
  const publishedLectures = allLectures.filter((l) => l.isPublished !== false);
  const totalPlannedLessons = CURRICULUM_CHAPTERS_META.reduce((acc, c) => acc + c.plannedLessons, 0);
  const totalPublishedLessons = publishedLectures.length;

  const chapterStats = CURRICULUM_CHAPTERS_META.map((meta) => {
    const lecturesInChapter = allLectures.filter((l) => l.seriesId === meta.seriesId);
    const publishedInChapter = lecturesInChapter.filter((l) => l.isPublished !== false);
    return {
      ...meta,
      publishedCount: publishedInChapter.length,
      isFullyPublished: publishedInChapter.length >= meta.plannedLessons,
      lectures: lecturesInChapter,
    };
  });

  return {
    totalPlannedLessons,
    totalPublishedLessons,
    allLectures,
    publishedLectures,
    chapterStats,
  };
}

