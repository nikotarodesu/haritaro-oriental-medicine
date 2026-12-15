import Link from "next/link";
import MedicalSafetyNotice from "@/components/MedicalSafetyNotice";
import { AROMATASE_JOINT_PAIN_RESEARCH_HREF, NINE_NEEDLES_GUIDE } from "@/config/acupunctureLearning";
import { PUBLIC_ARCHIVE_CASES, ARCHIVE_CASES_NOTICE } from "@/data/cases/archiveCases";
import { CLASSICAL_TEXTS, type ClassicalText } from "@/data/classicalTextsData";
import { CLINICAL_CASES } from "@/data/clinicalCasesData";
import { PAPER_STUDY_DESIGNS } from "@/data/references/paperStudyDesigns";
import { VERIFIED_PAPERS, type PaperReference } from "@/data/references/papersData";
import { ACUPOINTS_MASTER } from "@/data/tsubo/acupointsMaster";
import { FOUR_COMMAND_REVIEW_HREF, KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import { normalizeSearchText } from "@/utils/search";
import type { LibraryGroup } from "./LibraryClient";
import PaperStudyFlow from "./PaperStudyFlow";

const relatedReading: Partial<Record<string, [string, string]>> = {
  "langevin-connective-tissue-2002": ["/articles/science-of-meridians-network", "経絡と結合組織の研究を読む"],
  "cancer-pain-electroacupuncture-auricular-peace-trial-mao-2021": [AROMATASE_JOINT_PAIN_RESEARCH_HREF, "関連研究の解説｜乳がん治療薬の使用中に起きた関節痛"],
  "classic-reisu-01": [NINE_NEEDLES_GUIDE.href, "古代の九鍼を図で見る"],
  "classic-nankyo-68": [`${KEY_POINT_TYPES_GUIDE}#five-transport`, "五輸穴の並びを図で見る"],
  "classic-taisei-shisou": [FOUR_COMMAND_REVIEW_HREF, "四総穴歌の読み方と出典"],
  "classic-taisei-hachimyaku": ["/kikei", "奇経八脈と八脈交会穴を学ぶ"],
};

function RelatedReading({ id }: { id: string }) {
  const link = relatedReading[id];
  return link && <Link href={link[0]} prefetch={false} className="ui-text-link">{link[1]}</Link>;
}

function Paper({ paper }: { paper: PaperReference }) {
  const design = PAPER_STUDY_DESIGNS[paper.id];
  const checked = paper.claimsStatus === "source-checked";
  const author = paper.authors.length > 2 ? `${paper.authors[0]} ほか` : paper.authors.join("、");
  const pubmed = paper.pmid && `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`;
  const doi = paper.doi && `https://doi.org/${paper.doi}`;
  const source = paper.sourceUrl || pubmed || doi;
  const scope = paper.verificationScope === "abstract" ? "抄録を参照" : paper.verificationScope === "selected_full_text" ? "本文の一部を参照" : "書誌情報のみ";

  return <>
    <div className="library-byline">
      <span>{author && `${author} · `}{paper.year}年</span>
      <span className="library-confirmation-scope">{scope}</span>
    </div>
    <h3 tabIndex={-1} id={`paper-title-${paper.id}`}>{paper.japaneseTitle}</h3>
    <p>{paper.primaryOutcomes}</p>
    <RelatedReading id={paper.id} />
    <div className="library-paper-actions">
      <details className="reference-disclosure library-paper-detail" data-library-detail>
        <summary id={`paper-detail-${paper.id}`} aria-describedby={`paper-title-${paper.id}`}>{checked ? "結果・限界と出典" : "書誌情報と出典"}</summary>
        {checked && <div className="library-results">
          <div className="reference-disclosure-body">
            <dl className="library-study-outline">
              <div className="library-study-part"><dt>対象</dt><dd>{paper.targetCondition}</dd></div>
              {paper.studyDesign && <div className="library-study-part"><dt>方法</dt><dd>{paper.studyDesign}</dd></div>}
            </dl>
            {design && <PaperStudyFlow paperId={paper.id} design={design} />}
            {paper.keyFindings.length > 0 && <div>
              <h4>報告された結果</h4>
              <ul className="list-disc pl-5 space-y-2">{paper.keyFindings.map(finding => <li key={finding}>{finding}</li>)}</ul>
            </div>}
            <div className="library-study-limitations">
              <h4>この研究で分かる範囲</h4>
              {paper.clinicalTakeaways.map(limit => <p key={limit}>{limit}</p>)}
            </div>
          </div>
        </div>}
        <div className="library-bibliography reference-disclosure-body" data-library-source>
          <h4>原題・著者・掲載誌</h4>
          <p><cite>{paper.title}</cite></p>
          {paper.authors.length > 0 && <p>{paper.authors.join(", ")}</p>}
          <p>{paper.journal}（{paper.year}年）</p>
          <div className="library-identifiers">
            {doi && <a href={doi}>DOI {paper.doi}</a>}
            {pubmed && <a href={pubmed}>PMID {paper.pmid}</a>}
          </div>
          {paper.sourceLocator && <p><strong>確認した箇所 </strong>{paper.sourceLocator}
            {paper.claimsCheckedAt && <>（<time dateTime={paper.claimsCheckedAt}>{paper.claimsCheckedAt}</time>確認）</>}
          </p>}
          {paper.sourceCheckedAt && <p>書誌確認日 <time dateTime={paper.sourceCheckedAt}>{paper.sourceCheckedAt}</time></p>}
          {paper.relatedSources?.map(item => <a className="ui-text-link" key={item.url} href={item.url}>{item.title}</a>)}
        </div>
      </details>
      {source && <a href={source}>{source === pubmed ? "PubMedで読む" : "論文の出典を開く"}</a>}
    </div>
  </>;
}

const points = new Map(ACUPOINTS_MASTER.map(point => [point.code, point]));

function Classic({ classic }: { classic: ClassicalText }) {
  const quotation = classic.verifiedQuotation;
  const facsimile = quotation?.verificationScope === "facsimile";
  return <>
    <div className="library-byline">『{classic.book}』{classic.chapter}</div>
    <h3 tabIndex={-1} id={`classic-title-${classic.id}`}>{classic.theme}</h3>
    {quotation && <blockquote cite={quotation.sourceUrl}>{quotation.text}</blockquote>}
    <RelatedReading id={classic.id} />
    <div className="library-paper-actions">
      <details className="reference-disclosure" data-library-detail>
        <summary aria-describedby={`classic-title-${classic.id}`}>現代語解説と出典</summary>
        <div className="library-results">
          <div className="reference-disclosure-body">
            {classic.reading && <div><h4>訓読・書き下し</h4><p>{classic.reading}</p></div>}
            <div><h4>学習用の現代語解説</h4><p>{classic.translation}</p></div>
            <div className="library-study-limitations">
              <h4>伝統的な配穴意図・現代医療への適用限界</h4>
              <p>{classic.clinicalApplication}</p>
            </div>
            {!!classic.relatedPoints?.length && <div>
              <h4>関連する経穴</h4>
              <div className="library-identifiers">
                {classic.relatedPoints.map(code => <Link key={code} href={`/tsubo/${code.toLowerCase()}`} prefetch={false}>
                  {points.get(code)?.name} {code}
                </Link>)}
              </div>
            </div>}
          </div>
        </div>
        <div className="library-bibliography reference-disclosure-body" data-library-source>
          {quotation && <>
            <h4>{facsimile ? "刊本画像で確認した引用" : "電子本文からの引用"}</h4>
            <p>{quotation.sourceTitle} — {quotation.section}</p>
            {quotation.edition && <p>{quotation.edition}</p>}
            {quotation.page && <p>{quotation.page}</p>}
            <p>確認日 <time dateTime={quotation.checkedAt}>{quotation.checkedAt}</time></p>
            <p>{quotation.limitation}</p>
          </>}
          {classic.verificationNote && <p>{classic.verificationNote}</p>}
          {classic.comparisonSourceUrl && classic.comparisonSourceUrl !== quotation?.sourceUrl &&
            <a href={classic.comparisonSourceUrl} className="ui-text-link">比較した資料</a>}
        </div>
      </details>
      {quotation && <a href={quotation.sourceUrl}>{facsimile ? "刊本画像を見る" : "電子本文を見る"}</a>}
    </div>
  </>;
}

// Keep the audit records, original case histories and interpretation data on the server.
// Only the fields used for matching and the rendered public material cross the boundary.
function terms(...fields: (string | undefined)[]) {
  return fields.map(field => field ? normalizeSearchText(field) : "").join(" ");
}

export function getLibraryGroups(): LibraryGroup[] {
  const groups: LibraryGroup[] = [
    {
      id: "papers", label: "論文", title: "研究論文",
      records: VERIFIED_PAPERS.map(paper => ({
        id: `paper-${paper.id}`,
        search: terms(paper.title, paper.japaneseTitle, ...paper.authors, paper.journal, String(paper.year),
          paper.doi, paper.pmid, paper.doi && "DOI", paper.pmid && "PMID", paper.targetCondition, paper.studyDesign,
          paper.primaryOutcomes, ...paper.tags, ...(paper.interventionProtocol?.acupoints ?? [])),
        content: <Paper paper={paper} />,
      })),
    },
    {
      id: "classics", label: "古典", title: "古典条文・伝統的な解釈",
      intro: <p className="ui-muted">引用は刊本画像や電子本文で確認した範囲を示します。古典の配穴の考え方と、現代の疾患に対する治療効果は分けて読みます。</p>,
      records: CLASSICAL_TEXTS.map(classic => ({
        id: `classic-${classic.id}`,
        search: terms(classic.book, classic.chapter, classic.theme, classic.verifiedQuotation?.text,
          classic.verifiedQuotation?.section, classic.translation, ...classic.tags,
          ...(classic.relatedPoints ?? []).flatMap(code => [code, points.get(code)?.name, points.get(code)?.kana])),
        content: <Classic classic={classic} />,
      })),
    },
    {
      id: "cases", label: "症例", title: "東洋医学の模擬症例",
      intro: <MedicalSafetyNotice title="模擬症例の教材について" message={ARCHIVE_CASES_NOTICE} />,
      records: CLINICAL_CASES.map(item => ({
        id: item.id,
        search: terms(item.title, item.category, item.patient.chiefComplaint, item.correctDiagnosis.pattern, ...item.correctDiagnosis.primaryPoints),
        content: <Link href={`/cases/${item.id}`} prefetch={false} className="library-case">
          <span className="library-byline">{item.category} · {item.patient.gender} {item.patient.age}</span>
          <h3>{item.title}</h3>
          <p>{item.patient.chiefComplaint}</p>
        </Link>,
      })),
    },
  ];
  if (PUBLIC_ARCHIVE_CASES.length > 0) groups.push({
    id: "archives", label: "症例記録", title: "症例アーカイブ",
    records: PUBLIC_ARCHIVE_CASES.map(item => ({
      id: `archive-${item.id}`,
      search: terms(item.title, item.category, item.location, item.symptoms, item.treatmentAndCourse, ...item.usedAcupoints, ...item.tags),
      content: <>
        <div className="library-byline">{item.category} · {item.location} · {item.patient.ageGroup} {item.patient.gender}</div>
        <h3 tabIndex={-1} id={`archive-title-${item.id}`}>{item.title}</h3>
        <p>{item.symptoms}</p>
        <p>{item.treatmentAndCourse}</p>
        {item.usedAcupoints.length > 0 && <p>使用した経穴　{item.usedAcupoints.join("、")}</p>}
      </>,
    })),
  });
  return groups;
}
