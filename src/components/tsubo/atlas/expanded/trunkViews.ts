import { chestRibLandmarks, flankLandmarks, groinLandmarks, lowerAbdomenLandmarks, subclavicularLandmarks } from "@/data/tsubo/atlas/expanded/trunk";
import { feature as f, type View } from "./views";

const { pubicBorderY, inguinalCreaseX } = groinLandmarks;
const { asis } = lowerAbdomenLandmarks;
const { firstGapY, ribSpacing } = chestRibLandmarks;
const { coracoidMedialX } = subclavicularLandmarks;
const { midaxillaryX, fourthGapY, sixthGapY, ribElevenTip, lastRibTip, navelY } = flankLandmarks;

const chestOutline = "M88 22H124Q124 39 145 36L179 35Q203 36 208 59L203 127Q191 163 200 213L197 234Q156 254 106 254Q55 254 16 234L12 213Q20 163 9 127L4 59Q9 36 33 35L67 36Q88 39 88 22Z";
const abdomenOutline = "M22 29Q41 21 58 22Q89 43 106 36Q123 43 154 22Q171 21 190 29Q197 62 187 98Q183 137 191 176Q200 227 178 255Q146 269 106 268Q65 269 34 255Q12 227 21 176Q30 137 25 98Q15 62 22 29Z";
const chestRibs = Array.from({ length: 8 }, (_, index) => {
  const y = firstGapY + (index - 0.5) * ribSpacing;
  return `M116 ${y}Q146 ${y - 4} 195 ${y + 3}M96 ${y}Q66 ${y - 4} 17 ${y + 3}`;
}).join(" ");
const sideRibs = [fourthGapY - 10, fourthGapY + 10, sixthGapY - 10, sixthGapY + 10]
  .map(y => `M75 ${y + 1}Q${midaxillaryX} ${y - 2} 174 ${y + 1}`).join(" ");
const thighTendon = "M108 48Q78 98 91 156Q98 185 104 213Q114 201 116 170Q125 90 108 48Z";
const thighBand = "M132 42Q143 85 136 135Q127 199 134 241";

export const trunkViews = {
  chest: {
    name: "胸の正面", area: "chest", direction: "front", outline: chestOutline,
    details: ["M17 133Q48 124 73 147Q84 156 93 145M119 145Q130 156 139 147Q164 124 195 133",
      "M13 212Q51 209 99 222M113 222Q161 209 199 212"],
    features: {
      sternum: f("胸の中央の骨（胸骨）", 86, 109, "M98 44Q106 40 114 44V207L106 213L98 207Z M103 213L106 229L110 213"),
      ribs: f("肋骨（間の溝が肋間）", 178, 197, chestRibs),
      nipples: f("乳頭の中央", 182, 137, "M46 149a4 4 0 1 0 8 0a4 4 0 1 0-8 0M158 149a4 4 0 1 0 8 0a4 4 0 1 0-8 0", "soft"),
      collar: f("鎖骨", 53, 38, "M97 48Q78 37 55 41L26 42M115 48Q134 37 157 41L186 42"),
      coracoid: f("肩甲骨の前の突起", 189, 69, `M${coracoidMedialX + 2} 49Q${coracoidMedialX + 1} 49 ${coracoidMedialX} 53L${coracoidMedialX + 2} 57`),
      chestJoint: f("胸骨の下のつなぎ目", 94, 225, "M97 213H115"),
      neckNotch: f("鎖骨の間のくぼみ", 106, 28, "M93 38Q106 48 119 38", "soft"),
    },
  },
  abdomen: {
    name: "おなかの正面", area: "abdomen", direction: "front", outline: abdomenOutline,
    details: ["M21 73Q55 72 106 43Q157 72 191 73", "M29 110Q37 133 30 151M183 110Q175 133 182 151", "M24 206Q58 222 90 255M188 206Q154 222 122 255"],
    features: {
      navel: f("おへその中心", 93, 155, "M106 139a5 5 0 1 0 0 10a5 5 0 1 0 0-10", "soft"),
      chestBottom: f("胸骨の下のつなぎ目", 89, 28, "M98 24V32H114V24M100 33L106 47L112 33"),
      abdomenMid: f("おなかの中央線", 96, 95, "M106 42V136M106 152V239", "guide"),
      pubis: f("下腹部の骨（恥骨）", 122, 252, "M66 247Q87 240 102 240H110Q125 240 146 247"),
      anteriorIliac: f("骨盤の前の出っ張り", 191, 195, `M189 174Q176 185 ${asis.join(" ")}L181 210M23 174Q36 185 ${212 - asis[0]} ${asis[1]}L31 210`),
    },
  },
  flank: {
    name: "わき腹・おなかは右", area: "flank", direction: "side",
    outline: "M72 41Q80 22 119 29L167 37Q192 43 192 82Q196 113 181 139Q184 166 192 187Q209 221 195 251L170 271L82 266Q58 238 66 203Q76 179 72 153Q54 103 61 60Z",
    details: ["M71 51Q101 49 122 46Q141 49 150 40", "M82 202Q136 198 167 216", "M165 215Q177 228 198 230"],
    features: {
      axillaLine: f("わきの中央からの線", 112, 54, `M${midaxillaryX} 47V132`, "guide"),
      sideRibs: f("わき腹の第4〜7肋骨", 165, 103, sideRibs),
      ribEleven: f("第11肋骨の先端", 163, 142, `M79 134Q96 136 ${ribElevenTip.x} ${ribElevenTip.y}`),
      lastRib: f("第12肋骨の先端", 93, 154, `M77 148Q87 156 ${lastRibTip.x} ${lastRibTip.y}`),
      levelNavel: f("おへそと同じ高さ", 185, 181, `M128 ${navelY}H188`, "guide"),
      flankHip: f("骨盤の前の出っ張り", 139, 207, "M79 211Q113 195 143 204Q156 209 159 218L148 229"),
    },
  },
  hip: {
    name: "股関節の外側・前は右", area: "pelvis", direction: "side",
    outline: "M76 26Q117 15 167 39Q181 50 183 76Q183 110 168 150Q179 197 162 262H84Q85 218 65 193Q43 166 48 133Q57 104 64 72Z",
    details: ["M64 120Q111 112 164 125", "M123 165Q154 137 161 110"],
    features: {
      hipFrontPoint: f("骨盤の前の出っ張り", 170, 64, "M59 92Q96 45 140 49Q159 49 171 72L158 89Q130 74 112 90"),
      hipTrochanter: f("太ももの外の骨の突起", 109, 174, "M111 248L109 182Q105 171 125 168L142 151Q156 148 153 161L135 187L136 248"),
    },
  },
  groin: {
    name: "脚の付け根の正面", area: "pelvis", direction: "front",
    outline: "M26 44Q52 32 106 38Q160 32 187 44Q181 78 190 113Q204 152 193 192L185 251H128L106 184L84 251H27L19 192Q8 152 22 113Q31 78 26 44Z",
    details: ["M100 63Q105 68 112 63", "M106 144V184"],
    features: {
      pubisGroin: f("下腹部の骨の上の縁", 101, 153, `M75 148Q85 ${pubicBorderY} 106 ${pubicBorderY}Q127 ${pubicBorderY} 137 148`),
      groinFold: f("脚の付け根のしわ", 174, 114, `M28 96Q42 118 ${212 - inguinalCreaseX} ${pubicBorderY}Q83 161 106 173Q129 161 ${inguinalCreaseX} ${pubicBorderY}Q170 118 184 96`, "guide"),
      femoral: f("太ももへ向かう動脈", 153, 188, `M141 107Q138 123 134 ${pubicBorderY}Q130 164 139 215`, "soft"),
    },
  },
  pelvis: {
    name: "骨盤の底・体の前は上", area: "pelvis", direction: "side",
    outline: "M77 40Q106 29 135 40Q161 55 167 100V211Q163 246 136 258Q106 266 76 258Q49 246 45 211V100Q51 55 77 40Z",
    details: ["M106 77V247", "M62 57H150", "M62 246H150"],
    features: {
      perineumFront: f("前の目印／外性器の後縁", 88, 108, "M97 110H115", "guide"),
      perineumBack: f("中央の目印（肛門）", 89, 187, "M106 183a5 5 0 1 0 0 10a5 5 0 1 0 0-10", "soft"),
      tailTip: f("後ろの目印（尾骨）", 123, 245, "M99 230L106 246L112 235"),
    },
  },
  thighFront: {
    name: "太ももの前・腰は上", area: "thigh", direction: "front",
    outline: "M69 34Q110 19 153 37Q174 54 174 89Q179 123 158 179Q148 211 147 237L145 272H75L73 237Q72 197 62 163Q48 120 50 79Q51 54 69 34Z",
    details: ["M66 89Q68 156 91 206", "M144 80Q130 127 122 193", "M75 248Q110 259 145 248"],
    features: {
      thighHip: f("骨盤の前の出っ張り", 83, 46, "M59 51Q77 31 98 40L95 49Q125 62 151 64"),
      thighMuscle: f("太ももの前の筋肉と腱", 80, 117, thighTendon, "soft"),
      anteriorMuscles: f("太ももの前の／3つの筋肉の境", 67, 101, `${thighTendon} M80 58Q82 67 92 90L93 178M100 57Q109 73 140 98L151 128`, "soft"),
      patella: f("ひざのお皿", 130, 252, "M86 231Q110 227 134 231Q132 246 110 253Q88 246 86 231Z"),
      innerThigh: f("内ももの筋肉の境", 155, 148, "M100 50Q124 84 146 116Q158 147 144 201L132 227", "soft"),
      thighGroin: f("脚の付け根の衝門", 177, 73, "M166 48h-1M166 48L134 231", "guide"),
      thighSt30: f("脚の付け根の気衝", 174, 48, "M141 51H160M151 51V84", "guide"),
    },
  },
  thighSide: {
    name: "太ももの外側・前は右", area: "thigh", direction: "side",
    outline: "M69 42Q109 20 158 41Q173 58 174 89Q173 132 157 173Q146 207 154 235Q157 249 140 272H82Q84 247 76 231Q80 204 73 176Q60 125 55 96Q51 60 69 42Z",
    details: ["M76 107Q92 150 101 201", "M80 243Q111 233 149 244"],
    features: {
      outerBand: f("外ももを縦に走るすじ", 146, 115, thighBand, "soft"),
      outerKnee: f("ひざ外側の骨の出っ張り", 136, 216, "M115 223Q129 217 149 228Q150 241 141 248L124 246Q115 240 115 223Z"),
      outerKneeCrease: f("ひざ裏のしわの高さ", 95, 260, "M78 246H148", "guide"),
      outerTendons: f("外側のすじと／もも裏の腱", 86, 192, `${thighBand} M90 150Q97 179 98 206L99 232`, "soft"),
    },
  },
} satisfies Record<string, View>;
