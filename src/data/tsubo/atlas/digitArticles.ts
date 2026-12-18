import type { AcupointAtlasArticle } from "./types";
import { digitLandmarks, type DigitCode } from "./digits";

type Source = AcupointAtlasArticle["sources"][number];
interface DigitCopy {
  name: string;
  titleTopic?: string;
  meridianReading: string;
  landmark: readonly [digit: string, side: string];
  lead: string;
  location: string[];
  traditional?: string;
  selfCare: string;
  cautions: string;
  expert: string;
  safetyWarning?: string;
  pointWarning?: string;
  symptomWarning?: string;
  relatedPoints: AcupointAtlasArticle["relatedPoints"];
  similarNamePoints?: AcupointAtlasArticle["similarNamePoints"];
  symptomLink?: { href: string; label: string };
  sources: Source[];
  meridianCaption: string;
}

const classicalTable: Source = {
  name: "楊継洲『針灸大成』巻七「井榮俞原經合橫圖」（原文）",
  url: "https://zh.wikisource.org/wiki/針灸大成/卷七",
  scope: "手足の末端にあるツボを井穴（せいけつ）として並べる伝統的な分類を参照。",
};
const fingerCare: Source = {
  name: "Memorial Sloan Kettering Cancer Center「指圧についての患者向け資料」",
  url: "https://www.mskcc.org/cancer-care/patient-education/acupressure-pain-and-headaches",
  scope: "痛みが出る強さで押さないことと、傷・皮膚の異常がある場所を避ける一般的な注意を参照。",
};
const nailCare: Source = {
  name: "英国国民保健サービス（NHS）「Ingrown toenail」",
  url: "https://www.nhs.uk/conditions/ingrown-toenail/",
  scope: "足の爪の縁に痛み・腫れ・膿があるときの注意と、相談の目安を参照。",
};
const urgency: Source = {
  name: "厚生労働省「こんな時は迷わず119へ」",
  url: "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html",
  scope: "急な激痛、呼吸困難、意識の異常などで救急車を呼ぶ目安を参照。",
};
const unusualBleeding: Source = {
  name: "NHS「月経と月経の間の出血」",
  url: "https://www.nhs.uk/symptoms/vaginal-bleeding-between-periods-or-after-sex/",
  scope: "ふだんと違う出血があるときの受診の目安を参照。",
};
const chestWarning = "胸の痛み、動悸、脈が乱れる感じがあるときは先に医療機関に相談してください。突然の激しい胸の痛みや急な呼吸困難があるときは、すぐに119番へ連絡してください。";
const symptomIndex = { href: "/symptoms", label: "気になる症状から受診の目安を探す" };

function digitArticle(code: DigitCode, copy: DigitCopy): AcupointAtlasArticle {
  const { part, position, pdfPage } = digitLandmarks[code];
  const number = Number(code.slice(2));
  const [digit, direction] = copy.landmark;
  const side = `${digit}の${direction}`;
  const tip = position === "tip";
  const standard = tip
    ? "WHO標準の主たる位置は、中指の先端の中央です。"
    : `WHO標準では、${direction}の爪の角から${code === "lu11" ? "付け根側と外側へ" : "根元寄りに"}0.1指寸（しすん）です。指寸は本人の指を基準にした単位です。図では爪の側縁を延ばした線と、爪の根元を通る横線が交わる位置を示します。`;
  return {
    titleTopic: copy.titleTopic ?? (tip ? "指先での場所と注意点" : "爪を目印にした探し方と注意点"),
    description: copy.lead,
    locationSummary: tip ? `${side}。` : `${digit}の爪の根元で、${direction}の角のすぐそば。`,
    meridianReading: copy.meridianReading,
    regionLabel: side,
    lead: copy.lead,
    safetyWarning: copy.safetyWarning ?? ([copy.symptomWarning, copy.pointWarning].filter(Boolean).join(" ") || undefined),
    pointWarning: copy.pointWarning,
    symptomWarning: copy.symptomWarning,
    location: copy.location,
    traditional: [],
    comparisonNotes: copy.traditional ? { title: "名前の意味と近くのツボ", paragraphs: [copy.traditional] } : undefined,
    selfCare: [copy.selfCare],
    cautions: [copy.cautions],
    expert: [standard, copy.expert],
    relatedPoints: copy.relatedPoints,
    similarNamePoints: copy.similarNamePoints,
    symptomLinks: [copy.symptomLink ?? symptomIndex],
    sources: [
      { name: `WHO西太平洋地域事務局『WHO標準経穴部位』p.${pdfPage - 9}（PDF）`,
        url: `https://iris.who.int/server/api/core/bitstreams/d98c1c98-3fbf-4e4e-8c9a-1bbe72ccd00e/content#page=${pdfPage}`,
        scope: `${copy.name}（${code.toUpperCase()}）の標準位置と図の向き・目印をWHOの資料で確認。` },
      classicalTable, ...copy.sources,
    ],
    illustration: {
      region: part === "hand" ? "finger" : "toe",
      bodyLabel: part === "hand" ? "左右の手の指先" : "左右の足の指先",
      closeUpAlt: `${copy.name}（${code.toUpperCase()}）。①で対象の指の骨を示し、拡大図の丸印で${side}${tip ? "を示す。" : "にある爪の根元の角を示す。"}`,
      closeUpCaption: "①は指を見分ける目印です。",
      meridianStart: number === 1 ? 1 : number - 2,
      meridianEnd: number === 1 ? 3 : number,
      meridianCaption: copy.meridianCaption,
    },
  };
}

export const digitArticles = {
  lu11: digitArticle("lu11", {
    name: "少商", meridianReading: "てのたいいんはいけい", landmark: ["手の親指", "人差し指と反対側"],
    lead: "少商（しょうしょう・LU11）は、手の親指の爪の根元にあるツボです。二つある爪の角のうち、人差し指から遠いほうを探します。小指にある少衝と同じ読みなので、名前と一緒に指も確かめましょう。",
    location: ["手を楽にして、親指の爪が正面に見える向きにします。最初に見るのは、切るときに白く見える爪先ではなく、皮膚から爪が生え始める根元です。親指と人差し指で丸を作ると内側に隠れるほうとは反対の、外に見える縁をたどります。",
      "その縁と爪の根元が出会う角の、すぐきわの皮膚が目印です。図では親指を伸ばした向きで拡大しています。親指は手の甲に対して横を向きやすいので、自分の手の左右が図と合わないときも「人差し指から遠い側」を基準にできます。"],
    traditional: "少商は、東洋医学で肺経という道筋の指先側を調べるときに出てきます。のどの痛みが気になって調べた方は、水やつばを飲み込めるか、息苦しくないかを先に確認してください。呼吸や飲み込みが難しいときは救急の対応が優先です。",
    selfCare: "反対の手で親指を支え、もう一方の指の腹を爪のきわにそっと添えます。皮膚を爪と一緒につまんだり、とがったもので角を探ったりする必要はありません。手が冷たいときは、両手を軽く重ねて手全体を包みましょう。",
    cautions: "ささくれやひび割れがあるときは、図で場所を確かめるところまでにします。出血している指を押したり、自分で皮膚を傷つけたりしないでください。痛みがあるときは手を離します。",
    expert: "親指の外縁は、標準部位を述べるときに橈側（とうそく）と表します。肺経の最後に番号の付く井穴（せいけつ、伝統医学で手足の末端に配されるツボの分類）で、一つ手前の魚際は親指の付け根寄りにあります。",
    relatedPoints: [{ code: "HT9", text: "同じ「しょうしょう」でも、こちらは小指にあります。" }, { code: "LU10", text: "肺経を手のひら側に一つ戻ったツボです。" }],
    sources: [fingerCare, { name: "NHS「Sore throat」", url: "https://www.nhs.uk/symptoms/sore-throat/", scope: "のどの痛みに伴う呼吸・飲み込みの異常の受診目安。" }],
    meridianCaption: "肺経は太淵（LU9）、魚際（LU10）、少商（LU11）と親指の先へ続きます。",
  }),
  li1: digitArticle("li1", {
    name: "商陽", meridianReading: "てのようめいだいちょうけい", landmark: ["手の人差し指", "親指側"],
    lead: "商陽（しょうよう・LI1）は、人差し指の爪の根元、親指に近い角にあるツボです。手の甲の合谷と同じ経絡に属します。親指と人差し指のどちらの爪を見るかで、少商と見分けられます。",
    location: ["手の甲を上にして人差し指を楽に伸ばします。人差し指の爪には、親指を向いた縁と中指を向いた縁があります。親指を少し動かしてみて、それに近いほうの縁を選びます。左右どちらの手でもこの関係は同じです。",
      "親指側の縁を指先から手の甲の方へ目でたどると、爪が皮膚から出てくる角に着きます。その角のきわ、爪から少し手の甲寄りの皮膚を確かめます。人差し指の第一関節まで戻ると行き過ぎです。"],
    traditional: "東洋医学の大腸経を指先からたどると、最初のツボが商陽です。歯の痛みから手のツボを調べた場合も、痛みが続くときや頬が腫れているときは、まず歯科で原因を確認してください。指の状態を見ても、どの歯が痛むのかは判断できません。",
    selfCare: "人差し指の下に反対の指を添えて支えると、力を入れずに場所を見られます。触れるときは指の腹を使い、軽く当ててから離します。爪のすき間に別の爪を差し入れないようにしましょう。",
    cautions: "深爪をした直後や、紙で切った傷が近くにあるときは触れないでください。熱をもって腫れている指や、軽く触れただけでも痛む指は刺激を控えましょう。",
    expert: "人差し指の親指側を橈側（とうそく）といいます。商陽は、大腸経の井穴（せいけつ、手足の先にあるツボの伝統的な分類）です。LIは大腸経の記号で、LI1、LI2、LI3の順に指先から人差し指の付け根の方向へ進みます。",
    relatedPoints: [{ code: "LI4", text: "同じ大腸経で、手の甲の人差し指の骨が目印です。" }, { code: "LU11", text: "隣の親指の爪を目印にするツボです。" }],
    sources: [fingerCare, { name: "NHS「Toothache」", url: "https://www.nhs.uk/symptoms/toothache/", scope: "歯の痛みや頬の腫れがあるときの受診の目安。" }],
    meridianCaption: "商陽（LI1）から、二間（LI2）、三間（LI3）へと番号が続きます。",
  }),
  ht9: digitArticle("ht9", {
    name: "少衝", meridianReading: "てのしょういんしんけい", landmark: ["手の小指", "薬指側"],
    lead: "少衝（しょうしょう・HT9）は、小指の爪の根元のうち、薬指と向かい合う角にあります。同じ小指の反対側には少沢、親指には名前の読みが同じ少商があります。",
    location: ["机に手を置き、甲の側から薬指と小指を並べて見ます。二本を少し離したとき、すき間から見える小指の側面が目印です。その側の爪の縁を先端から根元へたどってください。",
      "小指の爪の根元で、薬指に近い角のすぐきわが少衝です。自分の左手を見ながら右手の図を読むと左右が逆になるので、「薬指を向く」という関係で確かめます。小指の外縁まで回り込むと別のツボになります。"],
    traditional: "少衝は心経という伝統医学の道筋を、手首から小指へたどると出てきます。経絡の名前に「心」の字がありますが、小指を押した感触から心臓の状態を判断することはできません。胸の症状がきっかけで調べているときは、ページ冒頭の受診の目安をご覧ください。",
    selfCare: "場所を見るときは手を開き、小指の側面に反対の人差し指の腹をそっと当てるだけで十分です。小指を大きく反らせたり、爪を両側から挟んだりすると力が入りやすいため、楽に伸ばせる角度で確かめます。",
    cautions: "小指をぶつけた直後や、爪の横に傷、赤い腫れがあるときは押さないでください。",
    expert: "小指でも、親指の方向にある縁は橈側（とうそく）と呼びます。小指にとっては薬指側です。少衝は心経の井穴（せいけつ、末端のツボの分類）。HT9のHTは心経を表し、親指の少商のコードはLU11です。",
    safetyWarning: `反応を確かめるために、気を失っている人の小指を強く刺激しないでください。反応や普段どおりの呼吸がないときは、すぐに119番へ連絡してください。 ${chestWarning}`,
    relatedPoints: [{ code: "SI1", text: "同じ小指の爪をはさんで反対の角にあります。" }, { code: "LU11", text: "読みが同じ少商を、コードと指で比べられます。" }],
    sources: [fingerCare, urgency], meridianCaption: "神門（HT7）、少府（HT8）に続く少衝（HT9）が、心経の最後です。",
  }),
  si1: digitArticle("si1", {
    name: "少沢", meridianReading: "てのたいようしょうちょうけい", landmark: ["手の小指", "薬指と反対側"],
    lead: "少沢（しょうたく・SI1）は、小指の外縁にあるツボです。爪の根元に二つある角のうち、隣の薬指から遠いほうを見ます。反対の角にある少衝との違いが分かると、自分の手でも探しやすくなります。",
    location: ["手の甲と五本の爪が見えるようにします。小指の外側は、手を軽く閉じたときに薬指と触れ合わず、手の輪郭として残る側です。小指の腹をのぞき込まず、爪のある面からその縁を見ます。",
      "爪の外側の縁に沿って根元へ向かうと、皮膚と爪が接する角が見つかります。その角のすぐ外にある皮膚が少沢です。小指全体を曲げたときにできる関節のしわより、ずっと指先寄りにあります。"],
    traditional: "少沢は授乳に関する伝統医学の資料にも登場します。授乳中に乳房が熱をもって痛む、腫れが続く、発熱するといったときは、乳房の症状を産科や助産師に相談してください。小指に圧痛があるかどうかで母乳の量を判断することはできません。",
    selfCare: "小指を伸ばしたまま手の側面を支え、反対の手の指の腹を外縁にそっと置きます。指先に跡が残るほどつまんだり、母乳を増やそうと繰り返し刺激したりする必要はありません。",
    cautions: "爪のきわが割れたり、ささくれが赤くなったりしているときは刺激を休みます。授乳や乳房の不調で困ったときは、症状の始まった時期と熱の有無を伝えると相談しやすくなります。",
    expert: "小指の外縁を尺側（しゃくそく）と呼びます。少沢は小腸経の井穴（せいけつ、手足の末端にあるツボの分類）で、コードのSI1はこの経絡の最初を示します。小指の薬指側にある少衝は心経に属します。",
    relatedPoints: [{ code: "HT9", text: "同じ小指の薬指側の角を見比べられます。" }, { code: "SI2", text: "小腸経を手の甲へたどった次のツボです。" }],
    sources: [fingerCare, { name: "NHS「Mastitis」", url: "https://www.nhs.uk/conditions/mastitis/", scope: "乳房の赤み・腫れ、発熱などの症状と相談の目安。" }],
    meridianCaption: "少沢（SI1）、前谷（SI2）、後渓（SI3）と、小指から手の外縁に沿って並びます。",
  }),
  pc9: digitArticle("pc9", {
    name: "中衝", meridianReading: "てのけついんしんぽうけい", landmark: ["手の中指", "先端の中央"],
    lead: "中衝（ちゅうしょう・PC9）は、中指のいちばん先、指の幅の中央にあるツボです。このページの図は、WHO（世界保健機関）の位置の基準で先に挙げられている、指の先端中央を示します。",
    location: ["中指を軽く伸ばし、まず手の甲から見ます。爪を左右半分に分けるように、指の中心を通る線を思い描きましょう。その線を、手の甲から離れる方向へたどり、指そのものが終わるところを見ます。",
      "次に、指先を少し自分に向けて丸みを確かめます。爪の白い部分が皮膚より先まで伸びていても、見るのは爪の端でなく皮膚の先端です。指の腹の広い中央や第一関節のしわまで戻る必要はありません。拡大図の丸印は、爪より先の輪郭にあります。"],
    traditional: "中衝は、心包経という道筋がどの指に至るかを確認したいときに調べるツボです。心包（しんぽう）は伝統医学の用語で、ページで使うPCはこの経絡の記号です。動悸や失神について調べている場合は、中指の反応を試すより受診や救急の判断を優先してください。",
    selfCare: "体調がよいときに場所を知るだけなら、中指の先を反対の手の指の腹にそっと合わせて、どこがいちばん先かを確かめられます。爪の先で突いたり、道具で点を押し込んだりしないでください。",
    cautions: "切り傷やひび割れのある指先は押さずに休ませます。",
    expert: "WHOは別の位置として、中指の爪の根元の親指側も併記しています。資料によって爪の角に印があるのは、この別の記載を用いている場合があります。二つの位置を混ぜないよう、このページの本文・拡大図・説明文は先端中央にそろえています。",
    safetyWarning: `意識が戻らない人に指の刺激を繰り返すことは避け、すぐに119番へ連絡してください。指令員の案内に従ってください。 ${chestWarning}`,
    relatedPoints: [{ code: "PC8", text: "手のひらにある労宮は、中衝の一つ前のツボです。" }, { code: "TE1", text: "隣の薬指では、指の先端中央ではなく爪の根元が目印です。" }],
    sources: [fingerCare, urgency], meridianCaption: "大陵（PC7）から労宮（PC8）を経て、中指の中衝（PC9）に至ります。",
  }),
  te1: digitArticle("te1", {
    name: "関衝", meridianReading: "てのしょうようさんしょうけい", landmark: ["手の薬指", "小指側"],
    lead: "関衝（かんしょう・TE1）は、薬指の爪の根元にあるツボです。目印は、小指と向かい合うほうの爪の角。隣の中指の先にある中衝とは、指も、指先のどこを見るかも違います。",
    location: ["手の甲を上にして、まず小指を見つけます。そのすぐ隣が薬指です。薬指と小指を少しだけ離し、すき間ができた側の薬指の爪を見ます。中指に触れている側は、今回の目印とは反対です。",
      "薬指の爪の横の縁を、小指側のまま手の甲へ向けてたどります。爪が皮膚から出てくる根元の高さで、横の縁と出会う角を確かめます。図は右手ですが、左手も「小指に近い角」を選べば同じ位置を見られます。"],
    traditional: "関衝は三焦経という伝統医学の道筋の入口です。耳鳴りについてツボを調べている方は、耳鳴りと一緒に聞こえ方が急に変わっていないかも確かめてください。片方だけでも急に聞こえにくくなったときは、指を押して待たず、早急に耳鼻咽喉科などを受診してください。",
    selfCare: "薬指は隣の指と一緒に動きやすいため、手を平らなところに置くと位置を見やすくなります。無理に指を開かず、確認できた角の皮膚に反対の手の指の腹をわずかに添え、力を抜きます。",
    cautions: "薬指を突いたあとや、爪の周りに傷やただれがあるときは、そこに圧をかけないでください。場所が分かりづらければ、指を引っ張って探さず、図で薬指と小指の並びを確認するだけで十分です。",
    expert: "薬指の小指側を尺側（しゃくそく）といいます。関衝は三焦経の井穴（せいけつ、手足の先にあるツボの伝統的な分類）です。三焦は体の働きを表す伝統医学の言葉で、TE1がこの経絡で最初に番号の付く点です。",
    symptomLink: { href: "/symptoms/dizziness-tinnitus", label: "めまい・耳鳴りの症状ガイド" },
    relatedPoints: [{ code: "TE2", text: "次の液門は、薬指と小指のまたの近くにあります。" }, { code: "PC9", text: "中指の先端中央にある中衝と見比べられます。" }],
    sources: [fingerCare, { name: "NHS「Hearing loss」", url: "https://www.nhs.uk/conditions/hearing-loss/", scope: "突然聞こえにくくなったときに急いで受診する目安。" }],
    meridianCaption: "薬指の関衝（TE1）から、液門（TE2）、中渚（TE3）と手の甲に続きます。",
  }),
  st45: digitArticle("st45", {
    name: "厲兌", meridianReading: "あしのようめいいけい", landmark: ["足の第2趾", "第3趾側"],
    lead: "厲兌（れいだ・ST45）は、足の親指のすぐ隣にある指のツボです。その爪の根元のうち、親指から離れたほうを見ます。足三里と同じ胃経のいちばん端に位置します。",
    location: ["椅子に腰かけて足の甲と爪を上から見ます。趾（し）は足の指のこと。親指を1番と数えると、隣が第2趾、その次が第3趾です。いちばん長く見える指は人によって違うので、長さを比べるより親指から数えると迷いません。",
      "第2趾の爪で、第3趾に近い縁を選びます。爪先から足の甲に向かってその縁をたどり、根元の角のすぐきわで止まります。第2趾と第3趾の間の水かきや、指の付け根まで奥に入る必要はありません。"],
    traditional: "厲兌は、すねの足三里や足の甲の内庭と同じ経絡をたどるときに登場します。「胃経」はその道筋についた伝統医学の名前です。胃の痛みや吐き気が気になって調べているときも、足の指の硬さや押した感覚を胃の状態の判断に使わないでください。",
    selfCare: "足先に楽に手が届けば、爪と皮膚の境に指の腹を軽く当てて離します。第2趾を強く引いたり、隣の指との間に硬い道具を入れたりしなくても位置は見られます。前かがみがつらいときは図で確認しましょう。",
    cautions: "靴が当たって赤くなった皮膚や、爪の縁が食い込んで痛いところは押さないでください。",
    safetyWarning: "突然の激しい腹痛、吐血などがあるときは、すぐに119番へ連絡してください。",
    expert: "足の指で外側というときは、親指から小指に向かう方向を指します。厲兌は胃経の井穴（せいけつ、末端のツボの分類）。ST45と書くのは、胃経で45番目に並ぶツボという意味です。",
    symptomLink: { href: "/symptoms/stomach-fatigue", label: "胃もたれ・食欲不振の症状ガイド" },
    relatedPoints: [{ code: "ST44", text: "同じ二本の指を目印にしますが、内庭は指のまた寄りです。" }, { code: "LR1", text: "隣の親指の爪を目印にするツボです。" }],
    sources: [nailCare, urgency], meridianCaption: "陥谷（ST43）、内庭（ST44）から、第2趾の厲兌（ST45）へ進みます。",
  }),
  sp1: digitArticle("sp1", {
    name: "隠白", meridianReading: "あしのたいいんひけい", landmark: ["足の親指", "第2趾と反対側"],
    lead: "隠白（いんぱく・SP1）は、足の親指の爪の根元にあるツボです。右足と左足を並べると、もう片方の足を向く側の角にあります。隣の指に近いほうの角には大敦があります。",
    location: ["両足を平行にして、五本の指を前に向けます。二本の親指が向かい合ったところで爪を見ると、すき間をはさんで近くにある縁がそれぞれの足の内側です。片足だけを見るときは、親指の隣の指から遠い縁を選びます。",
      "その縁を足の甲へ向けて目でたどり、爪の根元とぶつかる角を見つけます。巻き込んだ爪の下をのぞき込む必要はありません。両側の角を見比べて、隣の指との間に隠れないほう、と覚えることもできます。"],
    traditional: "隠白は、伝統医学で脾経（ひけい）という道筋の起点に置かれます。月経や出血に関連する情報を探している場合、出血の量や時期が普段と違えば、ツボを押して経過を見るより婦人科などに相談してください。親指の色で出血の原因を判定することはできません。",
    selfCare: "足を安定した位置に置き、痛みのない皮膚にそっと触れて位置を確かめます。爪に沿って先の細いものを差し込んだり、熱いものを直接当てたりしないでください。",
    cautions: "爪が皮膚に当たって痛むときや、爪のまわりに膿が見えるときは押さず、医療機関へ相談しましょう。自分で爪の角を切り込んで、ツボを見やすくする必要はありません。",
    expert: "解剖学で足の内側というと、体の中心に近い方向を表します。親指では隣の指から離れる側です。隠白は脾経の井穴（せいけつ、手足の先に配されるツボの分類）で、大敦とは向きも経絡も異なります。",
    symptomLink: { href: "/symptoms/menstrual-pain-chill", label: "月経に伴う不調・受診の目安" },
    relatedPoints: [{ code: "LR1", text: "同じ親指の爪をはさんだ、第2趾側の角です。" }, { code: "SP2", text: "脾経の次のツボは親指の付け根寄りにあります。" }],
    sources: [nailCare, unusualBleeding], meridianCaption: "隠白（SP1）から大都（SP2）、太白（SP3）へ、足の内側に沿って並びます。",
  }),
  lr1: digitArticle("lr1", {
    name: "大敦", meridianReading: "あしのけついんかんけい", landmark: ["足の親指", "第2趾側"],
    lead: "大敦（だいとん・LR1）は、足の親指の爪のうち、第2趾に向いた根元の角にあるツボです。足の甲にある太衝と同じ肝経に属します。親指の反対側にある隠白と対にして探せます。",
    location: ["親指と隣の指が少し離れて見える向きで、足の甲を上から見ます。第2趾とは、親指から数えて二番目の足の指のことです。二本の指の間に視線を置き、まず親指の爪の側面を見つけてください。",
      "隣の指に面した縁を、爪が皮膚に隠れる側までたどります。横の縁と根元の境目が合わさる角が大敦の目印です。角は親指の上にあります。二本の指にはさまれた足の甲のくぼみや、親指の腹を探す必要はありません。"],
    traditional: "大敦は、伝統医学で肝経という道筋を足先から学ぶとき、最初に名前が出てきます。月経前後の体調が気になって経穴を調べるときも、普段の月経と違う出血は、時期や量を記録して婦人科に相談してください。足のツボを押して出血を抑えようとしないでください。",
    selfCare: "皮膚に傷がなく、無理なく届くときだけ、手の指の腹を爪の角に軽く添えます。爪と指の間に指先をねじ込まず、皮膚に触れたらいったん手を離しましょう。足を楽な位置に置いて図と見比べるだけでも十分です。",
    cautions: "親指と隣の指が靴の中でこすれて傷ができているときは刺激を避けます。爪のきわが腫れ、膿が出ている場合や強く痛む場合は、押すのをやめて医療機関に相談してください。",
    expert: "WHOのいう外側は、この親指では第2趾の方向です。大敦は肝経の井穴（せいけつ、手足の末端に位置するツボの分類）で、LR1から行間、太衝へと番号が進みます。三つの点は親指の爪、指のまた、足の甲と、それぞれ目印が違います。",
    symptomLink: { href: "/symptoms/menstrual-pain-chill", label: "月経のときの痛みや冷えの症状ガイド" },
    relatedPoints: [{ code: "SP1", text: "親指の爪のもう一方の角に位置します。" }, { code: "LR3", text: "太衝は親指と第2趾につながる骨を足首側へたどった場所です。" }],
    sources: [nailCare, unusualBleeding], meridianCaption: "親指の大敦（LR1）から行間（LR2）、太衝（LR3）へと続きます。",
  }),
  gb44: digitArticle("gb44", {
    name: "足竅陰", meridianReading: "あしのしょうようたんけい", landmark: ["足の第4趾", "小指側"],
    lead: "足竅陰（あしのきょういん・GB44）は、足の小指のすぐ隣の指にあるツボです。爪の根元のうち、小指と向かい合う角を選びます。",
    location: ["足を楽に置き、小指を最初に見つけます。小指から親指の方に一つ戻った指が第4趾（だいよんし）です。足先が横からしか見えないときは、小指の陰に隠れやすいので、甲の側から二本の指を見下ろします。",
      "第4趾の爪で、小指に近い縁を根元までたどります。図の丸印は、その縁が爪の根元の線に達するところです。小指との間のすき間そのものに点があるわけではありません。角が小さく見えるときは無理に指を広げず、皮膚の上から位置を確かめます。"],
    safetyWarning: "突然の激しい頭痛があるときは、すぐに119番へ連絡してください。",
    selfCare: "触れる場合は足を支え、手の指の腹を爪の小指側にふわっと当てます。小さな爪なので、指の先で一点に力を集中させなくても構いません。靴ずれがあれば、その日は図で位置を見るだけにしましょう。",
    cautions: "爪が隣の指に当たって痛むときや、赤く腫れたり膿が出たりするときは、ツボ押しを控えて医療機関に相談してください。頭痛を何度も繰り返すときは、痛みの起き方や一緒に出る症状も伝えましょう。",
    expert: "足竅陰は胆経の井穴（せいけつ、手足の先にあるツボの分類）です。足の外側は小指に向かう側をいうので、第4趾の親指側を選ばないようにします。",
    symptomLink: { href: "/symptoms/headache-stiff-neck", label: "頭痛・首肩こりの受診の目安" },
    relatedPoints: [{ code: "BL67", text: "もう一本外の、小指の爪を目印にするツボです。" }],
    similarNamePoints: [{ code: "GB11", text: "足竅陰と同じ胆経のツボで、耳の後ろにあります。「頭」「足」の字とコードが見分ける手がかりです。" }],
    sources: [nailCare, urgency], meridianCaption: "地五会（GB42）、侠渓（GB43）に続く足竅陰（GB44）が胆経の最後です。",
  }),
  bl67: digitArticle("bl67", {
    name: "至陰", titleTopic: "場所と逆子・妊娠中の注意点", meridianReading: "あしのたいようぼうこうけい", landmark: ["足の小指", "第4趾と反対側"],
    lead: "至陰（しいん・BL67）は、足の小指の外縁にあるツボです。隣の指から離れたほうの爪の根元が目印です。逆子とお灸の記事で名前を見かけますが、妊娠中に試す前には産科の担当者への相談が必要です。",
    location: ["足の甲から小指を見ると、爪の横には隣の第4趾に接する側と、靴の外側に向く側があります。至陰の目印は後者です。爪が小さいときは、まず小指の外の輪郭を見つけ、そこから爪へ視線を移すと向きが分かります。",
      "外側の縁を足の甲の方へたどったところで、爪の根元の横の線と出会う角を見ます。隣の第4趾の爪も近くに見えますが、図の①で示しているのは一番外側の小指です。足を持ち上げなくても、図で場所を確認できます。"],
    traditional: "至陰は、骨盤位（こつばんい、赤ちゃんのお尻や足が下を向いている状態）とお灸の研究に出てくる名前です。研究で検討されてきたお灸と、自分で足指を押すことは別です。赤ちゃんの向きや自分に合った選択肢は、妊娠週数などを踏まえて産科で相談します。",
    selfCare: "このページでは、小指のどちらに位置するかを図で確かめるところまでにしましょう。逆子を直す目的で自分で押したり、市販のお灸や熱いものを爪のきわに当てたりしないでください。足元が見えにくいときに、無理に体をかがめる必要もありません。",
    cautions: "小指の爪が靴に当たって傷がある場合は、そこへの刺激を避けましょう。",
    expert: "至陰は膀胱経の井穴（せいけつ、手足の末端に配されるツボの分類）です。BL67はこの経絡の最終番号で、直前の足通谷（あしのつうこく・BL66）は、小指の付け根寄りの外側に位置します。",
    pointWarning: "妊娠中に逆子のことで調べている方は、自己流のお灸や指圧を始める前に、かかりつけの産科に相談してください。",
    symptomWarning: "妊娠中の出血や、いつもより胎動が少ないと感じたときは、ツボを探さず産科へすぐ連絡してください。",
    relatedPoints: [{ code: "BL66", text: "同じ小指の外側を、指の付け根へ戻ったところにあります。" }, { code: "GB44", text: "隣の第4趾にある足竅陰と探し分けられます。" }],
    sources: [nailCare,
      { name: "英国産婦人科医協会（RCOG）の骨盤位の患者向け資料", url: "https://www.rcog.org.uk/for-the-public/browse-our-patient-information/breech-baby-at-the-end-of-pregnancy/", scope: "骨盤位への対応と、お灸について医療者の指導が必要とする記載を参照。" },
      { name: "コクラン「骨盤位に対するお灸」", url: "https://www.cochrane.org/evidence/CD003928_moxibustion-turning-baby-breech-position", scope: "至陰が研究で扱われる文脈と、研究の対象となった介入を参照。" },
      { name: "NHS「Your baby's movements」", url: "https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/", scope: "胎動の減少に気づいたときの産科への連絡を参照。" },
      { name: "NHS「Vaginal bleeding in pregnancy」", url: "https://www.nhs.uk/pregnancy/common-symptoms/vaginal-bleeding/", scope: "妊娠中の出血について相談する目安を参照。" }],
    meridianCaption: "束骨（BL65）、足通谷（BL66）、小指の至陰（BL67）の順に並びます。",
  }),
} satisfies Record<DigitCode, AcupointAtlasArticle>;
