import Link from "next/link";
import { ACUPUNCTURE_TRIAL_COMPARISON_HREF, RADIATION_DRY_MOUTH_RESEARCH_HREF, SYMPTOM_RESEARCH_LINKS, URINARY_INCONTINENCE_RESEARCH_HREF, acupunctureResearchHref } from "@/config/acupunctureLearning";
import { BookOpen, FlaskConical } from "lucide-react";
import { getAcupointByCode } from "@/data/tsubo";
import { EXTRA_POINTS } from "@/data/tsubo/extraPoints";
import { RESEARCH_ARTICLES } from "@/data/researchData";
import { getAcupointStudyPresentation, getAtlasStudyPoint, getStudyPointRole, getStudyScopeLabel } from "@/data/tsubo/atlas/evidence";
import { ATLAS_LITERATURE_SEARCH_COUNTS, ATLAS_LITERATURE_SEARCH_DATE } from "@/data/tsubo/atlas/literatureSearch";
import { TRADITIONAL_POINT_USES } from "@/data/tsubo/atlas/traditionalUses";
import type { AtlasStudy } from "@/data/tsubo/atlas/types";
import type { AcupointDetail } from "@/data/tsubo/types";
import HashTargetDetails from "@/components/common/HashTargetDetails";

const urinaryResearch = { href: URINARY_INCONTINENCE_RESEARCH_HREF, label: "尿もれの量と回数をどう測ったかを読む" };
const extraPointLinks = new Map(EXTRA_POINTS.map(point => [`${point.name}（${point.code}）`, point.href]));
const studyReadingLinks: Readonly<Partial<Record<string, { href: string; label: string }>>> = {
  "radiation-induced-dry-mouth": { href: RADIATION_DRY_MOUTH_RESEARCH_HREF, label: "放射線治療中の予防と治療後の研究を読み比べる" },
  "stress-urinary-incontinence": urinaryResearch,
  "overactive-bladder-voiding-diary": urinaryResearch,
  "postprostatectomy-pad-use": { href: `${URINARY_INCONTINENCE_RESEARCH_HREF}#after-prostatectomy`, label: "手術後の回復をパッドの枚数で調べた試験を読む" },
};

function PointLinks({ codes, currentCode }: { codes: readonly string[]; currentCode?: string }) {
  if (!codes.length) return null;
  return (
    <ul className="atlas-research-points">
      {codes.map(code => {
        const point = getAcupointByCode(code);
        if (!point) return null;
        const label = <>{point.name} <span>{point.code}</span></>;
        return <li key={code}>{code === currentCode ? <strong>{label}</strong> : <Link href={`/tsubo/${code}`} prefetch={false}>{label}</Link>}</li>;
      })}
    </ul>
  );
}

function StudyPointNote({ text }: { text: string }) {
  return (
    <p>{text.split(/([\p{Script=Han}]{2}（EX-[A-Z]+\d+）)/gu).map((part, index) => {
      const href = extraPointLinks.get(part);
      return href ? <Link key={index} href={href} className="atlas-source-link">{part}</Link> : part;
    })}</p>
  );
}

export function AtlasStudyCard({ study, currentCode }: { study: AtlasStudy; currentCode?: string }) {
  const role = currentCode ? getStudyPointRole(study, currentCode) : undefined;
  const reading = studyReadingLinks[study.id];
  const label = getStudyScopeLabel(study, currentCode);
  const mainPoint = getAtlasStudyPoint(study);
  const showFullMethod = !currentCode || !mainPoint || currentCode === mainPoint;
  const showMainPoints = study.points.length > 0 && (study.kind === "combination" || role === "comparison");
  const mainPointsOnly = showMainPoints && !study.comparisonPoints?.length && !study.additionalPointGroups?.length && !study.otherPoints;
  const hasPointDetails = showMainPoints || study.comparisonPoints?.length || study.additionalPointGroups?.length || study.otherPoints;
  const detailsLabel = mainPointsOnly ? `研究方法・使用した経穴（${study.points.length}穴）`
    : hasPointDetails ? "研究方法・配穴の内訳" : "研究方法";

  return (
    <article className="atlas-study-card atlas-target" id={study.id}>
      <p className="atlas-study-kind"><FlaskConical size={16} aria-hidden="true" />{label}</p>
      <h3>{showFullMethod ? study.topic : (
        <Link href={`/tsubo/${mainPoint}#${study.id}`} className="atlas-source-link" prefetch={false}>{study.topic}</Link>
      )}</h3>
      <dl className="atlas-study-findings">
        <div><dt>結果</dt><dd>{study.result}</dd></div>
        <div className="atlas-study-limit"><dt>この研究の限界</dt><dd>{study.limits}</dd></div>
      </dl>
      <div className="atlas-study-sources">
        <p>出典</p>
        <ul className="atlas-source-links" aria-label="研究の出典">
          {study.sources.map(source => <li key={source.url}><a href={source.url} data-analytics-action="atlas_source">{source.label}</a></li>)}
        </ul>
      </div>
      {reading && <p><Link href={reading.href} className="atlas-source-link">{reading.label}</Link></p>}
      {showFullMethod && <details className="atlas-disclosure atlas-study-method">
        <summary>{detailsLabel}</summary>
        <div className="atlas-study-details">
          <p>{study.design}</p>
          {showMainPoints && (
            <div>
              <p className="atlas-study-points-label">介入群で使われたツボ</p>
              <PointLinks codes={study.points} currentCode={currentCode} />
            </div>
          )}
          {study.otherPoints && <StudyPointNote text={study.otherPoints} />}
          {study.comparisonPoints?.length ? (
            <div>
              <p className="atlas-study-points-label">比較群で使われたツボ</p>
              <PointLinks codes={study.comparisonPoints} currentCode={currentCode} />
            </div>
          ) : null}
          {study.additionalPointGroups?.map(group => (
            <div key={group.label}>
              <p className="atlas-study-points-label">{group.label}</p>
              <PointLinks codes={group.points} currentCode={currentCode} />
            </div>
          ))}
        </div>
      </details>}
    </article>
  );
}

function AtlasStudyList({ studies, code }: { studies: readonly AtlasStudy[]; code: string }) {
  return (
    <div className="atlas-study-list">
      {studies.map(study => <AtlasStudyCard key={study.id} study={study} currentCode={code} />)}
    </div>
  );
}

export default function AcupointResearch({ point, context, anchorId }: {
  point: AcupointDetail;
  context?: { title: string; paragraphs: readonly string[] };
  anchorId?: string;
}) {
  const { studies, scope } = getAcupointStudyPresentation(point.codeLower);
  const title =
    scope === "single" ? "単穴の比較あり"
      : scope === "combination" ? "複数穴の研究あり"
      : scope === "comparison" ? "比較群のみ"
      : scope === "additional" ? "追加・共通配穴"
      : scope === "additional-and-comparison" ? "追加配穴・比較群"
      : "研究の掲載状況";
  const scopeNote =
    scope === "comparison" ? "このページのツボは比較群のみに登場します。このツボ自体の効果を示す結果ではありません。"
      : scope === "additional" ? "このページのツボは追加・共通の配穴やその候補として登場します。単独の効果は分かりません。"
      : scope === "additional-and-comparison" ? "このページのツボは追加の配穴や比較群などとして登場します。単独の効果は分かりません。"
      : studies.some(study => study.kind === "combination") ? "複数のツボを用いた試験の結果は、組み合わせ全体についてのものです。"
      : undefined;
  const firstStudies = studies.slice(0, 3);
  const remainingStudies = studies.slice(firstStudies.length);
  const researchLinks = [...new Set(studies.map(study => study.guide))].flatMap(guide => {
    const link = guide ? SYMPTOM_RESEARCH_LINKS[guide] : undefined;
    return link ? [link] : [];
  });
  const background = point.codeLower === "li4" || point.codeLower === "st36" ? point.researchEvidence : undefined;
  const searched = Object.hasOwn(ATLAS_LITERATURE_SEARCH_COUNTS, point.codeLower);
  const archive = RESEARCH_ARTICLES.filter(article => article.points.some(p => p.code === point.codeLower));

  return (
    <HashTargetDetails
      key={point.codeLower}
      id={anchorId ?? (TRADITIONAL_POINT_USES[point.codeLower] ? "acupoint-study-overview" : "acupoint-traditional")}
      analytics={studies.length ? { kind: "research", studyIds: studies.map(study => study.id) } : undefined}
      className="atlas-disclosure atlas-evidence-disclosure atlas-target"
      summary={<h2 id="acupoint-research-title">{studies.length ? `研究（${studies.length}件）｜${title}` : title}</h2>}
    >
    <section id="acupoint-research" className="atlas-evidence atlas-target" aria-labelledby="acupoint-research-title">
      <Link className="atlas-source-link inline-flex min-h-11 items-center" prefetch={false}
        href={"/contact?source=" + encodeURIComponent("/tsubo/" + point.codeLower)}>このツボの掲載内容・出典の訂正を依頼する</Link>
      {scopeNote && <p className="atlas-evidence-empty">{scopeNote}</p>}
      {studies.length ? (
        <AtlasStudyList studies={firstStudies} code={point.codeLower} />
      ) : (
        <p className="atlas-evidence-empty">人を対象とした研究は、このページでは未掲載です。研究がないという意味ではありません。</p>
      )}
      {remainingStudies.length > 0 && (
        <HashTargetDetails
          key={point.codeLower}
          className="atlas-disclosure rounded-xl border border-frame px-3 open:pb-3"
          summary={<>研究をすべて見る <span className="atlas-muted font-normal">残り{remainingStudies.length}件</span></>}
        >
          <AtlasStudyList studies={remainingStudies} code={point.codeLower} />
        </HashTargetDetails>
      )}
      {point.codeLower === "pc6" && (
        <p className="atlas-evidence-empty">
          <Link href={acupunctureResearchHref("postoperative-nausea")} className="atlas-source-link">術後の吐き気と内関の試験を読み比べる</Link>
        </p>
      )}
      {researchLinks.length > 0 && (
        <ul className="atlas-evidence-empty space-y-2">
          {researchLinks.map(({ href, label }) => <li key={href}><Link href={href} className="atlas-source-link">{label}</Link></li>)}
        </ul>
      )}
      {archive.length > 0 && (
        <div className="atlas-evidence-empty">
          <p className="font-semibold">研究アーカイブで方法と限界を読む</p>
          {archive.map(article => <Link key={article.slug} href={`/research/${article.slug}`} prefetch={false}
            className="atlas-source-link inline-flex min-h-11 items-center" data-analytics-action="atlas_archive">{article.title}</Link>)}
        </div>
      )}
      {searched && (
        <p className="atlas-evidence-empty">
          <time dateTime={ATLAS_LITERATURE_SEARCH_DATE}>{ATLAS_LITERATURE_SEARCH_DATE}</time> 文献検索 · <Link href="/tsubo#atlas-research-search" className="atlas-source-link">検索の対象と方法</Link>
        </p>
      )}
      <p className="atlas-evidence-empty">
        <Link href={ACUPUNCTURE_TRIAL_COMPARISON_HREF} className="atlas-source-link">ツボ一つを調べた試験と、複数を組み合わせた試験の違い</Link>
      </p>
      {background && (
        <details className="atlas-disclosure atlas-background-research">
          <summary>{point.codeLower === "li4" ? "補足研究・健常者の脳画像" : "補足研究・マウスでの基礎研究"}</summary>
          <div className="atlas-study-details">
            <p>{background.findings}</p>
            <p>{background.limitations}</p>
            <ul className="atlas-source-links" aria-label="補足研究の出典">
              {background.sources.map(({ title, year, pmid }) => (
                <li key={title}>{pmid ? <a href={`https://pubmed.ncbi.nlm.nih.gov/${pmid}/`} data-analytics-action="atlas_source">{title}（{year}）</a> : <>{title}（{year}）</>}</li>
              ))}
            </ul>
          </div>
        </details>
      )}
      {context && context.paragraphs.length > 0 && (
        <div className="atlas-study-details">
          <h4 className="font-semibold">{context.title}</h4>
          {context.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </div>
      )}
      <Link href="/editorial-policy" className="atlas-source-link atlas-evidence-policy"><BookOpen size={15} aria-hidden="true" />研究資料の確認範囲と編集方針</Link>
    </section>
    </HashTargetDetails>
  );
}
