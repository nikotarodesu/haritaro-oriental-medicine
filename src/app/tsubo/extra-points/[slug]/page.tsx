import { PAGE_REVISIONS } from "@/config/contentUpdates";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import AuthorSupervisorCard from "@/components/common/AuthorSupervisorCard";
import HashTargetDetails from "@/components/common/HashTargetDetails";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { AcupointLocationDetails, AcupointLocationRows, AcupointTopic } from "@/components/tsubo/AcupointTopics";
import AcupointUses, { AcupointTraditionalUses, hasExtraPointResearch } from "@/components/tsubo/AcupointUses";
import RegionalPointAnatomy from "@/components/tsubo/RegionalPointAnatomy";
import AcupointIntroDetails from "@/components/tsubo/AcupointIntroDetails";
import AtlasLandmarkInteraction from "@/components/tsubo/atlas/AtlasLandmarkInteraction";
import { landmarkChoice } from "@/components/tsubo/atlas/LandmarkInteraction";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { EXTRA_POINTS, EXTRA_POINTS_PATH, EXTRA_POINTS_REVISED_AT, getExtraPointFigure, getExtraPointLocationImage } from "@/data/tsubo/extraPoints";
import PointStaticLocationImage from "@/components/tsubo/atlas/PointStaticLocationImage";
import { TRADITIONAL_POINT_USES } from "@/data/tsubo/atlas/traditionalUses";
import { getRegionalSection } from "@/data/tsubo/regionalSections";
import ExtraPointDiagram from "../ExtraPointDiagram";
import styles from "../extra-points.module.css";
import detailStyles from "./extra-detail.module.css";

type Props = { params: Promise<{ slug: string }> };

const figureCautions: Record<string, string> = {
  "EX-HN3": "目やまぶたを押さず、図の眉頭の位置を目印にしてください。",
  "EX-HN4": "目やまぶたを押さず、図の眉の位置を目印にしてください。",
  "EX-HN7": "眼球のすぐそばです。目に触れたり押したりせず、図で確認してください。",
  "EX-HN8": "小鼻の外側です。鼻に指や器具を入れず、図で確認してください。",
  "EX-HN9": "鼻の内側の粘膜です。鼻に指や器具を入れず、図で確認してください。",
  "EX-HN10": "舌の上面です。こすったり器具で刺激したりせず、図で確認してください。",
  "EX-HN11": "舌の裏のひだです。引っ張ったり器具を当てたりせず、図で確認してください。",
  "EX-HN12": "舌の裏の静脈です。押したり刺したりせず、図で確認してください。",
  "EX-HN13": "舌の裏の静脈です。押したり刺したりせず、図で確認してください。",
};

const editionLeads: Record<string, string> = {
  "EX-HN3": "WHOの名称案では奇穴 EX-HN3、中国の2021年版規格では督脈 GV24+。どちらも眉間の印堂です。",
  "EX-HN12": "WHOの名称案では左が金津、右が玉液。中国の2021年版規格では「金津玉液」の一項にまとめています。",
  "EX-HN13": "WHOの名称案では右が玉液、左が金津。中国の2021年版規格では「金津玉液」の一項にまとめています。",
  "EX-B5": "WHO名称案の下志室と、中国の旧規格の下極兪は、同じ EX-B5 でも別の位置です。",
  "EX-B9": "腰奇はWHO名称案に載っています。図の位置は中国の旧規格に基づきます。",
  "EX-UE5": "大骨空は規格の版によって位置が異なります。この図は中国の2021年版規格を採用しています。",
  "EX-LE3": "WHO名称案の「膝内」に対し、中国の2021年版規格は同じ EX-LE3 を「百虫窩」とします。図は中国規格の位置です。",
};

const positionLandmarks: Record<string, [string, string]> = {
  眉の内側の端: ["brow", "眉頭"],
  眉尻: ["brow", "眉尻"],
  目尻: ["eye", "目尻"],
};

function PositionText({ position }: { position: string }) {
  return position.split(/(眉の内側の端|眉尻|目尻)/u).map((part, index) => {
    const landmark = positionLandmarks[part];
    return landmark
      ? <span key={index} {...landmarkChoice(...landmark)} className={styles.inlineLandmark}>{part}</span>
      : part;
  });
}

export const dynamicParams = false;

export function generateStaticParams() {
  return EXTRA_POINTS.map(({ slug }) => ({ slug }));
}

async function pointFromParams(params: Props["params"]) {
  const { slug } = await params;
  const point = EXTRA_POINTS.find(entry => entry.slug === slug);
  if (!point) notFound();
  return point;
}

function extraPointTitle(point: (typeof EXTRA_POINTS)[number]) {
  return seriesPageTitle(`${point.name}（${point.kana}・${point.code}）の場所と目印｜奇穴図鑑`, "dictionary");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const point = await pointFromParams(params);
  const title = extraPointTitle(point);
  return {
    title: { absolute: title },
    description: point.description,
    ...pageSocialMetadata(title, point.description, point.href),
    alternates: { canonical: point.href },
  };
}

export default async function ExtraPointPage({ params }: Props) {
  const point = await pointFromParams(params);
  const code = point.code.toLowerCase();
  const anatomySection = getRegionalSection(code);
  const revisedAt = [PAGE_REVISIONS[point.href], EXTRA_POINTS_REVISED_AT].filter(Boolean).sort().at(-1) ?? EXTRA_POINTS_REVISED_AT;
  const [nameSource, positionSource, ...previousSources] = point.sources;
  const url = SITE_ORIGIN + point.href;
  const image = getExtraPointLocationImage(point);
  const figure = getExtraPointFigure(point.code);
  const figureCaution = figureCautions[point.code];
  const editionLead = editionLeads[point.code];
  const hasTraditional = Boolean(TRADITIONAL_POINT_USES[code]);
  const hasResearch = hasExtraPointResearch(code);
  const references = (
    <>
      <AcupointTopic topic="uses">
        <AcupointTraditionalUses code={code} />
        {!hasTraditional && <p id="acupoint-traditional" className="atlas-target atlas-use-status">出典を確認できた伝統的な使われ方は、このページにはまだ掲載していません。</p>}
      </AcupointTopic>
      <AcupointUses code={code} separateResearch />
    </>
  );
  const schema = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "LearningResource"],
    "@id": url + "#webpage",
    url,
    name: extraPointTitle(point),
    description: point.description,
    inLanguage: "ja",
    learningResourceType: "奇穴の位置",
    dateModified: revisedAt,
    isPartOf: { "@id": SITE_ORIGIN + EXTRA_POINTS_PATH },
    author: SITE_AUTHOR,
    primaryImageOfPage: {
      "@type": "ImageObject",
      contentUrl: SITE_ORIGIN + image.src,
      width: image.width,
      height: image.height,
      caption: image.alt,
    },
    about: { "@id": url + "#term" },
    mainEntity: {
      "@id": url + "#term",
      "@type": "DefinedTerm",
      name: point.name,
      alternateName: [point.kana, point.pinyin, ...point.alternateCodes, ...(point.aliases ?? [])],
      description: point.position,
      termCode: point.code,
      url,
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "はり太郎の奇穴図鑑", url: SITE_ORIGIN + EXTRA_POINTS_PATH },
    },
    citation: point.sources.map(source => ({ "@type": "CreativeWork", name: source.title, url: source.href })),
  };

  return (
    <article className={`page-layout atlas-page ${styles.page}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={styles.header}>
        <PageBreadcrumb items={[
          { href: "/tsubo", name: "ツボ図鑑" },
          { href: EXTRA_POINTS_PATH, name: "奇穴の図鑑" },
          { href: point.href, name: point.name },
        ]} />
        <div className={styles.identity}>
          <h1>{point.name}<small>{point.kana}</small></h1>
          <span className={styles.code}>{point.code}</span>
        </div>
        {editionLead && <p className={detailStyles.edition} data-edition-summary="">{editionLead} <a href="#extra-point-sources" className="atlas-source-link">名称と分類の出典</a></p>}
      </header>

      <AcupointTopic topic="location">
        <AtlasLandmarkInteraction>
          <div id="extra-point-location" tabIndex={-1} className={`atlas-target ${styles.location}`}>
            <div className={styles.locationCopy} data-extra-location-copy="">
              <p className={styles.position}>{figure ? point.position : <PositionText position={point.position} />}</p>
              {figureCaution && <p className={detailStyles.figureCaution} data-figure-caution=""><strong>図での確認：</strong>{figureCaution}</p>}
              {figure && point.landmark !== point.position && <p>{point.landmark}</p>}
              <a className={`atlas-source-link ${detailStyles.source}`} href={positionSource.href} aria-label={`位置の出典：${positionSource.title}`}>位置の出典を読む <ExternalLink aria-hidden="true" size={15} /></a>
            </div>
            <figure id="extra-point-location-heading" className={`atlas-target ${styles.figure}`}>
              <ExtraPointDiagram point={point} annotated />
              <figcaption>{point.figureCaption}{figure && <>。橙色の丸がツボ{(figure.anchors?.length ?? 0) > 0 ? point.code === "EX-HN15" ? "、白い丸は比較用の大椎" : "、白い丸が位置の基準" : ""}です。</>}</figcaption>
            </figure>
          </div>
        </AtlasLandmarkInteraction>
        <p className="atlas-point-meta">奇穴 <span aria-hidden="true">·</span> {point.bodyPart}</p>
        <AcupointLocationRows>
          <AcupointLocationDetails>
            <p><a href={positionSource.href} className="atlas-source-link">{positionSource.title}</a></p>
            <p>{positionSource.note}</p>
            <PointStaticLocationImage image={image} />
          </AcupointLocationDetails>
          {anatomySection && (
            <RegionalPointAnatomy
              code={point.code}
              name={point.name}
              section={anatomySection}
              locationHref="#extra-point-location"
              surface={<ExtraPointDiagram point={point} />}
            />
          )}
        </AcupointLocationRows>
      </AcupointTopic>

      <AcupointIntroDetails notation={
        <>
          <dl className="atlas-name-identity">
            <div><dt>ピンイン</dt><dd lang="zh-Latn-pinyin">{point.pinyin}</dd></div>
            {!!point.aliases?.length && <div><dt>別表記</dt><dd>{point.aliases.join("・")}</dd></div>}
          </dl>
          <p><a href={point.nameNote.href} className="atlas-source-link">{point.nameNote.source}</a></p>
        </>
      }>
        <p>{point.nameNote.text}</p>
      </AcupointIntroDetails>

      {hasTraditional || hasResearch ? references : (
        <HashTargetDetails className={`atlas-disclosure ${detailStyles.referenceDisclosure}`} summary="伝統資料と研究の掲載状況">
          {references}
        </HashTargetDetails>
      )}

      <section className={styles.section} aria-labelledby="extra-point-safety-heading">
        <h2 id="extra-point-safety-heading" className={`atlas-target ${styles.sectionTitle}`}>図を読むときの注意</h2>
        {point.caution && !figureCaution && point.code !== "EX-LE5" && <p>{point.caution}</p>}
        <p>この図鑑は位置を学ぶための資料です。自己流の刺鍼や施術の手順には使わないでください。</p>
        <p><Link href="/safety" className="atlas-source-link">鍼灸の安全性と受診の目安</Link></p>
      </section>

      <AcupointTopic topic="nearby" extra>
        {point.distinction && <p id={point.nearby.length ? undefined : "extra-point-nearby-heading"} className={styles.revision}>{point.distinction}</p>}
        {point.nearby.length > 0 && <ul id="extra-point-nearby-heading" className={`atlas-target ${styles.nearby}`}>
          {point.nearby.map(nearby => (
            <li key={nearby.code}>
              <Link href={nearby.href}>
                <span><strong>{nearby.name} <span className={styles.nearbyCode}>{nearby.code}</span></strong><small>{nearby.distinction}</small></span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>}
      </AcupointTopic>

      <section id="extra-point-sources" className={`atlas-target ${styles.section}`} aria-labelledby="extra-point-sources-heading">
        <h2 id="extra-point-sources-heading" className={styles.sectionTitle}>名称と分類の出典</h2>
        <Link href={"/contact?source=" + encodeURIComponent(point.href)} className="atlas-source-link">この奇穴の掲載内容・出典の訂正を依頼する</Link>
        {point.classification && <p>{point.classification}</p>}
        <ul className={styles.sources}>
          <li>
            <a href={nameSource.href}>{nameSource.title}<ExternalLink size={15} aria-hidden="true" /></a>
            <p>{nameSource.note}</p>
          </li>
          {previousSources.map(source => (
            <li key={source.href}>
              <a href={source.href}>{source.title}<ExternalLink size={15} aria-hidden="true" /></a>
              <p>{source.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <AuthorSupervisorCard revisedAt={revisedAt} />
      <Link href={EXTRA_POINTS_PATH} className="atlas-text-action">奇穴の一覧へ<ArrowRight size={16} aria-hidden="true" /></Link>
    </article>
  );
}
