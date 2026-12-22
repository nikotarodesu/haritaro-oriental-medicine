import type { ReactNode } from "react";
import Link from "next/link";
import type { AcupointMaster } from "@/data/tsubo/types";
import styles from "./AtlasLocationFigures.module.css";
import AtlasLandmarkInteraction from "./AtlasLandmarkInteraction";
import LandmarkPassage from "./LandmarkPassage";
import MeridianStopList from "./MeridianStopList";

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
      <MeridianStopList key={point.code} label={`${point.meridian}の経穴番号順`}>
        {points.map(entry => {
          const current = entry.code === point.code;
          const label = <>
            <span className={styles.name}>{entry.name}</span>
            <span className={styles.code}>{entry.code}</span>
          </>;
          return (
            <li key={entry.code} aria-current={current ? "true" : undefined}>
              {current ? <span className={styles.stop}>{label}</span> : (
                <Link href={`/tsubo/${entry.codeLower}#acupoint-diagram`} className={styles.stop} prefetch={false}
                  aria-label={`${entry.name}（${entry.code}）の位置図を見る`}>
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </MeridianStopList>
    </figure>
  );
}

export function AtlasLocationFigure({ children, code }: { children: ReactNode; code: string }) {
  return (
    <AtlasLandmarkInteraction id="acupoint-diagram" role="group" aria-label="経穴の位置図" tabIndex={-1} className={`atlas-target atlas-location-figure ${styles.mainFigure}`}>
      <p className="mb-2 text-sm leading-relaxed">
        <a href="#acupoint-cautions" className="atlas-source-link font-semibold">先に注意事項を確認</a>{"　"}
        {code === "li4" || code === "sp6" ? "妊娠中は強い刺激を避け、事前に産科に相談してください。"
          : code === "lu1" || code === "lu2" ? "胸の強い痛みや急な息苦しさがあるときは、すぐに119番へ。"
          : "位置の学習用です。痛みを目印に強く押さないでください。"}
      </p>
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
