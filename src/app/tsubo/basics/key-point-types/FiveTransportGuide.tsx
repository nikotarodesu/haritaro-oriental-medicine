import DiagramPlayer from "@/components/design/DiagramPlayer";
import Link from "next/link";
import { FIVE_TRANSPORT_STAGES, keyPointFilterHref } from "@/data/tsubo/keyPointTypes";
import styles from "./five-transport.module.css";

export default function FiveTransportGuide() {
  return (
    <div className={styles.guide}>
      <DiagramPlayer>
        <svg viewBox="0 0 300 107" className={styles.river} role="img" aria-labelledby="five-river-title five-river-description">
          <title id="five-river-title">五輸穴の並びと水の流れのたとえ</title>
          <desc id="five-river-description">
            指先・足先からひじ・ひざの方へ、{FIVE_TRANSPORT_STAGES.map(stage => stage.stem + "穴").join("、")}の順に並びます。
          </desc>
          <path className={styles.water} d="M8 54 C44 42 62 66 93 55 S141 40 171 51 S226 68 252 49 Q269 36 293 36 L293 66 Q271 62 253 71 C226 85 191 73 168 61 S119 52 94 60 S38 46 8 56 Z" />
          <g className={styles.surface}>
            <path d="M8 54 C44 42 62 66 93 55 S141 40 171 51 S226 68 252 49 Q269 36 293 36" />
            <path d="M8 56 C38 46 69 70 94 60 S144 49 168 61 S226 85 253 71 Q271 62 293 66" />
            <path d="M120 36 Q134 48 147 48 M235 82 Q249 81 261 70 T286 56" />
          </g>
          <path className={styles.current} pathLength="1" d="M8 55 C41 44 65 68 94 57 S141 44 169 56 S225 77 252 60 Q270 48 293 51" />
          {FIVE_TRANSPORT_STAGES.map((stage, index) => (
            <text key={stage.id} x={25 + index * 62.5} y="22" textAnchor="middle" className={styles.stage}>
              {stage.stem}穴
            </text>
          ))}
          <text x="6" y="101" className={styles.endpoint}>指先・足先</text>
          <path d="M80 96 H230 M225 92 L230 96 L225 100" className={styles.direction} />
          <text x="294" y="101" textAnchor="end" className={styles.endpoint}>ひじ・ひざ</text>
        </svg>
      </DiagramPlayer>

      <table className={styles.elements}>
        <caption>五輸穴と陰経・陽経の五行</caption>
        <thead><tr><th scope="col">分類別の一覧</th><th scope="col">水のたとえ</th><th scope="col">陰経</th><th scope="col">陽経</th></tr></thead>
        <tbody>
          {FIVE_TRANSPORT_STAGES.map(stage => (
            <tr key={stage.id} id={stage.id} className="atlas-target">
              <th scope="row">
                <Link href={keyPointFilterHref(stage.label)} prefetch={false} aria-label={stage.label + "のツボ一覧"}>
                  <span>{stage.id === "jing-river" ? "五輸穴の経穴" : stage.label}</span>
                  <small>{stage.reading}</small>
                </Link>
              </th>
              <td>{stage.image}</td><td>{stage.yin}</td><td>{stage.yang}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
