"use client";

import Link from "next/link";
import styles from "./atlas-index.module.css";

// Compact, serializable form of the atlas indexes. The server component
// (AtlasPointIndexes) resolves the full acupoint records into these tuples so
// the RSC payload carries plain data instead of the serialized element tree
// for all 722 index links. Rendering still happens here during SSR, so the
// HTML markup (and every internal link) is unchanged.
export type AtlasIndexPoint = readonly [codeLower: string, name: string, code: string];

export type AtlasIndexGroup = {
  label: string;
  sectionId: string;
  range: string;
  points: readonly AtlasIndexPoint[];
};

export type AtlasRegionIndex = {
  id: string;
  name: string;
  count: number;
  groups: readonly AtlasIndexGroup[];
};

export type AtlasMeridianIndex = {
  id: string;
  name: string;
  shortName: string;
  codePrefix: string;
  count: number;
  groups: readonly AtlasIndexGroup[];
};

type IndexKind = "region" | "meridian";

function GroupedPointLinks({ kind, name, groups }: {
  kind: IndexKind;
  name: string;
  groups: readonly AtlasIndexGroup[];
}) {
  return (
    <>
      {groups.length > 1 && (
        <nav aria-label={`${name}内の${kind === "region" ? "部位" : "番号"}を選ぶ`} className={styles.sectionJumps}>
          {groups.map(({ sectionId, label, range }) => (
            <a key={sectionId} href={`#${sectionId}`} aria-label={kind === "meridian" ? `${range}　${label}` : undefined}>
              {kind === "meridian" ? range : label}
            </a>
          ))}
        </nav>
      )}
      {groups.map(({ sectionId, label, points, range }) => (
        <div key={sectionId} className={styles.pointGroup}>
          {label && (
            <h3 id={sectionId} tabIndex={-1} className={`atlas-target ${styles.groupHeading}`}>
              {label}{kind === "meridian" && <span>{range}</span>}
            </h3>
          )}
          <ul className={styles.pointLinks}>
            {points.map(([codeLower, pointName, code]) => (
              <li key={code}>
                <Link
                  id={`atlas-${kind}-${codeLower}`}
                  data-atlas-point={codeLower}
                  href={`/tsubo/${codeLower}`}
                  prefetch={false}
                  className="atlas-index-point atlas-target"
                >
                  {pointName}<span>{code}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

export default function AtlasPointIndexesClient({ regions, meridians }: {
  regions: readonly AtlasRegionIndex[];
  meridians: readonly AtlasMeridianIndex[];
}) {
  return (
    <>
      <section aria-labelledby="illustrated-points" className="space-y-3">
        <h2 id="illustrated-points" className="atlas-section-title atlas-target">部位別の索引</h2>
        <div className={styles.indexGroups}>
          {regions.map(({ id, name, groups, count }) => (
            <details key={id} id={`atlas-group-region-${id}`} data-atlas-index="region" data-atlas-group={id} className="atlas-disclosure atlas-region-index">
              <summary>{name}<span className={styles.groupCount}>{count}穴</span></summary>
              {id === "neck-shoulder" && (
                <a href="#atlas-region-section-bl9" className="atlas-search-index-link">
                  後頭部・首の後ろも見る（天柱・風池など）
                </a>
              )}
              <GroupedPointLinks kind="region" name={name} groups={groups} />
            </details>
          ))}
        </div>
      </section>
      <section id="tsubo-index" aria-labelledby="tsubo-index-heading" className="tsubo-static-index atlas-target space-y-3">
        <h2 id="tsubo-index-heading" className="atlas-section-title">経絡別の索引</h2>
        <div className={styles.indexGroups}>
          {meridians.map(({ id, name, shortName, codePrefix, groups, count }) => (
            <details key={id} id={`atlas-group-meridian-${id}`} data-atlas-index="meridian" data-atlas-group={id} className="atlas-disclosure atlas-region-index">
              <summary>{shortName}<span className={styles.prefix}>{codePrefix}</span><span className={styles.groupCount}>{count}穴</span></summary>
              <div id={`meridian-${id}`} className="atlas-target">
                {name !== shortName && <p className={styles.fullName}>{name}</p>}
                <GroupedPointLinks kind="meridian" name={shortName} groups={groups} />
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
