import Link from "next/link";
import DiagramPlayer from "@/components/design/DiagramPlayer";
import styles from "./FourPointComparison.module.css";

const names = [
  ["足三里", "st36"], ["委中", "bl40"], ["列缺", "lu7"], ["合谷", "li4"],
] as const;

export default function FourPointComparison() {
  return (
    <figure className={styles.counts} aria-labelledby="four-point-counts">
      <figcaption id="four-point-counts">何を「四」と数える？</figcaption>
      <DiagramPlayer>
        <div className={styles.row}>
          <strong>四総穴<small>4種類</small></strong>
          <ul className={styles.names} aria-label="四総穴の図鑑リンク">
            {names.map(([label, code]) => (
              <li key={code}><Link href={`/tsubo/${code}`} prefetch={false} aria-label={`${label}（${code.toUpperCase()}）`}>{label}<small>{code.toUpperCase()}</small></Link></li>
            ))}
          </ul>
        </div>
        <div className={styles.row}>
          <strong>四関<small>左右で4か所</small></strong>
          <div className={styles.pairs}>
            <Link href="/tsubo/li4" prefetch={false}><span>合谷</span><small>左手・右手</small></Link>
            <Link href="/tsubo/lr3" prefetch={false}><span>太衝</span><small>左足・右足</small></Link>
          </div>
        </div>
      </DiagramPlayer>
    </figure>
  );
}
