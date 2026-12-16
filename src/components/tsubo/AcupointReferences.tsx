import type { ReactNode } from "react";
import Link from "next/link";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import type { AcupointDetail } from "@/data/tsubo/types";
import type { AcupointAtlasArticle } from "@/data/tsubo/atlas/types";
import { ATLAS_READABILITY_REVISED_AT, PAGE_REVISIONS } from "@/config/contentUpdates";
import { getResearchArticlesByPointCode } from "@/data/researchData";
import { AcupointReadingLinks } from "./AcupointArticleLinks";

export default function AcupointReferences({ point, editorialLinks, sources, sourceNote }: {
  point: AcupointDetail;
  editorialLinks?: AcupointAtlasArticle["symptomLinks"];
  sources: AcupointAtlasArticle["sources"];
  sourceNote?: ReactNode;
}) {
  const pointRevisedAt = PAGE_REVISIONS[`/tsubo/${point.codeLower}`];
  const revisedAt = pointRevisedAt && pointRevisedAt > ATLAS_READABILITY_REVISED_AT ? pointRevisedAt : ATLAS_READABILITY_REVISED_AT;
  const researchArticles = getResearchArticlesByPointCode(point.codeLower);
  return (
    <div className="atlas-reference-list">
      <AcupointReadingLinks code={point.codeLower} editorialLinks={editorialLinks} />
      {researchArticles.length > 0 && (
        <section aria-label="このツボが登場する研究解説" className="atlas-reference-content">
          <h3 className="text-sm font-semibold">このツボが登場する研究解説</h3>
          <ul className="space-y-1 text-sm leading-6">
            {researchArticles.map((article) => (
              <li key={article.slug}>
                <Link href={`/research/${article.slug}`} className="atlas-source-link" prefetch={false}>{article.title}</Link>

              </li>
            ))}
          </ul>
        </section>
      )}
      <HashTargetDetails className="atlas-disclosure atlas-reference-row" summary="出典・確認範囲">
        <section id="acupoint-sources" className="atlas-reference-content atlas-target" aria-label="出典と確認範囲">
          {sourceNote}
          <p className="text-sm atlas-muted">出典は、位置・安全上の注意など、各資料の参照範囲を示します。外部の専門家による監修を示すものではありません。</p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
            {sources.map(({ name, url, scope }) => (
              <li key={url}>{scope}{" "}<a href={url} className="atlas-source-link">{name}</a></li>
            ))}
          </ul>
        </section>
      </HashTargetDetails>
      <AuthorSupervisorCard pointLocationChecked revisedAt={revisedAt} />
    </div>
  );
}
