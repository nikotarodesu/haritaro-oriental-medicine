import { regionalOutlines } from "@/data/tsubo/atlas/regionalOutlines";
import { landmarkChoice } from "./LandmarkInteraction";
import { AtlasPenDetail, AtlasPenSurface } from "../AtlasPenArt";
import type { AtlasCloseUpProps } from "@/data/tsubo/atlas/types";

import { legLandmarks, outerShinAnkle, shinEndpoints, tiaokouReference } from "@/data/tsubo/atlas/legLandmarks";
import { circledLandmarkNumber, sharedAnatomyLandmarks } from "@/data/tsubo/atlas/sharedAnatomyLandmarks";

const { knee: kneeLandmark, ankle: ankleLandmark } = shinEndpoints;
const outerMuscleEdge = legLandmarks.st40;
const { tibia, tibialisAnterior } = sharedAnatomyLandmarks.st36;

export function LowerLegArtwork() {
  return (
    <>
      <AtlasPenSurface profile="limb"
        d={regionalOutlines.frontShin}
      />
      <path
        d="M105 36 Q131 31 156 36 M110 60 Q133 52 156 60
           M98 278 Q99 272 104 272 M111 281 Q111 274 116 273 M126 281 Q125 274 130 270"
        fill="none"
        stroke="#C6B7A4"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M108 100 C100 104 99 117 102 139 C107 169 112 198 114 225
           L119 236 C120 207 117 178 114 150 C112 130 117 117 116 106 Z"
        fill="#E8DCCA"
        stroke="#C6B7A4"
        strokeWidth="1.5"
      />
      <path
        data-landmark-structure="tibialisAnterior"
        d={`M119 93C106 116 104 141 ${outerMuscleEdge.x} ${outerMuscleEdge.y}
           Q108 198 120 238L123 247L128 246Q133 232 130 213
           C127 186 123 163 125 139C126 119 128 103 124 98Z`}
        fill="#DDE4CF"
        stroke="#A6AA8E"
        strokeWidth="1.5"
      />
      <path
        data-landmark-structure="tibia"
        d="M125 94 Q134 89 150 93 Q156 100 151 110 C148 135 145 162 141 186
           C139 207 135 223 137 239 Q133 245 128 241 C125 231 130 215 130 196
           C131 165 129 143 129 118 Q128 108 123 103 Z"
        fill="#E9BD9A"
        stroke="#B86A38"
        strokeWidth="2"
      />
      <path
        data-landmark-structure="tibialRidge"
        d="M130 107 C134 126 133 155 134 178 Q135 203 131 227"
        fill="none"
        stroke="#9E4B20"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M129 74 Q132 79 138 78 L138 102 Q135 107 130 103 Z"
        fill="#F4ECDD"
        stroke="#B9AB98"
        strokeWidth="1.5"
      />
      <path
        data-landmark-structure="patella"
        d="M120 65 Q121 54 132 53 Q145 52 149 64 Q148 72 136 82
           Q126 77 120 65 Z"
        fill="#E9BD9A"
        stroke="#B86A38"
        strokeWidth="2"
      />
      <AtlasPenDetail plate="shin-model" />
    </>
  );
}

export default function LowerLegRegion({ marker, label, pointCode }: AtlasCloseUpProps) {
  const showOuterEdge = marker.legCode === "st40";
  const showMuscleNumber = pointCode === "st36";

  return (
    <>
      <LowerLegArtwork />
      <g fill="none" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <line
          data-atlas-guide-reference=""
          x1={kneeLandmark.x}
          y1={kneeLandmark.y}
          x2={ankleLandmark.x}
          y2={ankleLandmark.y}
          stroke="#757A6B"
          strokeDasharray="3 5"
        />
        <path d="M85 72 H98 L113 86 M128 248 H196 L205 248" stroke="#877E72" />
        <path d="M146 65 H192 L205 54 M149 144 H186 L203 134" stroke="#9E4B20" />
        <path d={showOuterEdge
          ? `M134 173H196M117 203H196L204 197M${tiaokouReference.x} ${tiaokouReference.y}H157L173 119H205`
          : "M134 173 H196 M119 203 H196 L204 197"} stroke="#877E72" />
        <path d={`M${marker.x} ${marker.y}l-24 20H85`} stroke="#7F3520" />
      </g>

      <g fill="#FAF6EE" stroke="#686D60" strokeWidth="1.5">
        <circle data-landmark-structure="kneeOrigin" cx={kneeLandmark.x} cy={kneeLandmark.y} r="3" />
        <circle data-landmark-structure="ankleOrigin" cx={ankleLandmark.x} cy={ankleLandmark.y} r="3" />
        {showOuterEdge && <>
          <circle data-landmark-structure="outerAnkle" cx={outerShinAnkle.x} cy={outerShinAnkle.y} r="3" />
          <circle data-landmark-structure="tiaokou" cx={tiaokouReference.x} cy={tiaokouReference.y} r="3" />
        </>}
      </g>
      <g fill="#9E4B20">
        <circle cx="133" cy="65" r="8" />
        <circle cx="141" cy="144" r="8" />
      </g>
      <g fill="white" fontSize="14" fontWeight="700" textAnchor="middle" dominantBaseline="central">
        <text x="133" y="65">1</text>
        <text x="141" y="144">{tibia.number}</text>
      </g>

      <g fill="#51463B" fontSize="11">
        <text x="25" y="23">脚の外側 ←</text>
        <text x="194" y="23">→ 体の中心側</text>
        <text {...landmarkChoice("kneeOrigin", "ひざの外側のくぼみ（ST35）")} x="83" y="70" textAnchor="end">ひざの外側の</text>
        <text {...landmarkChoice("kneeOrigin", "ひざの外側のくぼみ（ST35）")} x="83" y="84" textAnchor="end">くぼみ（ST35）</text>
        <text {...landmarkChoice("tibialRidge", "すねの前の稜")} x="206" y="177">すねの前の稜</text>
        <text {...landmarkChoice("tibialisAnterior", showMuscleNumber ? `③ ${tibialisAnterior.name}` : tibialisAnterior.name)} x="206" y="199" fontSize="15" fontWeight="700" data-landmark-number={showMuscleNumber ? tibialisAnterior.number : undefined}>
          {showMuscleNumber && `${circledLandmarkNumber(tibialisAnterior.number)} `}{tibialisAnterior.name}
        </text>
        <text {...landmarkChoice("tibialisAnterior", "前脛骨筋")} x="206" y="220" fontSize="13">つま先を上げる筋肉</text>
        <text {...landmarkChoice("ankleOrigin", "足首の前（ST41）")} x="209" y="251">足首の前（ST41）</text>
        <text x="206" y="275">右脚を正面から見た図</text>
        {showOuterEdge && <>
          <text {...landmarkChoice("tiaokou", "条口（ST38）")} x="207" y="123">条口（ST38）</text>
          <text {...landmarkChoice("outerAnkle", "外くるぶし")} x="82" y="265" textAnchor="end">外くるぶし</text>
        </>}
      </g>
      <g fill="#7F3520" fontSize="12" fontWeight="700">
        <text {...landmarkChoice("patella", "① 膝蓋骨")} x="208" y="53" fontSize="15">① 膝蓋骨</text>
        <text {...landmarkChoice("patella", "① 膝蓋骨")} x="208" y="73" fontSize="13" fontWeight="400">ひざのお皿</text>
        <text {...landmarkChoice("tibia", "② 脛骨")} x="207" y="141" fontSize="15" data-landmark-number={tibia.number}>{circledLandmarkNumber(tibia.number)} {tibia.name}</text>
        <text {...landmarkChoice("tibia", "② 脛骨")} x="207" y="161" fontSize="13" fontWeight="400">すねの骨</text>
        <text x="82" y={marker.y + 25} textAnchor="end" fontSize="13">{label}</text>
      </g>
    </>
  );
}
