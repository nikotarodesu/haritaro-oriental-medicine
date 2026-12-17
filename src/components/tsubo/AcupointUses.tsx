import { ChevronRight, FlaskConical } from "lucide-react";
import Link from "next/link";
import { ATLAS_STUDIES, getAtlasStudyPoint, getStudyScopeLabel } from "@/data/tsubo/atlas/evidence";
import { traditionalSymptomPath } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import { getTraditionalUseSource, TRADITIONAL_POINT_USES } from "@/data/tsubo/atlas/traditionalUses";

const extraStudyIds: Readonly<Partial<Record<string, readonly string[]>>> = {
  "ex-hn3": ["chronic-insomnia", "seasonal-allergic-rhinitis"],
  "ex-hn5": ["migraine-manual-acupuncture", "persistent-facial-paralysis-three-methods"],
  "ex-hn1": ["vascular-dementia-moxibustion-acupuncture", "poststroke-aphasia-language-training-points"],
  "ex-hn4": ["persistent-facial-paralysis-three-methods"],
  "ex-hn14": ["cervical-tinnitus-tianrong-regimen"],
  "ex-ca1": ["premature-ovarian-insufficiency-acupuncture"],
  "ex-b8": ["premature-ovarian-insufficiency-acupuncture"],
  "ex-ue8": ["neck-spondylosis-hand-point-set"],
  "ex-le4": ["knee-osteoarthritis"],
  "ex-le10": ["chemotherapy-peripheral-neuropathy"],
};

const extraStudyContext: Readonly<Record<string, string>> = {
  "vascular-dementia-moxibustion-acupuncture": "複数穴を使った鍼の一部",
  "poststroke-aphasia-language-training-points": "言語訓練に加えた複数穴の一部",
  "persistent-facial-paralysis-three-methods": "三群すべてに共通の配穴",
  "cervical-tinnitus-tianrong-regimen": "一群で使った配穴の一部",
  "premature-ovarian-insufficiency-acupuncture": "時期で使い分けた配穴の一部",
  "neck-spondylosis-hand-point-set": "手の四つの部位の一つ",
  "chemotherapy-peripheral-neuropathy": "八風の一部のみを使用",
};

export function hasExtraPointResearch(code: string) {
  return ATLAS_STUDIES.some(study => (extraStudyIds[code] ?? []).includes(study.id));
}

export function AcupointTraditionalUses({ code }: { code: string }) {
  const traditional = TRADITIONAL_POINT_USES[code];
  if (!traditional) return null;
  const sources = new Map(traditional.labels.map(label => {
    const source = getTraditionalUseSource(traditional, label);
    return [source.url, source.label];
  }));

  return (
    <div id="acupoint-traditional" className="atlas-target atlas-use-card atlas-traditional-use" data-use-kind="traditional">
      <ul className="atlas-use-topics" aria-label="伝統資料に記された症状" role="list">
        {traditional.labels.map(label => (
          <li key={label}>
            <Link href={traditionalSymptomPath(label)} prefetch={false}>
              {label}<ChevronRight size={16} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {traditional.stimulationNote && <p className="atlas-use-status" data-traditional-stimulation>{traditional.stimulationNote}</p>}
      <ul className="atlas-use-sources" aria-label="伝統的な使われ方の出典" role="list">
        {Array.from(sources, ([href, label]) => <li key={href}><a className="atlas-text-action atlas-use-source" href={href}>{label}</a></li>)}
      </ul>
    </div>
  );
}

export default function AcupointUses({ code, separateResearch = false }: { code: string; separateResearch?: boolean }) {
  const extraIds = extraStudyIds[code] ?? [];
  const studies = ATLAS_STUDIES.filter(study => extraIds.includes(study.id));

  return (
    <section id={separateResearch || TRADITIONAL_POINT_USES[code] ? "acupoint-study-overview" : "acupoint-traditional"} className="atlas-target atlas-point-uses" aria-labelledby="atlas-use-research-title">
      <div className="atlas-use-card" data-use-kind="research">
        <h2 id="atlas-use-research-title" className="atlas-section-title"><FlaskConical size={19} aria-hidden="true" />研究で調べたこと</h2>
        {studies.length > 0 ? (
          <ul className="atlas-use-studies">
            {studies.map(study => (
              <li key={study.id}>
                <a href={`/tsubo/${getAtlasStudyPoint(study)}#${study.id}`}>
                  <span><small>{extraStudyContext[study.id] ?? getStudyScopeLabel(study, code)}</small><strong>{study.topic}</strong></span>
                  <ChevronRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="atlas-use-status">人を対象とした研究は掲載していません。</p>
        )}
        {studies.some(study => study.kind === "combination") && (
          <p className="atlas-use-status">複数のツボを使った試験では、このツボ一つの効果は分かりません。どの群でどう使われたかは、各研究の解説を確認してください。</p>
        )}
      </div>
    </section>
  );
}
