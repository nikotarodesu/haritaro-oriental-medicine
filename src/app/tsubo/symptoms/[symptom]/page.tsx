import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle, SITE_AUTHOR } from "@/config/seo";
import { ATLAS_READABILITY_REVISED_AT, PAGE_REVISIONS } from "@/config/contentUpdates";
import { getTraditionalSymptom, TRADITIONAL_SYMPTOMS, TRADITIONAL_SYMPTOM_PAGES, TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import { getSymptomCategory } from "../directoryEntries";
import SymptomIndexNotice from "../SymptomIndexNotice";
import { getSymptomGuide, symptomGuidePath } from "@/utils/symptomGuides";
import styles from "../symptom-atlas.module.css";

// Symptom-index entries whose subject matches one of the 12 editorial symptom
// guides link straight to that guide's 受診の目安 instead of only the hub.
const guideBySymptom: Readonly<Partial<Record<string, string>>> = {
  "headache": "headache-stiff-neck", "heavy-head": "headache-stiff-neck",
  "neck-pain": "headache-stiff-neck", "neck-stiffness": "headache-stiff-neck",
  "soreness-along-the-neck": "headache-stiff-neck", "neck-and-shoulder-pain": "headache-stiff-neck",
  "shoulder-pain": "headache-stiff-neck",
  "insomnia": "stress-insomnia", "irritability": "stress-insomnia", "restlessness": "stress-insomnia",
  "stomach-heaviness": "stomach-fatigue", "digestive-discomfort": "stomach-fatigue",
  "reduced-appetite": "stomach-fatigue", "difficulty-eating": "stomach-fatigue",
  "nausea": "stomach-fatigue", "vomiting": "stomach-fatigue", "bloating": "stomach-fatigue",
  "upper-abdominal-fullness": "stomach-fatigue", "upper-abdominal-pain": "stomach-fatigue",
  "irregular-menstrual-periods": "menstrual-pain-chill",
  "dizziness": "dizziness-tinnitus", "tinnitus": "dizziness-tinnitus", "difficulty-hearing": "dizziness-tinnitus",
  "constipation": "constipation-ibs", "diarrhea": "constipation-ibs",
  "irregular-bowel-movements": "constipation-ibs", "abdominal-pain": "constipation-ibs",
  "lower-abdominal-fullness": "constipation-ibs", "lower-abdominal-pain": "constipation-ibs",
  "pain-around-navel": "constipation-ibs",
  "nasal-congestion": "allergic-rhinitis-hayfever", "reduced-sense-of-smell": "allergic-rhinitis-hayfever",
  "lower-back-pain": "lower-back-pain-sciatica", "back-pain": "lower-back-pain-sciatica",
  "lower-back-stiffness": "lower-back-pain-sciatica", "cold-lower-back": "lower-back-pain-sciatica",
  "lower-back-and-abdominal-pain": "lower-back-pain-sciatica",
  "limited-knee-motion": "knee-joint-pain", "heavy-knees-and-legs": "knee-joint-pain", "leg-pain": "knee-joint-pain",
};

type Props = { params: Promise<{ symptom: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TRADITIONAL_SYMPTOM_PAGES.map(({ slug }) => ({ symptom: slug }));
}

async function symptomFromParams(params: Props["params"]) {
  const { symptom: slug } = await params;
  const symptom = getTraditionalSymptom(slug);
  if (!symptom) notFound();
  return symptom;
}

function pageCopy(label: string) {
  const heading = `「${label}」の記載があるツボ`;
  const description = `伝統資料に「${label}」とともに記されたツボを紹介します。各ツボの部位と記載の出典を確認できます。`;
  return { heading, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { label, href } = await symptomFromParams(params);
  const { heading, description } = pageCopy(label);
  const title = seriesPageTitle(heading, "dictionary");
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: href },
    ...pageSocialMetadata(title, description, href),
  };
}

const urgentSymptoms: Readonly<Partial<Record<string, string>>> = {
  "胸のつかえ": "急に息が苦しくなったり、胸の中央を締め付けるような痛みが2〜3分続いたりするときは、119番に連絡してください。",
  "嘔吐": "血を吐いたときは、119番に連絡してください。",
};

export default async function TsuboSymptomPage({ params }: Props) {
  const { slug, label, href, points } = await symptomFromParams(params);
  const { heading, description } = pageCopy(label);
  const urgent = urgentSymptoms[label];
  const guideSlug = guideBySymptom[slug];
  const guide = guideSlug ? getSymptomGuide(guideSlug) : undefined;
  const category = getSymptomCategory(slug);
  const related = category
    ? category.slugs.filter(other => other !== slug)
        .map(other => TRADITIONAL_SYMPTOMS.find(symptom => symptom.slug === other))
        .filter((symptom): symptom is NonNullable<typeof symptom> => !!symptom)
    : [];
  const pointLinks = points.map(({ href, name }) => ({ href, name }));
  const bodyParts = [...new Set(points.map(({ bodyPart }) => bodyPart))];
  const revisedAt = PAGE_REVISIONS[href] && PAGE_REVISIONS[href] > ATLAS_READABILITY_REVISED_AT ? PAGE_REVISIONS[href] : ATLAS_READABILITY_REVISED_AT;
  return (
    <article className={`page-layout atlas-page ${styles.page}`}>
      <PageBreadcrumb items={[
        { href: "/tsubo", name: "ツボ図鑑" },
        { href: TSUBO_SYMPTOM_INDEX_PATH, name: TSUBO_SYMPTOM_INDEX_TITLE },
        { href, name: label },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(href, heading, description, heading, pointLinks, { author: SITE_AUTHOR, dateModified: revisedAt }) }} />
      <header className={styles.heading}>
        <h1>{heading}</h1>
        <p>伝統資料に記載されているのは{points.length}穴です。</p>
        <p>このページは、伝統資料に「{label}」とともに記されたツボを、出典とあわせて紹介するものです。記載があることは、そのツボが症状に効くことを示すものではありません。各ツボの場所は、部位（{bodyParts.join("、")}）ごとに、それぞれの図鑑ページで図と目印から確認できます。</p>
      </header>
      {urgent && (
        <aside className="atlas-caution-priority" aria-label="受診を急ぐ症状">
          <p>{urgent}</p>
          <a className="atlas-source-link" href="https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html">厚生労働省「こんな時は迷わず119へ」</a>
        </aside>
      )}
      <SymptomIndexNotice
        href={guide ? symptomGuidePath(guide) : "/symptoms"}
        linkText={guide ? `「${guide.title}」のガイドで受診の目安を調べる` : "症状別ガイド（受診の目安）を見る"}
      />
      <ul className={styles.results} aria-label="該当するツボ" role="list">
        {points.map(({ code, name, kana, meridian, bodyPart, location, href, source }) => (
          <li key={code} className={styles.result}>
            <Link href={href} prefetch={false} className={styles.point}>
              <span>
                <strong>{name}</strong> <small>{kana}・{code}・{meridian}</small>
                <span className={styles.pointRegion}>{bodyPart}：{location}</span>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </Link>
            <details className={styles.sourceDetails}>
              <summary aria-label={`${name}の出典`}>出典</summary>
              <a href={source.url} className={`atlas-source-link ${styles.source}`}>{source.label}</a>
            </details>
          </li>
        ))}
      </ul>
      {related.length > 0 && category && (
        <section aria-labelledby="tsubo-symptom-related">
          <h2 id="tsubo-symptom-related">{category.label}のほかの症状</h2>
          <p>同じ分類の症状にも、伝統資料に記載のあるツボがあります。気になる症状があれば、あわせて確認できます。</p>
          <nav className={styles.continue} aria-label="関連する症状の索引">
            {related.map(symptom => (
              <Link key={symptom.slug} href={symptom.href} className="atlas-text-action">{symptom.label}（{symptom.points.length}穴）</Link>
            ))}
          </nav>
        </section>
      )}
      <section aria-labelledby="tsubo-symptom-guide-connection">
        <h2 id="tsubo-symptom-guide-connection">今の症状が気になるときは</h2>
        <p>このページは伝統資料の記載をたどるための索引です。今ある症状について、受診を急ぐ目安や医療機関に相談する目安を知りたいときは、症状別ガイドで確認してください。ツボの記載と、受診の目安は、別の目的の情報です。</p>
        {guide
          ? <p><Link href={symptomGuidePath(guide)} className="atlas-text-action">「{guide.title}」のガイドで受診の目安を調べる</Link></p>
          : <p><Link href="/symptoms" className="atlas-text-action">症状別ガイドで受診の目安を調べる</Link></p>}
      </section>
      <nav className={styles.continue} aria-label="関連する検索とガイド">
        <Link href={TSUBO_SYMPTOM_INDEX_PATH} className="atlas-text-action">伝統資料の症状別索引に戻る</Link>
        <Link href="/symptoms" className="atlas-text-action">受診の目安を調べる</Link>
      </nav>
      <AuthorSupervisorCard revisedAt={revisedAt} />
    </article>
  );
}
