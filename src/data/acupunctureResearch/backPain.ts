import type { AcupunctureResearchArticle } from "./types";

export const BACK_PAIN_RESEARCH: AcupunctureResearchArticle = {
  slug: "low-back-pain-sciatica",
  title: "慢性腰痛と坐骨神経痛に対する鍼の比較試験",
  description: "腰の痛みが続く人と、腰椎椎間板ヘルニアで脚まで痛む人を対象にした鍼の試験を読み比べます。参加した人、何と比べたか、どの時点で何を測ったかを順に見ます。",
  sections: [
    {
      id: "mechanical-low-back-pain",
      title: "慢性の機械的腰痛で、鍼と模擬処置を比べる",
      paragraphs: [
        "米国の試験では、坐骨神経痛などを除いた慢性腰痛の成人638人を解析しました。参加者に合わせて経穴を選ぶ鍼、経穴をあらかじめ決めた鍼、皮膚を刺さず爪楊枝で決められた経穴に触れる模擬処置、通常診療の4群を比較しました。",
        "8週後、腰痛で動作がどれだけ妨げられるかを尋ねる質問票の点数は、順に4.4点、4.5点、4.4点、2.1点下がりました。鍼の2群と模擬処置の群はいずれも通常診療の群より改善しました。鍼の2群と模擬処置の群の間に明確な差は見られませんでした。",
      ],
      sources: ["cherkin-2009"],
    },
    {
      id: "herniated-disk-sciatica",
      title: "ヘルニアに伴う坐骨神経痛で、脚の痛みと日常動作を測る",
      paragraphs: [
        "中国の6病院で、腰椎椎間板ヘルニアによる片脚の坐骨神経痛が3か月を超えて続く成人216人の結果を解析しました。鍼の比較に使った模擬鍼は、経穴から外れた場所に当て、大半は皮膚を刺さず、一部は刺す方法でした。",
        "どちらの平均差も試験で定めた目安を上回りましたが、推定の幅を示す95％信頼区間には、目安を下回る値も含まれました。",
        "52週後には、脚の痛みの差は10.8 mm、日常生活の支障の差は4.8点で、どちらも4週後より小さくなりました。試験では皮下出血や少量の出血などがあり、重篤な有害事象は報告されませんでした。",
      ],
      sources: ["tu-2024"],
    },
    {
      id: "usual-care-older-adults",
      title: "65歳以上の慢性腰痛で、通常診療に鍼を加える",
      paragraphs: [
        "米国の試験では、慢性腰痛のある65歳以上の800人を、通常診療のみ、通常診療に鍼を加える群、さらに維持のための鍼を追加する群に分けました。脚に広がる痛みなどの症状がある人も参加しました。",
        "6か月後、鍼を加えた2群を合わせると、腰痛による生活上の支障は通常診療のみの群より質問票で平均1.3点多く改善しました。通常診療に鍼を加えたときの差を調べた試験です。模擬鍼と比べたときの差は、上のように模擬処置を設けた試験で確かめます。",
      ],
      sources: ["debar-2025"],
    },
    {
      id: "how-to-read",
      title: "日常動作と痛みは、測ったものを確かめて読む",
      paragraphs: [
        "脚の痛みの16 mmは、痛みの強さを線の上で示した差です。生活上の支障の点数は、歩く、座る、物を持つなどがどれだけ妨げられたかを答えた結果です。試験を読み比べるときは、どの尺度を使ったかと、参加した人や評価した時点を確認します。",
        "WHOの2023年ガイドラインは、特定の疾患で説明できない慢性腰痛の成人について、鍼などをケアの一部として選べると条件付きで示しています。根拠の確実性は低いと評価しています。腰痛や脚の痛みで受診を急ぐ目安は、症状ガイドで確認できます。",
      ],
      sources: ["cherkin-2009", "tu-2024", "debar-2025", "who-2023"],
    },
  ],
  sources: [
    { id: "cherkin-2009", label: "Cherkinほか（2009年）", url: "https://doi.org/10.1001/archinternmed.2009.65", scope: "Archives of Internal Medicine。慢性腰痛で鍼、模擬処置、通常診療を比べた試験。" },
    { id: "tu-2024", label: "Tuほか（2024年）", url: "https://doi.org/10.1001/jamainternmed.2024.5463", scope: "JAMA Internal Medicine。椎間板ヘルニアによる慢性坐骨神経痛で鍼と模擬鍼を比べた試験。" },
    { id: "debar-2025", label: "DeBarほか（2025年）", url: "https://doi.org/10.1001/jamanetworkopen.2025.31348", scope: "JAMA Network Open。高齢者の慢性腰痛で、通常診療に鍼を加えた場合の試験。" },
    { id: "who-2023", label: "WHOの慢性一次性腰痛ガイドライン（2023年）", url: "https://www.ncbi.nlm.nih.gov/books/NBK599213/", scope: "推奨B.2。鍼を含む刺鍼療法の推奨と根拠の確実性。" },
  ],
  related: [
    { href: "/symptoms/lower-back-pain-sciatica#safety", label: "腰痛・脚のしびれの受診の目安" },
    { href: "/clinical/symptoms/back", label: "臨床演習の腰痛ガイド" },
    { href: "/tsubo/bl25#sciatica-herniated-disk", label: "大腸兪と坐骨神経痛の研究" },
    { href: "/learn/acupuncture#combinations", label: "鍼の試験で何と比べるか" },
  ],
  tags: ["慢性腰痛", "坐骨神経痛", "椎間板ヘルニア", "鍼", "模擬鍼", "無作為化試験", "通常診療"],
};
