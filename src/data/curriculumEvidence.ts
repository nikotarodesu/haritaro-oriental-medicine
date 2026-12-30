import type { ReferenceItem } from "@/types/references";

const checked = { bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-10-08" } as const;
const terminology: ReferenceItem = {
  id: "who-tcm-terminology-publisher-overview", type: "guideline",
  title: "WHO international standard terminologies on traditional Chinese medicine（掲載ページの概要）",
  source: "World Health Organization", year: 2022,
  url: "https://www.who.int/publications/i/item/9789240042322", ...checked,
  note: "WHOの紹介ページを参照しました。教育や医療記録で伝統医学の用語をそろえるための資料です。",
};
const acupuncture: ReferenceItem = {
  id: "nccih-acupuncture-effectiveness-safety", type: "guideline",
  title: "Acupuncture: Effectiveness and Safety", source: "National Center for Complementary and Integrative Health, NIH",
  url: "https://www.nccih.nih.gov/health/acupuncture-effectiveness-and-safety", ...checked,
  note: "どの症状と比較条件で研究が行われたか、鍼を受けるときに何に注意するかを参照しました。",
};
const sharedDecision: ReferenceItem = {
  id: "nice-ng197-shared-decision", type: "guideline", title: "Shared decision making：Recommendations（NG197）",
  source: "National Institute for Health and Care Excellence", year: 2021,
  url: "https://www.nice.org.uk/guidance/ng197/chapter/Recommendations", ...checked,
  note: "本人の希望を聞き、選択肢の利点と不利益を一緒に確かめる方法を、英国の指針の1.2.7〜1.2.11から参照しました。",
};
const soap: ReferenceItem = {
  id: "maryland-acupuncture-soap-documentation", type: "guideline", title: "Professional Documentation Standard（SOAP Notes）",
  source: "Maryland Department of Health, Board of Acupuncture",
  url: "https://health.maryland.gov/bacc/Pages/Professional-Documentation-(SOAP-Notes).aspx", ...checked, sourceCheckedAt: "2026-10-09",
  note: "米国メリーランド州の資料から、SOAPの4区分と、記録を関係者の連携に役立てる方法を参照しました。",
};
const emergencies: ReferenceItem = {
  id: "medlineplus-recognizing-emergencies", type: "guideline", title: "Recognizing medical emergencies",
  source: "MedlinePlus, U.S. National Library of Medicine", year: 2025,
  url: "https://medlineplus.gov/ency/article/001927.htm", ...checked,
  note: "急な呼吸の異常や意識の変化などを見逃さないための米国の案内です。日本での連絡先は、当サイトの「受診の目安」をご覧ください。",
};

const sharedDecisionLectures = new Set(["lecture-treatment-1", "lecture-treatment-4", "lecture-treatment-10", "lecture-treatment-11", "lecture-treatment-12", "lecture-practice-4", "lecture-practice-6", "lecture-practice-7", "lecture-practice-8", "lecture-practice-9", "lecture-practice-10", "lecture-practice-11", "lecture-practice-12"]);
const soapLectures = new Set(["lecture-diagnosis-1", "lecture-diagnosis-2", "lecture-diagnosis-3", "lecture-diagnosis-10", "lecture-diagnosis-11", "lecture-practice-1", "lecture-practice-2", "lecture-practice-3", "lecture-practice-8", "lecture-practice-12"]);
const safetyLectures = new Set(["lecture-diagnosis-1", "lecture-diagnosis-7", "lecture-treatment-1", "lecture-treatment-9", "lecture-treatment-12", "lecture-practice-1", "lecture-practice-8", "lecture-practice-12"]);

/** Preserve declared sources; fill the previously empty sections with clearly scoped background material. */
export function getCurriculumReferences(id: string, seriesId: string, declared?: (string | ReferenceItem)[]): (string | ReferenceItem)[] {
  const references = [...(declared ?? [])].map(ref => {
    if (typeof ref === "string") return ref;
    if (ref.id === "book-kiketsusui-standard") {
      return { id: ref.id, type: "book" as const, title: ref.title, source: "旧教材に挙がっている書名", bibliographyStatus: "unverified" as const, claimsStatus: "needs-review" as const,
        note: "旧教材に挙がっている書名です。著者や版を特定できないため、この講義の説明の出典には用いていません。" };
    }
    if (ref.id === "classic-reisu-30-jueqi") {
      return { ...ref, bibliographyStatus: "unverified" as const, claimsStatus: "needs-review" as const,
        note: "気や血について古典を読む際の手がかりとして、旧教材に挙がっていた篇名を示しています。この講義で引用した原文や現代医学の説明の出典には用いていません。" };
    }
    return ref;
  });
  if (id === "lecture-intro-2") references.push(
    { id: "intro-four-examinations-who-2007", type: "book", title: "WHO International Standard Terminologies on Traditional Medicine in the Western Pacific Region",
      source: "WHO Regional Office for the Western Pacific", year: 2007, isbn: "9789290612487", url: "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=90", ...checked, sourceCheckedAt: "2026-12-29",
      note: "公式PDF検索索引 p.80（PDF90ページ、2.0.14）で望診・聞診（聴覚と嗅覚）・問診・切診の分類を確認しました。伝統医学の用語集で、診断の精度や治療効果を示す資料ではありません。PDF全文は未取得です。" },
    { id: "intro-shared-decision-nice-ng197", type: "guideline", title: "Shared decision making（NG197）", source: "NICE", year: 2021,
      url: "https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=11", ...checked, sourceCheckedAt: "2026-12-29",
      note: "英国NICE公式PDF検索索引 pp.11–12（1.2.9–10、1.2.14–17）で本人の希望、選択肢の利点・不利益、治療を追加しない選択、見直す時期と記録を確認しました。日本の法定基準や特定の施術効果を示す資料ではありません。PDF全文は未取得です。" }
  );
  if (id === "lecture-practice-8") {
    for (const source of [soap, { ...sharedDecision, url: "https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=11", sourceCheckedAt: "2026-12-27", note: "英国NICE NG197公式PDF索引 pp. 11–12（1.2.11、1.2.14–19）とp.17用語説明で、本人の言葉による理解確認、再説明、本人の価値観と合意・見直し時期・連絡先の記録、控えの共有を確認しました。日本の法定記録項目ではありません。PDF全文は未取得です。" }]) {
      if (!references.some(ref => typeof ref !== "string" && ref.id === source.id)) references.push(source);
    }
  }
  if (id === "lecture-pathomechanism-1" && !references.some(ref => typeof ref !== "string" && ref.id === terminology.id)) {
    references.push({ ...terminology, sourceCheckedAt: "2026-10-09" }, { id: "who-tcm-terminology-pathogenesis", type: "guideline", title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022, url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=43", ...checked, sourceCheckedAt: "2026-12-26", note: "公式PDF検索索引 p. 31（PDF43ページ）、用語番号364で病機の定義を確認しました。用語の標準化資料であり、個別の原因や治療効果の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-meridians-1" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-meridian-points")) {
    references.push({ id: "who-tcm-terminology-meridian-points", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=409", ...checked, sourceCheckedAt: "2026-12-24",
      note: "本文 pp. 397–398, 400–401, 404–405（PDF409–410、412–413、416–417ページ、用語番号2908・2909・2926・2935・2964–2967・2976）で経絡・経脈・奇経八脈・絡脈・腧穴と経穴・奇穴・阿是穴・絡穴の区別を照合しました。伝統医学の用語の標準化資料であり、解剖学的実在や治療効果の証明ではありません。" });
  }
  if (id === "lecture-meridians-2" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-twelve-meridians")) {
    references.push({ id: "who-tcm-terminology-twelve-meridians", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=410", ...checked, sourceCheckedAt: "2026-12-29",
      note: "公式PDF検索索引 pp. 398–400・404（PDF410–412・416ページ、用語番号2909–2928・2965）で十二経脈の名称と四群、奇経八脈の任脈・督脈、十四経脈を照合しました。伝統医学の用語の標準化資料であり、解剖学的実在や治療効果の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-meridians-3" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-point-classification")) {
    references.push({ id: "who-tcm-terminology-point-classification", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=416", ...checked, sourceCheckedAt: "2026-12-29",
      note: "WHO原著PDFの転載 pp. 404–405・407（PDF416–417・419ページ、用語番号2968–2975・2997–2999）で五輸穴・原穴と解剖学的目印・骨度法・指寸法の区別を確認しました。伝統医学の用語の標準化資料であり、施術の適応や効果の証明ではありません。" });
  }
  if (id === "lecture-meridians-4") {
    for (const ref of [
      { id: "who-tcm-terminology-meridian-patterns", type: "guideline" as const, title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
        url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=184", ...checked, sourceCheckedAt: "2026-12-29",
        note: "公式PDF検索索引 p. 172（PDF184ページ、用語番号1360–1365）で十二正経の証と複数の所見を含む分類を確認しました。用語の標準化資料であり、診断精度や解剖学的実在、治療効果の証明ではありません。PDF全文は未取得です。" },
      { id: "who-acupuncture-training-meridian-context", type: "guideline" as const, title: "WHO benchmarks for training in acupuncture", source: "World Health Organization", year: 2021,
        url: "https://iris.who.int/bitstream/handle/10665/341723/9789240017962-eng.pdf#page=19", ...checked, sourceCheckedAt: "2026-12-29",
        note: "公式PDF検索索引 p. 5（PDF17ページ、3.1–3.2）、p. 7（PDF19ページ、4.1.1–4.1.2）で経穴・経脈だけでなく診察所見の収集、情報の統合、限界と紹介を含む研修範囲を確認しました。個別の診断や施術を推奨する資料ではありません。PDF全文は未取得です。" },
    ]) {
      if (!references.some(existing => typeof existing !== "string" && existing.id === ref.id)) references.push(ref);
    }
  }
  if (["lecture-pathomechanism-2", "lecture-pathomechanism-7", "lecture-pathomechanism-8"].includes(id) && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-six-excesses")) {
    references.push({ id: "who-tcm-terminology-six-excesses", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=36", ...checked, sourceCheckedAt: "2026-12-24",
      note: "公式PDF検索索引 p. 24（PDF36ページ）、用語番号281・284–285で六淫、七情、七情内傷の区別を確認しました。用語の標準化資料であり、現代医学的な診断や因果関係の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-pathomechanism-8" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-diet-work-rest")) {
    references.push({ id: "who-tcm-terminology-diet-work-rest", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=40", ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引 pp. 24, 28（PDF36, 40ページ）、用語番号287・288・330–338を照合。飲食失宜と不節・不潔・偏嗜の区別、労逸失度と過労・活動不足の分類を確認しました。用語の標準化資料であり、個別の原因・治療効果の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-pathomechanism-7" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-external-patterns")) {
    references.push({ id: "who-tcm-terminology-external-patterns", type: "guideline",
      title: "WHO international standard terminologies on traditional medicine in the Western Pacific Region", source: "World Health Organization, Western Pacific Region", year: 2007,
      url: "https://iris.who.int/bitstream/handle/10665/206952/9789290612487_eng.pdf#page=163", ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引 pp. 153, 156（PDF163, 166ページ）、2.11.1・2.12.1を照合し、六経弁証と衛気営血弁証の適用範囲の違いを確認しました。用語の標準化資料であり、実際の病の固定的な進行や現代医学的な診断精度を示すものではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-pathomechanism-6" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-deficiency-excess")) {
    references.push({ id: "who-tcm-terminology-deficiency-excess", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=108", ...checked, sourceCheckedAt: "2026-12-25",
      note: "公式PDF検索索引 p. 96（PDF108ページ）、用語番号944で虚実と正気・邪気の関係を確認しました。現代医学的な診断・治療効果の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-pathomechanism-6" && !references.some(ref => typeof ref !== "string" && ref.id === "who-tcm-terminology-thermo-pathology")) {
    references.push({ id: "who-tcm-terminology-thermo-pathology", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine", source: "World Health Organization", year: 2022,
      url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=46", ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引 p. 34（PDF46ページ）、用語番号396・398・400・401を照合。陰陽の偏盛・不足に関連づける寒熱分類の標準用語であり、体感からの診断や治療効果の証明ではありません。PDF全文は未取得です。" });
  }
  if (id === "lecture-diagnosis-12") {
    for (const ref of [
      { id: "fdma-emergency-adult-2025", type: "guideline" as const, title: "救急車を上手に使いましょう（令和7年12月版）", source: "総務省消防庁", year: 2025, url: "https://www.fdma.go.jp/publication/portal/items/portal002_japanese121.pdf#page=4", ...checked, sourceCheckedAt: "2026-12-29",
        note: "成人向け救急徴候（p.3／PDF4ページ）と119通報時の情報（p.1／PDF2ページ）を確認しました。個別の緊急度や病名を判定する出典ではありません。" },
      { id: "nccih-medication-supplement-disclosure", type: "guideline" as const, title: "Talk With Your Health Care Providers", source: "National Center for Complementary and Integrative Health, NIH", url: "https://www.nccih.nih.gov/health/know-science/how-medications-and-supplements-can-interact/talk-with-your-health-care-providers", ...checked, sourceCheckedAt: "2026-12-29",
        note: "服用中の薬・サプリの一覧、使用頻度と量、容器の持参を医療者との相談に役立てる案内です。架空例の特定製品の因果判定ではありません。" },
    ]) if (!references.some(existing => typeof existing !== "string" && existing.id === ref.id)) references.push(ref);
  }
  if (references.length > 0) return references;
  if (seriesId === "diagnosis") references.push(terminology);
  if (seriesId === "treatment") references.push(terminology, acupuncture);
  if (seriesId === "practice") references.push(acupuncture);
  if (soapLectures.has(id)) references.push(id === "lecture-diagnosis-11" ? { ...soap, sourceCheckedAt: "2026-12-29",
    note: "米国メリーランド州鍼灸委員会の公式案内 Formatting Tips（S/O/A/P）を確認しました。情報の出所、確認した所見、根拠に基づく評価、追加確認・連携・再評価の計画を区別する記録方法の参照です。日本の法定記録項目や個別の診断・施術の根拠ではありません。" } : soap);
  if (sharedDecisionLectures.has(id)) references.push(id === "lecture-treatment-10" ? { ...sharedDecision,
    url: "https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making-pdf-66142087186885#page=11",
    sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引 pp. 11–12、1.2.9〜1.2.17。何を重視するか、変更しない選択、利点と負担、見直す時期と早期再相談、本人の希望の記録を確認。共同意思決定の原則であり、特定の生活調整の効果を示す資料ではありません。PDF全文は未取得です。",
  } : (id === "lecture-practice-6" || id === "lecture-practice-10" || id === "lecture-practice-11") ? { ...sharedDecision,
    url: "https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=12",
    sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引 pp. 11–12、1.2.14〜1.2.19で本人と見直す時期を決め、早期の見直し・選択の変更・相談先・本人の希望の記録を確認しました。英国の共同意思決定の指針で、特定の通院間隔や施術効果を示す資料ではありません。PDF全文は未取得です。",
  } : sharedDecision);
  if (id === "lecture-practice-10" || id === "lecture-practice-11") references.push({
    id: "nice-cg150-headache-change", type: "guideline", title: "Headaches in over 12s（CG150）：assessment and reassessment", source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/evidence/full-guideline-pdf-188258224#page=43", ...checked, sourceCheckedAt: "2026-12-27", note: "公式全文PDF検索索引 p.43（1.1.1）およびp.46（1.3.2）で、頭痛の特徴の大きな変化や新たな神経症状があれば評価と精査・紹介を検討することを確認。英国の指針で、架空例の診断や施術効果の根拠ではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-9") references.push(
    { id: "nice-cg150-headache-diary", type: "guideline", title: "Headaches in over 12s（CG150）：headache diary", source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/resources/headaches-pdf-243935625157#page=4", ...checked, sourceCheckedAt: "2026-12-27", note: "公式患者向け資料PDF検索索引 p.4およびCG150公式全文PDF検索索引 p.43（1.1.3–1.1.4）で、頭痛の頻度・持続・強さ、伴う症状、薬などの記録を確認。頭痛日記は診断・経過把握の補助で、架空例の1週間で施術効果を判定する基準ではありません。PDF全文は未取得です。" },
    { id: "mhlw-urgent-headache", type: "guideline", title: "こんな時は迷わず119へ", source: "厚生労働省", url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html", ...checked, sourceCheckedAt: "2026-12-27", note: "公式ページのおとな欄で、突然の激しい頭痛、言語の異常、片側の手足の脱力などで救急車を要請する目安を確認。施術効果の根拠ではなく、日本での緊急相談時の安全案内です。" }
  );
  if (id === "lecture-practice-10" || id === "lecture-practice-11") references.push({ id: "mhlw-urgent-headache", type: "guideline", title: "こんな時は迷わず119へ", source: "厚生労働省", url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html", ...checked, sourceCheckedAt: "2026-12-27", note: "公式ページのおとな欄で激しい頭痛の突然の出現、言語の異常、片側の手足の脱力などで救急車を要請する目安を確認しました。" });
  if (id === "lecture-treatment-11") references.push(
    { id: "immpact-chronic-pain-outcomes", type: "paper", title: "Core outcome domains for chronic pain clinical trials: IMMPACT recommendations", source: "Pain", year: 2003, url: "https://pubmed.ncbi.nlm.nih.gov/14659516/", ...checked, sourceCheckedAt: "2026-12-27", note: "原著抄録で、痛み・機能・心理面・本人の改善や満足・有害事象・継続状況の評価領域を確認。臨床試験の推奨であり、個別施術の効果判定基準ではありません。" },
    { id: "nice-chronic-pain-reassessment", type: "guideline", title: "Chronic pain in over 16s（NG193）：reassessment", source: "NICE", year: 2021, url: "https://www.nice.org.uk/guidance/ng193/resources/chronic-pain-primary-and-secondary-in-over-16s-assessment-of-all-chronic-pain-and-management-of-chronic-primary-pain-pdf-66142080468421#page=9", ...checked, sourceCheckedAt: "2026-12-27", note: "公式PDF検索索引 pp.9–10、1.1.22–1.1.23で症状変化時の再評価、計画見直し、新症状の検討を確認。対象は16歳以上の慢性疼痛です。PDF全文は未取得です。" }
  );
  if (id === "lecture-treatment-12") references.push({
    id: "nice-cg150-headache-medication-diary", type: "guideline", title: "Headaches in over 12s: diagnosis and management (CG150)",
    source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引で1.1.4（診断を補助する頭痛日誌）、1.2.7（薬剤の種類、使用日数・期間と頭痛出現・悪化）、1.3.1（経過記録）を確認。英国の指針で、この架空例の診断・薬の変更を指示するものではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-2") references.push({
    id: "nice-cg150-headache-diary-items", type: "guideline", title: "Headaches in over 12s: diagnosis and management (CG150)",
    source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/resources/headaches-in-over-12s-diagnosis-and-management-pdf-35109624582853#page=7", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引 p.7、1.1.3–1.1.4で診断を補助する頭痛日誌を用いる場合の期間と記録項目を確認。受診を遅らせる指示ではなく、架空症例の診断にも用いません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-3") references.push({
    id: "nice-cg150-headache-reassessment", type: "guideline", title: "Headaches in over 12s: diagnosis and management (CG150)",
    source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引 p.6 の1.1.1、詳細版 p.46 の1.3.2で頭痛の特徴の大きな変化などと既診断後の検査・紹介の再検討を照合。英国の指針であり、架空例の診断や全徴候の緊急度を確定するものではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-4") references.push({
    id: "nice-cg150-menstrual-headache-diary", type: "guideline", title: "Headaches in over 12s: diagnosis and management (CG150)",
    source: "NICE", year: 2012, url: "https://www.nice.org.uk/guidance/cg150/resources/headaches-in-over-12s-diagnosis-and-management-pdf-35109624582853#page=10", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引 p.10、1.2.5–1.2.6で月経開始前後の時間関係、連続周期での反復と頭痛日誌を確認。英国の医療指針であり、この架空例の診断・治療決定や相談の延期を指示する資料ではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-7") references.push({
    id: "jsam-acupuncture-safety-2025-pneumothorax", type: "guideline", title: "鍼灸安全対策ガイドライン2025年版（改訂第2版）：気胸",
    source: "公益社団法人 全日本鍼灸学会 臨床情報部 安全性委員会", year: 2025, url: "https://safety.jsam.jp/img/file1.pdf#page=44", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引（PDF44ページ）の気胸の項で、胸郭周囲の刺鍼と局所解剖・体格への注意を確認。特定の経穴や個別の安全深度を保証する資料ではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-practice-5") references.push({
    id: "tongue-coating-thickness-agreement-2012", type: "paper", title: "Development of differential criteria on tongue coating thickness in tongue diagnosis",
    source: "Complementary Therapies in Medicine", year: 2012, url: "https://pubmed.ncbi.nlm.nih.gov/22863646/", ...checked, sourceCheckedAt: "2026-12-27",
    note: "PubMed登録原著抄録の検索索引を確認。舌写真50枚、60名から一致率80%以上の24名を選び、評価者間一致κ=0.56。舌苔の厚さ評価の研究で、証や病名の診断精度の証明ではありません。全文未取得。",
  });
  if (safetyLectures.has(id)) references.push(emergencies);
  if (id === "lecture-practice-12") references.push({
    id: "nice-cg95-recent-chest-pain", type: "guideline", title: "Recent-onset chest pain of suspected cardiac origin（CG95）", source: "National Institute for Health and Care Excellence", year: 2016,
    url: "https://www.nice.org.uk/guidance/cg95/resources/recentonset-chest-pain-of-suspected-cardiac-origin-assessment-and-diagnosis-pdf-975751034821#page=8", ...checked, sourceCheckedAt: "2026-12-28",
    note: "公式指針1.2.1.1、1.2.1.3、1.2.1.7〜11（PDF 8〜9ページの検索索引）で、現在の胸部症状と最後に出た時刻を確認し、治まっていても緊急性に応じて医療評価につなぐ考え方を参照しました。英国の医療指針であり、日本の鍼灸院で急性冠症候群の診断を行うための基準ではありません。",
  });
  if (id === "lecture-practice-1") references.push({
    id: "fdma-headache-neurological-emergency", type: "guideline", title: "救急車利用ガイド（成人向け）",
    source: "総務省消防庁", url: "https://www.fdma.go.jp/publication/portal/items/portal001_pamphiet_english.pdf#page=4", ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式PDF検索索引の成人向けページで、突然の激しい頭痛、言語障害、片側の手足の脱力などは救急車が必要な症状の例であることを確認。診断基準ではありません。PDF全文は未取得です。",
  });
  if (id === "lecture-diagnosis-1") references.push({
    id: "diagnosis-four-examinations-who-2010", type: "guideline",
    title: "Benchmarks for Training in Traditional Chinese Medicine", source: "World Health Organization",
    year: 2010, isbn: "9789241599634",
    url: "https://iris.who.int/bitstream/handle/10665/44353/9789241599634_eng.pdf#page=22",
    bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-24",
    note: "公式PDFの検索索引、p.9（PDF22ページ）、2.3.1で四診（望診・聞診・問診・切診）と弁証を別の教育項目として確認。診療技能や診断精度・治療効果の証明ではありません。PDF全文は取得できていません。",
  });
  if (id === "lecture-diagnosis-1") references.push({
    id: "who-tcm-2022-pattern-identification", type: "guideline",
    title: "WHO international standard terminologies on traditional Chinese medicine：証・弁証",
    source: "World Health Organization", year: 2022, isbn: "9789240042322",
    url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=61",
    bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-25",
    note: "WHO公式PDFの検索索引 p.49–50（PDF61–62ページ）の番号548・550・553を確認。証をある時点の病態の要約、弁証を診察情報の総合的な分析とする伝統用語の参照です。PDF全文は取得できていません。診断精度や治療効果の根拠ではありません。",
  });
  if (id === "lecture-diagnosis-1") references.push({
    id: "diagnosis-emergency-japan-mhlw", type: "guideline",
    title: "こんな時は迷わず119へ（おとな）", source: "厚生労働省",
    url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html",
    ...checked, sourceCheckedAt: "2026-12-26",
    note: "成人の救急要請の目安に、激しい頭痛が突然始まる場合、片側の腕・脚の急な脱力が挙げられています。弁証の途中でも救急対応を遅らせないための参照です。",
  });
  if (id === "lecture-diagnosis-2") references.push(
    {
      id: "diagnosis-safety-japan-mhlw", type: "guideline",
      title: "こんな時は迷わず119へ（おとな・通報の手順）", source: "厚生労働省",
      url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html", ...checked, sourceCheckedAt: "2026-12-26",
      note: "成人の腹部症状を含む救急要請の目安と、救急・場所・症状を伝える通報手順を確認しました。救急対応を遅らせないための参照です。",
    },
    {
      id: "nice-ng127-cauda-equina-referral", type: "guideline", title: "Suspected neurological conditions: recognition and referral（NG127）",
      source: "National Institute for Health and Care Excellence", year: 2019,
      url: "https://www.nice.org.uk/guidance/ng127/chapter/recommendations-for-adults-aged-over-16",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式検索索引の1.7.3を確認。脚に広がる強い腰痛と、新たな排尿・排便・性機能障害または会陰部の感覚異常がある成人を直ちに評価へつなぐ英国の基準です。診断確定や手術時期の基準ではありません。",
    },
    {
      id: "nice-ng156-aaa-assessment", type: "guideline", title: "Abdominal aortic aneurysm: diagnosis and management（NG156）",
      source: "National Institute for Health and Care Excellence", year: 2020,
      url: "https://www.nice.org.uk/guidance/ng156/resources/abdominal-aortic-aneurysm-diagnosis-and-management-pdf-66141843642565#page=9",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引の1.1.6–1.1.9を確認。疑いの場合の超音波評価、新たな腹・背部痛や意識消失などの緊急評価に関する英国の指針です。鍼灸手技の根拠ではありません。PDF全文は未取得です。",
    },
  );
  if (id === "lecture-diagnosis-3") references.push(
    {
      id: "va-pain-scale-self-assessment", type: "guideline", title: "Measuring Your Pain",
      source: "U.S. Department of Veterans Affairs, Veterans Health Library",
      url: "https://www.veteranshealthlibrary.va.gov/DiseasesConditions/ChronicPain/142%2C84775_VA",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "0から10の痛みの強さの自己評価と、本人の変化を追う用途を確認しました。他者との比較や診断・緊急性の判定尺度ではありません。",
    },
    {
      id: "nice-ng193-person-centred-pain-assessment", type: "guideline", title: "Chronic pain in over 16s: assessment of all chronic pain（NG193）",
      source: "National Institute for Health and Care Excellence", year: 2021,
      url: "https://www.nice.org.uk/guidance/ng193/resources/chronic-pain-primary-and-secondary-in-over-16s-assessment-of-all-chronic-pain-and-management-of-chronic-primary-pain-pdf-66142080468421#page=7",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "本文1.1.1・1.1.8–1.1.11・1.1.17で本人を中心にした慢性痛の評価、生活への影響・本人の希望を尋ねる点を確認しました。個別施術の有効性の根拠ではありません。",
    },
  );
  if (id === "lecture-diagnosis-4") references.push(
    {
      id: "nice-cg138-patient-communication", type: "guideline", title: "Patient experience in adult NHS services（CG138）",
      source: "National Institute for Health and Care Excellence", year: 2012,
      url: "https://www.nice.org.uk/guidance/cg138/evidence/patient-experience-in-adult-nhs-services-full-guideline-185142637#page=30",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDFのp.29（PDF30ページ）、推奨45–47で平易な言葉、開かれた質問、相談終了時の要約と理解の確認を参照。英国の一般的な医療コミュニケーションの指針で、東洋医学的診断精度の根拠ではありません。",
    },
    {
      id: "mhlw-medicine-record-safety", type: "guideline", title: "薬の正しい使い方：飲み合わせ・お薬手帳",
      source: "厚生労働省",
      url: "https://www.mhlw.go.jp/file/06-Seisakujouhou-11120000-Iyakushokuhinkyoku/0000056492.pdf#page=5",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "PDF5ページで使用薬・サプリメント、薬によるアレルギー経験、服用後の体調変化、市販薬のお薬手帳への記録を確認しました。個別の服薬変更や薬による症状の因果を判断する資料ではありません。",
    },
  );
  if (id === "lecture-diagnosis-5") references.push({
    id: "diagnosis-observation-emergency-mhlw", type: "guideline",
    title: "こんな時は迷わず119へ（おとな）", source: "厚生労働省",
    url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html", ...checked, sourceCheckedAt: "2026-12-26",
    note: "成人の胸や背中の症状に急な息切れや呼吸困難が含まれることを確認しました。救急対応を遅らせないための参照であり、聞診の診断精度を示す資料ではありません。",
  });
  if (id === "lecture-diagnosis-6") references.push({
    id: "diagnosis-palpation-emergency-mhlw", type: "guideline",
    title: "こんな時は迷わず119へ（おとな）", source: "厚生労働省",
    url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html", ...checked, sourceCheckedAt: "2026-12-26",
    note: "成人のおなかの症状で、急に生じた激しい腹痛と持続する激しい腹痛が救急要請の対象であることを確認しました。腹診による病名判断の根拠ではありません。",
  });
  if (id === "lecture-diagnosis-7") references.push({
    id: "diagnosis-exterior-interior-who-2022", type: "guideline",
    title: "WHO international standard terminologies on traditional Chinese medicine：表証・裏証", source: "World Health Organization",
    year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=116",
    bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-24",
    note: "公式PDF検索索引 p.104（PDF116ページ）、#996–997の表証・裏証の定義を確認。現代医学的診断・治療効果の証明ではありません。全文未取得。",
  });
  if (id === "lecture-diagnosis-7") references.push(
    {
      id: "diagnosis-deficiency-excess-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：虚実", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=108",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-25",
      note: "公式PDF検索索引 p.96（PDF108ページ）、番号944・945の虚実と虚実弁証の定義を確認。伝統用語の参照で、現代医学的診断・治療効果の証明ではありません。全文未取得。",
    },
    {
      id: "diagnosis-mixed-cold-heat-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：寒熱錯雑証", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=117",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-25",
      note: "公式PDF検索索引 p.105（PDF117ページ）、番号999の寒熱錯雑証を確認。同じ病態の段階で寒証と熱証が併存するという伝統用語の参照です。現代医学的診断・治療効果の証明ではなく、全文未取得。",
    },
  );
  if (id === "lecture-diagnosis-8") references.push({
    id: "diagnosis-qi-blood-who-2022", type: "guideline",
    title: "WHO international standard terminologies on traditional Chinese medicine：気・血の病態用語", source: "World Health Organization",
    year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=49",
    ...checked, sourceCheckedAt: "2026-12-26",
    note: "公式PDF検索索引 p.37（PDF49ページ）、#423・424・427・428と p.124（PDF136ページ）、#1105〜1108の用語を確認。伝統的な用語の参照であり、現代医学的診断精度や治療効果の証明ではありません。全文未取得。",
  });
  if (id === "lecture-diagnosis-9") references.push(
    {
      id: "diagnosis-headache-location-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：頭痛の伝統分類", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=85",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引 p.73–74（PDF85–86ページ）、#770〜775の用語を確認。伝統分類の参照であり、医学的な原因・診断精度や治療効果の証明ではありません。全文未取得。",
    },
    {
      id: "nice-cg150-headache-features", type: "guideline",
      title: "Headaches in over 12s: diagnosis and management (CG150), Table 1", source: "NICE",
      year: 2026, url: "https://www.nice.org.uk/guidance/cg150/resources/headaches-in-over-12s-diagnosis-and-management-pdf-35109624582853#page=8",
      ...checked, sourceCheckedAt: "2026-12-26",
      note: "公式PDF検索索引 p.8・表1の痛む場所、性状、持続時間、随伴症状の比較を確認。英国の診療指針であり、経絡分類や鍼灸の効果の根拠ではありません。",
    },
  );
  if (id === "lecture-diagnosis-10") references.push(
    {
      id: "diagnosis-tongue-observation-lo-2012", type: "paper",
      title: "The Study on the Agreement between Automatic Tongue Diagnosis System and Traditional Chinese Medicine Practitioners",
      authors: "Lo LC, Chen YF, Chen WJ, Cheng TL, Chiang JY", source: "Evidence-Based Complementary and Alternative Medicine", year: 2012, doi: "10.1155/2012/505063",
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3424603/", ...checked, sourceCheckedAt: "2026-12-27",
      note: "原著の方法2.4・考察・図5〜9の説明を確認。20人の舌を1時間隔で撮影し、画像の観察条件による違いと判定の一致を検討した研究です。証や疾患の診断精度、治療効果を証明する研究ではありません。",
    },
    {
      id: "diagnosis-availability-tversky-kahneman-1973", type: "paper",
      title: "Availability: A heuristic for judging frequency and probability", authors: "Tversky A, Kahneman D",
      source: "Cognitive Psychology", year: 1973, doi: "10.1016/0010-0285(73)90033-9",
      url: "https://doi.org/10.1016/0010-0285(73)90033-9", ...checked, sourceCheckedAt: "2026-12-27",
      note: "出版社の抄録で、想起しやすさを使った頻度・確率の判断という定義を確認。臨床での診断精度や学習効果を検証した出典ではありません。全文は未確認。",
    },
  );
  if (id === "lecture-treatment-1") references.push(
    {
      id: "treatment-activity-participation-who-icf", type: "guideline", title: "International Classification of Functioning, Disability and Health (ICF)", source: "World Health Organization", year: 2001, isbn: "9241545429",
      url: "https://iris.who.int/bitstream/handle/10665/42407/9241545429-eng.pdf#page=18", ...checked, sourceCheckedAt: "2026-12-27",
      note: "原著pp. 10, 14–16（PDF18, 22–24ページ）で活動・参加、生活環境と両者の重なりを確認。本講の三層は学習用の整理であり、ICFの正式分類や治療効果を示すものではありません。",
    },
    {
      id: "treatment-shared-decisions-nice-ng197", type: "guideline", title: "Shared decision making (NG197)", source: "National Institute for Health and Care Excellence", year: 2021,
      url: "https://www.nice.org.uk/guidance/ng197/resources/shared-decision-making.pdf-66142087186885#page=11", ...checked, sourceCheckedAt: "2026-12-27",
      note: "公式PDF検索索引p.11、1.2.9–1.2.14で本人の目標、選択肢の利点・不利益、治療を追加しない選択、見直す時期を確認。英国の指針であり、鍼灸の適応や効果を証明するものではありません。PDF全文は未確認。",
    },
  );
  if (id === "lecture-treatment-2") references.push({
    id: "treatment-pattern-differentiation-who-2022", type: "guideline",
    title: "WHO international standard terminologies on traditional Chinese medicine：弁証論治", source: "World Health Organization",
    year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=62",
    bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-24",
    note: "公式PDF検索索引 p.50（PDF62ページ）、#552の弁証論治の定義が、四診による所見収集・弁証とそれに対応する治療方法を区別して説明していることを確認。本教材の6段階分類や治療効果を検証した資料ではありません。全文未取得。",
  });
  if (id === "lecture-treatment-2") references.push(
    {
      id: "treatment-planning-records-who-2020", type: "guideline",
      title: "WHO benchmarks for the practice of acupuncture：施術録", source: "World Health Organization",
      year: 2020, isbn: "9789240016880", url: "https://iris.who.int/bitstream/handle/10665/340838/9789240016880-eng.pdf?sequence=1#page=16",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-27",
      note: "公式PDF検索索引 p.4（PDF16ページ）2.3.1で弁証・治則、施術処方・同意、実施内容・反応、転帰・偶発事象、追跡の記録項目を確認。六階層モデルの検証や臨床効果の証明ではありません。全文は未取得。",
    },
    {
      id: "treatment-gas-causes-niddk", type: "guideline",
      title: "Symptoms & Causes of Gas in the Digestive Tract", source: "NIDDK",
      url: "https://www.niddk.nih.gov/health-information/digestive-diseases/gas-digestive-tract/symptoms-causes",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-27",
      note: "公式ページの医師に相談する目安とガス症状の原因を確認。急な変化、腹痛・便通の変化・体重減少、日常の困りごとがある場合の相談に関する一般情報で、架空例の原因や証を診断する資料ではありません。",
    },
  );
  if (id === "lecture-treatment-3") references.push(
    {
      id: "treatment-regular-reverse-suwen-74", type: "classic",
      title: "『黄帝内経 素問』至真要大論篇 第74", source: "中国哲学書電子化計画（原文）",
      url: "https://ctext.org/huangdi-neijing/zhi-zhen-yao-da-lun/zh",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-27",
      note: "正治と反治の区別、および熱因寒用・寒因熱用という原文表記を確認。現代用語と逐語的に同じではなく、施術の適応・効果を証明する資料でもありません。",
    },
    {
      id: "treatment-regular-reverse-twcmig", type: "guideline",
      title: "臺灣中醫實作指引：WHO傳統醫學國際標準術語（中醫）", source: "台湾国立中国医薬研究所（FHIR用語実装）",
      url: "https://build.fhir.org/ig/nricmig/Nricm_TWCMIG/CodeSystem-who-ictm-terminology.html",
      bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-27",
      note: "WHO用語を実装した公開コード表2264–2272の検索索引で、正治・反治、寒因寒用・熱因熱用の定義を確認。WHO原著PDFは未取得。薬物についての伝統的な定義を、身体を直接加温・冷却する指示や鍼灸の適応に読み替えません。",
    },
  );
  if (id === "lecture-treatment-4") references.push({
    id: "treatment-root-branch-who-2022", type: "guideline",
    title: "WHO international standard terminologies on traditional Chinese medicine：急則治標・緩則治本・標本兼治", source: "World Health Organization",
    year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=337",
    bibliographyStatus: "matched", claimsStatus: "source-checked", sourceCheckedAt: "2026-12-25",
    note: "同ISBNのWHO原著PDF再掲版でp.325（PDF337ページ）、WGM2番号2252–2254を照合。伝統的な治則の用語の参照で、現代医学的な緊急対応の代替や施術効果の根拠ではありません。",
  });
  if (id === "lecture-treatment-4") references.push({
    id: "treatment-priority-dehydration-niddk", type: "guideline",
    title: "Symptoms & Causes of Viral Gastroenteritis", source: "National Institute of Diabetes and Digestive and Kidney Diseases, NIH",
    url: "https://www.niddk.nih.gov/health-information/digestive-diseases/viral-gastroenteritis/symptoms-causes",
    ...checked, sourceCheckedAt: "2026-12-27",
    note: "公式ページの成人の受診目安（頻回の嘔吐、意識の変化、脱水の徴候、水分摂取困難）を参照。重い脱水は入院治療を要する場合があり、架空例の原因疾患を断定する資料ではありません。",
  });
  if (id === "lecture-treatment-5") references.push(
    {
      id: "treatment-qi-methods-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：理気・補気・固摂", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://iris.who.int/bitstream/handle/10665/352306/9789240042322-eng.pdf#page=349",
      ...checked, sourceCheckedAt: "2026-12-27",
      note: "同ISBNの原著PDF再掲版 pp.337, 344, 357–358（PDF349, 356, 369–370ページ）で用語番号2359, 2360, 2366, 2429, 2560, 2563を参照。p.140（PDF152ページ）では脾気虚にも食後の腹部膨満と疲れが含まれることを確認。伝統用語の参照であり、治療の適応や効果の証明ではありません。",
    },
    {
      id: "treatment-breathing-physiology-nhlbi", type: "guideline",
      title: "How the Lungs Work：What Breathing Does for the Body", source: "National Heart, Lung, and Blood Institute, NIH",
      url: "https://www.nhlbi.nih.gov/health/lungs/breathing-benefits", ...checked, sourceCheckedAt: "2026-12-27",
      note: "吸気時の横隔膜の収縮と下降、安静時の呼気に関連する筋弛緩を確認。伝統的な気の昇降と生理学的な呼吸機能の同一性を示す資料ではありません。",
    },
    {
      id: "treatment-breathing-balban-2023", type: "paper",
      title: "Brief structured respiration practices enhance mood and reduce physiological arousal", authors: "Yilmaz Balban M et al.", source: "Cell Reports Medicine", year: 2023,
      doi: "10.1016/j.xcrm.2022.100895", pmid: "36630953", url: "https://www.sciencedirect.com/science/article/pii/S2666379122004748",
      studyDesign: "遠隔ランダム化比較試験（28日間）", sampleSize: 108, ...checked, sourceCheckedAt: "2026-12-27",
      note: "原著Results、Figures 2–4およびSTAR Methodsを照合。割付は瞑想24、呼吸練習84（30・21・33）。日々の肯定的感情の変化、呼吸数で反復のため息呼吸群と瞑想群との差を確認。心拍・心拍変動、睡眠の群間差は有意でなく、気や疾患の治癒を評価した研究ではありません。",
    },
  );
  if (id === "lecture-treatment-6") references.push(
    {
      id: "treatment-blood-fluid-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：理血・補血・滋陰・化痰", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://www.who.int/publications/i/item/9789240042322",
      ...checked, sourceCheckedAt: "2026-12-27",
      note: "同ISBNの原著再掲版 pp.338, 345–346, 351（PDF350, 357–358, 363ページ）で2369, 2371, 2373, 2374, 2439, 2443, 2446, 2492を参照。伝統的な治法語の説明で、血流や造血、むくみへの治療効果の根拠ではありません。",
    },
    {
      id: "treatment-fluid-oedema-nhs", type: "guideline",
      title: "Swollen ankles, feet and legs (oedema)", source: "NHS",
      url: "https://www.nhs.uk/conditions/oedema/", ...checked, sourceCheckedAt: "2026-12-27",
      note: "原因不明の片脚の腫れ、急な強い腫れ・痛み、息苦しさや胸痛を伴う場合の受診目安を確認。日本での救急要請番号は119。",
    },
  );
  if (id === "lecture-treatment-7") references.push(
    {
      id: "treatment-zangfu-relations-who-2022", type: "guideline",
      title: "WHO international standard terminologies on traditional Chinese medicine：水火既済・培土生金・交通心腎", source: "World Health Organization",
      year: 2022, isbn: "9789240042322", url: "https://www.who.int/publications/i/item/9789240042322",
      ...checked, sourceCheckedAt: "2026-12-27",
      note: "同ISBNの原著再掲版 pp.8, 345, 360（PDF20, 357, 372ページ）で用語番号84, 2436, 2590を参照。水火既済は調和した状態、交通心腎は治法、培土生金は脾と肺の気を補う目的。伝統用語の整理であり生理学的機序や臨床効果の証明ではありません。",
    },
    {
      id: "treatment-zangfu-liu-2021", type: "paper",
      title: "A neuroanatomical basis for electroacupuncture to drive the vagal–adrenal axis", authors: "Liu S et al.", source: "Nature", year: 2021,
      doi: "10.1038/s41586-021-04001-4", pmid: "34646018", url: "https://www.nature.com/articles/s41586-021-04001-4",
      ...checked, sourceCheckedAt: "2026-12-27",
      note: "出版社の原著の抄録、本文と図の説明を参照。マウスにおける部位と刺激条件に依存する自律神経反応と特定感覚神経細胞の除去実験。人の疾患や五行の治法、刺激量の推奨には結びつけません。",
    },
  );
  return references;
}

export function getCurriculumEvidenceScope(seriesId: string): string {
  const common = "資料ごとに、どの用語や内容を参照したかを示しています。";
  if (seriesId === "practice") return `${common} 症例の経過・数値・選択肢は架空設定であり、有効性の実証や実技の技能評価ではありません。`;
  if (["diagnosis", "treatment", "pathomechanism"].includes(seriesId)) return `${common} 伝統医学の分類と、現代医学で診断や治療効果を調べる方法は区別して読みます。`;
  return `${common} 伝統理論と現代医学の比較は、概念の同一性や治療効果の証明と区別して読みます。`;
}
