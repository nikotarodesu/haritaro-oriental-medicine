"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./extra-point-figure.module.css";

const guides = {
  "EX-HN1": {
    summary: "百会を中心とした前後左右",
    paths: ["M146 106V98", "M152 112H160", "M146 118V126", "M140 112H132"],
  },
  "EX-B2": {
    summary: "背骨を挟む左右2列",
    paths: ["M132 42V170", "M160 42V170"],
  },
  "EX-LE5": {
    summary: "膝蓋靱帯を挟む左右のくぼみ",
    paths: ["M139 150Q134 148 131 149", "M153 150Q158 148 162 149"],
  },
} as const;

export default function ExtraPointFigureGuide({ code, children, legend }: {
  code: keyof typeof guides;
  children: ReactNode;
  legend?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const figureId = useId();
  const { summary, paths } = guides[code];
  return (
    <>
      <div className={styles.guidePlate} id={figureId}>
        {children}
        {shown && (
          <svg viewBox="0 0 292 242" aria-hidden="true" focusable="false" className={styles.guideOverlay}>
            {paths.map(path => <path key={path} d={path} pathLength="1" className={styles.guidePath} />)}
          </svg>
        )}
      </div>
      {legend}
      <button className={styles.guideButton} type="button" data-extra-point-guide-button="" aria-pressed={shown} aria-controls={figureId} onClick={() => setShown(open => !open)}>
        位置関係ガイド<span className={styles.guideButtonHint}>：{summary}</span>
      </button>
    </>
  );
}
