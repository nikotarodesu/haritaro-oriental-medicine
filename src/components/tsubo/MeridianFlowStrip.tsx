import type { CSSProperties } from "react";
import DiagramPlayer from "@/components/design/DiagramPlayer";
import type { AcupointMaster } from "@/data/tsubo/types";

const FLOW_DIRECTIONS: Record<string, string> = {
  lung: "胸から手へ",
  pericardium: "胸から手へ",
  heart: "胸から手へ",
  "large-intestine": "手から頭へ",
  "triple-energizer": "手から頭へ",
  "small-intestine": "手から頭へ",
  stomach: "頭から足へ",
  gallbladder: "頭から足へ",
  bladder: "頭から足へ",
  spleen: "足から腹・胸へ",
  liver: "足から腹・胸へ",
  kidney: "足から腹・胸へ",
  "conception-vessel": "腹を下から上へ",
  "governor-vessel": "背中を下から上へ",
};

const MAX_WINDOW = 5;
const WIDTH = 360;
const MARGIN = 38;
const CY = 62;

export default function MeridianFlowStrip({ point, meridianPoints }: { point: AcupointMaster; meridianPoints: readonly AcupointMaster[] }) {
  const sorted = [...meridianPoints].sort((a, b) => a.meridianOrder - b.meridianOrder);
  const currentIndex = sorted.findIndex(item => item.codeLower === point.codeLower);
  if (currentIndex < 0 || sorted.length < 2) return null;

  const start = Math.max(0, Math.min(currentIndex - Math.floor(MAX_WINDOW / 2), sorted.length - MAX_WINDOW));
  const windowPoints = sorted.slice(start, start + MAX_WINDOW);
  const currentWindowIndex = currentIndex - start;
  const step = windowPoints.length > 1 ? (WIDTH - MARGIN * 2) / (windowPoints.length - 1) : 0;
  const xOf = (index: number) => MARGIN + step * index;
  const direction = FLOW_DIRECTIONS[point.meridianId];
  const travelSeconds = 3.6;
  const flashDelay = (index: number) => currentWindowIndex === 0 ? 0 : (index / currentWindowIndex) * travelSeconds;

  return (
    <section className="meridian-flow-strip" aria-labelledby="meridian-flow-strip-heading">
      <h2 id="meridian-flow-strip-heading" className="font-serif text-xl font-semibold">経脈の中での位置</h2>
      <p className="meridian-flow-strip-note">{point.meridian}を、流れの向きにたどります</p>
      <DiagramPlayer>
        <svg
          viewBox={`0 0 ${WIDTH} 130`}
          className="meridian-flow-strip-diagram"
          role="img"
          aria-label={`${point.meridian}の並びの中で、${point.name}は${point.meridianOrder}番目です`}
        >
          <path d={`M${MARGIN} ${CY} H${WIDTH - 16}`} className="meridian-flow-strip-line" />
          <path d={`M${WIDTH - MARGIN} ${CY} l-9 -4 v8 z`} className="meridian-flow-strip-arrow" />
          {currentWindowIndex > 0 && (
            <circle r="5" cx={MARGIN} cy={CY} className="meridian-flow-strip-dot"
              style={{ "--travel": `${xOf(currentWindowIndex) - MARGIN}px` } as CSSProperties} />
          )}
          {windowPoints.map((item, index) => {
            const isCurrent = index === currentWindowIndex;
            const isBefore = index < currentWindowIndex;
            return (
              <g key={item.codeLower}>
                {isCurrent && <circle cx={xOf(index)} cy={CY} r="20" className="meridian-flow-strip-ring" />}
                <circle
                  cx={xOf(index)}
                  cy={CY}
                  r={isCurrent ? 16 : 13}
                  className={isCurrent ? "meridian-flow-strip-point meridian-flow-strip-point--current" : isBefore ? "meridian-flow-strip-point meridian-flow-strip-point--before" : "meridian-flow-strip-point"}
                  style={isBefore ? { animationDelay: `${flashDelay(index)}s` } : undefined}
                />
                <text x={xOf(index)} y={CY + 4.5} className="meridian-flow-strip-order">{item.meridianOrder}</text>
                <text x={xOf(index)} y={CY - 25} className={isCurrent ? "meridian-flow-strip-code meridian-flow-strip-code--current" : "meridian-flow-strip-code"}>{item.code}</text>
                <text x={xOf(index)} y={CY + 34} className={isCurrent ? "meridian-flow-strip-name meridian-flow-strip-name--current" : "meridian-flow-strip-name"}>{item.name}</text>
              </g>
            );
          })}
          {direction && <text x={WIDTH / 2} y="120" className="meridian-flow-strip-direction">{point.meridianShort}の流れの向き：{direction}</text>}
        </svg>
        <div className="meridian-flow-strip-captions" aria-hidden="true">
          <p className="meridian-flow-strip-caption meridian-flow-strip-caption-1">{windowPoints[0].name}（{windowPoints[0].code}）から、流れの向きにたどります</p>
          <p className="meridian-flow-strip-caption meridian-flow-strip-caption-2">{point.name}は、{point.meridianShort}の{point.meridianOrder}番目です</p>
        </div>
      </DiagramPlayer>
    </section>
  );
}
