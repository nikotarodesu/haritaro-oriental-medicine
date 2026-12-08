"use client";

import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import { PairComparisonLink } from "./AcupointPairDirectory";
import styles from "./FeaturedAcupointPairs.module.css";

// Serializable view model for a pair card. The server wrapper (PairCard in
// FeaturedAcupointPairs) resolves the acupoint records and the point figures
// (portrait / atlas thumbnail, kept as rendered nodes) into this shape, so the
// RSC payload carries the pair's text and data instead of the serialized
// element tree of the whole card. Rendering still happens here during SSR,
// so the HTML markup is unchanged.
export type PairCardPointData = {
  codeLower: string;
  name: string;
  code: string;
  figure: ReactNode;
};

export type PairCardData = {
  id: string;
  anchor: string;
  name: string;
  kind: "name" | "research" | "classic" | "observational";
  pointIds: readonly [string, string];
  points: readonly [PairCardPointData, PairCardPointData];
  summary: string;
  evidenceSummary: string;
  limits?: string;
  evidenceHighlights?: readonly { label: string; text: string }[];
  details: readonly {
    label: string;
    text: string;
    sources: readonly { label: string; url: string }[];
  }[];
};

const evidenceLabel = {
  name: "名前と位置の違い",
  classic: "古典での使われ方",
  research: "調べたこと",
  observational: "診療録での使用例",
};

function PairPointLink({ point }: { point: PairCardPointData }) {
  return (
    <Link className={styles.point} href={`/tsubo/${point.codeLower}#acupoint-location`} prefetch={false}>
      {point.figure && (
        <span className={`${styles.figure} atlas-figure`} aria-hidden="true">
          {point.figure}
        </span>
      )}
      <span className={styles.pointLabel}>
        <strong>{point.name}</strong>
        <span>{point.code}</span>
        <ArrowRight size={14} aria-hidden="true" />
      </span>
    </Link>
  );
}

export default function PairCardClient({ data, compact = false, initiallyOpen, children }: {
  data: PairCardData;
  compact?: boolean;
  initiallyOpen?: boolean;
  children?: ReactNode;
}) {
  const [first, second] = data.points;
  const hasClassic = data.details.some(detail => detail.label.includes("古典"));
  const hasStudy = data.details.some(detail => !detail.label.includes("古典"));
  const detailsLabel = hasClassic && hasStudy ? "古典の記述・研究の詳細と出典"
    : hasClassic ? "古典の記述と出典"
    : data.kind === "observational" ? "診療録の詳細と出典"
    : "研究の詳細と出典";
  const resultLabel = data.kind === "observational" ? "記録から分かる範囲"
    : data.kind === "research" ? "結果"
    : hasStudy ? "研究の概要" : "資料から分かる範囲";

  const content = (
    <>
      <div className={styles.points}>
        <PairPointLink point={first} />
        <PairPointLink point={second} />
      </div>
      <PairComparisonLink pairId={data.id} codes={data.pointIds} label={`${first.name}と${second.name}の位置を並べて見る`} />
      {data.evidenceHighlights && <p>{data.summary}</p>}
      <dl className={styles.takeaways}>
        {data.evidenceHighlights ? (
          data.evidenceHighlights.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))
        ) : (
          <>
            <div>
              <dt>{evidenceLabel[data.kind]}</dt>
              <dd>{data.summary}</dd>
            </div>
            {data.evidenceSummary && (
              <div>
                <dt>{resultLabel}</dt>
                <dd>{data.evidenceSummary}</dd>
              </div>
            )}
          </>
        )}
        {data.limits && (
          <div className={styles.limits}>
            <dt>この結果の範囲</dt>
            <dd>{data.limits}</dd>
          </div>
        )}
      </dl>
      {data.details.length > 0 && (
        <details className={`${styles.details} atlas-disclosure`}>
          <summary>{detailsLabel}</summary>
          <dl className={styles.evidence}>
            {data.details.map(({ label, text, sources }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <p>{text}</p>
                  {sources.length > 0 && (
                    <ul className={styles.sources}>
                      {sources.map(source => (
                        <li key={source.url}>
                          <a href={source.url} data-analytics-action="atlas_source">{source.label}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {children}
    </>
  );
  if (compact) {
    return (
      <HashTargetDetails id={data.anchor} className={`atlas-disclosure atlas-target ${styles.pointRow}`}
        open={initiallyOpen} summary={<h3>{data.name}</h3>}>
        <div className={styles.rowBody}>{content}</div>
      </HashTargetDetails>
    );
  }
  return (
    <article className={`${styles.card}${data.evidenceHighlights ? ` ${styles.featuredCard}` : ""} atlas-target`} id={data.anchor} tabIndex={-1}>
      <h3>{data.name}</h3>
      {content}
    </article>
  );
}
