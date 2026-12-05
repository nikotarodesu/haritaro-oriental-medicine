import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KIKEI_VESSELS } from "@/data/kikeiData";

// 八脈交会穴になっている経穴のページから、対応する奇経八脈の解説へ案内する。
// 交会穴でない経穴では何も表示しない。
export default function AcupointKikeiLinks({ code }: { code: string }) {
  const upper = code.toUpperCase();
  const vessels = KIKEI_VESSELS.filter(
    (vessel) => vessel.masterPoint.code === upper || vessel.couplePoint.code === upper,
  );
  if (vessels.length === 0) return null;
  return (
    <section className="page-section space-y-3" aria-labelledby={`kikei-links-${code.toLowerCase()}`}>
      <h2 id={`kikei-links-${code.toLowerCase()}`} className="page-section-heading">奇経八脈の交会穴</h2>
      <ul className="space-y-2">
        {vessels.map((vessel) => {
          const role = vessel.masterPoint.code === upper
            ? `${vessel.name}の八脈交会穴（主穴）です`
            : `${vessel.name}の八脈交会穴として、主穴の${vessel.masterPoint.name}（${vessel.masterPoint.code}）と組み合わされます`;
          return (
            <li key={vessel.slug}>
              <Link href={`/kikei/${vessel.slug}`} className="ui-text-link inline-flex min-h-11 items-center gap-2">
                {vessel.name}（{vessel.reading}）の流注図と古典の記述<ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <p className="text-sm leading-relaxed">このツボは{role}。対象とする部位は{vessel.pairTargetArea}です。</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
