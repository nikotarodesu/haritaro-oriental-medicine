import type { ReactNode } from "react";
import type { AcupointMaster } from "@/data/tsubo/types";
import styles from "./AtlasLocationFigures.module.css";
import AtlasLandmarkInteraction from "./AtlasLandmarkInteraction";
import LandmarkPassage from "./LandmarkPassage";

export function MeridianSequence({ point, points, caption }: {
  point: AcupointMaster;
  points: readonly AcupointMaster[];
  caption: string;
}) {
  return (
    <figure className={`atlas-figure atlas-figure--meridian ${styles.sequence}`}>
      <figcaption>
        <strong>{point.meridian}のツボの並び</strong>
        <span>{caption}</span>
      </figcaption>
      <ol className={styles.stops} aria-label={`${point.meridian}の経穴番号順`}>
        {points.map(entry => (
          <li key={entry.code} aria-current={entry.code === point.code ? "true" : undefined}>
            <span className={styles.name}>{entry.name}</span>
            <span className={styles.code}>{entry.code}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function AtlasLocationFigure({ children }: { children: ReactNode }) {
  return (
    <AtlasLandmarkInteraction id="acupoint-diagram" role="group" aria-label="経穴の位置図" tabIndex={-1} className={`atlas-target atlas-location-figure ${styles.mainFigure}`}>
      {children}
    </AtlasLandmarkInteraction>
  );
}

export function AtlasLocationDiagram({ pointName, children }: { pointName: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <p className="atlas-location-key">丸印が{pointName}</p>
      {children}
    </div>
  );
}

export function AtlasLocationSupplement({ notes, finding = [], children, code }: {
  code?: string;
  notes?: ReactNode;
  finding?: readonly string[];
  children: ReactNode;
}) {
  return (
    <div className="atlas-location-reference">
      {finding.length > 0 && (
        <div className="atlas-location-expert">
          <h3>図を見ながら探す</h3>
          <div className="space-y-2">
            {finding.map(paragraph => <p key={paragraph}><LandmarkPassage code={code} text={paragraph} /></p>)}
          </div>
        </div>
      )}
      {notes}
      <div className="atlas-diagrams">{children}</div>
    </div>
  );
}
