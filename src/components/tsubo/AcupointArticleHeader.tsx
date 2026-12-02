import type { AcupointDetail } from "@/data/tsubo/types";
import { atlasLocationWithoutUnitNote } from "@/data/tsubo/friendlyLocations";
import { ArrowDown } from "lucide-react";
import AtlasDictionaryReturnLink from "./AtlasDictionaryReturnLink";
import { AcupointKeyPointLinks } from "./AcupointArticleLinks";
import PointPenPortrait, { hasPointPenPortrait } from "./PointPenPortrait";
import styles from "./AcupointArticleHeader.module.css";

const portraitGuide = {
  li4: { view: "手の甲", link: "骨の目印を見る" },
  st36: { view: "ひざからすね", link: "骨の目印を見る" },
  pc6: { view: "手のひら側の前腕", link: "手首と腱の目印を見る" },
  lr3: { view: "足の甲", link: "骨の目印を見る" },
} as const;

export default function AcupointArticleHeader({ point, folio = false }: {
  point: AcupointDetail;
  folio?: boolean;
}) {
  const classification = <AcupointKeyPointLinks code={point.codeLower} />;
  const portraitCode = hasPointPenPortrait(point.codeLower) ? point.codeLower : undefined;

  return (
    <header className={`atlas-point-header ${styles.header}`}>
      <nav aria-label="パンくず" className="atlas-breadcrumb">
        <AtlasDictionaryReturnLink>図鑑に戻る</AtlasDictionaryReturnLink>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{point.name}</span>
      </nav>
      <div className={portraitCode ? styles.spread : styles.plain}>
        <div className={styles.identity}>
          <div className="atlas-point-identity">
            <h1>{point.name}</h1>
            <span className="atlas-point-kana">{point.kana}</span>
            <span className="atlas-code">{point.code}</span>
            {!folio && classification}
          </div>
          {/* Native fragment navigation opens the index's enclosing disclosure. */}
          <p className="atlas-point-meta"><a href={`/tsubo#atlas-meridian-${point.codeLower}`} className="atlas-source-link">{point.meridian}のツボ一覧</a> <span aria-hidden="true">·</span> {point.bodyPart}</p>
          {folio && classification}
        </div>
        {portraitCode && (
          <div className={styles.plate}>
            <PointPenPortrait code={portraitCode} className={styles.drawing} cover
              sizes="(max-width: 447px) 40vw, (max-width: 768px) 31vw, 240px"
              alt={`${portraitGuide[portraitCode].view}のペン画。朱の丸が${point.name}です。`} />
          </div>
        )}
        <div className={styles.location}>
          <p className="atlas-point-lead">{atlasLocationWithoutUnitNote(point.locationSimple)}</p>
          {portraitCode && (
            <a className={styles.landmarks} href="#acupoint-diagram">
              {portraitGuide[portraitCode].link}<ArrowDown aria-hidden="true" size={16} />
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
