import type { ResearchFlow, ResearchFlowGroup } from "@/data/researchData";

/**
 * 試験の流れ図（研究アーカイブ用アニメーション）。
 * 1 対象 → 2 割り付け → 3 群ごとの治療 → 4 測定 の順に枠が灯り、
 * 揃った状態を保ってから一斉に色なしへ戻るループ。
 * 数値・群名・頻度・測定時点は記事データ（researchData.ts）から渡す。
 *
 * レーン内は「群ボックス／8px以上の間隔／頻度ピル／完了人数」のフレックス配置。
 * 群ボックスの幅は内容に合わせて最大55%まで広げ、群名が収まらない場合は
 * ボックスの中で2行に折り返す（長い群名が人数やピルに重ならないように）。
 */

/** 全角1文字を fontSize px として文字幅を概算する（半角は約0.55倍）。 */
function textWidth(text: string, fontSize: number): number {
  let width = 0;
  for (const ch of text) {
    width += /[ -~]/.test(ch) ? fontSize * 0.55 : fontSize;
  }
  return width;
}

/** 群名を maxWidth に収まるよう最大2行に折る。空白があればそこで優先的に折る。 */
function wrapGroupName(name: string, maxWidth: number): string[] {
  if (textWidth(name, 13) <= maxWidth) return [name];
  const spaceIndex = Math.max(name.lastIndexOf(" "), name.lastIndexOf("　"));
  if (spaceIndex > 0) {
    const head = name.slice(0, spaceIndex);
    const tail = name.slice(spaceIndex + 1);
    if (textWidth(head, 13) <= maxWidth && textWidth(tail, 13) <= maxWidth) return [head, tail];
  }
  let line = "";
  let rest = name;
  for (const ch of name) {
    if (textWidth(line + ch, 13) > maxWidth) break;
    line += ch;
    rest = name.slice(line.length);
  }
  return rest ? [line, rest] : [line];
}

interface LaneLayout {
  group: ResearchFlowGroup;
  top: number;
  height: number;
  boxWidth: number;
  nameLines: string[];
  pillX: number;
  pillWidth: number;
  pillLabel: string;
}

const LANE_X = 40;
const LANE_RIGHT = 352;
const BOX_MAX_WIDTH = (LANE_RIGHT - LANE_X) * 0.55; // レーン幅の55%
const DONE_X = 284;

function layoutLane(group: ResearchFlowGroup, fallbackSchedule: string, top: number): LaneLayout {
  const pillLabel = group.schedule ?? fallbackSchedule;
  // 完了人数の表示領域（DONE_X以降）を確保したうえで、ピルとボックスに残りを配分する
  const pillWidth = Math.min(Math.max(textWidth(pillLabel, 12) + 22, 72), 128);
  const boxLimit = Math.min(BOX_MAX_WIDTH, DONE_X - 8 - pillWidth - 8 - LANE_X);
  const nameLines = wrapGroupName(group.name, boxLimit - 18);
  const contentWidth = Math.max(
    ...nameLines.map((line) => textWidth(line, 13)),
    textWidth(group.detail, 11),
  );
  const boxWidth = Math.min(boxLimit, Math.max(118, contentWidth + 18));
  const pillX = LANE_X + boxWidth + 8;
  const height = 30 + nameLines.length * 19;
  return { group, top, height, boxWidth, nameLines, pillX, pillWidth, pillLabel };
}

export default function ResearchFlowAnimation({ flow }: { flow: ResearchFlow }) {
  const { lanes, nextTop } = flow.groups.reduce<{ lanes: LaneLayout[]; nextTop: number }>((layout, group) => {
    const lane = layoutLane(group, flow.schedule, layout.nextTop);
    return { lanes: [...layout.lanes, lane], nextTop: layout.nextTop + lane.height + 8 };
  }, { lanes: [], nextTop: 88 });
  const lanesEnd = nextTop - 8;
  const measureLabelY = lanesEnd + 24;
  const lineY = lanesEnd + 50;
  const height = lineY + 34;
  const pointX = (index: number) =>
    flow.measurePoints.length <= 1 ? 180 : 60 + (index * 240) / (flow.measurePoints.length - 1);

  return (
    <div className="rf-anim">
      <svg
        viewBox={`0 0 360 ${height}`}
        className="rf-diagram"
        role="img"
        aria-labelledby="rf-svg-title"
        aria-describedby="rf-svg-desc"
      >
        <title id="rf-svg-title">試験の流れ</title>
        <desc id="rf-svg-desc">
          {[
            flow.population,
            flow.splitLabel,
            ...flow.groups.map((group) => `${group.name}：${group.detail}、${group.schedule ?? flow.schedule}、${group.completedNote}：${group.completed}`),
            `${flow.measurePoints.join("、")}に${flow.measureLabel}`,
          ].join("。") + "。"}
        </desc>

        {/* 1: 対象 */}
        <text x="18" y="31" className="rf-num rf-t1">1</text>
        <rect x="70" y="8" width="220" height="34" rx="6" className="rf-box rf-s1" />
        <text x="180" y="30" className="rf-lbl">{flow.population}</text>
        <line x1="180" y1="42" x2="180" y2="54" className="rf-ln" />

        {/* 2: 割り付け */}
        <text x="18" y="69" className="rf-num rf-t2">2</text>
        <text x="180" y="69" className="rf-lbl rf-t2">{flow.splitLabel}</text>
        <line x1="180" y1="76" x2="180" y2="86" className="rf-ln" />

        {/* 3: 群のレーン */}
        <text x="18" y={lanes[0].top + 24} className="rf-num rf-t3">3</text>
        {lanes.map((lane) => {
          const { group, top, height: laneHeight, boxWidth, nameLines, pillX, pillWidth, pillLabel } = lane;
          const detailY = top + 19 + nameLines.length * 19;
          return (
            <g key={group.name}>
              <rect x={LANE_X} y={top} width={boxWidth} height={laneHeight} rx="6" className="rf-box rf-s3" />
              {nameLines.map((line, lineIndex) => (
                <text key={lineIndex} x={LANE_X + 10} y={top + 19 + lineIndex * 19} className="rf-lbl-l">{line}</text>
              ))}
              <text x={LANE_X + 10} y={detailY} className="rf-sub-l">{group.detail}</text>
              <rect x={pillX} y={top + (laneHeight - 20) / 2} width={pillWidth} height="20" rx="10" className="rf-bar" />
              <text x={pillX + pillWidth / 2} y={top + laneHeight / 2 + 4} className="rf-bar-label">{pillLabel}</text>
              <text x={DONE_X} y={top + laneHeight / 2 - 5} className="rf-done">{group.completed}</text>
              <text x={DONE_X} y={top + laneHeight / 2 + 14} className="rf-sub-l"
                textLength={textWidth(group.completedNote, 11) > 65 ? 65 : undefined}
                lengthAdjust="spacingAndGlyphs">{group.completedNote}</text>
            </g>
          );
        })}

        {/* 4: 測定タイムライン */}
        <text x="18" y={measureLabelY} className="rf-num rf-t4">4</text>
        <text x="180" y={measureLabelY} className="rf-lbl">{flow.measureLabel}</text>
        <line x1="60" y1={lineY} x2="300" y2={lineY} className="rf-ln" />
        {flow.measurePoints.map((point, index) => (
          <g key={point}>
            <circle cx={pointX(index)} cy={lineY} r="5" className="rf-dot rf-s4" />
            <text x={pointX(index)} y={lineY + 20} className="rf-sub">{point}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
