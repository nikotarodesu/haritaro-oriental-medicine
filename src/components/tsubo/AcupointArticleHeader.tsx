import type { ReactNode } from "react";
import type { AcupointDetail } from "@/data/tsubo/types";
import { atlasLocationWithoutUnitNote } from "@/data/tsubo/friendlyLocations";
import { ArrowDown } from "lucide-react";
import AtlasDictionaryReturnLink from "./AtlasDictionaryReturnLink";
import PointPenPortrait, { hasPointPenPortrait } from "./PointPenPortrait";
import styles from "./AcupointArticleHeader.module.css";

const portraitGuide = {
  li4: { view: "手の甲", link: "詳しい位置図を見る" },
  st36: { view: "ひざからすね", link: "骨の目印を見る" },
  pc6: { view: "手のひら側の前腕", link: "手首と腱の目印を見る" },
  lr3: { view: "足の甲", link: "骨の目印を見る" },
} as const;

export default function AcupointArticleHeader({ point, priorityNotice }: {
  point: AcupointDetail;
  priorityNotice?: ReactNode;
}) {
  const portraitCode = hasPointPenPortrait(point.codeLower) ? point.codeLower : undefined;

  const portrait = portraitCode && (
    <PointPenPortrait code={portraitCode} className={styles.drawing} cover
      sizes="(max-width: 520px) 46vw, (max-width: 768px) 40vw, 268px"
      alt={`${portraitGuide[portraitCode].view}のペン画。朱の丸が${point.name}です。`} />
  );

  return (
    <header className={`atlas-point-header ${styles.header}`}>
      <nav aria-label="パンくず" className="atlas-breadcrumb">
        <AtlasDictionaryReturnLink>図鑑に戻る</AtlasDictionaryReturnLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{point.name}</span>
      </nav>
      <div className={[portraitCode ? styles.spread : styles.plain, priorityNotice ? styles.withPriority : ""].filter(Boolean).join(" ")}>
        <div className={`atlas-point-identity ${styles.identity}`}>
          <h1>{point.codeLower === "lu7" ? "列缺（列欠・LU7）" : point.name}</h1>
          <span className="atlas-point-kana">{point.kana}</span>
          {point.codeLower !== "lu7" && <span className="atlas-code">{point.code}</span>}
        </div>
        {priorityNotice && <aside aria-label="先に確認する注意事項" className={styles.priority}>{priorityNotice}</aside>}
        <div className={styles.location}>
          <p className="atlas-point-lead">{atlasLocationWithoutUnitNote(point.locationSimple)}</p>
          {portraitCode && (
            <a className={styles.landmarks} href="#acupoint-diagram">
              {portraitGuide[portraitCode].link}<ArrowDown aria-hidden="true" size={16} />
            </a>
          )}
        </div>
        {portraitCode === "li4" ? (
          <div className={styles.plate}>{portrait}</div>
        ) : portrait && (
          <a href="#acupoint-diagram" aria-label={`${point.name}の詳しい位置図へ`} className={styles.plate}>
            {portrait}
          </a>
        )}
      </div>
    </header>
  );
}
