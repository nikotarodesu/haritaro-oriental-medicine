import { FOUR_COMMAND_REVIEW_ARTICLE } from "./articles/fourCommandReviewArticle";

export interface ArticleLearningGuide {
  lectureId: string;
  caseId: string;
  focus: string;
  limitation: string;
  summary: string;
}
export const ARTICLE_LEARNING_GUIDES: Record<string, ArticleLearningGuide> = {
  [FOUR_COMMAND_REVIEW_ARTICLE.id]: {
    lectureId: 'lecture-treatment-8', caseId: 'back-pain-referral',
    focus: '四総穴の早見表で体の部位とツボの対応を見て、図鑑でツボの位置を確かめます。',
    limitation: '四総穴歌は、体の部位とツボの対応を覚えるための短い詩です。治療効果は、対象の病気や施術の条件ごとに研究で確かめます。',
    summary: FOUR_COMMAND_REVIEW_ARTICLE.summary,
  },
  'science-of-oriental-medicine-history': {
    lectureId: 'lecture-yinyang-1', caseId: 'fatigue-reasoning',
    focus: '古典の脈や顔色の記述と、現代の試験で痛みや日常動作を調べる方法を見比べます。',
    limitation: '長い使用歴や歴史的説明だけでは、現在の治療効果を証明できません。',
    summary: '『黄帝内経』に残る観察や古代の九鍼、日本の古方派・管鍼法・腹診を紹介します。慢性痛の研究を例に、鍼を偽鍼と比べた場合と、鍼を受けない群と比べた場合の結果を読みます。',
  },
  'science-of-yinyang-gogyo': {
    lectureId: 'lecture-yinyang-3', caseId: 'mixed-temperature',
    focus: '陰陽では何を比べるか、五行ではどの分類が支え合い、抑え合うかを確かめる。',
    limitation: '制御工学との対比は理解のための比喩であり、生理学的な同一性を示しません。',
    summary: '何を基準に「陰」や「陽」と呼ぶのでしょうか。寒と熱の例から考えます。五行では、木・火・土・金・水が互いを助ける「相生」と、抑える「相剋」の関係を図でたどります。',
  },
  'science-of-qi-blood-fluid': {
    lectureId: 'lecture-qiblood-1', caseId: 'fatigue-reasoning',
    focus: '疲れや張り、乾き、むくみを、東洋医学では気・血・津液のどの言葉で説明するかを読みます。',
    limitation: '気虚・血虚などの分類は、現代医学の検査値や病名に一対一で対応しません。',
    summary: '気虚・血虚・瘀血・水滞という言葉が、どんな訴えや所見に使われるかを説明します。同じ疲れやむくみにもさまざまな原因があり、貧血や脱水の評価では経過や検査が必要です。',
  },
  'science-of-meridians-network': {
    lectureId: 'lecture-diagnosis-9', caseId: 'back-pain-referral',
    focus: '経絡図では道筋をたどります。論文では、体のどの部位で何を測ったかを確認します。',
    limitation: '神経や筋膜との類似だけで、経絡の走行や機能が実証されたとは言えません。',
    summary: '十二正経・奇経八脈・絡脈の違いを図で確認します。次に、腕のツボと結合組織の境目がどの程度重なるかを調べた研究を読み、観察の結果から著者がどんな仮説を立てたかを見ていきます。',
  },
  'science-of-acupoints-mechanotransduction': {
    lectureId: 'lecture-treatment-8', caseId: 'back-pain-referral',
    focus: '骨や腱を目印に経穴を探し、鍼を引き抜くときの抵抗を測った研究で、何を比べたかを読む。',
    limitation: '細胞、動物、画像を調べた研究から、特定のツボが患者の症状を改善するかまでは分かりません。',
    summary: '骨や腱、関節を目印にツボの位置を探します。鍼を抜くときの抵抗を測った研究を読み、刺激する場所によって症状の変化が違うかを確かめるには、どんな比較が必要かを考えます。',
  },
  'science-of-pulse-diagnosis': {
    lectureId: 'lecture-diagnosis-6', caseId: 'mixed-temperature',
    focus: '同じ人の脈を診た二人が同じ特徴を記録したかと、その記録で病気を見分けられるかは、それぞれ調べ方が違います。',
    limitation: '脈の特徴だけでは個人の疾患や証を確定できません。',
    summary: '脈の速さやリズムのほかに、指を当てた強さも記録します。同じ人の脈を診た2人の記録がどの程度一致したかを研究で確かめ、病気を見分けられるかを調べるには何が必要かを考えます。',
  },
  'science-of-abdominal-diagnosis': {
    lectureId: 'lecture-diagnosis-6', caseId: 'fatigue-reasoning',
    focus: '触れた人が感じた硬さと、本人が感じた痛みを分けて記録します。',
    limitation: '腹診の所見だけで、内臓などの病気の有無や漢方薬の処方は決められません。',
    summary: '腹診で感じる硬さと、本人が痛いと感じる圧はどう調べるのでしょうか。模型で腹診を学ぶ研究と、人の腹部を機器で測った研究を読みます。腹痛で受診を急ぐ目安も確認できます。',
  },
  'science-of-tongue-diagnosis': {
    lectureId: 'lecture-diagnosis-5', caseId: 'mixed-temperature',
    focus: '舌の色・形・舌苔は、見えたままを書きます。そこから考えた伝統的な分類は、別に記録します。',
    limitation: '舌の見た目だけで全身状態や病名を確定しません。持続する症状は口腔の医学的評価につなぎます。',
    summary: '同じ舌の写真を見ても、舌苔の色と舌そのものの色では、評価の一致度が異なりました。写真の研究を読みながら、舌の観察条件をどう残すかと、口の乾燥や白い斑点で受診を考える目安を確認します。',
  },
  'science-of-acupuncture-neuroscience': {
    lectureId: 'lecture-treatment-9', caseId: 'back-pain-referral',
    focus: '鍼で起こる組織や神経の反応と、患者の症状や生活機能の改善を、別々の研究で確かめる。',
    limitation: '患者の症状がどう変わるかは、対象の病気、施術の方法、何と比べたかによって異なります。組織や神経の反応だけでは、患者の症状が改善するかは分かりません。',
    summary: '人で鍼の引き抜き抵抗を測った研究、マウスで痛みへの反応を測った実験、慢性痛の比較試験では、測っているものが違います。各研究の対象、比べた方法、安全性の報告を読みます。',
  },
  'science-of-kampo-network-pharmacology': {
    lectureId: 'lecture-treatment-1', caseId: 'fatigue-reasoning',
    focus: '生薬の働きの予測、漢方製剤を使った試験の結果、添付文書に載る注意点を読み分けます。',
    limitation: '成分の働きを予測するモデルだけでは、その製剤に効果があるか、個人に適した処方かは判断できません。',
    summary: '漢方の「証」とは何かを押さえ、生薬の成分がどう働くかを予測した研究と、漢方製剤を患者に使った試験を読みます。甘草を例に、複数の薬で同じ生薬が重ならないか、どんな副作用に注意するかを添付文書で確認します。',
  },
  'east-west-integrative-unified-theory': {
    lectureId: 'lecture-diagnosis-10', caseId: 'mixed-temperature',
    focus: '「夕方に首が重い」という訴えから、観察したこと、考えた原因、あとで比べる項目を書き分ける。',
    limitation: '原因を説明できそうでも、診断の正確さや治療の効果を知るには、それぞれを確かめる研究が必要です。',
    summary: '「夕方に首が重い」という訴えを例に、本人の言葉、考えられる原因、次に確かめたいことを書き分けます。同じ所見を見た人の判断が一致するか、病気を見分けられるか、治療後に何が変わったかを確かめる方法も紹介します。',
  },
  'east-west-integrative-gerd-gastric': {
    lectureId: 'lecture-diagnosis-2', caseId: 'fatigue-reasoning',
    focus: '胸やけや胃痛を医療機関ではどう調べるか、東洋医学の胃気上逆・心下痞は何を表すかを読み分けます。',
    limitation: '伝統的な見立てでGERDの診断・標準治療を置き換えません。',
    summary: '胸やけ、酸っぱい液が上がる感じ、胃痛、胃もたれをどう伝えるか説明します。受診を急ぐ症状、標準治療で見る変化、鍼灸や漢方を併用する前に医療者と確認する点も掲載しています。',
  },
};
