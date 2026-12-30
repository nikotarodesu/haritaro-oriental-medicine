import { onView } from "./types";

// Schematic lower-abdomen coordinates. WHO p.185: GB27 is level with CV4 and
// medial to ASIS; GB28 is medioinferior to both, approximately half a B-cun.
// On this drawing 1 lower-abdomen B-cun is 19 units. Both half-cun spans are
// sqrt(89) units (about 9.43), not a literal patient measurement.
export const lowerAbdomenLandmarks = {
  asis: [174, 204],
  gb27: [171, 201],
  gb28: [166, 209],
} as const;

export const groinLandmarks = { pubicBorderY: 142, inguinalCreaseX: 153 } as const;

// Use the same vertical landmarks in the drawing and the point profiles.
export const chestRibLandmarks = { firstGapY: 77, ribSpacing: 24 } as const;
export const subclavicularLandmarks = { pointY: 52, coracoidMedialX: 200 } as const;
export const flankLandmarks = {
  midaxillaryX: 122,
  fourthGapY: 82,
  sixthGapY: 116,
  ribElevenTip: { x: 145, y: 141 },
  lastRibTip: { x: 110, y: 162 },
  navelY: 181,
} as const;
const { midaxillaryX, fourthGapY, sixthGapY, ribElevenTip, lastRibTip, navelY } = flankLandmarks;

const chestRows = [
  ["lu1", 6, 1], ["st14", 4, 1], ["st15", 4, 2], ["st16", 4, 3], ["st18", 4, 5],
  ["sp17", 6, 5], ["sp18", 6, 4], ["sp19", 6, 3], ["sp20", 6, 2],
  ["ki22", 2, 5], ["ki23", 2, 4], ["ki24", 2, 3], ["ki25", 2, 2], ["ki26", 2, 1],
  ["pc1", 5, 4], ["gb24", 4, 7], ["lr14", 4, 6],
  ["cv17", 0, 4], ["cv18", 0, 3], ["cv19", 0, 2], ["cv20", 0, 1],
] as const;

function onChest() {
  return onView("chest", chestRows.map(([code, outward, space]) => {
    const level = `第${space}肋間（第${space}肋骨と第${space + 1}肋骨の間）`;
    const label = code === "lu1"
      ? "第1肋骨と第2肋骨の間の高さで、胸の中央線から横へ6寸、鎖骨の下のくぼみより外側"
      : outward ? `胸の中央線から横へ${outward}寸、第${space}肋骨と第${space + 1}肋骨の間` : `胸骨の中央で、左右の第${space}肋間と同じ高さ`;
    const guide = outward
      ? `図で${level}を探し、胸骨の中央から横へ${outward}寸の位置を確かめます。${code === "lu1" ? "中府は鎖骨の下のくぼみより外側で、雲門の下にあります。" : ""}`
      : `図の${level}から胸骨に向かって水平にたどります。丸印は胸骨の中央にあります。`;
    return [code, 106 + outward * 14, chestRibLandmarks.firstGapY + (space - 1) * chestRibLandmarks.ribSpacing, "sternum ribs", label, guide];
  }));
}

// Above the navel the xiphisternal junction is 8 units away. Below it the pubic border is 5 units away.
const bellyRows = [
  ["st19", 2, 6], ["st20", 2, 5], ["st21", 2, 4], ["st22", 2, 3],
  ["st23", 2, 2], ["st24", 2, 1], ["st25", 2, 0], ["st26", 2, -1],
  ["st27", 2, -2], ["st28", 2, -3], ["st29", 2, -4],
  ["sp13", 4, -4.3], ["sp14", 4, -1.3], ["sp15", 4, 0], ["sp16", 4, 3],
  ["ki11", 0.5, -5], ["ki12", 0.5, -4], ["ki13", 0.5, -3], ["ki14", 0.5, -2],
  ["ki15", 0.5, -1], ["ki16", 0.5, 0], ["ki17", 0.5, 2], ["ki18", 0.5, 3],
  ["ki19", 0.5, 4], ["ki20", 0.5, 5], ["ki21", 0.5, 6],
  ["cv3", 0, -4], ["cv4", 0, -3], ["cv5", 0, -2], ["cv6", 0, -1.5], ["cv7", 0, -1],
  ["cv8", 0, 0], ["cv9", 0, 1], ["cv10", 0, 2], ["cv11", 0, 3], ["cv12", 0, 4],
  ["cv13", 0, 5], ["cv14", 0, 6],
] as const;

function onAbdomen() {
  return onView("abdomen", bellyRows.map(([code, outward, above]) => {
    const level = above === 0 ? "おへその中心と同じ高さ" : `おへその中心から${above > 0 ? "上" : "下"}へ${Math.abs(above)}寸`;
    const location = outward ? `${level}、おなかの中央線から横へ${outward}寸` : `おなかの中央線上で、${level}`;
    const reference = above > 0 ? "胸骨と剣状突起の境目までを8等分" : "恥骨の上端までを5等分";
    const rowGuide = outward === 0 ? "丸印はおへそを通る中央線上にあります。"
      : outward === 0.5 ? "丸印は腎経の列にあり、胃経の列よりもおへそに近い位置です。"
      : outward === 2 ? "丸印は胃経の列にあります。腎経の列がその内側、脾経の列が外側に並びます。"
      : "丸印は脾経の列にあり、胃経の列より外側です。";
    const guide = code === "cv12"
      ? "胸の中央にある胸骨と、その下に続く小さな突起（剣状突起）の境目と、おへその中央を図で確かめます。その間を8等分したうち、おへそから上へ4つ分（4寸）の高さが中脘です。左右にずれず、おなかの中央線をたどります。"
      : code === "cv8"
      ? "おへその中心を図の丸印で見ます。すぐ上に水分、すぐ下に陰交があり、同じ高さで横にずれると肓兪・天枢・大横の列になります。おへその穴の内側に指を入れる必要はありません。"
      : `${above === 0 ? "図でおへその中央から真横にたどります。" : `おへそから${reference}すると、一つ分が1寸です。`}${rowGuide}`;
    return [code, 106 + outward * 17, 144 - above * (above < 0 ? 19 : 14),
      above === 0 ? "navel abdomenMid" : above > 0 ? "navel chestBottom" : "navel pubis",
      code === "cv8" ? "おへその中央" : location, guide];
  }));
}

export const trunkPoints = {
  ...onChest(),
  ...onAbdomen(),
  ...onView("chest", [
    ["lu2", 190, subclavicularLandmarks.pointY, "collar coracoid", "胸の中央線から横へ6寸、鎖骨の下で肩甲骨の前の突起より内側のくぼみ", "鎖骨を肩の方へたどり、肩甲骨から前に張り出す突起より胸の中央に近いくぼみを図で見ます。中府より上です。"],
    ["st13", 162, subclavicularLandmarks.pointY, "collar sternum", "胸の中央線から横へ4寸で、鎖骨のすぐ下", "胸骨の中央から横へ目を移し、鎖骨の下の縁のすぐ下を見ます。同じ列で第1肋間の庫房より上です。"],
    ["st17", 162, 149, "nipples", "乳頭の中央", "図の丸印は乳頭の中央です。近くの乳根は、胸の中央線からの距離と第5肋間の高さを基準にします。"],
    ["ki27", 134, subclavicularLandmarks.pointY, "collar sternum", "胸の中央線から横へ2寸で、鎖骨のすぐ下", "鎖骨の内端から少し外へたどり、その直下の位置を見ます。同じ高さでも胃経の気戸より胸の中央に近い列です。"],
    ["cv16", 106, 213, "sternum chestJoint", "胸の中央で、胸骨とその下の細い骨とのつなぎ目", "胸骨の中央線を下へたどり、下端に続く小さな骨とつながる境を図で見ます。同じ線でも、胸骨の下にある鳩尾より上です。"],
    ["cv21", 106, 54, "sternum neckNotch", "胸の中央線で、鎖骨の間のくぼみから1寸下", "左右の鎖骨の間にできるくぼみの中央を目印にします。下へ少し進み、胸骨の上部の正面を見ます。くぼみの中にある天突と高さが違います。"],
  ]),
  ...onView("abdomen", [
    ["cv2", 106, 235, "pubis abdomenMid", "下腹部の中央線で、恥骨のつなぎ目のすぐ上", "おへそから真下に続く線を図で見て、下腹部の骨の上端に視線を移します。中央の中極は、そこよりおへそ寄りにあります。"],
    ["cv15", 106, 46, "chestBottom abdomenMid", "胸骨の本体と下の細い骨のつなぎ目より1寸下、中央線上", "みぞおちの図で、胸骨の下端にあるつなぎ目を確かめます。おへそから横へ寄らず、その中央線を少し下がります。巨闕より胸に近い位置です。"],
    ["gb27", ...lowerAbdomenLandmarks.gb27, "navel anteriorIliac", "おへそより3寸下で、骨盤の前の出っ張りより体の中央寄り", "へそから骨度法で3寸下の高さ（関元（CV4）と同じ高さ）で、骨盤の前の出っ張り（上前腸骨棘）より体の中央寄りの点です。"],
    ["gb28", ...lowerAbdomenLandmarks.gb28, "anteriorIliac abdomenMid", "骨盤の前の出っ張りから0.5寸、体の中央へ斜め下", "正面の図で腰骨の先端に注目します。その先端より中央寄りで下方にあり、五枢（GB27）よりも内下方です。図では骨度法の位置関係を示しています。"],
  ]),
  ...onView("flank", [
    ["sp21", midaxillaryX, sixthGapY, "axillaLine sideRibs", "わきの中央から真下に下りた線で、第6肋間", "わきの中央を真下に通る線（中腋窩線）と第6肋間が交わるところです。淵腋（GB22）は同じ線上で、二つ上の第4肋間にあります。"],
    ["gb22", midaxillaryX, fourthGapY, "axillaLine sideRibs", "わきの中央から真下に下りた線で、第4肋間", "体の横からわきの中央に縦線を置き、上から数えた第4肋骨と第5肋骨の間の高さを見ます。同じ第4肋間にある輒筋（GB23）より、骨度法で1寸背中寄りです。"],
    ["gb23", midaxillaryX + 19, fourthGapY, "axillaLine sideRibs", "第4肋間の高さで、わきの中央を通る縦線より1寸前", "淵腋と同じ肋骨の間を見ます。図の高さを変えず、淵腋より胸の前側へ骨度法の1寸分に当たる位置です。高さではなく前後が異なります。"],
    ["gb25", lastRibTip.x, lastRibTip.y + 9, "lastRib flankHip", "体の横で、一番下の第12肋骨の先端のすぐ下", "第12肋骨の自由端は後腋窩線（わきの後ろの縁を通る縦線）より背中側が目印です。京門はその先端のすぐ下で、第11肋骨が目印の章門（LR13）とは別の肋骨です。"],
    ["gb26", ribElevenTip.x, navelY, "ribEleven levelNavel", "体の横で、第11肋骨の先端より下、おへそと同じ高さ", "体の前のおへそから横へ同じ高さを保つ線を図で見ます。第11肋骨の先端の直下にある章門（LR13）より下方で、神闕（CV8）と同じ高さです。"],
    ["lr13", ribElevenTip.x, ribElevenTip.y + 9, "ribEleven lastRib", "体の横で、第11肋骨の自由に終わる先端のすぐ下", "一番下の短い第12肋骨と、その一つ上の第11肋骨を図で見比べます。章門は第11肋骨の自由端のすぐ下です。第12肋骨が目印の京門とは別の骨です。"],
  ]),
  ...onView("hip", [
    ["gb29", 148, 120, "hipFrontPoint hipTrochanter", "骨盤の前の出っ張りと太ももの外の骨の出っ張りの中間", "横から見た図で、前の腰骨の尖りと、股関節の外側で大きく触れる太ももの骨を確認します。二つの中点にあり、股関節の後ろにある環跳より前です。"],
  ]),
  ...onView("groin", [
    ["st30", 134, groinLandmarks.pubicBorderY, "pubisGroin femoral", "恥骨の上端と同じ高さで、下腹部の中央線の横へ2寸、太ももに続く動脈の上", "下腹部の底の骨を起点に、同じ高さのまま横へ視線を移します。図では動脈の線に丸印が重なります。脈を探さず、図で位置を確認します。"],
    ["sp12", groinLandmarks.inguinalCreaseX, groinLandmarks.pubicBorderY, "groinFold femoral", "脚の付け根のしわにあり、太ももへ向かう動脈より外側", "下腹部と太ももが折れ曲がるしわを図で見ます。恥骨の上端と同じ高さで、図の動脈より腰骨側にある点です。脈を探す必要はありません。"],
    ["lr12", 141, groinLandmarks.pubicBorderY, "pubisGroin groinFold", "恥骨の上端と同じ高さで、下腹部の中央線の横へ2.5寸", "下腹部の正中から、恥骨の上縁と同じ高さを横にたどります。気衝より半寸外側です。付け根の内側へ指を入れて探しません。"],
  ]),
  ...onView("pelvis", [
    ["cv1", 106, 149, "perineumFront perineumBack", "会陰の中央で、外性器の後ろ側と肛門の間の中点", "前後の位置関係を図で確認します。男性では陰嚢の後ろの縁、女性では外陰部の後ろで左右が合わさる位置を前の目印とし、肛門との中間です。自分で押したり器具を使ったりしません。"],
  ]),
  ...onView("thighFront", [
    ["st31", 98, 67, "thighHip anteriorMuscles", "太ももの前の上部で、三つの筋肉が集まるくぼみ", "骨盤の前の出っ張りより下で、太ももの前の中央の筋肉、斜めに走る筋肉、外側の筋肉が近づくところを図で見ます。"],
    ["st32", 90, 165, "thighHip patella", "ひざのお皿の上外側と骨盤の前端を結ぶ線で、お皿の上縁から上へ6寸", "ひざのお皿の上の縁の外端から、腰骨の前の出っ張りへ線を思い浮かべます。太ももの前外側で、陰市より3寸上です。"],
    ["st33", 96, 198, "patella thighMuscle", "ひざのお皿の上縁から上へ3寸で、太ももの前の腱の外側", "ひざのお皿の上縁を目印に太ももの方へ少し進み、前の筋肉からお皿へ続くすじの外側を見ます。伏兎はもっと太ももの上です。"],
    ["sp11", 155, 109, "thighGroin patella", "太ももの内側で、衝門からひざのお皿の内上端へ向かう線の上から3分の1", "脚の付け根の衝門とひざのお皿の上の内側を図でつなぎます。前から斜めに走る筋肉と内側の筋肉の間を動脈が通るので、図で確認してください。"],
    ["lr9", 150, 187, "innerThigh patella", "ひざのお皿の上縁から4寸上で、太ももの内側の二つの筋肉の間", "内ひざから太ももの上へ視線を移し、前を斜めに走る筋肉と内側の細長い筋肉の間を図で見ます。脚の付け根の陰廉よりひざが近い位置です。"],
    ["lr10", 151, 84, "thighSt30 innerThigh", "気衝からひざへ3寸、太ももの内側の上部", "脚の付け根の気衝を図で起点にし、太ももの内側へ短く下がります。足五里は陰廉より1寸ひざ寄りです。動脈の近くなので押して確かめません。"],
    ["lr11", 151, 73, "thighSt30 innerThigh", "気衝からひざへ2寸、太ももの内側の付け根寄り", "下腹部の気衝から脚へ向かう方向を図で見ます。同じ太ももの内側でも、足五里より付け根のしわに近い位置です。"],
  ]),
  ...onView("thighSide", [
    ["gb31", 114, 134, "outerBand outerKnee", "直立して腕を下げたときの中指先の高さで、太ももの外側の帯状のすじ（腸脛靱帯）の後ろのくぼみ", "体を安定させて腕を自然に下げ、指先の高さを図の太もも外側と比べます。太ももの外を縦に通る帯状のすじの少し背中側です。"],
    ["gb32", 113, 169, "outerBand outerKneeCrease", "ひざ裏のしわより骨度法で7寸上で、太ももの外を通る帯状のすじの後ろ", "ひざ裏のしわの高さから腰側に進み、太ももの外のすじの後ろを見ます。腕を下ろした指先で探す風市よりひざ寄りで、ひざの骨のすぐ上の膝陽関より上です。"],
    ["gb33", 111, 215, "outerKnee outerTendons", "ひざ外側の骨の出っ張りの後ろ上で、太ももの外のすじと後ろの腱の間", "ひざの外側に出る硬い骨を先に見ます。その後ろ上にある、外側の帯状のすじと太ももの後ろの腱の間です。陽陵泉はひざより下の腓骨頭の前下方です。"],
  ]),
};
