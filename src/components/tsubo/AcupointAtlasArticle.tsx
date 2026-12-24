import { getAcupointLocationImage } from "@/data/tsubo/atlas/locationImages";
import PointStaticLocationImage from "@/components/tsubo/atlas/PointStaticLocationImage";
import ContentEndAd from "@/components/ads/ContentEndAd";
import AcupointAnatomy from "./AcupointAnatomy";
import RegionalPointAnatomy from "./RegionalPointAnatomy";
import { AcupointClassificationLinks, AcupointComparisonLink } from "./AcupointArticleLinks";
import { atlasLocationWithoutUnitNote } from "@/data/tsubo/friendlyLocations";
import AcupointArticleHeader from "./AcupointArticleHeader";
import AcupointQuickContrast from "./AcupointQuickContrast";
import AcupointCautions from "./AcupointCautions";
import AcupointLocationComparison from "./AcupointLocationComparison";
import { AcupointNameComparison, AcupointPairNotes, hasPointPairs } from "./AcupointPairNotes";
import MeridianFlowStrip from "./MeridianFlowStrip";
import AcupointNameGuide from "./AcupointNameGuide";
import AcupointReferences from "./AcupointReferences";
import AcupointKikeiLinks from "./AcupointKikeiLinks";
import AcupointResearch from "./AcupointResearch";
import AcupointSelfCare from "./AcupointSelfCare";
import AcupointSelfPress from "./AcupointSelfPress";
import AcupointGuideNotes from "./AcupointGuideNotes";
import { ATLAS_SELF_CARE } from "@/data/tsubo/atlas/selfCare";
import { AcupointCareAndResearch, AcupointContentsNav, AcupointLocationDetails, AcupointLocationRows, AcupointTopic } from "./AcupointTopics";
import { AcupointTraditionalUses } from "./AcupointUses";
import WhoPointLocation from "./WhoPointLocation";
import NearbyPointComparison from "./atlas/NearbyPointComparison";
import { PointAtlasLocationFigure, PointAtlasLocationSupplement, PointAtlasThumbnail } from "./atlas/PointAtlasDiagrams";
import { getNearbyComparisons, nearbyComparisonAnchor } from "@/data/tsubo/atlas/nearbyComparisons";
import { getAtlasComparisonGuide } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import { TRADITIONAL_POINT_USES } from "@/data/tsubo/atlas/traditionalUses";
import { whoLocationNotes } from "@/data/tsubo/atlas/whoLocations";
import { getAtlasSafetyNotices } from "@/data/tsubo/atlas/safetyNotices";
import { getRegionalSection } from "@/data/tsubo/regionalSections";
import type { AcupointDetail, AcupointMaster } from "@/data/tsubo/types";
import type { AcupointAtlasArticle as AtlasArticle, AtlasMarker } from "@/data/tsubo/atlas/types";

function Paragraphs({ paragraphs }: { paragraphs: readonly string[] }) {
  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
  );
}

export default function AcupointAtlasArticle({ point, article, marker, meridianPoints, individualModel }: {
  point: AcupointDetail;
  article: AtlasArticle;
  marker: AtlasMarker;
  meridianPoints: readonly AcupointMaster[];
  individualModel: boolean;
}) {
  const { comparisonNotes, researchNotes } = article;
  const nearbyComparisons = getNearbyComparisons(point.codeLower);
  const featuredComparison = nearbyComparisons.find(group =>
    group.points.some(({ code }) => code === point.codeLower) && getAtlasComparisonGuide(group.id),
  );
  const nearbyAnchor = featuredComparison && nearbyComparisonAnchor(point.codeLower, featuredComparison.id);
  const illustratedNeighbors = article.relatedPoints.flatMap(({ code }) => {
    const neighbor = code.toLowerCase();
    const comparison = nearbyComparisons.find(group => group.points.some(point => point.code === neighbor));
    return comparison ? [{ code: neighbor, comparisonId: comparison.id }] : [];
  });
  const nearbyCards = article.relatedPoints.filter(({ code }) => !illustratedNeighbors.some(neighbor => neighbor.code === code.toLowerCase()));
  const hasIndividualAnatomy = individualModel && !!point.crossSection;
  const regionalSection = hasIndividualAnatomy ? undefined : getRegionalSection(point.codeLower);
  const locationNotes = article.expert.filter((paragraph) => paragraph !== whoLocationNotes[point.codeLower]);
  const { pointWarning, symptomWarning } = getAtlasSafetyNotices(article);
  const summaryLocation = article.locationSummary ?? point.locationSimple;
  const lead = atlasLocationWithoutUnitNote(point.locationSimple);
  const additionalLocation = summaryLocation.startsWith(lead) ? summaryLocation.slice(lead.length).trim() : summaryLocation;
  const citedSelfCare = ATLAS_SELF_CARE[point.codeLower];
  const quickCare = article.selfCare[0] ?? citedSelfCare?.[0]?.instructions;
  const quickWarning = pointWarning ?? article.cautions[0];
  const otherCautions = Array.from(new Set([...article.cautions, ...article.selfCare]))
    .filter(text => text !== quickCare && text !== quickWarning && text !== symptomWarning);
  const isMidline = ["governor-vessel", "conception-vessel", "governor", "conception"].includes(point.meridianId);
  const hasPairs = hasPointPairs(point);
  const hasSymptomTiles = Boolean(TRADITIONAL_POINT_USES[point.codeLower]);
  const hasTraditional = hasSymptomTiles || article.traditional.length > 0;

  return (
    <article data-atlas-point={point.code} className="page-layout atlas-page atlas-entry">
      <AcupointArticleHeader point={point} priorityNotice={(symptomWarning || quickWarning) && <>
        {symptomWarning && symptomWarning !== quickWarning && <p><strong>受診を優先する目安：</strong>{symptomWarning}</p>}
        {quickWarning && <p><strong>{symptomWarning === quickWarning ? "受診を優先する目安：" : "注意："}</strong>{quickWarning}</p>}
      </>} />
      <AcupointContentsNav hasTraditional={hasTraditional} hasPairs={hasPairs} nearbyAnchor={nearbyAnchor} />
      {(additionalLocation || quickCare || !isMidline) && <section className="point-quick-summary" aria-label="まずここだけ">
        <h2 className="point-quick-summary-title">まずここだけ</h2>
        <dl className="point-quick-summary-list">
          {additionalLocation && (
            <div>
              <dt>場所の補足</dt>
              <dd>{additionalLocation}</dd>
            </div>
          )}
          {quickCare && (
            <div>
              <dt>{article.visualOnly ? "図での確認" : citedSelfCare?.length && !article.selfCare[0] ? "自分で押すとき" : "位置の確かめ方"}</dt>
              <dd>{quickCare}</dd>
            </div>
          )}
        </dl>
        {!isMidline && <p className="point-quick-summary-note">図は片側で示しています。反対側も同じ位置です。</p>}
      </section>}
      <AcupointTopic topic="location" code={point.codeLower}>
        <div id="acupoint-location" tabIndex={-1} className="atlas-target">
          <PointAtlasLocationFigure point={point} illustration={article.illustration} marker={marker} />
        </div>
        <AcupointQuickContrast code={point.codeLower} />
        <AcupointLocationRows>
          <AcupointLocationDetails>
            <PointAtlasLocationSupplement point={point} meridianPoints={meridianPoints} illustration={article.illustration} marker={marker} finding={[...article.location, ...locationNotes]}>
              <WhoPointLocation code={point.codeLower} pointName={point.name} />
            </PointAtlasLocationSupplement>
            <PointStaticLocationImage image={getAcupointLocationImage(point)} />
          </AcupointLocationDetails>
          {hasIndividualAnatomy && <AcupointAnatomy point={point} />}
          {regionalSection && (
            <RegionalPointAnatomy
              code={point.code}
              name={point.name}
              section={regionalSection}
              locationHref="#acupoint-location"
              surface={<PointAtlasThumbnail point={point} illustration={article.illustration} marker={marker} />}
            />
          )}
        </AcupointLocationRows>
        <AcupointGuideNotes code={point.codeLower} variant="finding" />
      </AcupointTopic>

      <MeridianFlowStrip point={point} meridianPoints={meridianPoints} />
      <AcupointClassificationLinks point={point} />
      <AcupointNameGuide code={point.codeLower} />
      {hasTraditional && (
        <AcupointTopic topic="uses">
          <AcupointTraditionalUses code={point.codeLower} />
          {article.traditional.length > 0 && (
            <div id={hasSymptomTiles ? undefined : "acupoint-traditional"} className="atlas-target">
              <Paragraphs paragraphs={article.traditional} />
            </div>
          )}
          <AcupointGuideNotes code={point.codeLower} variant="tradition" />
        </AcupointTopic>
      )}

      <AcupointCareAndResearch preserveUsesAnchor={!hasTraditional}>
        <AcupointCautions priority={(symptomWarning || quickWarning) && <>
          {symptomWarning && <p>{symptomWarning}</p>}
          {quickWarning && quickWarning !== symptomWarning && <p>{quickWarning}</p>}
        </>}>
          {otherCautions.length > 0 && <Paragraphs paragraphs={otherCautions} />}
        </AcupointCautions>
        <AcupointSelfCare code={point.codeLower} />
        {!hasTraditional && <AcupointGuideNotes code={point.codeLower} variant="tradition" />}
        {!article.visualOnly && !citedSelfCare?.length && <AcupointSelfPress code={point.codeLower} />}
        <AcupointResearch point={point} anchorId={hasTraditional ? "acupoint-study-overview" : undefined}
          context={researchNotes && { title: "出典に挙げた研究", paragraphs: researchNotes }} />
      </AcupointCareAndResearch>
      <a href="#point-contents" className="atlas-text-action justify-self-start text-sm print:hidden">{point.name}の目次に戻る</a>

      <AcupointTopic topic="nearby">
        <AcupointLocationComparison point={point} related={nearbyCards}>
          {nearbyComparisons.map((comparison, index) => (
            <NearbyPointComparison
              key={`${point.codeLower}-${comparison.id}`}
              comparison={comparison}
              code={point.codeLower}
              anchorId={nearbyComparisonAnchor(point.codeLower, comparison.id)}
              initiallyOpen={featuredComparison ? comparison.id === featuredComparison.id : index === 0}
              pairedCodes={illustratedNeighbors.filter(neighbor => neighbor.comparisonId === comparison.id).map(neighbor => neighbor.code)}
            />
          ))}
          <AcupointComparisonLink code={point.code} />
        </AcupointLocationComparison>
        {comparisonNotes && (
          <div className="atlas-study-details">
            <h3 className="font-semibold">{comparisonNotes.title}</h3>
            <Paragraphs paragraphs={comparisonNotes.paragraphs} />
          </div>
        )}
        {article.similarNamePoints && <AcupointLocationComparison point={point} related={article.similarNamePoints} byName />}
        <AcupointNameComparison point={point} />
      </AcupointTopic>

      {hasPairs && <AcupointTopic topic="pairs"><AcupointPairNotes point={point} /></AcupointTopic>}

      <AcupointKikeiLinks code={point.code} />

      <div className="atlas-secondary-sections">
        <AcupointReferences point={point} editorialLinks={article.symptomLinks} sources={article.sources} />
      </div>
      <a href="#point-topic-location" className="atlas-text-action justify-self-start text-sm print:hidden">{point.name}の位置図に戻る</a>
      <ContentEndAd key={point.code} />
    </article>
  );
}
