"use client";

import { useId, type ReactNode } from "react";
import type { NearbyComparison } from "@/data/tsubo/atlas/nearbyComparisons";
import styles from "./ComparisonGuideFigure.module.css";

type Point = NearbyComparison["points"][number] & { name: string; distance?: number };

// Share the space between close dots. Each name also has its own full-sized target.
function dotTarget(point: Point, points: readonly Point[], width: number, height: number) {
  let maxWidth = width;
  let maxHeight = height;
  for (const other of points) {
    if (other.code === point.code) continue;
    const dx = Math.abs(other.position[0] - point.position[0]);
    const dy = Math.abs(other.position[1] - point.position[1]);
    if (dx >= dy) maxWidth = Math.min(maxWidth, dx);
    else maxHeight = Math.min(maxHeight, dy);
  }
  return {
    left: `${100 * point.position[0] / width}%`, top: `${100 * point.position[1] / height}%`,
    width: `min(44px, ${100 * maxWidth / width}%)`, height: `min(44px, ${100 * maxHeight / height}%)`,
  };
}

export default function ComparisonPointPicker({ id, label, width, height, points, initialCode, onSelect, children }: {
  id: NearbyComparison["id"]; label: string; width: number; height: number;
  points: readonly Point[]; initialCode?: string; onSelect?: (code: string) => void; children: ReactNode;
}) {
  const group = useId();
  const initial = points.some(point => point.code === initialCode) ? initialCode : points[0]?.code;
  return (
    <fieldset className={styles.picker} data-comparison-picker={id}>
      <legend className={styles.instruction}>図のツボ名か丸印を選んで、位置の違いを見る</legend>
      <div className={`atlas-comparison-figure ${styles.plate}`}>
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} data-atlas-comparison-figure={id}>
          {children}
          {points.map(({ code, name, distance, position: [x, y], leader: [endX], button: [labelX, labelY] }, index) => {
            const labelWidth = distance != null ? 92 : 66;
            const connectorX = endX < x ? labelX + labelWidth : labelX;
            return (
              <g key={code} className={styles.marker} data-comparison-point={code} data-slot={index}>
                <path d={`M${x} ${y}L${connectorX} ${labelY}`} />
                <circle className={styles.ring} cx={x} cy={y} r="9" />
                <circle className={styles.dot} cx={x} cy={y} r="4.5" />
                <rect className={styles.labelBox} x={labelX} y={labelY - 14} width={labelWidth} height="28" rx="6" />
                <text className={styles.label} x={labelX + labelWidth / 2} y={labelY + 5} textAnchor="middle">
                  <tspan>{name}</tspan>
                  {distance != null && <tspan dx="5" className={styles.distance}>{`${distance}寸`}</tspan>}
                </text>
              </g>
            );
          })}
        </svg>
        {points.map((point, index) => {
          const { code, name, distance, button: [x, y] } = point;
          const inputId = group + "-" + code;
          const boxWidth = distance != null ? 92 : 66;
          return (
            <div key={code} className={styles.targets}>
              <input id={inputId} name={group} type="radio" value={code} data-slot={index}
                className={styles.radio} aria-label={name + "の位置"} aria-describedby={inputId + "-note"}
                defaultChecked={code === initial} onChange={() => onSelect?.(code)}
                style={{ left: `${(x + boxWidth / 2) / width * 100}%`, top: `${y / height * 100}%`,
                  width: `max(44px, ${boxWidth / width * 100}%)` }} />
              <label htmlFor={inputId} data-dot-for={code} aria-hidden="true" className={styles.dotTarget}
                style={dotTarget(point, points, width, height)} />
            </div>
          );
        })}
      </div>
      <div className={styles.notes}>
        {points.map(({ code, name, contrast }, index) => (
          <p id={group + "-" + code + "-note"} key={code} data-slot={index} data-comparison-note={code}>
            <strong>{name}</strong><span>{contrast}</span>
          </p>
        ))}
      </div>
    </fieldset>
  );
}
