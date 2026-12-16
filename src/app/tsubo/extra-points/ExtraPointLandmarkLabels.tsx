import styles from "./extra-point-figure.module.css";

type Cue = readonly [label: string, x: number, y: number, keyX: number, keyY: number];
type Cues = readonly [Cue] | readonly [Cue, Cue];

// Each leader lands on an existing landmark or a named structure in the schematic.
const cueRows: Readonly<Record<string, Cues>> = {
  "EX-HN1": [["百会（中心）", 146, 112, 251, 148]],
  "EX-HN2": [["額の生え際", 113, 61, 42, 48], ["瞳の中心", 179, 119, 251, 134]],
  "EX-HN4": [["眉", 113, 99, 42, 78], ["瞳の中心", 179, 118, 251, 134]],
  "EX-HN6": [["耳の上端", 130, 32, 226, 36], ["耳たぶ", 124, 174, 45, 186]],
  "EX-HN7": [["眼窩の下縁", 108, 142, 46, 149]],
  "EX-HN8": [["小鼻の外側の溝", 107, 155, 44, 175]],
  "EX-HN9": [["鼻の孔", 102, 133, 45, 159]],
  "EX-HN10": [["舌の中央の溝", 146, 95, 251, 84]],
  "EX-HN11": [["舌裏の中央のひだ", 145, 129, 251, 160]],
  "EX-HN12": [["舌裏の中央のひだ", 146, 125, 44, 153], ["本人の左側の静脈", 174, 119, 251, 123]],
  "EX-HN13": [["舌裏の中央のひだ", 146, 125, 251, 153], ["本人の右側の静脈", 118, 119, 42, 123]],
  "EX-HN14": [["翳風（耳たぶの後ろ）", 151, 144, 45, 190]],
  "EX-HN15": [["大椎（首の付け根）", 146, 174, 240, 207], ["背面の中心線", 146, 129, 236, 107]],
  "EX-CA1": [["へそ", 146, 85, 42, 71], ["中極（正中線上）", 146, 151, 249, 178]],
  "EX-B1": [["大椎（中心）", 146, 90, 239, 63]],
  "EX-B2": [["第1胸椎の下の高さ", 146, 42, 241, 34], ["第5腰椎の下の高さ", 146, 170, 244, 172]],
  "EX-B3": [["膈兪（上）", 119, 123, 45, 119], ["肝兪（下）", 173, 147, 244, 155]],
  "EX-B4": [["第1腰椎の下", 146, 59, 234, 33]],
  "EX-B5": [["第3腰椎の下", 146, 95, 248, 68]],
  "EX-B6": [["第4腰椎の下", 146, 113, 246, 87]],
  "EX-B7": [["腰陽関（正中線上）", 146, 113, 247, 87]],
  "EX-B8": [["腰陽関（1段上）", 146, 113, 239, 102]],
  "EX-B9": [["仙骨角（左右）", 134, 111, 41, 92]],
  "EX-UE1": [["肘頭（肘の後ろの骨）", 104, 181, 38, 184]],
  "EX-UE2": [["手首の横じわ", 131, 166, 47, 167], ["橈側手根屈筋腱", 135, 99, 232, 70]],
  "EX-UE3": [["陽渓", 99, 107, 38, 94], ["陽池", 147, 112, 237, 96]],
  "EX-UE4": [["中指の第2関節", 135, 70, 231, 43]],
  "EX-UE5": [["親指の付け根の関節", 79, 139, 32, 161]],
  "EX-UE6": [["小指の第2関節", 201, 101, 250, 97]],
  "EX-UE7": [["手首の横じわ", 144, 194, 58, 200], ["指の付け根の関節", 137, 110, 251, 113]],
  "EX-UE8": [["人差し指と中指の付け根", 119, 114, 44, 77]],
  "EX-UE9": [["指の間のみずかき", 91, 129, 42, 143]],
  "EX-UE10": [["指の第2関節の横じわ", 201, 102, 251, 102]],
  "EX-UE11": [["中指の先端（中衝と重なる）", 135, 24, 231, 24]],
  "EX-LE1": [["梁丘（2点の間）", 169, 63, 250, 53]],
  "EX-LE2": [["膝蓋骨（お皿）の上縁", 145, 95, 244, 117]],
  "EX-LE3": [["血海（1寸下）", 123, 63, 37, 72]],
  "EX-LE4": [["膝蓋靱帯（お皿とすねをつなぐ帯）", 145, 158, 248, 175]],
  "EX-LE5": [["膝蓋靱帯（両点の間）", 145, 158, 247, 178]],
  "EX-LE6": [["腓骨頭", 188, 90, 248, 85]],
  "EX-LE7": [["犢鼻（お皿の外下）", 172, 74, 249, 57], ["脛骨の前縁", 149, 138, 41, 152]],
  "EX-LE8": [["内くるぶしの出っ張り", 174, 116, 46, 88]],
  "EX-LE9": [["外くるぶしの出っ張り", 198, 128, 47, 103]],
  "EX-LE10": [["足指の間のみずかき", 113, 68, 48, 88]],
  "EX-LE11": [["第2趾の先に近い関節のしわ", 130, 45, 238, 27]],
  "EX-LE12": [["爪の先端の縁", 94, 36, 49, 47]],
};

export function getExtraPointLandmarks(code: string) {
  return cueRows[code];
}

export function LandmarkLeaders({ cues }: { cues: Cues }) {
  return (
    <g aria-hidden="true" className={styles.leaders}>
      {cues.map(([label, x, y, keyX, keyY], index) => {
        const bendX = keyX + (x > keyX ? 18 : -18);
        return <path key={label} d={`M${keyX} ${keyY}H${bendX}L${x} ${y}`} data-figure-landmark={index + 1} />;
      })}
    </g>
  );
}

export function LandmarkKeys({ cues }: { cues: Cues }) {
  return (
    <g aria-hidden="true" className={styles.keys}>
      {cues.map(([label, , , x, y], index) => (
        <g key={label}>
          <circle cx={x} cy={y} r="9.5" />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central">{index + 1}</text>
        </g>
      ))}
    </g>
  );
}

export function ExtraPointLandmarkLegend({ cues }: { cues: Cues }) {
  return (
    <ul className={styles.legend} aria-label="図の目印" role="list">
      {cues.map(([label], index) => (
        <li key={label}><span className={styles.legendKey} aria-hidden="true">{index + 1}</span>{label}</li>
      ))}
    </ul>
  );
}
