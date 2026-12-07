export interface SolarTermInfo {
  id: string;
  name: string;
  kana: string;
  month: number;
  approxDay: number; // おおよその開始日（平年）
  periodStr: string;
  fiveSeason: "春（木）" | "夏（火）" | "秋（金）" | "冬（水）" | "土用（土）";
  organ: string; // 関連臓腑（例: "肝・胆", "肺・大腸", "脾・胃"）
  catchphrase: string; // 今日の養生キャッチコピー
  classicQuote: string; // 『黄帝内経・素問』四気調神大論などの金言
  dietAdvice: string; // 🌿 食養生
  lifestyleAdvice: string; // 🚶 生活習慣・心の養生
  tsuboName: string; // 🎯 おすすめツボ名
  tsuboId: string; // 経穴ID（リンク用）
  tsuboTip: string; // ツボの押し方・作用
  themeTag: string; // 和の装飾タグ
}

// 二十四節気（24件）の通年マスターデータ
export const SOLAR_TERMS: SolarTermInfo[] = [
  // --- 春（木・肝・昇発期） ---
  {
    id: "risshun",
    name: "立春",
    kana: "りっしゅん",
    month: 2,
    approxDay: 4,
    periodStr: "2月4日頃〜2月18日頃",
    fiveSeason: "春（木）",
    organ: "肝・胆",
    catchphrase: "今の季節は【春の始まり】です。暦の上では春の始まりですが、寒さはまだ続きます。",
    classicQuote: "『素問・四気調神大論』「春三月、此謂発陳。天地倶生、万物以栄。夜臥早起、広歩於庭」",
    dietAdvice: "セリ、フキノトウ、菜の花など、春先の山菜や青菜が出回り始める頃です。香りの強い食材が春の食卓らしい顔ぶれです。",
    lifestyleAdvice: "朝の散歩など、軽く体を動かす機会を作る頃です。寒さは残るので、服装は冬のままが無難です。",
    tsuboName: "太衝",
    tsuboId: "taishou",
    tsuboTip: "足の甲の「太衝」を、息を吐きながらゆっくり押します。伝統的には、春に上向きになりやすい気と結びつけて語られてきたツボです。",
    themeTag: "春の始まり・発陳"
  },
  {
    id: "usui",
    name: "雨水",
    kana: "うすい",
    month: 2,
    approxDay: 19,
    periodStr: "2月19日頃〜3月5日頃",
    fiveSeason: "春（木）",
    organ: "肝・胆",
    catchphrase: "今の季節は【雪解けの頃】です。雪が雨に変わり始めますが、三寒四温で寒暖差の大きい時期です。",
    classicQuote: "『千金月令』「春気微陽、上行而散、下寒猶在、宜温下凍上」",
    dietAdvice: "ニラ、新玉ねぎ、生姜など、体を温める食材が食卓に増える頃です。",
    lifestyleAdvice: "上半身は軽めに、足元や腰回りは冷やさない服装が、昔からの知恵とされます。",
    tsuboName: "三陰交",
    tsuboId: "sanyinkou",
    tsuboTip: "足首の「三陰交」を手で温めたり、ゆっくり押したりします。下半身の冷えが気になる季節に、昔から取り上げられてきたツボです。",
    themeTag: "草木萌動・三寒四温"
  },
  {
    id: "keichitsu",
    name: "啓蟄",
    kana: "けいちつ",
    month: 3,
    approxDay: 6,
    periodStr: "3月6日頃〜3月20日頃",
    fiveSeason: "春（木）",
    organ: "肝・胆",
    catchphrase: "今の季節は【虫が目覚める頃】です。気温が上がり始め、冬ごもりの虫が出てくる頃とされます。",
    classicQuote: "『素問』「生而勿殺、予而勿奪、賞而勿罰、此春気之応、養生之道也」",
    dietAdvice: "春キャベツ、アスパラガスなど春野菜が出そろう頃です。レモンのような酸味のある食材も食卓に増えます。",
    lifestyleAdvice: "冬の運動不足を少しずつ解く頃です。激しい運動ではなく、散歩やストレッチから始める人が多い時期です。",
    tsuboName: "陽陵泉",
    tsuboId: "youryousen",
    tsuboTip: "膝の外側下の「陽陵泉」をゆっくりほぐします。伝統的には、筋や体のこわばりと結びつけて語られてきました。",
    themeTag: "蟄虫啓戸・陽気上昇"
  },
  {
    id: "shunbun",
    name: "春分",
    kana: "しゅんぶん",
    month: 3,
    approxDay: 21,
    periodStr: "3月21日頃〜4月4日頃",
    fiveSeason: "春（木）",
    organ: "肝・胆",
    catchphrase: "今の季節は【昼と夜が同じ長さ】です。ここから昼が少しずつ長くなります。",
    classicQuote: "『春秋繁露』「春分者、陰陽相半也、故昼夜均而寒暑平」",
    dietAdvice: "たけのこ、わかめなど春の食材が旬の頃です。",
    lifestyleAdvice: "夕方の明るさが戻ってくる頃です。夜更かしが増えやすいので、就寝前の画面時間は控えめに。",
    tsuboName: "太衝",
    tsuboId: "taishou",
    tsuboTip: "足の「太衝」と手の「合谷」をゆっくり押します。この組み合わせは「四関」と呼ばれ、古典から取り上げられてきました。",
    themeTag: "陰陽調和・自律神経"
  },
  {
    id: "seimei",
    name: "清明",
    kana: "せいめい",
    month: 4,
    approxDay: 5,
    periodStr: "4月5日頃〜4月19日頃",
    fiveSeason: "春（木）",
    organ: "肝・胆",
    catchphrase: "今の季節は【万物が清く明るい頃】です。草木の芽が伸び、空気が明るくなる季節です。",
    classicQuote: "『暦便覧』「万物発して清浄明潔なれば、此芽は何の草と知れる也」",
    dietAdvice: "新じゃがいも、いちごなど、春の実りが出そろう頃です。",
    lifestyleAdvice: "外を歩くのに良い気候です。春風が強い日は、薄着になりすぎないように。",
    tsuboName: "風池",
    tsuboId: "fuuchi",
    tsuboTip: "首の後ろの「風池」を親指でゆっくり押し上げます。伝統的には、風の影響を受けやすい場所とされてきました。",
    themeTag: "清浄明潔・春風発散"
  },
  {
    id: "kokuu",
    name: "穀雨",
    kana: "こくう",
    month: 4,
    approxDay: 20,
    periodStr: "4月20日頃〜5月4日頃",
    fiveSeason: "春（木）",
    organ: "肝・脾",
    catchphrase: "今の季節は【春の雨の頃】です。雨が増えて田畑を潤す季節で、湿気も増えてきます。",
    classicQuote: "『素問』「春応在肝、夏応在心、長夏応在脾…」",
    dietAdvice: "小豆、そら豆、ハトムギなど、豆類や穀物が食卓に増える頃です。",
    lifestyleAdvice: "雨の日は体が重く感じやすい時期です。除湿や換気で、部屋の湿気をためない工夫を。",
    tsuboName: "足三里",
    tsuboId: "ashisanri",
    tsuboTip: "すねの「足三里」をゆっくり押します。伝統的には、胃腸の働きと結びつけて語られてきた代表的なツボです。",
    themeTag: "百穀春雨・脾胃準備"
  },

  // --- 夏（火・心・蕃秀期） ---
  {
    id: "rikka",
    name: "立夏",
    kana: "りっか",
    month: 5,
    approxDay: 5,
    periodStr: "5月5日頃〜5月20日頃",
    fiveSeason: "夏（火）",
    organ: "心・小腸",
    catchphrase: "今の季節は【夏の始まり】です。新緑が濃くなり、陽気が盛んになってきます。",
    classicQuote: "『素問・四気調神大論』「夏三月、此謂蕃秀。天地気交、万物華実。夜臥早起、無厭於日」",
    dietAdvice: "トマト、きゅうり、緑茶など、夏野菜と冷たい飲み物が増え始める頃です。",
    lifestyleAdvice: "日差しが強くなります。活動量は増やしつつ、汗をかきすぎないよう水分をこまめに取りましょう。",
    tsuboName: "曲池",
    tsuboId: "kyokuchi",
    tsuboTip: "肘の「曲池」をゆっくり押します。伝統的には、体の熱と結びつけて語られてきました。",
    themeTag: "新緑初夏・心火養生"
  },
  {
    id: "shouman",
    name: "小満",
    kana: "しょうまん",
    month: 5,
    approxDay: 21,
    periodStr: "5月21日頃〜6月5日頃",
    fiveSeason: "夏（火）",
    organ: "心・脾",
    catchphrase: "今の季節は【万物が満ち始める頃】です。蒸し暑さが出始め、湿度も上がってきます。",
    classicQuote: "『月令七十二候集解』「四月中、小満者、物致於此小得盈満」",
    dietAdvice: "冬瓜、緑豆、苦瓜（ゴーヤ）など、夏の食材が店頭に並び始める頃です。",
    lifestyleAdvice: "冷たい飲食物を摂りすぎると胃腸が冷えると感じる人もいます。常温の飲み物も混ぜる頃です。",
    tsuboName: "陰陵泉",
    tsuboId: "inryousen",
    tsuboTip: "すね内側の「陰陵泉」をゆっくり押します。伝統的には、体内の水分の巡りと結びつけて語られてきました。",
    themeTag: "万物盈満・湿熱対策"
  },
  {
    id: "boushu",
    name: "芒種",
    kana: "ぼうしゅ",
    month: 6,
    approxDay: 6,
    periodStr: "6月6日頃〜6月20日頃",
    fiveSeason: "夏（火）",
    organ: "心・脾",
    catchphrase: "今の季節は【梅雨の頃】です。田植えの季節で、雨の日が続きます。",
    classicQuote: "『素問』「地之湿気、感則害人皮肉筋脈」",
    dietAdvice: "梅干し、紫蘇、生姜など、酸味と辛味の薬味が活躍する頃です。",
    lifestyleAdvice: "除湿器や換気で住まいの湿気対策を。晴れ間には歩いて軽く汗を流す人も多い時期です。",
    tsuboName: "豊隆",
    tsuboId: "houryuu",
    tsuboTip: "すね外側の「豊隆」を押し揉みします。伝統的には、梅雨時の重だるさと結びつけて語られてきました。",
    themeTag: "入梅梅雨・水毒排泄"
  },
  {
    id: "geshi",
    name: "夏至",
    kana: "げし",
    month: 6,
    approxDay: 21,
    periodStr: "6月21日頃〜7月6日頃",
    fiveSeason: "夏（火）",
    organ: "心・小腸",
    catchphrase: "今の季節は【昼が最も長い頃】です。一年で陽気が極まる時期とされます。",
    classicQuote: "『周易』「夏至一陰生、冬至一陽生」",
    dietAdvice: "すいか、桃、麦茶など、水分の多い夏の食べ物が出そろう頃です。",
    lifestyleAdvice: "暑さで眠りが浅くなりやすい頃です。短い昼寝で調整する人もいます。",
    tsuboName: "神門",
    tsuboId: "shinmon",
    tsuboTip: "手首の「神門」を静かに押さえます。伝統的には、気持ちの落ち着きと結びつけて語られてきました。",
    themeTag: "陽極一陰・心神安寧"
  },
  {
    id: "shousho",
    name: "小暑",
    kana: "しょうしょ",
    month: 7,
    approxDay: 7,
    periodStr: "7月7日頃〜7月22日頃",
    fiveSeason: "夏（火）",
    organ: "心・脾",
    catchphrase: "今の季節は【暑さが本格化する頃】です。梅雨明けが近づき、冷房を使う日が増えます。",
    classicQuote: "『養生訓』「夏月は陰気伏在す。腹中冷えやすし、冷物過食すべからず」",
    dietAdvice: "うなぎ、枝豆、大葉など、夏の食材と薬味を組み合わせる頃です。",
    lifestyleAdvice: "エアコンの冷風が首や足首に直接当たらないよう、ストールや靴下で調整しましょう。",
    tsuboName: "内関",
    tsuboId: "neikan",
    tsuboTip: "手首内側の「内関」をゆっくり押します。乗り物酔いなどの研究でも取り上げられてきたツボです。",
    themeTag: "温風至・暑気順応"
  },
  {
    id: "taisho",
    name: "大暑",
    kana: "たいしょ",
    month: 7,
    approxDay: 23,
    periodStr: "7月23日頃〜8月6日頃",
    fiveSeason: "夏（火）",
    organ: "心・肺",
    catchphrase: "今の季節は【一年で最も暑い頃】です。強い日差しと高温が続きます。",
    classicQuote: "『素問』「使気得洩、若所愛在外、此夏気之応、養長之道也」",
    dietAdvice: "ゴーヤ、ナス、ところてんなど夏野菜が旬の頃です。冷たいものばかりにならないよう、温かい汁物も添えて。",
    lifestyleAdvice: "日中の直射日光を避け、早朝や夕方の涼しい時間帯に活動を。水分と塩分はこまめに取りましょう。",
    tsuboName: "湧泉",
    tsuboId: "yuusen",
    tsuboTip: "足の裏の「湧泉」を揉みほぐします。伝統的には、体の熱が上に集まる見方と結びつけて語られてきました。",
    themeTag: "大暑酷暑・生津止渇"
  },

  // --- 秋（金・肺・容平期） ---
  {
    id: "risshuu",
    name: "立秋",
    kana: "りっしゅう",
    month: 8,
    approxDay: 7,
    periodStr: "8月7日頃〜8月22日頃",
    fiveSeason: "秋（金）",
    organ: "肺・大腸",
    catchphrase: "今の季節は【暦の上では秋の始まり】です。暑さは残りますが、朝夕の風に秋の気配が出始めます。",
    classicQuote: "『素問・四気調神大論』「秋三月、此謂容平。天気以急、地気以明。早臥早起、與雞倶興」",
    dietAdvice: "梨、蜂蜜、白ごまなど、秋の食材が出始める頃です。",
    lifestyleAdvice: "夏の生活リズムから、少しずつ早寝早起きに戻していく頃です。",
    tsuboName: "尺沢",
    tsuboId: "shakutaku",
    tsuboTip: "肘内側の「尺沢」をゆっくり押します。伝統的には、肺の働きと結びつけて語られてきました。",
    themeTag: "涼風至・秋気兆候"
  },
  {
    id: "shosho",
    name: "処暑",
    kana: "しょしょ",
    month: 8,
    approxDay: 23,
    periodStr: "8月23日頃〜9月6日頃",
    fiveSeason: "秋（金）",
    organ: "肺・脾",
    catchphrase: "今の季節は【暑さが和らぎ始める頃】です。厳しい暑さの峠を越えていきます。",
    classicQuote: "『暦便覧』「陽気とどまりて、初めて退きやまむとすれば也」",
    dietAdvice: "かぼちゃ、山芋、れんこんなど根菜類が増える頃です。スープなど温かい料理でどうぞ。",
    lifestyleAdvice: "夏の疲れが出やすい時期です。睡眠時間を確保し、夜更かしは控えめに。",
    tsuboName: "中脘",
    tsuboId: "chuukan",
    tsuboTip: "みぞおちとおへその中間の「中脘」を手で温めます。伝統的には、胃の働きと結びつけて語られてきました。",
    themeTag: "暑気退行・秋バテ回復"
  },
  {
    id: "hakuro",
    name: "白露",
    kana: "はくろ",
    month: 9,
    approxDay: 7,
    periodStr: "9月7日頃〜9月22日頃",
    fiveSeason: "秋（金）",
    organ: "肺・大腸",
    catchphrase: "今の季節は【朝露の頃】です。朝晩の冷え込みが進み、空気が乾いてきます。",
    classicQuote: "『素問・四気調神大論』「使志安寧、以緩秋刑、收斂神気、使秋気平、無外其志、使肺気清」",
    dietAdvice: "白きくらげ、大根、豆腐など、秋の食材が食卓に増える頃です。",
    lifestyleAdvice: "朝夕の急な冷えに備えて、薄手の羽織ものを持ち歩く頃です。",
    tsuboName: "列缺",
    tsuboId: "rekketu",
    tsuboTip: "手首の「列缺」を親指でゆっくり揉みます。伝統的には、肺や喉と結びつけて語られてきました。",
    themeTag: "白露降・滋陰潤肺"
  },
  {
    id: "shuubun",
    name: "秋分",
    kana: "しゅうぶん",
    month: 9,
    approxDay: 23,
    periodStr: "9月23日頃〜10月7日頃",
    fiveSeason: "秋（金）",
    organ: "肺・大腸",
    catchphrase: "今の季節は【昼と夜が同じ長さ】です。ここから夜が少しずつ長くなります。",
    classicQuote: "『春秋繁露』「秋分者、陰陽相半也、故昼夜均而寒暑平」",
    dietAdvice: "栗、きのこ類、さつまいもなど、秋の実りが旬の頃です。",
    lifestyleAdvice: "夜の時間が長くなる頃です。読書など静かな夜の過ごし方も似合う季節です。",
    tsuboName: "合谷",
    tsuboId: "gokoku",
    tsuboTip: "手の甲の「合谷」を、気持ちよい強さでゆっくり押します。最もよく知られたツボの一つです。",
    themeTag: "秋分陰陽・心神安定"
  },
  {
    id: "kanro",
    name: "寒露",
    kana: "かんろ",
    month: 10,
    approxDay: 8,
    periodStr: "10月8日頃〜10月22日頃",
    fiveSeason: "秋（金）",
    organ: "肺・腎",
    catchphrase: "今の季節は【露が冷たくなる頃】です。朝露が冷たくなり、冬の足音が近づきます。",
    classicQuote: "『月令七十二候集解』「九月節、露気寒冷、将凝結也」",
    dietAdvice: "ごぼう、人参、黒ごまなど、根菜や種実類が増える頃です。",
    lifestyleAdvice: "素足で過ごすのをやめ、靴下やレッグウォーマーで足元を冷やさない時期です。",
    tsuboName: "太谿",
    tsuboId: "taikei",
    tsuboTip: "内くるぶしの後ろの「太谿」を手で温めます。伝統的には、冬に備えるツボとして取り上げられてきました。",
    themeTag: "寒露凝結・三首保温"
  },
  {
    id: "soukou",
    name: "霜降",
    kana: "そうこう",
    month: 10,
    approxDay: 23,
    periodStr: "10月23日頃〜11月6日頃",
    fiveSeason: "秋（金）",
    organ: "肺・腎",
    catchphrase: "今の季節は【初霜の頃】です。霜が降り始め、冬支度が始まります。",
    classicQuote: "『素問』「秋傷於湿、冬生咳嗽。秋傷於燥、上逆而咳」",
    dietAdvice: "りんご、柿、温かい葛湯など、秋の果物と温かい飲み物の頃です。",
    lifestyleAdvice: "朝の冷え込みが強くなります。布団の中で手足を動かしてから起きる人もいます。",
    tsuboName: "風池",
    tsuboId: "fuuchi",
    tsuboTip: "後頭部の「風池」に蒸しタオルを当てて温めます。首まわりを冷やさないための工夫の一つです。",
    themeTag: "初霜降・陽気潜蔵"
  },

  // --- 冬（水・腎・閉蔵期） ---
  {
    id: "rittou",
    name: "立冬",
    kana: "りっとう",
    month: 11,
    approxDay: 7,
    periodStr: "11月7日頃〜11月21日頃",
    fiveSeason: "冬（水）",
    organ: "腎・膀胱",
    catchphrase: "今の季節は【冬の始まり】です。寒さが本格化し、体を温かく保つ季節に入ります。",
    classicQuote: "『素問・四気調神大論』「冬三月、此謂閉蔵。水冰地坼、無擾乎陽。早臥晩起、必待日光」",
    dietAdvice: "黒豆、黒ごま、ひじき、キクラゲなど黒い食材や、根菜の鍋物が食卓に増える頃です。",
    lifestyleAdvice: "古典では「早寝遅起き」が冬の過ごし方とされます。夜更かしや汗のかきすぎは控えめに。",
    tsuboName: "腎兪",
    tsuboId: "jinyu",
    tsuboTip: "腰の「腎兪」にカイロを貼ったり、手で温めたりします。腰を冷やさない工夫の一つです。",
    themeTag: "立冬閉蔵・補腎温陽"
  },
  {
    id: "shousetsu",
    name: "小雪",
    kana: "しょうせつ",
    month: 11,
    approxDay: 22,
    periodStr: "11月22日頃〜12月6日頃",
    fiveSeason: "冬（水）",
    organ: "腎・膀胱",
    catchphrase: "今の季節は【雪がちらつく頃】です。寒気が深まり、雪の便りが届き始めます。",
    classicQuote: "『養生四要』「冬月天地気閉、血気亦凝滞、当温養以防涸疾」",
    dietAdvice: "羊肉、鶏肉、長ネギ、生姜など、体を温める食材のスープが似合う頃です。",
    lifestyleAdvice: "入浴は湯船に浸かって温まる時期です。足湯や湯たんぽも使われます。",
    tsuboName: "復溜",
    tsuboId: "fukuryuu",
    tsuboTip: "足首の「復溜」をゆっくり押します。伝統的には、水分の巡りと結びつけて語られてきました。",
    themeTag: "小雪寒気・温陽通脈"
  },
  {
    id: "taisetsu",
    name: "大雪",
    kana: "たいせつ",
    month: 12,
    approxDay: 7,
    periodStr: "12月7日頃〜12月21日頃",
    fiveSeason: "冬（水）",
    organ: "腎・膀胱",
    catchphrase: "今の季節は【本格的な降雪の頃】です。寒さが厳しくなります。",
    classicQuote: "『素問』「去寒就温、無泄皮膚、使気亟奪、此冬気之応、養蔵之道也」",
    dietAdvice: "くるみ、栗、長芋、豚肉など、冬の食材が食卓を支える頃です。",
    lifestyleAdvice: "寒い日は無理に活動量を増やさず、静かに過ごす時間も大切にされる頃です。",
    tsuboName: "命門",
    tsuboId: "meimon",
    tsuboTip: "腰の背骨上の「命門」を手やカイロで温めます。腰まわりを冷やさない工夫の一つです。",
    themeTag: "大雪静謐・命門火養"
  },
  {
    id: "touji",
    name: "冬至",
    kana: "とうじ",
    month: 12,
    approxDay: 22,
    periodStr: "12月22日頃〜1月4日頃",
    fiveSeason: "冬（水）",
    organ: "腎・膀胱",
    catchphrase: "今の季節は【夜が最も長い頃】です。ここから少しずつ昼が長くなります。",
    classicQuote: "『周易』「冬至子之半、天心無改移、一陽初動処、万物未生時」",
    dietAdvice: "かぼちゃ（冬至南京）、小豆粥、柚子など、冬至の伝統食が伝わる頃です。",
    lifestyleAdvice: "一年の転換点です。睡眠を十分にとり、年末の忙しさで無理を重ねないようにしましょう。",
    tsuboName: "関元",
    tsuboId: "kangen",
    tsuboTip: "下腹部の「関元」を手のひらで温めます。伝統的には、体の根本の力と結びつけて語られてきました。",
    themeTag: "陰極一陽・一陽来復"
  },
  {
    id: "shoukan",
    name: "小寒",
    kana: "しょうかん",
    month: 1,
    approxDay: 5,
    periodStr: "1月5日頃〜1月19日頃",
    fiveSeason: "冬（水）",
    organ: "腎・脾",
    catchphrase: "今の季節は【寒の入り】です。寒さが本格化する時期に入ります。",
    classicQuote: "『暦便覧』「冬至より一陽起るが故に、陰気に逆らひて、故に益々寒し」",
    dietAdvice: "七草粥、大根おろし、温かい葛湯など、年末年始の食事が続いた後の軽い食事が伝わる頃です。",
    lifestyleAdvice: "朝の冷え込みで体がこわばりやすい頃です。布団の中で手足を動かしてから起きると楽です。",
    tsuboName: "足三里",
    tsuboId: "ashisanri",
    tsuboTip: "すねの「足三里」にお灸をすえたり、ゆっくり押したりします。胃腸と結びつけて語られてきたツボです。",
    themeTag: "寒の入り・脾胃休養"
  },
  {
    id: "daikan",
    name: "大寒",
    kana: "だいかん",
    month: 1,
    approxDay: 20,
    periodStr: "1月20日頃〜2月3日頃",
    fiveSeason: "冬（水）",
    organ: "腎・肝",
    catchphrase: "今の季節は【一年で最も寒い頃】です。寒さの底で、春はまだ先です。",
    classicQuote: "『素問』「冬不蔵精、春必病温」",
    dietAdvice: "甘酒、粕汁、生姜湯など、発酵食品と温かい飲み物の頃です。",
    lifestyleAdvice: "自然界では春の準備が始まる頃とされます。春の計画を立てながら、無理のないペースで過ごしましょう。",
    tsuboName: "太谿",
    tsuboId: "taikei",
    tsuboTip: "足首の「太谿」をゆっくり押します。伝統的には、春に備えて取り上げられてきたツボです。",
    themeTag: "大寒極寒・春待養生"
  }
];

// 土用（年4回・各約18日間）の特別養生データ
export interface DoyoPeriodInfo {
  seasonName: "春土用" | "夏土用" | "秋土用" | "冬土用";
  monthRange: string;
  fiveSeason: "土用（土）";
  organ: "脾・胃";
  catchphrase: string;
  classicQuote: string;
  dietAdvice: string;
  lifestyleAdvice: string;
  tsuboName: string;
  tsuboId: string;
  tsuboTip: string;
}

export const DOYO_PERIODS: Record<string, DoyoPeriodInfo> = {
  spring: {
    seasonName: "春土用",
    monthRange: "4月17日頃〜5月4日頃（立夏前）",
    fiveSeason: "土用（土）",
    organ: "脾・胃",
    catchphrase: "今は【春土用・季節の変わり目】です。立夏前の約18日間で、季節の切り替わりに当たります。",
    classicQuote: "『素問』「脾者土也、治中央、常以四時長四蔵、各十八日寄治」",
    dietAdvice: "キャベツ、山芋、大根、おかゆなど、消化のよい食材が向く頃とされます。",
    lifestyleAdvice: "変わり目は予定を詰めすぎず、生活リズムを一定に保つ時期とされてきました。",
    tsuboName: "中脘",
    tsuboId: "chuukan",
    tsuboTip: "みぞおちとおへその中間の「中脘」を手で温めます。胃腸と結びつけて語られてきたツボです。"
  },
  summer: {
    seasonName: "夏土用",
    monthRange: "7月19日頃〜8月6日頃（立秋前）",
    fiveSeason: "土用（土）",
    organ: "脾・胃",
    catchphrase: "今は【夏土用・暑さの盛り】です。立秋前の約18日間で、冷たいものの摂りすぎが目立つ時期です。",
    classicQuote: "『養生訓』「土用中は脾胃偏して病みやすし、冷物と飲食の過多を厳禁すべし」",
    dietAdvice: "うなぎ、しじみ、黒豆、梅干しなど、夏土用の食卓に伝わる食材です。冷たい飲み物のがぶ飲みは控えめに。",
    lifestyleAdvice: "エアコンの冷えと冷たい飲食物が重なりやすい時期です。湯船に浸かってお腹を温める人もいます。",
    tsuboName: "足三里",
    tsuboId: "ashisanri",
    tsuboTip: "すねの「足三里」をゆっくり押します。夏の胃腸と結びつけて語られてきたツボです。"
  },
  autumn: {
    seasonName: "秋土用",
    monthRange: "10月20日頃〜11月6日頃（立冬前）",
    fiveSeason: "土用（土）",
    organ: "脾・胃",
    catchphrase: "今は【秋土用・季節の変わり目】です。立冬前の約18日間で、寒暖差が大きくなります。",
    classicQuote: "『素問』「脾主運化、後天之本。四季之交、当調其脾胃」",
    dietAdvice: "さつまいも、かぼちゃ、きのこ、根菜の味噌汁など、温かい煮込み料理の頃です。",
    lifestyleAdvice: "食欲の秋でも、食べすぎない腹八分目が昔からの知恵です。夜更かしは控えめにしましょう。",
    tsuboName: "太白",
    tsuboId: "taihaku",
    tsuboTip: "足の親指の付け根の「太白」をゆっくり押します。伝統的には、消化の働きと結びつけて語られてきました。"
  },
  winter: {
    seasonName: "冬土用",
    monthRange: "1月17日頃〜2月3日頃（立春前）",
    fiveSeason: "土用（土）",
    organ: "脾・胃",
    catchphrase: "今は【冬土用・季節の変わり目】です。立春前の約18日間で、寒さの中で春を待つ時期です。",
    classicQuote: "『千金要方』「冬日脾胃虚冷、宜食温熱、勿食生冷」",
    dietAdvice: "お粥、蒸し野菜、甘酒、生姜湯など、胃腸に負担の少ない温かい食事が向く頃とされます。",
    lifestyleAdvice: "激しい活動は控え、温かい湯船に浸かるなど、静かに過ごす時期とされてきました。",
    tsuboName: "天枢",
    tsuboId: "tensu",
    tsuboTip: "おへその両脇の「天枢」を手のひらで温めながらゆっくり押します。お腹と結びつけて語られてきたツボです。"
  }
};

export interface SeasonalAdviceResult {
  currentDateFormatted: string;
  isDoyo: boolean;
  doyoInfo?: DoyoPeriodInfo;
  term: SolarTermInfo;
}

// 日付から二十四節気・土用養生を自動計算する関数
export function getSeasonalAdvice(dateInput?: Date): SeasonalAdviceResult {
  const date = dateInput || new Date();
  const m = date.getMonth() + 1; // 1〜12
  const d = date.getDate();      // 1〜31
  const md = m * 100 + d;        // 例: 9月10日 => 910

  // 1. 土用期間の判定（立春・立夏・立秋・立冬の直前約18日間）
  // 春土用: 4/17 〜 5/4
  // 夏土用: 7/19 〜 8/6
  // 秋土用: 10/20 〜 11/6
  // 冬土用: 1/17 〜 2/3
  let isDoyo = false;
  let doyoInfo: DoyoPeriodInfo | undefined;

  if (md >= 417 && md <= 504) {
    isDoyo = true;
    doyoInfo = DOYO_PERIODS.spring;
  } else if (md >= 719 && md <= 806) {
    isDoyo = true;
    doyoInfo = DOYO_PERIODS.summer;
  } else if (md >= 1020 && md <= 1106) {
    isDoyo = true;
    doyoInfo = DOYO_PERIODS.autumn;
  } else if ((md >= 117 && md <= 203)) {
    isDoyo = true;
    doyoInfo = DOYO_PERIODS.winter;
  }

  // 2. 二十四節気の判定（日付から直近過去の節気を選択）
  // ソート用配列（1/5小寒 〜 12/22冬至）
  const termsSorted = [
    { md: 105, id: "shoukan" },
    { md: 120, id: "daikan" },
    { md: 204, id: "risshun" },
    { md: 219, id: "usui" },
    { md: 306, id: "keichitsu" },
    { md: 321, id: "shunbun" },
    { md: 405, id: "seimei" },
    { md: 420, id: "kokuu" },
    { md: 505, id: "rikka" },
    { md: 521, id: "shouman" },
    { md: 606, id: "boushu" },
    { md: 621, id: "geshi" },
    { md: 707, id: "shousho" },
    { md: 723, id: "taisho" },
    { md: 807, id: "risshuu" },
    { md: 823, id: "shosho" },
    { md: 907, id: "hakuro" },
    { md: 923, id: "shuubun" },
    { md: 1008, id: "kanro" },
    { md: 1023, id: "soukou" },
    { md: 1107, id: "rittou" },
    { md: 1122, id: "shousetsu" },
    { md: 1207, id: "taisetsu" },
    { md: 1222, id: "touji" }
  ];

  let currentTermId = "touji"; // 1月1日〜1月4日は冬至の継続
  for (let i = termsSorted.length - 1; i >= 0; i--) {
    if (md >= termsSorted[i].md) {
      currentTermId = termsSorted[i].id;
      break;
    }
  }

  const term = SOLAR_TERMS.find(t => t.id === currentTermId) || SOLAR_TERMS[0];

  const year = date.getFullYear();
  const currentDateFormatted = `${year}年${m}月${d}日`;

  return {
    currentDateFormatted,
    isDoyo,
    doyoInfo,
    term
  };
}
