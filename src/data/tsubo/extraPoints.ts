import extraPointContent from "./whoExtraContent.json";
import headFigures from "./whoExtraHeadFigures.json";
import limbFigures from "./whoExtraLimbFigures.json";

export const EXTRA_POINTS_PATH = "/tsubo/extra-points";
export const EXTRA_POINTS_REVISED_AT = "2026-12-16";
export const EXTRA_POINTS_WHO_NOMENCLATURE = "https://iris.who.int/bitstreams/3db35063-e694-463e-a8df-29c68b50a1e7/download";
export const EXTRA_POINTS_CHINA_STANDARD_GUIDE = "https://www.samr.gov.cn/bzjss/bzjd/art/2022/art_18cda25e449d4613a57c587d4f7b14ea.html";

const whoNomenclature = {
  title: "WHO『A proposed standard international acupuncture nomenclature』（1991年）",
  href: EXTRA_POINTS_WHO_NOMENCLATURE + "#page=21",
  note: "3.5節の頭頸部の表（p. 15）で、奇穴のコードと名称を確認しました。",
  checkedAt: "2026-11-25",
};

const originalPoints = [
  {
    slug: "yintang",
    href: `${EXTRA_POINTS_PATH}/yintang`,
    name: "印堂",
    kana: "いんどう",
    code: "EX-HN3",
    alternateCodes: ["GV24+"],
    pinyin: "Yìntáng",
    nameNote: {
      text: "「印堂」は、中国の人相学で左右の眉の間を指す言葉です。",
      source: "台湾教育部『國語辭典簡編本』「印堂」",
      href: "https://dict.concised.moe.edu.tw/dictView.jsp?ID=42197&la=0&powerMode=1",
    },
    bodyPart: "眉間",
    description: "印堂は、左右の眉頭のちょうど中間にあるくぼみです。顔を正面から見た図で場所を確かめます。",
    landmark: "左右の眉頭",
    position: "左右の眉の内側の端を結んだ線の中央、眉間のくぼみです。",
    figureDescription: "顔を正面から見た図。左右の眉頭を白丸で、ちょうど中間にある印堂を橙色の丸で示しています。",
    figureCaption: "正面から見た顔",
    nearby: [
      { name: "攅竹", code: "BL2", href: "/tsubo/bl2", distinction: "左右それぞれの眉頭のくぼみ。" },
      { name: "魚腰", code: "EX-HN4", href: `${EXTRA_POINTS_PATH}/yuyao`, distinction: "左右それぞれの眉の中央、正面を向いた瞳の真上。" },
    ],
    sources: [
      whoNomenclature,
      {
        title: "中国国家規格 GB/T 12346—2021『経穴名称と位置』",
        href: "https://www.ntcamsac.ac.cn/upload/std_info/202306192125376309.pdf#page=43",
        note: "第5.13.25項では左右の眉の内側端の間のくぼみとし、左右の攅竹（BL2）を結ぶ線の中点と補足しています。コードはGV24+です。",
        checkedAt: "2026-12-26",
      },
    ],
    caution: "目やまぶたは押さず、眉頭の位置を図で確認してください。",
    distinction: "攅竹は左右それぞれの眉頭、魚腰は左右それぞれの眉の中央です。印堂は左右の攅竹を結ぶ線の中点に1か所あります。",
    classification: "WHOの名称案では奇穴「EX-HN3」、中国の2021年版規格では督脈の「GV24+」と表記されています。どちらも眉間の印堂を指します。",
  },
  {
    slug: "taiyang",
    href: `${EXTRA_POINTS_PATH}/taiyang`,
    name: "太陽",
    kana: "たいよう",
    code: "EX-HN5",
    alternateCodes: [],
    pinyin: "Tàiyáng",
    nameNote: {
      text: "英国の鍼治療理学療法士協会は、このツボの名前を「大いなる太陽」（Great Sun）と英訳しています。",
      source: "AACP『Point Location Manual』奇穴の名称（PDF）",
      href: "https://www.aacp.org.uk/assets/ckfinder_library/files/Point%20Location%20Manual.pdf",
    },
    bodyPart: "こめかみ",
    description: "太陽は、眉尻と目尻の中間から耳の方に寄った、こめかみのくぼみです。顔を横から見た図で位置を確かめます。",
    landmark: "眉尻と目尻",
    position: "眉尻の糸竹空（TE23）と目尻の外側の瞳子髎（GB1）を結ぶ線の中点から、耳の方へ中指の横幅ほど離れたくぼみです。左右のこめかみにあります。規格の目安は約一横指で、骨度寸とは異なります。",
    figureDescription: "顔を横から見た図。眉尻と目尻を白丸で、その中間より耳の方にある太陽を橙色の丸で示しています。",
    figureCaption: "横から見た顔（鼻が左、耳が右）",
    nearby: [
      { name: "糸竹空", code: "TE23", href: "/tsubo/te23", distinction: "眉尻にあるくぼみ。" },
      { name: "瞳子髎", code: "GB1", href: "/tsubo/gb1", distinction: "目尻のすぐ外側の骨の縁にあるくぼみ。" },
    ],
    sources: [
      whoNomenclature,
      {
        title: "中国国家規格 GB/T 40997—2021『経外奇穴名称と位置』",
        href: "https://www.ntcamsac.ac.cn/upload/std_info/202306192147233032.pdf#page=6",
        note: "第7.1.4項の注記では糸竹空（TE23）と瞳子髎（GB1）を結ぶ線の中点から外側へ約一横指（中指）と説明しています。",
        checkedAt: "2026-12-26",
      },
    ],
    caution: "こめかみや目の周りを強く押して、くぼみを探さないでください。",
    distinction: "太陽は眉尻と目尻より耳に寄ったくぼみです。眉尻や目尻の直外側ではありません。",
    classification: null,
  },
] as const;

type Source = { title: string; href: string; note: string; checkedAt: string };
export type ExtraPoint = {
  slug: string; href: string; name: string; kana: string; code: string;
  alternateCodes: readonly string[]; aliases?: readonly string[]; pinyin: string;
  nameNote: { text: string; source: string; href: string };
  sources: readonly [Source, Source, ...Source[]];
  bodyPart: string; description: string; landmark: string; position: string;
  figureDescription: string; figureCaption: string;
  nearby: readonly { name: string; code: string; href: string; distinction: string }[];
  distinction?: string; caution?: string; classification: string | null;
};

type Content = {
  code: string; name: string; kana: string; pinyin: string; location: string; landmark: string;
  distinguish: string; caution: string; sourceUrl: string; sourceLabel: string; positionCheckedAt?: string;
  aliases?: string[]; priorNames?: string[]; classification?: string; history?: string; historyUrl?: string; historyLabel?: string;
  previousSourceUrl?: string; previousSourceLabel?: string;
  bodyPart?: string; nearby?: { name: string; code: string; href: string; distinction: string }[];
};

export type ExtraFigure = {
  view: string; outline: string; details: string;
  marks: readonly (readonly [number, number])[]; anchors?: readonly (readonly [number, number])[];
};
const figuresByCode = { ...headFigures, ...limbFigures } as unknown as Record<string, ExtraFigure>;
export const getExtraPointFigure = (code: string): ExtraFigure | undefined => figuresByCode[code];

const bodyRegions: Record<string, string> = { HN: "頭頸部", CA: "胸腹部", B: "背部", UE: "上肢", LE: "下肢" };
const standardNeighbors: Record<string, readonly [string, string, string]> = {
  "EX-HN1": ["百会", "GV20", "頭頂の基準となる中央の一点。"],
  "EX-HN2": ["神庭", "GV24", "前髪際の上で、顔の正中にある。"],
  "EX-HN4": ["陽白", "GB14", "眉の上にあり、眉そのものの上にはない。"],
  "EX-HN6": ["角孫", "TE20", "耳の上端の高さで、耳そのものではなく頭側にある。"],
  "EX-HN7": ["承泣", "ST1", "正面から見た黒目の中央の真下、眼窩の下縁。"],
  "EX-HN8": ["迎香", "LI20", "小鼻外側の溝で、小鼻の外縁の中ほどの高さにある。"],
  "EX-HN9": ["迎香", "LI20", "鼻の穴の中ではなく、小鼻の外側にある。"],
  "EX-HN14": ["翳風", "TE17", "耳たぶの後ろ、下顎骨と乳様突起の間。"],
  "EX-HN15": ["大椎", "GV14", "第7頸椎の突起の下、背中の正中にある。"],
  "EX-CA1": ["中極", "CV3", "へそから下4寸、腹の正中にある。"],
  "EX-B1": ["大椎", "GV14", "第7頸椎の突起の下、背中の正中にある。"],
  "EX-B2": ["身柱", "GV12", "第3胸椎の突起の下、背中の正中の一点。"],
  "EX-B3": ["脾兪", "BL20", "第11胸椎の高さを目印にする背中のツボ。"],
  "EX-B4": ["三焦兪", "BL22", "第1腰椎の高さで、正中により近い。"],
  "EX-B5": ["命門", "GV4", "第2腰椎の突起の下、背中の正中にある。"],
  "EX-B7": ["腰陽関", "GV3", "第4腰椎の突起の下、腰の正中にある。"],
  "EX-B8": ["腰陽関", "GV3", "十七椎より上、第4腰椎の突起の下にある。"],
  "EX-B9": ["長強", "GV1", "尾骨先端と肛門の間。腰奇は尾骨先端より頭側。"],
  "EX-UE1": ["小海", "SI8", "肘の先端ではなく、肘頭と上腕骨内側の間。"],
  "EX-UE2": ["間使", "PC5", "手首から3寸上で、2本の腱の間の一点。"],
  "EX-UE3": ["陽池", "TE4", "手背側の手首のしわの、小指側寄り。"],
  "EX-UE4": ["中衝", "PC9", "中指の先端。中魁は指の途中にある。"],
  "EX-UE5": ["少商", "LU11", "親指の爪の角付近にあり、指節間関節とは離れる。"],
  "EX-UE6": ["少沢", "SI1", "小指の爪の角付近。小骨空は指の途中にある。"],
  "EX-UE7": ["中渚", "TE3", "薬指・小指側のこぶしの少し手首側。腰痛点はさらに手首寄り。"],
  "EX-UE8": ["労宮", "PC8", "手のひら側にあり、外労宮は手の甲側。"],
  "EX-UE9": ["合谷", "LI4", "親指と人差し指の間でも、指の股より手首に近い。"],
  "EX-UE10": ["中衝", "PC9", "中指の先端。四縫は手のひら側の関節のしわ。"],
  "EX-UE11": ["中衝", "PC9", "中指だけの経穴。十宣は五本の指それぞれを指す。"],
  "EX-LE1": ["梁丘", "ST34", "膝のお皿より上の外側。髖骨は膝に近い高さを目印にする。"],
  "EX-LE2": ["犢鼻", "ST35", "膝蓋骨より下、膝蓋腱の外側。"],
  "EX-LE3": ["血海", "SP10", "膝のお皿の上内側を基準に探す経穴。奇穴とは資料ごとの名称と位置を分けて読む。"],
  "EX-LE4": ["犢鼻", "ST35", "膝蓋腱の反対側、外側にあるくぼみ。"],
  "EX-LE5": ["犢鼻", "ST35", "膝眼のうち、外側の位置に相当する。"],
  "EX-LE6": ["陽陵泉", "GB34", "腓骨頭の前下方。胆囊はそこから足先側。"],
  "EX-LE7": ["足三里", "ST36", "すね外側の基準となる経穴。闌尾はそこから足先側。"],
  "EX-LE8": ["太渓", "KI3", "内くるぶし頂点より後ろ、アキレス腱との間。"],
  "EX-LE9": ["崑崙", "BL60", "外くるぶし頂点より後ろ、アキレス腱との間。"],
  "EX-LE10": ["行間", "LR2", "第1・第2趾の間に限った経穴。八風は四つの趾間を示す。"],
  "EX-LE11": ["厲兌", "ST45", "第2趾の爪の外側。独陰は同じ趾の足裏側。"],
  "EX-LE12": ["大敦", "LR1", "親指の爪の外側の角にある。気端は趾先端の組。"],
};
const writePoint = (row: Content): ExtraPoint => {
  const region = row.code.match(/^EX-([A-Z]+)\d+$/)?.[1] ?? "";
  const slug = row.pinyin.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z]/g, "");
  const figure = getExtraPointFigure(row.code);
  const neighbor = standardNeighbors[row.code];
  const nameSource = region === "LE"
    ? { ...whoNomenclature, href: EXTRA_POINTS_WHO_NOMENCLATURE + "#page=22", note: "3.5節の下肢の表（p. 16）で、名称案のコードと名称を確認しました。" }
    : { ...whoNomenclature, note: `3.5節の${bodyRegions[region]}の表（p. 15）で、名称案のコードと名称を確認しました。` };
  return {
    slug, href: `${EXTRA_POINTS_PATH}/${slug}`, name: row.name, kana: row.kana, code: row.code,
    alternateCodes: [], aliases: [...(row.aliases ?? []), ...(row.priorNames ?? [])],
    pinyin: row.pinyin, landmark: row.landmark, position: row.location,
    bodyPart: row.bodyPart ?? bodyRegions[region],
    description: `${row.name}（${row.code}）の場所。 ${row.location}`,
    figureDescription: figure ? `${row.name}（${row.code}）の位置図。${figure.view}。 ${row.location}` : `${row.name}（${row.code}）の位置の資料`,
    figureCaption: figure ? `${figure.view}（位置関係の模式図）` : "位置は出典の資料で確認できます",
    nearby: row.nearby?.length ? row.nearby : neighbor ? [{ name: neighbor[0], code: neighbor[1], href: "/tsubo/" + neighbor[1].toLowerCase(), distinction: neighbor[2] }] : [],
    distinction: row.distinguish, caution: row.caution,
    nameNote: { text: row.history ?? `WHO名称案では「${row.name}（${row.code}）」と表記されます。`, href: row.historyUrl ?? nameSource.href, source: row.historyLabel ?? nameSource.title },
    sources: [nameSource, { title: row.sourceLabel, href: row.sourceUrl, note: "位置の根拠にした資料です。WHOの名称案は名称・コードの資料として区別しています。", checkedAt: row.positionCheckedAt ?? EXTRA_POINTS_REVISED_AT },
      ...(row.previousSourceUrl && row.previousSourceLabel ? [{ title: row.previousSourceLabel, href: row.previousSourceUrl, note: "現行の位置とは異なる旧版の記載を確認するための資料です。", checkedAt: row.positionCheckedAt ?? EXTRA_POINTS_REVISED_AT }] : [])],
    classification: row.classification ?? null,
  };
};

const numberByRegion = (code: string) => {
  const [, region, no] = code.match(/^EX-([A-Z]+)(\d+)$/) ?? [];
  return Object.keys(bodyRegions).indexOf(region) * 100 + Number(no);
};
export const EXTRA_POINTS: readonly ExtraPoint[] = [
  ...originalPoints,
  ...(extraPointContent as Content[]).map(writePoint),
].sort((a, b) => numberByRegion(a.code) - numberByRegion(b.code));

export function getExtraPointLocationImage(point: Pick<ExtraPoint, "slug" | "figureDescription">) {
  return { src: `/images/acupoints/${point.slug}-location.svg`, width: 292, height: 242, alt: point.figureDescription };
}
