import type { ResearchFlow } from "@/data/researchData";

/**
 * 試験の流れ図（研究アーカイブ用アニメーション）。
 * 1 対象 → 2 割り付け → 3 群ごとの治療 → 4 測定 の順に枠が灯り、
 * 揃った状態を保ってから一斉に色なしへ戻るループ。
 * 数値・群名・頻度・測定時点は記事データ（researchData.ts）から渡す。
 */
export default function ResearchFlowAnimation({ flow }: { flow: ResearchFlow }) {
  const laneTop = (index: number) => 88 + index * 46;
  const lanesEnd = 88 + flow.groups.length * 46 - 8;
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
          {`${flow.population}を${flow.splitLabel}、${flow.groups.map((group) => group.name).join("と")}に分け、` +
            `${flow.schedule}の治療を行い、${flow.measurePoints.join("、")}に${flow.measureLabel}試験の流れを、順に枠が灯るアニメーションで示します。`}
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
        <text x="18" y={laneTop(0) + 24} className="rf-num rf-t3">3</text>
        {flow.groups.map((group, index) => {
          const top = laneTop(index);
          return (
            <g key={group.name}>
              <rect x="40" y={top} width="118" height="38" rx="6" className="rf-box rf-s3" />
              <text x="50" y={top + 17} className="rf-lbl-l">{group.name}</text>
              <text x="50" y={top + 30} className="rf-sub-l">{group.detail}</text>
              <rect x="168" y={top + 9} width="106" height="20" rx="10" className="rf-bar" />
              <text x="221" y={top + 22} className="rf-bar-label">{group.schedule ?? flow.schedule}</text>
              <text x="284" y={top + 17} className="rf-done">{group.completed}</text>
              <text x="284" y={top + 30} className="rf-sub-l">{group.completedNote}</text>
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
