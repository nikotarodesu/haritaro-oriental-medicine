import Image from "next/image";
import type { ReactNode } from "react";
import PointPenPortrait, { hasPointPenPortrait } from "./PointPenPortrait";
import styles from "./ResultThumbnail.module.css";

export default function ResultThumbnail({ code, children }: { code: string; children?: ReactNode }) {
  return (
    <span className={styles.plate} data-result-thumbnail={code} aria-hidden="true">
      {children ?? (hasPointPenPortrait(code) ? <PointPenPortrait code={code} sizes="56px" /> :
        <Image src={`/illustrations/tsubo/${code}.svg`} width={56} height={66} alt="" unoptimized />)}
    </span>
  );
}
