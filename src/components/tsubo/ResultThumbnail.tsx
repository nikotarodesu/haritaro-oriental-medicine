import Image from "next/image";
import PointPenPortrait, { hasPointPenPortrait } from "./PointPenPortrait";
import styles from "./ResultThumbnail.module.css";

export default function ResultThumbnail({ code }: { code: string }) {
  return (
    <span className={styles.plate} data-result-thumbnail={code} aria-hidden="true">
      {hasPointPenPortrait(code) ? <PointPenPortrait code={code} sizes="56px" /> :
        <Image src={`/illustrations/tsubo/${code}.svg`} width={56} height={66} alt="" unoptimized />}
    </span>
  );
}
