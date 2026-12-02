// Each group uses the published location of the point, not other landmarks
// mentioned in its description (e.g. a distance measured from the ankle).
export const regionSections: Record<string, readonly (readonly [label: string, codes: string])[]> = {
  "head-face": [
    ["額の生え際・頭頂", "st8 bl3 bl4 bl5 bl6 bl7 bl8 gb13 gb15 gb16 gb17 gb18 gv20 gv21 gv22 gv23 gv24"],
    ["後頭部・首の後ろ", "bl9 bl10 gb19 gb20 gv15 gv16 gv17 gv18 gv19"],
    ["こめかみ・耳の周り", "si19 te17 te18 te19 te20 te21 te22 gb2 gb3 gb4 gb5 gb6 gb7 gb8 gb9 gb10 gb11 gb12"],
    ["額・目・頬", "st1 st2 st3 si18 bl1 bl2 te23 gb1 gb14"],
    ["鼻・口・あご", "li19 li20 st4 st5 st6 st7 gv25 gv26 gv27 gv28 cv24"],
  ],
  "neck-shoulder": [
    ["首の前・横", "li17 li18 st9 st10 st11 st12 si16 si17 te16 cv22 cv23"],
    ["首の付け根・肩", "li15 li16 si9 si10 si12 si15 te14 te15 gb21 gv14"],
  ],
  "chest-abdomen": [
    ["鎖骨の下・胸の前", "lu1 lu2 st13 st14 st15 st16 st17 st18 sp17 sp18 sp19 sp20 ki22 ki23 ki24 ki25 ki26 ki27 pc1 cv16 cv17 cv18 cv19 cv20 cv21"],
    ["胸の横・わき腹", "sp21 gb22 gb23 gb24 gb26 lr13 lr14"],
    ["へその上", "st19 st20 st21 st22 st23 st24 sp16 ki17 ki18 ki19 ki20 ki21 cv9 cv10 cv11 cv12 cv13 cv14 cv15"],
    ["へその高さ", "st25 sp15 ki16 cv8"],
    ["へその下・骨盤", "st26 st27 st28 st29 st30 sp12 sp13 sp14 ki11 ki12 ki13 ki14 ki15 gb27 gb28 lr12 cv1 cv2 cv3 cv4 cv5 cv6 cv7"],
  ],
  "back-lumbar": [
    ["肩甲骨・背中の上部", "si11 si13 si14 bl11 bl12 bl13 bl14 bl15 bl16 bl17 bl41 bl42 bl43 bl44 bl45 bl46 gv9 gv10 gv11 gv12 gv13"],
    ["背中の下部・肋骨の下端", "bl18 bl19 bl20 bl21 bl47 bl48 bl49 bl50 gb25 gv6 gv7 gv8"],
    ["腰", "bl22 bl23 bl24 bl25 bl26 bl51 bl52 gv3 gv4 gv5"],
    ["仙骨・尾骨・お尻", "bl27 bl28 bl29 bl30 bl31 bl32 bl33 bl34 bl35 bl53 bl54 gv1 gv2"],
  ],
  "upper-limb": [
    ["わき・上腕", "lu3 lu4 li13 li14 ht1 ht2 pc2 te11 te12 te13"],
    ["ひじ周り", "lu5 li11 li12 ht3 si8 pc3 te10"],
    ["前腕", "lu6 lu7 lu8 li6 li7 li8 li9 li10 ht4 ht5 ht6 si6 si7 pc4 pc5 pc6 te5 te6 te7 te8 te9"],
    ["手首", "lu9 li5 ht7 si4 si5 pc7 te4"],
    ["手のひら・手の甲・指", "lu10 lu11 li1 li2 li3 li4 ht8 ht9 si1 si2 si3 pc8 pc9 te1 te2 te3"],
  ],
  "lower-limb": [
    ["脚の付け根・太もも", "st31 st32 st33 st34 sp10 sp11 bl36 bl37 gb29 gb30 gb31 gb32 lr9 lr10 lr11"],
    ["ひざ周り", "st35 sp9 bl38 bl39 bl40 ki10 gb33 gb34 lr7 lr8"],
    ["すね・ふくらはぎ", "st36 st37 st38 st39 st40 sp6 sp7 sp8 bl55 bl56 bl57 bl58 bl59 ki7 ki8 ki9 gb35 gb36 gb37 gb38 gb39 lr5 lr6"],
    ["足首・かかと", "st41 sp5 bl60 bl61 bl62 ki3 ki4 ki5 ki6 gb40 lr4"],
    ["足の甲・足裏・足指", "st42 st43 st44 st45 sp1 sp2 sp3 sp4 bl63 bl64 bl65 bl66 bl67 ki1 ki2 gb41 gb42 gb43 gb44 lr1 lr2 lr3"],
  ],
};

// Contiguous bands keep the published meridian numbering intact.
// The numbers are inclusive end points.
export const meridianSections: Partial<Record<string, readonly (readonly [end: number, label: string])[]>> = {
  LI: [[5, "指・手・手首"], [14, "前腕・ひじ・上腕"], [20, "肩・首・鼻"]],
  ST: [[8, "顔・頭"], [18, "首・胸"], [30, "腹・脚の付け根"], [35, "太もも・ひざ"], [45, "すね・足首・足先"]],
  SP: [[5, "足指・足首"], [11, "すね・ひざ・太もも"], [16, "脚の付け根・腹"], [21, "胸"]],
  BL: [[10, "目頭・頭・首の後ろ"], [21, "背中"], [35, "腰・仙骨・尾骨"], [40, "太ももの裏・ひざ裏"], [54, "背中・腰・お尻"], [59, "ふくらはぎ"], [67, "足首・足先"]],
  KI: [[6, "足裏・足首"], [10, "すね・ひざ裏"], [21, "腹"], [27, "胸・鎖骨の下"]],
  TE: [[4, "指・手・手首"], [10, "前腕・ひじ"], [16, "上腕・肩・首"], [23, "耳の周り・眉"]],
  GB: [[12, "目尻・こめかみ・耳の周り"], [21, "額・頭・首・肩"], [30, "胸・わき腹・お尻"], [39, "太もも・ひざ・すね"], [44, "足首・足先"]],
  GV: [[5, "尾骨・仙骨・腰"], [14, "背中・首の付け根"], [24, "首の後ろ・頭"], [28, "鼻・口"]],
  CV: [[7, "会陰・下腹"], [15, "へそ・上腹"], [21, "胸"], [24, "首・あご"]],
};
