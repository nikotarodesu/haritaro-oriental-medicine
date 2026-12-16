import type { NearbyComparison } from "./nearbyComparisons";

const firstGuidesRevisedAt = "2026-12-02";
const newGuidesRevisedAt = "2026-12-16";

type ComparisonGuideContent = {
  id: NearbyComparison["id"];
  slug: string;
  title: string;
  cardSummary: string;
  description: string;
  caption: string;
  landmarkHeading: string;
  landmark: string;
  note?: string;
  pointNotes?: Readonly<Partial<Record<string, string>>>;
  revisedAt?: string;
  practice?: boolean;
  referenceCode?: string;
};

const guides: readonly ComparisonGuideContent[] = [
  {
    id: "forearm",
    practice: true,
    slug: "pc6-pc5-pc4",
    title: "内関・間使・郄門の違い",
    cardSummary: "手首のしわからひじへ、内関は2寸、間使は3寸、郄門は5寸。",
    description: "内関（PC6）・間使（PC5）・郄門（PC4）は、手のひら側の前腕に並ぶツボ。手首のしわからひじへ2寸・3寸・5寸の違いを一枚の図で比べます。",
    caption: "手のひらを上に向けた前腕",
    landmarkHeading: "手首のしわから測る",
    landmark: "手首とひじのしわの間を12等分し、1区切りを1寸とします。3穴とも長掌筋の腱と橈側手根屈筋の腱の間にあります。",
    note: "長掌筋の腱がない場合は、同じ高さで橈側手根屈筋の腱の小指側を目印にします。",
  },
  {
    id: "elbow",
    practice: true,
    slug: "li11-lu5-pc3",
    title: "曲池・尺沢・曲沢の違い",
    cardSummary: "力こぶの腱の親指側が尺沢、小指側が曲沢。曲池は尺沢とひじの外側の骨の中間。",
    description: "曲池（LI11）・尺沢（LU5）・曲沢（PC3）の位置を一枚の図で比較。ひじの外側の骨と、力こぶから続く腱の親指側・小指側を見分けます。",
    caption: "手のひらを上に向けたときのひじ",
    landmarkHeading: "ひじを曲げたときの目印",
    landmark: "尺沢と曲沢は、ひじの前のしわにあるくぼみです。図の外側の骨は上腕骨外側上顆です。ひじを深く曲げると、曲池はしわの外側の端にできるくぼみを目印にできます。",
    pointNotes: {
      li11: "尺沢と外側の骨の中間",
      lu5: "力こぶの腱の親指側",
      pc3: "力こぶの腱の小指側",
    },
  },
  {
    id: "shin",
    practice: true,
    slug: "st36-st37-st38",
    title: "足三里・上巨虚・条口の違い",
    cardSummary: "ひざ下の外側のくぼみから足首へ、足三里は3寸、上巨虚は6寸、条口は8寸。",
    description: "足三里（ST36）・上巨虚（ST37）・条口（ST38）の位置を一枚の図で比較。ひざ下の外側のくぼみから足首へ3寸・6寸・8寸の位置を、目盛りで確認できます。",
    caption: "前から見た右脚",
    landmarkHeading: "ひざ下のくぼみから測る",
    landmark: "ひざを曲げると、お皿の下の太いすじの外側に犢鼻（ST35）のくぼみができます。そこから足首の前の解谿（ST41）までの線を16等分し、1目盛りを1寸とします。3穴とも、すねの骨の外側にある前脛骨筋の上です。",
  },
  {
    id: "ear",
    slug: "te21-si19-gb2",
    title: "耳門・聴宮・聴会の違い",
    cardSummary: "耳の入口の小さな突起を目印に、上が耳門、中央が聴宮、下が聴会。",
    description: "耳門（TE21）・聴宮（SI19）・聴会（GB2）の違いを一枚の図で比較。耳の入口の前にある耳珠を目印に、上・中央・下のくぼみで見分けます。",
    caption: "耳の前を横から見た図",
    landmarkHeading: "耳の入口にある耳珠を目印にする",
    landmark: "耳珠（じじゅ）は耳の穴の前にある小さな突起です。耳門は耳珠の上の切れ込みの前、聴宮は耳珠の中央の前、聴会は耳珠とその下側に向かい合う小さな突起の間にある切れ込みの前です。",
    note: "WHOの注では、耳門と聴宮は口を少し開けたとき、聴会は口を開けたときのくぼみを目印にしています。",
    pointNotes: {
      te21: "耳珠より上の切れ込みの前",
      si19: "耳珠の中央と同じ高さで、その前",
      gb2: "耳珠より下の切れ込みの前",
    },
    revisedAt: newGuidesRevisedAt,
    practice: true,
  },
  {
    id: "ankle",
    slug: "ki3-ki6-lr4",
    title: "太谿・照海・中封の違い",
    cardSummary: "内くるぶしの後ろが太谿、1寸下が照海、前が中封。",
    description: "太谿（KI3）・照海（KI6）・中封（LR4）の違いを図で比較。内くるぶしを起点に、後ろのアキレス腱側・下・前のすじの内側を見分けます。",
    caption: "足首を内側から見た図",
    landmarkHeading: "内くるぶしを起点に前・下・後ろを見分ける",
    landmark: "太谿は内くるぶしの出っ張りとアキレス腱の間、照海は出っ張りから下へ1骨度寸のくぼみです。中封は内くるぶしの前で、前脛骨筋腱（足首を上へ起こすときに張るすじ）より内側にあります。",
    pointNotes: {
      ki3: "内くるぶしとアキレス腱の間",
      ki6: "内くるぶしの出っ張りから1寸下",
      lr4: "内くるぶしの前、足首を起こすすじの内側",
    },
    revisedAt: newGuidesRevisedAt,
    practice: true,
  },
  {
    id: "shoulder",
    slug: "li15-te14",
    title: "肩髃・肩髎の違い",
    cardSummary: "肩先の骨を目印に、胸側のくぼみが肩髃、背中側が肩髎。",
    description: "肩髃（LI15）と肩髎（TE14）の違いを図で比較。腕を横へ上げたときに肩峰の前後にできる、胸側と背中側のくぼみを見分けます。",
    caption: "肩の外側を横から見た図。左が胸側、右が背中側。",
    landmarkHeading: "肩の先にある肩峰を目印にする",
    landmark: "腕を横へ上げると、肩峰（けんぽう）の前後に二つのくぼみができます。前のくぼみが肩髃、後ろのくぼみが肩髎です。",
    pointNotes: {
      li15: "肩峰の前にできる胸側のくぼみ",
      te14: "肩峰の後ろにできる背中側のくぼみ",
    },
    revisedAt: newGuidesRevisedAt,
    practice: true,
    referenceCode: "gb21",
  },
];

export const ATLAS_COMPARISON_GUIDES = guides.map(guide => ({
  ...guide,
  href: `/tsubo/compare/${guide.slug}`,
  revisedAt: guide.revisedAt ?? firstGuidesRevisedAt,
}));

export type AtlasComparisonGuide = (typeof ATLAS_COMPARISON_GUIDES)[number];

export function getAtlasComparisonGuide(id: NearbyComparison["id"]) {
  return ATLAS_COMPARISON_GUIDES.find(guide => guide.id === id);
}
