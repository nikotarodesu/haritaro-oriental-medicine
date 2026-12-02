import Link from "next/link";
import PosteriorNeckIndexLink from "@/components/tsubo/PosteriorNeckIndexLink";
import { ALL_ACUPOINTS, BODY_REGIONS, MERIDIANS, type AcupointMaster } from "@/data/tsubo";
import { meridianSections, regionSections } from "./directorySections";
import styles from "./atlas-index.module.css";

type IndexKind = "region" | "meridian";
type PointGroup = { label: string; points: AcupointMaster[] };

const pointByCode = new Map(ALL_ACUPOINTS.map(point => [point.codeLower, point]));
const regionIndex = BODY_REGIONS.map(region => {
  const groups = regionSections[region.id].map(([label, codes]) => ({
    label,
    points: codes.split(" ").map(code => {
      const point = pointByCode.get(code);
      if (!point || point.bodyPart !== region.name) throw new Error(`Invalid point ${code} in ${region.id}`);
      return point;
    }),
  }));
  return { region, groups, count: groups.reduce((total, group) => total + group.points.length, 0) };
});

const meridianIndex = MERIDIANS.map(meridian => {
  const points = ALL_ACUPOINTS.filter(point => point.meridianId === meridian.id)
    .sort((a, b) => a.meridianOrder - b.meridianOrder);
  const bands = meridianSections[meridian.codePrefix];
  const groups = bands?.map(([end, label], index) => ({
    label,
    points: points.slice(index ? bands[index - 1][0] : 0, end),
  })) ?? [{ label: "", points }];
  return { meridian, groups, count: points.length };
});

function GroupedPointLinks({ kind, name, groups }: {
  kind: IndexKind;
  name: string;
  groups: PointGroup[];
}) {
  const sections = groups.map(({ label, points }) => ({
    label,
    points,
    id: `atlas-${kind}-section-${points[0].codeLower}`,
    range: `${points[0].code}–${points[points.length - 1].meridianOrder}`,
  }));

  return (
    <>
      {sections.length > 1 && (
        <nav aria-label={`${name}内の${kind === "region" ? "部位" : "番号"}を選ぶ`} className={styles.sectionJumps}>
          {sections.map(({ id, label, range }) => (
            <a key={id} href={`#${id}`} aria-label={kind === "meridian" ? `${range}　${label}` : undefined}>
              {kind === "meridian" ? range : label}
            </a>
          ))}
        </nav>
      )}
      {sections.map(({ id, label, points, range }) => (
        <div key={id} className={styles.pointGroup}>
          {label && (
            <h3 id={id} tabIndex={-1} className={`atlas-target ${styles.groupHeading}`}>
              {label}{kind === "meridian" && <span>{range}</span>}
            </h3>
          )}
          <ul className={styles.pointLinks}>
            {points.map(({ name: pointName, code, codeLower }) => (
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

export default function AtlasPointIndexes() {
  return (
    <>
      <section aria-labelledby="illustrated-points" className="space-y-3">
        <h2 id="illustrated-points" className="atlas-section-title atlas-target">部位別の索引</h2>
        <div className={styles.indexGroups}>
          {regionIndex.map(({ region, groups, count }) => (
            <details key={region.id} id={`atlas-group-region-${region.id}`} data-atlas-index="region" data-atlas-group={region.id} className="atlas-disclosure atlas-region-index">
              <summary>{region.name}<span className={styles.groupCount}>{count}穴</span></summary>
              {region.id === "neck-shoulder" && <PosteriorNeckIndexLink />}
              <GroupedPointLinks kind="region" name={region.name} groups={groups} />
            </details>
          ))}
        </div>
      </section>
      <section id="tsubo-index" aria-labelledby="tsubo-index-heading" className="tsubo-static-index atlas-target space-y-3">
        <h2 id="tsubo-index-heading" className="atlas-section-title">経絡別の索引</h2>
        <div className={styles.indexGroups}>
          {meridianIndex.map(({ meridian, groups, count }) => (
            <details key={meridian.id} id={`atlas-group-meridian-${meridian.id}`} data-atlas-index="meridian" data-atlas-group={meridian.id} className="atlas-disclosure atlas-region-index">
              <summary>{meridian.shortName}<span className={styles.prefix}>{meridian.codePrefix}</span><span className={styles.groupCount}>{count}穴</span></summary>
              <div id={`meridian-${meridian.id}`} className="atlas-target">
                {meridian.name !== meridian.shortName && <p className={styles.fullName}>{meridian.name}</p>}
                <GroupedPointLinks kind="meridian" name={meridian.shortName} groups={groups} />
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
