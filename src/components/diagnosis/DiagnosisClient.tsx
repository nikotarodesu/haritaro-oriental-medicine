"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { PATTERN_AGREEMENT_HREF } from "@/config/acupunctureLearning";
import PageIntro from "@/components/design/PageIntro";
import ClinicalInterviewBoard from "./ClinicalInterviewBoard";
import DiagnosisTallyAnimation from "./DiagnosisTallyAnimation";
import { useRouter } from "next/navigation";
import MedicalSafetyNotice from "@/components/MedicalSafetyNotice";
import { DIAGNOSIS_QUESTIONS, DIAGNOSIS_RESULTS, DIAGNOSIS_GUIDANCE_SCOPE, DIAGNOSIS_GUIDANCE_SUMMARY } from "@/data/diagnosisData";
import type { DiagnosisResultType } from "@/types/oriental";
import type { ArticlePreview } from "@/data/articleData";
import { ACUPOINT_LOOKUP as TSUBOS } from "@/data/acupointLookup";
import {
  Stethoscope,
  CheckCircle2,
  RotateCcw,
  Utensils,
  HeartPulse,
  Sparkles,
  ArrowRight,
  Activity,
  BookOpen,
  AlertCircle,
  FileText,
  Layers,
  Eye,
  X,
  Check,
  UserCheck,
  Share2,
  Copy,
} from "lucide-react";
import GorouWorkstyleChecker from "@/components/GorouWorkstyleChecker";
import { readClinicalEncounter, writeClinicalEncounter, type ClinicalEncounter } from "@/utils/clinicalEncounter";
import { readClinicalInterview, writeClinicalInterview, clearClinicalInterview, type ClinicalInterviewDraft } from "@/utils/clinicalInterview";
import { trackEvent } from "@/utils/analytics";
import type { DiagnosisStudyLinks } from "@/utils/diagnosisStudyLinks";
import { YOSEI_SLUG_BY_TYPE } from "@/data/yoseiGuides";

const TYPE_LECTURE_MAP: Record<string, { lectureId: string; lectureTitle: string; conceptName: string }> = {
  qi_deficiency: {
    lectureId: "lecture-pathomechanism-3",
    lectureTitle: "気の不足と運動の失調",
    conceptName: "疲れやすさと気虚",
  },
  qi_stagnation: {
    lectureId: "lecture-pathomechanism-3",
    lectureTitle: "気の不足と運動の失調",
    conceptName: "張りやつかえと気滞",
  },
  blood_deficiency: {
    lectureId: "lecture-pathomechanism-5",
    lectureTitle: "血の失調と瘀血の形成",
    conceptName: "乾きや立ちくらみと血虚",
  },
  blood_stasis: {
    lectureId: "lecture-pathomechanism-5",
    lectureTitle: "血の失調と瘀血の形成",
    conceptName: "同じ部位の痛みと瘀血",
  },
  water_retention: {
    lectureId: "lecture-pathomechanism-4",
    lectureTitle: "津液代謝の失調",
    conceptName: "むくみや重だるさと水滞",
  },
  yang_deficiency: {
    lectureId: "lecture-pathomechanism-6",
    lectureTitle: "寒熱と陰陽の失調",
    conceptName: "冷えと陽虚",
  },
};

const SELF_CHECK_QUESTION_TEXT: Readonly<Record<number, string>> = {
  1: "朝起きたときに体が重く、疲れが残っていた",
  2: "ため息がよく出た",
  3: "肌の乾燥が気になった",
  4: "目の下にクマが目立つ日があった",
  5: "雨の前後に体が重だるくなった",
  6: "手足の冷えが気になる日が続いた",
  7: "食後に強い眠気が出た",
  8: "いつもは気にならないことでいら立った",
  9: "立ち上がったときにふらついた",
  10: "月経のときに痛みが強かった",
  11: "夕方になると足がむくんだ",
  12: "寒さが気になる日が続いた",
};
const SELF_CHECK_LABEL = "気血水の体質チェック（学習用）";
const SELF_CHECK_GLOSSES: { type: string; gloss: string }[] = [
  { type: "qi_deficiency", gloss: "気の働きが足りないと考える分類" },
  { type: "qi_stagnation", gloss: "気がうまく巡らないと考える分類" },
  { type: "blood_deficiency", gloss: "体を養う血の働きが足りないと考える分類" },
  { type: "blood_stasis", gloss: "血の巡りが滞ると考える分類" },
  { type: "water_retention", gloss: "体の水分の巡りが滞ると考える分類" },
  { type: "yang_deficiency", gloss: "体を温める働きが足りないと考える分類" },
];
const SELF_CHECK_RESULT_SCOPE = "病気の診断や治療・施術の判断には使えません。";

// 該当項目なしの場合は健康や体質を推定せず、分類を保留する。
const NEUTRAL_RESULT: DiagnosisResultType = {
  type: "neutral",
  name: "選んだ項目はありません",
  reading: "",
  summary:
    "当てはまる項目が選ばれていないため、6つの分類のいずれも表示されません。気になる症状があれば、医療機関に相談してください。",
  symptoms: [
    "この質問票では該当項目が選ばれていません",
    "未回答・不明な所見がないかも確認してください",
  ],
  cause: "この質問票の回答だけでは、原因や体質を確定できません。",
  advice: {
    food: ["旬の野菜", "雑穀米", "季節の果物", "温かい汁物"],
    lifestyle:
      "睡眠・食事などの生活リズムを振り返り、気になる症状があれば医療機関へ相談してください。回答だけで現在の生活習慣や健康状態は判断できません。",
    tsubo: [],
  },
};

function selfCheckShareLabel(result: DiagnosisResultType) {
  return result.type === "neutral"
    ? `${SELF_CHECK_LABEL}で、東洋医学の6つの分類を学べます。`
    : `${SELF_CHECK_LABEL}で、選んだ項目と伝統医学の分類「${result.name}」の関係を読みました。`;
}

type QuestionStatus = "unconfirmed" | "applicable" | "not_applicable" | "unknown";

interface Props {
  initialTab?: "self" | "clinical" | "gorou";
  relatedArticles: ArticlePreview[];
  studyLinks: Record<string, DiagnosisStudyLinks>;
  children?: ReactNode;
}

const checkLinkClass = "flex min-h-14 items-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-accent hover:bg-panel focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:border-frame aria-[current=page]:bg-panel-selected";

function SelfCheckStudyLinks({ links }: { links: DiagnosisStudyLinks }) {
  return (
    <section aria-labelledby="self-check-study-links" className="space-y-4 rounded-xl border border-[var(--border-washi)] bg-[var(--tokiwa-light)] p-4 sm:p-5">
      <h3 id="self-check-study-links" className="font-bold">学習用の関連ツボ</h3>
      <ul className="flex flex-wrap gap-2">
        {links.points.map(point => (
          <li key={point.href}>
            <Link href={point.href} className="ui-text-link inline-flex min-h-11 items-center rounded-lg border border-[var(--border-washi)] px-3 text-sm">
              {point.title}
            </Link>
          </li>
        ))}
      </ul>
      {links.guides.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border-washi)] pt-4">
          <h4 className="font-semibold">同じツボが登場する症状ガイド</h4>
          <p className="text-sm ui-muted">学習例のツボが共通するページです。気になる症状があるときは、各ガイドで受診の目安を確認できます。</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {links.guides.map(guide => (
              <li key={guide.href}>
                <Link href={guide.href} prefetch={false} className="ui-text-link flex min-h-11 items-center gap-2 py-2 text-sm">
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  <span>{guide.title}<span className="block text-xs ui-muted">共通のツボ {guide.sharedPoints.join("・")}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function DiagnosisClient({ initialTab: activeTab = "self", relatedArticles, studyLinks, children }: Props) {
  const router = useRouter();
  const [interviewReady, setInterviewReady] = useState(false);
  const [activeEncounter, setActiveEncounter] = useState<ClinicalEncounter | null>(null);
  const [handoffError, setHandoffError] = useState<string | null>(null);

  // セルフチェック用State
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [selfMatches, setSelfMatches] = useState<{ count: number; results: DiagnosisResultType[] } | null>(null);
  const [activeSelfType, setActiveSelfType] = useState<DiagnosisResultType["type"] | null>(null);
  const selfResult = selfMatches
    ? selfMatches.results.length === 0
      ? NEUTRAL_RESULT
      : selfMatches.results.find(result => result.type === activeSelfType)
    : null;
  const selfStudyLinks = selfResult && selfResult.type !== "neutral" ? studyLinks[selfResult.type] : undefined;
  const [copiedShare, setCopiedShare] = useState(false);

  // 対面問診モード用State
  const [patientIdentifier, setPatientIdentifier] = useState("");
  const [questionStatuses, setQuestionStatuses] = useState<Record<number, QuestionStatus>>({});
  const [questionNotes, setQuestionNotes] = useState<Record<number, string>>({});
  const [clinicalResult, setClinicalResult] = useState<DiagnosisResultType | null>(null);

  // 患者対面説明クリーンビュー用State
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [patientModalData, setPatientModalData] = useState<{
    result: DiagnosisResultType;
    applicableSymptoms: string[];
  } | null>(null);

  const interviewRef = useRef<ClinicalInterviewDraft>({ patientIdentifier: '', statuses: {}, notes: {} });
  useEffect(() => {
    if (activeTab !== "clinical") return;
    const timer = setTimeout(() => {
      const encounter = readClinicalEncounter('guest');
      const draft = readClinicalInterview('guest') || { patientIdentifier: encounter.encounter?.patientIdentifier || '', statuses: {}, notes: {} };
      interviewRef.current = draft; setPatientIdentifier(draft.patientIdentifier); setQuestionStatuses(draft.statuses); setQuestionNotes(draft.notes);
      setClinicalResult(null); setIsPatientModalOpen(false); setPatientModalData(null); setActiveEncounter(encounter.encounter); setHandoffError(encounter.error); setInterviewReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [activeTab]);
  const retainInterview = (patch: Partial<ClinicalInterviewDraft>) => {
    if (!interviewReady) return;
    const next = { ...interviewRef.current, ...patch }; interviewRef.current = next;
    setHandoffError(writeClinicalInterview(next, 'guest') ? null : '問診の下書きを保存できませんでした。入力はこの画面で保持しています。保存設定を確認してください。');
  };
  const resultRef = useRef<HTMLDivElement | null>(null);

  const scrollToResult = () => {
    setTimeout(() => {
      const result = resultRef.current;
      if (!result) return;
      result.focus({ preventScroll: true });
      const y = result.getBoundingClientRect().top + window.pageYOffset - 90;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      window.scrollTo({ top: y, behavior });
    }, 100);
  };

  // --- セルフチェックハンドラー ---
  const handleToggleSelf = (id: number) => {
    setSelfMatches(null);
    setActiveSelfType(null);
    if (selectedAnswers.length === 0) {
      trackEvent("tool_start", { tool_id: "diagnosis_qixueshui" });
    }
    if (selectedAnswers.includes(id)) {
      setSelectedAnswers(selectedAnswers.filter((item) => item !== id));
    } else {
      setSelectedAnswers([...selectedAnswers, id]);
    }
  };

  const handleDiagnoseSelf = () => {
    trackEvent("tool_complete", { tool_id: "diagnosis_qixueshui" });

    const counts = new Map<string, number>();
    for (const { id, type } of DIAGNOSIS_QUESTIONS) {
      if (selectedAnswers.includes(id)) counts.set(type, (counts.get(type) ?? 0) + 1);
    }
    const count = Math.max(0, ...counts.values());
    const results = [...counts]
      .filter(([, typeCount]) => typeCount === count)
      .map(([type]) => DIAGNOSIS_RESULTS[type]);
    const primaryType = results.length === 1 ? results[0].type : null;
    setSelfMatches({ count, results });
    setActiveSelfType(primaryType);
    if (results.length > 0) {
      trackEvent("diagnosis_complete", { tool_id: "diagnosis_qixueshui", primary_type: primaryType ?? "tie" });
    }
    scrollToResult();
  };

  const handleResetSelf = () => {
    setSelectedAnswers([]);
    setSelfMatches(null);
    setActiveSelfType(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleShareCopy = () => {
    if (!selfResult) return;
    const shareText = `${selfCheckShareLabel(selfResult)}\nhttps://www.haritaro.jp/diagnosis\n#ハリタロー #東洋医学 #体質チェック`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
      trackEvent("share", { method: "clipboard", content_type: "diagnosis_result" });
    }
  };

  // --- 対面問診ハンドラー ---
  const handleSetQuestionStatus = (id: number, status: QuestionStatus) => {
    if (!interviewReady) return;
    const statuses = { ...interviewRef.current.statuses, [id]: status };
    setQuestionStatuses(statuses); setClinicalResult(null); retainInterview({ statuses });
  };

  const handleSetQuestionNote = (id: number, note: string) => {
    if (!interviewReady) return;
    const notes = { ...interviewRef.current.notes, [id]: note };
    setQuestionNotes(notes); retainInterview({ notes });
  };

  // 進捗集計
  const confirmedCount = DIAGNOSIS_QUESTIONS.filter(
    (q) => questionStatuses[q.id] && questionStatuses[q.id] !== "unconfirmed"
  ).length;

  const applicableQuestions = DIAGNOSIS_QUESTIONS.filter(
    (q) => questionStatuses[q.id] === "applicable"
  );

  const handleDiagnoseClinical = () => {
    trackEvent("tool_complete", { tool_id: "clinical_interview_qixueshui" });

    // 該当する回答がなければ分類を表示しない。
    if (applicableQuestions.length === 0) {
      setClinicalResult(NEUTRAL_RESULT);
      scrollToResult();
      return;
    }

    const counts: Record<string, number> = {
      qi_deficiency: 0,
      qi_stagnation: 0,
      blood_deficiency: 0,
      blood_stasis: 0,
      water_retention: 0,
      yang_deficiency: 0,
    };

    applicableQuestions.forEach((q) => {
      counts[q.type] += 1;
    });

    let highestType = "qi_deficiency";
    let maxCount = -1;
    Object.entries(counts).forEach(([type, count]) => {
      if (count > maxCount) {
        maxCount = count;
        highestType = type;
      }
    });

    const res = DIAGNOSIS_RESULTS[highestType] || NEUTRAL_RESULT;
    setClinicalResult(res);
    scrollToResult();
  };

  // 前患者データの安全破棄・新規問診開始
  const handleResetClinical = () => {
    const hasData =
      patientIdentifier.trim() !== "" ||
      confirmedCount > 0 ||
      Object.values(questionNotes).some(note => note.trim().length > 0) ||
      clinicalResult !== null;

    if (hasData) {
      const ok = window.confirm(
        "現在の問診データをクリアして、新しい患者の問診を開始しますか？\n（未保存の入力・臨床メモは安全に破棄されます）"
      );
      if (!ok) return;
    }

    if (!interviewReady || !clearClinicalInterview('guest')) { setHandoffError('問診の下書きを破棄できませんでした。保存設定を確認してください。'); return; }
    interviewRef.current = { patientIdentifier: '', statuses: {}, notes: {} };
    setPatientIdentifier("");
    setQuestionStatuses({});
    setQuestionNotes({});
    setClinicalResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyInterviewToWorkspace = () => {
    if (!clinicalResult || !interviewReady || !activeEncounter) return;
    const complaints = (applicableQuestions.length ? applicableQuestions.map(question => question.text) : clinicalResult.symptoms).slice(0, 3).join('、');
    const stored = readClinicalEncounter('guest');
    if (stored.error || !stored.encounter) { setHandoffError(stored.error || '作業中の記録が見つかりません。臨床ホームで記録を確認してください。'); return; }
    const target = stored.encounter;
    if (target.patientIdentifier && target.patientIdentifier.trim() !== patientIdentifier.trim()) { setHandoffError('作業中の記録と問診の匿名IDが異なります。別の記録へ反映しないよう、匿名IDを確認してください。'); return; }
    const statusLabels = { unconfirmed: '未確認', applicable: '該当あり', not_applicable: '確認して該当なし', unknown: '不明' };
    const interviewMemo = `匿名ID：${patientIdentifier.trim() || '未入力'}
${DIAGNOSIS_QUESTIONS.map(question => `${question.text}：${statusLabels[questionStatuses[question.id] || 'unconfirmed']}${questionNotes[question.id]?.trim() ? '\n補足：' + questionNotes[question.id] : ''}`).join('\n\n')}

回答上の分類：${clinicalResult.name}
※質問票の回答傾向です。所見と医学的評価を合わせて確認してください。`;
    if (interviewMemo.length > 20000) { setHandoffError('問診メモが長いため反映できません。メモを整理してから、もう一度お試しください。'); return; }
    if (!writeClinicalEncounter({ ...target, patientIdentifier: target.patientIdentifier || patientIdentifier.trim(), chiefComplaint: target.chiefComplaint || complaints, interviewMemo, step: 1 }, 'guest')) { setHandoffError('作業中の記録へ反映できませんでした。問診入力は保持しています。保存設定を確認してください。'); return; }
    router.push('/clinical/workspace');
  };

  // シミュレーター連携
  const handleGoToSimulator = (targetResult: DiagnosisResultType) => {
    const mapping: Record<string, { depth: string; temp: string; state: string; qixueshui: string; zangfu: string }> = {
      qi_deficiency: { depth: "interior", temp: "neutral", state: "deficiency", qixueshui: "qixu", zangfu: "pi-deficiency" },
      yang_deficiency: { depth: "interior", temp: "cold", state: "deficiency", qixueshui: "yangxu", zangfu: "shen-yang-deficiency" },
      qi_stagnation: { depth: "interior", temp: "neutral", state: "excess", qixueshui: "qitai", zangfu: "gan-qi-stagnation" },
      blood_deficiency: { depth: "interior", temp: "neutral", state: "deficiency", qixueshui: "xuexu", zangfu: "gan-blood-deficiency" },
      blood_stasis: { depth: "interior", temp: "neutral", state: "excess", qixueshui: "oketsu", zangfu: "gan-qi-stagnation" },
      water_retention: { depth: "interior", temp: "cold", state: "excess", qixueshui: "suitai", zangfu: "pi-deficiency" },
    };

    const target = mapping[targetResult.type] || { depth: "interior", temp: "neutral", state: "deficiency", qixueshui: "qixu", zangfu: "pi-deficiency" };
    const params = new URLSearchParams({
      fromDiagnosis: "true",
      diagName: targetResult.name,
      depth: target.depth,
      temp: target.temp,
      state: target.state,
      qixueshui: target.qixueshui,
      zangfu: target.zangfu,
    });

    router.push(`/simulator?${params.toString()}`);
  };

  // 「患者さんに説明する」モーダルを開く
  const handleOpenPatientModal = (
    resultToExplain: DiagnosisResultType,
    symptoms: string[]
  ) => {
    setPatientModalData({
      result: resultToExplain,
      applicableSymptoms: symptoms,
    });
    setIsPatientModalOpen(true);
  };

  if (activeTab === "clinical" && !interviewReady) return <p role="status" className="page-layout">このタブの問診下書きを確認しています…</p>;

  return (
    <div className="page-layout space-y-6">
      <PageIntro compact art="care"
        title={activeTab === "self" ? SELF_CHECK_LABEL : activeTab === "clinical" ? "対面問診メモ" : "五労チェッカー"}
        description={activeTab === "self" ? "直近1〜2週間を振り返る12問で、気虚・気滞・血虚・瘀血・水滞・陽虚の6つの伝統的な分類を学びます。" : activeTab === "clinical" ? "会話に出た話題から、自由な順番で。回答とメモを手元に残し、聞き漏れを確認できます。" : "見る・横になる・座る・立つ・歩くのうち、長く続けることが多い動作を選び、『素問』の五労の記述と休憩や動き方の例を確認できます。"}
      >
        {activeTab === "clinical" && <a href="#clinical-interview-board" className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#1E3D34] px-5 py-3 text-sm font-bold text-white dark:bg-[#74BA9E] dark:text-[#121920]">問診票へ<ArrowRight className="h-4 w-4" aria-hidden="true" /></a>}
      </PageIntro>
      <MedicalSafetyNotice
        title="チェックの利用範囲"
        message={activeTab === "gorou"
          ? "五労は生活動作を振り返るための伝統的な分類です。臓器の状態や病気の有無を調べる検査ではありません。"
          : DIAGNOSIS_GUIDANCE_SCOPE}
        summary={activeTab === "self" ? DIAGNOSIS_GUIDANCE_SUMMARY : undefined}
      />
      <Link href="/symptoms" className="ui-text-link inline-flex min-h-11 items-center">症状から受診の目安を探す（一般向け）</Link>
      <Link href="/diagnosis/guide" className="ui-text-link inline-flex min-h-11 items-center">結果別の養生ガイド（気虚・気滞・血虚・瘀血・水滞・痰湿・陽虚）</Link>
      <nav aria-label="東洋医学の学習用チェック" className="grid gap-2 sm:grid-cols-2">
        <Link href="/diagnosis" scroll={false} aria-current={activeTab === "self" ? "page" : undefined} className={checkLinkClass}>
          <Stethoscope className="size-4 shrink-0" aria-hidden="true" />
          {SELF_CHECK_LABEL}
        </Link>
        <Link href="/diagnosis?tab=gorou" scroll={false} aria-current={activeTab === "gorou" ? "page" : undefined} className={checkLinkClass}>
          <Activity className="size-4 shrink-0" aria-hidden="true" />
          五労チェッカー
        </Link>
      </nav>

      {/* ============================================================== */}
      {/* 1. 一般向け12問セルフチェック */}
      {/* ============================================================== */}
      {activeTab === "self" && (
        <div className="space-y-8 sm:space-y-12 animate-fadeIn max-w-4xl mx-auto">
          {/* 免責事項バナー */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#152028] border border-[#E5DEC9] dark:border-[#2A3B4A] flex items-start gap-2.5 text-xs text-[#59615D] dark:text-[#96A6B2] shadow-2xs">
            <AlertCircle className="w-4 h-4 text-[#B86924] dark:text-[#E6C387] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              急に体調が悪くなったときは、チェックを中断して医療機関を受診してください。急な息苦しさや意識の異常などがあるときは、すぐに119番へ連絡してください。
            </p>
          </div>

          {/* 6つの分類のことば（初出の用語をその場で引けるように） */}
          <div className="rounded-2xl border border-[#E5DEC9] bg-[#FFFFFF] p-4 dark:border-[#2A3B4A] dark:bg-[#17212A] sm:p-5">
            <h2 className="text-sm font-bold">6つの分類</h2>
            <dl className="mt-2.5 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {SELF_CHECK_GLOSSES.map(({ type, gloss }) => {
                const result = DIAGNOSIS_RESULTS[type];
                if (!result) return null;
                return (
                  <div key={type} className="flex items-baseline gap-2 text-sm leading-relaxed">
                    <dt className="shrink-0 font-semibold whitespace-nowrap">
                      {result.name}
                      <span className="ml-1 text-xs font-normal text-[#59615D] dark:text-[#96A6B2]">{result.reading}</span>
                    </dt>
                    <dd className="text-[#59615D] dark:text-[#96A6B2]">{gloss}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <DiagnosisTallyAnimation />

          {/* 設問一覧 */}
          <div className="bg-[#FFFFFF] dark:bg-[#17212A] p-3.5 sm:p-9 rounded-2xl sm:rounded-3xl border border-[#E5DEC9] dark:border-[#2A3B4A] shadow-sm space-y-4 sm:space-y-6 transition-colors">
            <div className="flex items-center justify-between border-b border-[#F2ECE0] dark:border-[#22303D] pb-3 text-xs text-[#59615D] dark:text-[#96A6B2]">
              <span>直近1〜2週間に当てはまった項目を選んでください。1行につき1項目として数えます。</span>
              <span role="status">
                選択中: <strong className="text-[#1E3D34] dark:text-[#74BA9E]">{selectedAnswers.length}</strong> 項目
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:gap-3.5">
              {DIAGNOSIS_QUESTIONS.map((q) => {
                const isChecked = selectedAnswers.includes(q.id);
                return (
                  <button
                    key={q.id}
                    onClick={() => handleToggleSelf(q.id)}
                    type="button"
                    aria-pressed={isChecked}
                    className={`w-full text-left p-3 sm:p-4 rounded-xl border transition-all flex items-start gap-2.5 sm:gap-3.5 cursor-pointer ${
                      isChecked
                        ? "bg-[#EBF3EF] dark:bg-[#182823] border-[#1E3D34] dark:border-[#4E8C76] text-[#1E3D34] dark:text-[#FAF8F5] shadow-sm"
                        : "bg-[#FAF8F5] dark:bg-[#121920] border-[#E8E1D1] dark:border-[#22303D] text-[#404743] dark:text-[#C5D2DB] hover:bg-[#F2EDE4] dark:hover:bg-[#1B2631]"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isChecked
                          ? "bg-[#1E3D34] dark:bg-[#2B6958] border-[#1E3D34] dark:border-[#4E8C76] text-white"
                          : "border-[#D5CCBC] dark:border-[#2D3E50] bg-[#FFFFFF] dark:bg-[#1A2530]"
                      }`}
                    >
                      {isChecked && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <span className="text-sm font-medium leading-relaxed">{SELF_CHECK_QUESTION_TEXT[q.id] ?? q.text}</span>
                  </button>
                );
              })}
            </div>

            {/* 診断実行ボタン */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleDiagnoseSelf}
                className="w-full sm:w-auto px-10 py-4 rounded-xl bg-[#1E3D34] dark:bg-[#2B6958] text-[#FAF8F5] hover:bg-[#162E27] dark:hover:bg-[#225345] font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>選んだ項目を集計する</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              {selectedAnswers.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetSelf}
                  className="text-xs text-[#59615D] dark:text-[#8899A6] hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>選択をリセット</span>
                </button>
              )}
            </div>
          </div>

          {selfMatches && selfMatches.results.length > 1 && (
            <section ref={selfResult ? undefined : resultRef} tabIndex={-1} className="rounded-xl border border-frame bg-panel p-5 space-y-3" aria-labelledby="self-check-tie-heading">
              <h2 id="self-check-tie-heading" className="text-xl font-bold">選んだ項目数が同じ分類</h2>
              <p>以下の分類はそれぞれ{selfMatches.count}項目でした。迷ったら、気になる症状に近いものから読んでください。症状からツボや日常の工夫を探したいときは、<Link href="/symptoms" className="underline underline-offset-4">症状別ガイド</Link>が入口になります。</p>
              {!selfResult && <p className="text-sm text-muted">{SELF_CHECK_RESULT_SCOPE}</p>}
              <ul className="flex flex-wrap gap-2">
                {selfMatches.results.map(result => (
                  <li key={result.type}>
                    <button
                      type="button"
                      aria-pressed={activeSelfType === result.type}
                      className="min-h-11 rounded-lg border border-field px-3 text-accent aria-pressed:bg-panel-selected"
                      onClick={() => { setActiveSelfType(result.type); scrollToResult(); }}
                    >
                      {result.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 診断結果表示 */}
          {selfResult && (
            <div ref={resultRef} role="region" aria-labelledby="self-check-result-heading" tabIndex={-1} className="space-y-6 animate-fadeIn">
              <div className="bg-[#FAF8F5] dark:bg-[#152028] p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-[#E5DEC9] dark:border-[#2A3B4A] shadow-md space-y-6">
                {/* 臨床補助の注記（P0要件） */}
                <div className="text-center space-y-2 border-b border-[#F2ECE0] dark:border-[#22303D] pb-5">
                  <span className="text-xs font-bold text-[#B86924] dark:text-[#E6C387] tracking-wider uppercase">
                    {selfResult.type === "neutral" ? "質問票の回答" : `選んだ項目が${selfMatches?.count}つ関連する分類`}
                  </span>
                  <h2 id="self-check-result-heading" className="text-2xl sm:text-3xl font-serif font-bold text-[#232826] dark:text-[#FAF8F5]">
                    {selfResult.name}
                    {selfResult.reading && <span className="text-base font-sans font-normal text-[#59615D] dark:text-[#8899A6] ml-2">
                      （{selfResult.reading}）
                    </span>}
                  </h2>
                  <p className="text-sm text-muted max-w-xl mx-auto pt-1 leading-relaxed">
                    {selfResult.type !== "neutral" && "選んだ項目と伝統医学の分類との対応です。"}{SELF_CHECK_RESULT_SCOPE}
                  </p>
                  <p className="text-sm text-[#59615D] dark:text-[#A0B0BC] max-w-lg mx-auto pt-2">
                    {selfResult.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] space-y-2">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] flex items-center gap-1.5">
                      <HeartPulse className="w-4 h-4" />
                      {selfResult.type === "neutral" ? "回答の確認" : "この分類で挙がる所見の例"}
                    </span>
                    <ul className="text-xs text-[#59615D] dark:text-[#A0B0BC] space-y-1 pl-4 list-disc">
                      {selfResult.symptoms.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] space-y-2">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] flex items-center gap-1.5">
                      <Utensils className="w-4 h-4" />
                      日常の食材の例と、記録すること
                    </span>
                    <p className="text-xs text-[#59615D] dark:text-[#A0B0BC] leading-relaxed">
                      {selfResult.advice.food.join("、")}
                    </p>
                    <span className="text-[11px] text-[#737C77] dark:text-[#8899A6] block pt-1">
                      {selfResult.advice.lifestyle}
                    </span>
                  </div>
                </div>

                {selfStudyLinks && selfStudyLinks.points.length > 0 && <SelfCheckStudyLinks links={selfStudyLinks} />}

                {selfResult.type !== "neutral" && (
                  <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] space-y-2">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] block">次の一歩</span>
                    <p className="text-xs text-[#59615D] dark:text-[#A0B0BC] leading-relaxed">
                      このチェックは分類を学ぶためのもので、症状に合うツボを決めるものではありません。具体的な症状が気になるときは、症状別ガイドで受診の目安・日常の工夫・関連するツボを確認できます。
                    </p>
                    <Link href="/symptoms" className="inline-flex items-center gap-1.5 text-xs font-bold text-accent underline underline-offset-4">
                      <span>症状別ガイドを見る</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {YOSEI_SLUG_BY_TYPE[selfResult.type] && (
                      <Link href={`/diagnosis/guide/${YOSEI_SLUG_BY_TYPE[selfResult.type]}`} className="flex items-center gap-1.5 pt-1 text-xs font-bold text-accent underline underline-offset-4">
                        <span>{selfResult.name}の養生ガイドを読む（起居・食・運動・気持ち）</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                )}

                {/* 臨床・学術解説講義への相互誘導 */}
                {selfResult.type !== "neutral" && (() => {
                  const targetLecture = TYPE_LECTURE_MAP[selfResult.type] || {
                    lectureId: "lecture-pathomechanism-3",
                    lectureTitle: "気の不足と運動の失調",
                    conceptName: `${selfResult.name}の考え方と病機`,
                  };
                  return (
                    <div className="p-4 rounded-xl bg-[#EBF3EF] dark:bg-[#182823] border border-[#C5DED4] dark:border-[#2A5243] flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#1E3D34] text-white flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-[#1E3D34] dark:text-[#83BEA8] block">
                            {targetLecture.conceptName}を講義で読む
                          </span>
                          <span className="text-[11px] text-[#59615D] dark:text-[#A0B0BC] block mt-0.5">
                            講義「{targetLecture.lectureTitle}」
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/curriculum/${targetLecture.lectureId}`}
                        className="px-4 py-2 rounded-xl bg-[#1E3D34] dark:bg-[#74BA9E] hover:bg-[#162E27] text-white dark:text-[#121920] text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                      >
                        <span>解説講義へ</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  );
                })()}

                {/* 臨床シミュレーター連携バナー */}
                {selfResult.type !== "neutral" && (
                  <div className="bg-[#FAF8F5] dark:bg-[#152028] p-4 rounded-xl border border-[#B86924]/30 dark:border-[#E6C387]/30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#B86924] text-white flex items-center justify-center shrink-0">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#B86924] dark:text-[#E6C387] block">
                            条件を変えて候補を見比べる
                          </span>
                        </div>
                        <span className="text-[11px] text-[#59615D] dark:text-[#A0B0BC] leading-tight block mt-0.5">
                          「{selfResult.name}」に対応する教材の例を開きます。冷えやほてりなどの条件を変えると、挙がる候補を見比べられます。
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGoToSimulator(selfResult)}
                      className="px-4 py-2.5 rounded-xl bg-[#B86924] hover:bg-[#96531B] text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>弁証演習を開く</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* SNSシェア・結果共有 */}
                <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-[#B86924] dark:text-[#E6C387]" />
                      チェック結果の保存・共有
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* X (旧Twitter) シェア */}
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        `${selfCheckShareLabel(selfResult)}\nhttps://www.haritaro.jp/diagnosis\n#ハリタロー #東洋医学 #体質チェック`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("share", { method: "twitter", content_type: "diagnosis_result" })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black hover:bg-neutral-800 text-white text-xs font-semibold transition-all shadow-2xs"
                    >
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 24.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      <span>Xでシェア</span>
                    </a>

                    {/* LINE シェア */}
                    <a
                      href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
                        "https://www.haritaro.jp/diagnosis"
                      )}&text=${encodeURIComponent(
                        selfCheckShareLabel(selfResult)
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("share", { method: "line", content_type: "diagnosis_result" })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06C755] hover:bg-[#05b34c] text-white text-xs font-semibold transition-all shadow-2xs"
                    >
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 2C6.48 2 2 5.96 2 10.84c0 3.09 1.79 5.81 4.54 7.37-.2.74-.72 2.7-.82 3.12-.13.52.19.51.4.38.16-.1 2.58-1.74 3.63-2.45.73.11 1.48.18 2.25.18 5.52 0 10-3.96 10-8.84S17.52 2 12 2z" />
                      </svg>
                      <span>LINEで送る</span>
                    </a>

                    {/* URL・結果コピー */}
                    <button
                      type="button"
                      onClick={handleShareCopy}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF8F5] dark:bg-[#121920] border border-[#D5CCBC] dark:border-[#2D3E50] text-[#333D38] dark:text-[#E2ECF2] hover:bg-[#F2EDE4] dark:hover:bg-[#1A2530] text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                    >
                      {copiedShare ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">コピーしました！</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#59615D] dark:text-[#A0B0BC]" />
                          <span>結果テキストをコピー</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleResetSelf}
                  className="px-6 py-2.5 rounded-xl border border-[#D5CCBC] dark:border-[#2D3E50] text-xs font-semibold text-[#59615D] dark:text-[#A0B0BC] hover:bg-[#FAF8F5] dark:hover:bg-[#1A2530] cursor-pointer"
                >
                  もう一度チェックする
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. 対面問診モード（臨床家・患者用） */}
      {/* ============================================================== */}
      {handoffError && <p role="alert" className="rounded-lg border border-[#C06844] p-3 text-sm">{handoffError}</p>}
      {activeTab === "clinical" && (
        <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-6xl mx-auto">
          {/* ヘッダー・導入 */}
          <div className="bg-white dark:bg-[#17212A] rounded-2xl border border-[#E5DEC9] dark:border-[#2A3B4A] p-4 sm:p-7 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5DEC9]/60 dark:border-[#2A3B4A]/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#EBF3EF] dark:bg-[#182823] text-[#1E3D34] dark:text-[#74BA9E]">
                    <UserCheck className="w-5 h-5" />
                  </span>
                  <h2 className="text-lg font-serif font-bold text-[#232826] dark:text-[#FAF8F5]">
                    聞き取りの記録
                  </h2>
                </div>
                <p className="text-xs text-[#59615D] dark:text-[#A0B0BC] mt-1 leading-relaxed">
                  患者さんへの対面聞き取りを記録し、気血水の偏り傾向を整理する臨床補助ツールです。
                </p>
              </div>

              {/* 前患者の安全リセット・問診終了ボタン */}
              <button
                type="button"
                onClick={handleResetClinical}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D5CCBC] dark:border-[#2D3E50] text-xs font-bold text-[#59615D] dark:text-[#A0B0BC] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1515] hover:text-[#DC2626] dark:hover:text-[#F87171] transition-all cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>問診を終了・新しい問診を開始</span>
              </button>
            </div>

            {activeEncounter && <div className="rounded-lg border border-[#C8D4CD] p-3 text-sm"><strong>作業中の記録：{activeEncounter.patientIdentifier || '匿名ID未入力'}</strong><p>{activeEncounter.chiefComplaint || '主訴未入力'}</p><p>集計後、この記録の四診所見へ問診メモを反映して戻れます。候補・治法・配穴は保持します。</p><Link className="inline-flex min-h-11 items-center underline" href="/clinical/workspace">反映せず記録へ戻る</Link></div>}
            <p role="status" className="text-sm">問診の入力はこのタブに保持します。架空の症例で試し、氏名や連絡先などは入力しないでください。</p>
            {/* 患者識別情報入力欄（任意・カルテ番号等） */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center pt-1">
              <div className="sm:col-span-4">
                <label htmlFor="clinical-patient-identifier" className="block text-xs font-bold text-[#232826] dark:text-[#FAF8F5] mb-1">
                  演習の匿名ID（任意）
                </label>
                <input
                  type="text"
                  id="clinical-patient-identifier"
                  name="patientIdentifier" value={patientIdentifier}
                  maxLength={80}
                  onChange={(e) => { if (!interviewReady) return; setPatientIdentifier(e.target.value); retainInterview({ patientIdentifier: e.target.value }); }}
                  placeholder="例：PT-042"
                  className="w-full min-h-12 px-3 py-2 rounded-xl text-base bg-[#FAF8F5] dark:bg-[#121920] border border-[#E5DEC9] dark:border-[#2A3B4A] focus:outline-none focus:ring-1 focus:ring-[#1E3D34] dark:focus:ring-[#74BA9E] text-[#232826] dark:text-[#FAF8F5]"
                />
              </div>

              <div className="sm:col-span-8 flex flex-col justify-end">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-[#1E3D34] dark:text-[#74BA9E]">
                    回答を記録: {confirmedCount} / {DIAGNOSIS_QUESTIONS.length} 項目
                  </span>
                  <span className="text-[11px] text-[#737C77] dark:text-[#8899A6]">
                    該当: {applicableQuestions.length}件
                  </span>
                </div>
                {/* プログレスバー */}
                <div className="w-full h-2 rounded-full bg-[#EFE9DD] dark:bg-[#1F2C38] overflow-hidden">
                  <div
                    className="h-full bg-[#1E3D34] dark:bg-[#74BA9E] transition-all duration-300"
                    style={{
                      width: `${(confirmedCount / DIAGNOSIS_QUESTIONS.length) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-[10px] text-[#737C77] dark:text-[#8899A6] mt-1">
                  ※プライバシー保護のため、氏名や生年月日等の個人情報は入力しないでください。
                </span>
              </div>
            </div>
          </div>

          <ClinicalInterviewBoard
            patientIdentifier={patientIdentifier}
            statuses={questionStatuses}
            notes={questionNotes}
            onStatusChange={handleSetQuestionStatus}
            onNoteChange={handleSetQuestionNote}
          />

          {/* 問診集計ボタン */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleDiagnoseClinical}
              className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-[#1E3D34] dark:bg-[#74BA9E] text-white dark:text-[#121920] hover:bg-[#2B5A46] font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>問診結果をまとめる</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 問診結果表示 */}
          {clinicalResult && (
            <div ref={resultRef} role="region" aria-labelledby="clinical-check-result-heading" tabIndex={-1} className="space-y-6 pt-4 animate-fadeIn">
              <div className="bg-[#FAF8F5] dark:bg-[#152028] p-5 sm:p-8 rounded-2xl sm:rounded-3xl border-2 border-[#1E3D34] dark:border-[#74BA9E] shadow-md space-y-6">
                <div className="text-center space-y-2 border-b border-[#F2ECE0] dark:border-[#22303D] pb-5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EF] dark:bg-[#182823] text-[#1E3D34] dark:text-[#74BA9E] text-xs font-bold mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      問診集計完了 {patientIdentifier ? `[ ${patientIdentifier} ]` : ""}
                    </span>
                  </div>
                  <h2 id="clinical-check-result-heading" className="text-2xl sm:text-3xl font-serif font-bold text-[#232826] dark:text-[#FAF8F5]">
                    {clinicalResult.name}
                    {clinicalResult.reading && <span className="text-base font-sans font-normal text-[#59615D] dark:text-[#8899A6] ml-2">
                      （{clinicalResult.reading}）
                    </span>}
                  </h2>
                  <p className="text-xs text-[#737C77] dark:text-[#8899A6] max-w-xl mx-auto pt-1 leading-relaxed">
                    ※回答から状態の傾向を整理する補助ツールです。回答だけで診断や施術方針は確定しません。
                  </p>
                  <p className="text-sm text-[#59615D] dark:text-[#A0B0BC] max-w-lg mx-auto pt-2">
                    {clinicalResult.summary}
                  </p>
                </div>

                {/* 該当した自覚症状と臨床メモ */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] space-y-2">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      「当てはまる」と回答された項目（{applicableQuestions.length}件）
                    </span>
                    {applicableQuestions.length === 0 ? (
                      <p className="text-xs text-[#737C77] dark:text-[#8899A6]">
                        明らかな該当症状の選択はありませんでした。
                      </p>
                    ) : (
                      <ul className="text-xs text-[#59615D] dark:text-[#A0B0BC] space-y-1.5 pl-4 list-disc">
                        {applicableQuestions.map((q) => (
                          <li key={q.id}>
                            <span>{q.text}</span>
                            {questionNotes[q.id] && (
                              <span className="block text-[11px] text-[#B86924] dark:text-[#E6C387] font-semibold mt-0.5">
                                ↳ メモ: {questionNotes[q.id]}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#1A2632] border border-[#E8E1D1] dark:border-[#2A3B4A] space-y-2">
                    <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] flex items-center gap-1.5">
                      <Utensils className="w-4 h-4" />
                      おすすめの食材・養生方針
                    </span>
                    <p className="text-xs text-[#59615D] dark:text-[#A0B0BC] leading-relaxed">
                      {clinicalResult.advice.food.join("、")}
                    </p>
                    <span className="text-[11px] text-[#737C77] dark:text-[#8899A6] block pt-1">
                      生活養生: {clinicalResult.advice.lifestyle}
                    </span>
                    <span className="text-[11px] text-[#1E3D34] dark:text-[#74BA9E] font-bold block pt-1">
                      参考経穴: {clinicalResult.advice.tsubo.join("、")}
                    </span>
                  </div>
                </div>

                {/* 臨床アクション群 */}
                <div className="space-y-3 pt-2">
                  {/* アクション1: 患者さんに説明する（対面説明ビュー） */}
                  <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#152028] border-2 border-[#1E3D34] dark:border-[#74BA9E] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1E3D34] text-white flex items-center justify-center shrink-0">
                        <Eye className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] block">
                            患者さんに説明する（対面説明クリーンビュー）
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#1E3D34] text-white">
                            ベッドサイド用
                          </span>
                        </div>
                        <span className="text-[11px] text-[#59615D] dark:text-[#A0B0BC] block mt-0.5">
                          内部メモや広告を非表示にし、患者さんに見せられる大きな文字の解説画面を展開します。
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenPatientModal(
                          clinicalResult,
                          applicableQuestions.map((q) => q.text)
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-[#1E3D34] hover:bg-[#2B5A46] text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>説明画面を表示</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {activeEncounter && <div className="p-4 rounded-xl bg-white dark:bg-[#17212A] border border-[#1E3D34]/30 dark:border-[#74BA9E]/40 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#1E3D34] text-white flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#1E3D34] dark:text-[#74BA9E] block">
                          問診メモを作業中の下書きへ反映する
                        </span>
                        <span className="text-[11px] text-[#59615D] dark:text-[#A0B0BC] block mt-0.5">
                          このタブの下書きに問診メモを追加します。
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={applyInterviewToWorkspace}
                      className="px-4 py-2.5 rounded-xl bg-[#1E3D34] hover:bg-[#2B5A46] text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>反映して作業画面へ戻る</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>}

                  {/* シミュレーター連携 */}
                  {clinicalResult.type !== "neutral" && (
                    <div className="p-3.5 rounded-xl bg-white dark:bg-[#17212A] border border-[#E5DEC9] dark:border-[#2A3B4A] flex flex-col sm:flex-row items-center justify-between gap-2.5">
                      <span className="text-xs text-[#59615D] dark:text-[#A0B0BC]">
                        この傾向に基づき、シミュレーターで八綱・臓腑の連動配穴を検証できます。
                      </span>
                      <button
                        type="button"
                        onClick={() => handleGoToSimulator(clinicalResult)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#FAF8F5] dark:bg-[#1F2C38] border border-[#E5DEC9] dark:border-[#2D3E50] text-[#1E3D34] dark:text-[#74BA9E] text-xs font-bold hover:bg-[#EFE9DD] dark:hover:bg-[#283949] transition-all shrink-0 flex items-center gap-1 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>シミュレーターで検証</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. 五労チェッカー */}
      {/* ============================================================== */}
      {activeTab === "gorou" && (
        <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
          <GorouWorkstyleChecker />
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. 「患者さんに説明する」クリーン対面説明モーダル */}
      {/* ============================================================== */}
      {isPatientModalOpen && patientModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
          <div className="bg-[#FAF8F5] text-[#232826] w-full max-w-3xl rounded-3xl border-2 border-[#1E3D34] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            {/* モーダルヘッダー */}
            <div className="px-5 sm:px-8 py-4 sm:py-5 bg-white border-b border-[#E5DEC9] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#1E3D34]" />
                <span className="text-xs font-bold text-[#1E3D34] tracking-wider uppercase">
                  東洋医学 体質バランス説明シート
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPatientModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF8F5] hover:bg-[#EFE9DD] text-[#59615D] flex items-center justify-center transition-all cursor-pointer"
                aria-label="閉じる"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* モーダル本文（患者向けクリーン表示：広告・課金・内部メモなし） */}
            <div className="p-5 sm:p-8 overflow-y-auto space-y-6 text-left">
              {/* 体質傾向タイトル */}
              <div className="text-center space-y-2 pb-2">
                <span className="text-xs text-[#737C77] font-bold">
                  本日の問診からみられるバランス傾向
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E3D34]">
                  {patientModalData.result.name}
                </h3>
                <p className="text-xs text-[#59615D] font-bold">
                  （{patientModalData.result.reading}）
                </p>
                <p className="text-sm text-[#404743] leading-relaxed max-w-xl mx-auto pt-1">
                  {patientModalData.result.summary}
                </p>
              </div>

              {/* 当てはまった身体のサイン */}
              {patientModalData.applicableSymptoms.length > 0 && (
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DEC9] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1E3D34]">
                    <HeartPulse className="w-4 h-4" />
                    <span>本日確認した主な身体のサイン</span>
                  </div>
                  <ul className="text-xs text-[#404743] space-y-1.5 pl-4 list-disc leading-relaxed">
                    {patientModalData.applicableSymptoms.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* おすすめの生活養生・食材 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DEC9] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1E3D34]">
                    <Utensils className="w-4 h-4" />
                    <span>おすすめの食材</span>
                  </div>
                  <p className="text-xs text-[#404743] leading-relaxed">
                    {patientModalData.result.advice.food.join("、")}
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DEC9] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1E3D34]">
                    <Sparkles className="w-4 h-4" />
                    <span>日常の養生アドバイス</span>
                  </div>
                  <p className="text-xs text-[#404743] leading-relaxed">
                    {patientModalData.result.advice.lifestyle}
                  </p>
                </div>
              </div>

              {/* ご自宅でできる簡単ツボ押し */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DEC9] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1E3D34]">
                  <Activity className="w-4 h-4" />
                  <span>学習用の関連経穴</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {patientModalData.result.advice.tsubo.map((tsuboName, idx) => {
                    const found = TSUBOS.find((t) => t.name === tsuboName);
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5DEC9] space-y-1 text-xs"
                      >
                        <span className="font-bold text-[#1E3D34] block text-sm">
                          {tsuboName}
                          {found && (
                            <span className="text-[10px] text-[#737C77] font-normal ml-1">
                              （{found.meridianShort}）
                            </span>
                          )}
                        </span>
                        <p className="text-[11px] text-[#59615D] leading-tight">
                          {found ? found.locationSimple : "取穴の目安は経穴教材で確認してください。"}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#737C77] leading-relaxed">
                  ※体質分類だけで個人の施術適応は判断できません。経穴の位置は学習用の目安で、自己刺鍼・自己灸の手順ではありません。
                </p>
              </div>

              {/* 免責注記 */}
              <div className="text-center pt-1 text-[11px] text-[#737C77] leading-relaxed">
                ※本内容は体質の傾向を整理したセルフケアの目安です。確定的な病気の診断や施術効果を保証するものではありません。
              </div>
            </div>

            {/* モーダルフッター */}
            <div className="px-6 py-4 bg-white border-t border-[#E5DEC9] flex items-center justify-between shrink-0">
              <span className="text-[11px] text-[#737C77]">
                ベッドサイドで患者さんへ直接画面をお見せできる対面説明ビューです
              </span>
              <button
                type="button"
                onClick={() => setIsPatientModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#1E3D34] hover:bg-[#2B5A46] text-white text-xs font-bold transition-all cursor-pointer"
              >
                説明画面を閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. 東洋医学診断学（脈診・腹診・舌診）学術講義録セクション */}
      {/* ============================================================== */}
      <section className="border-t border-[#E8E1D1] dark:border-[#22303D] pt-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-sm font-bold text-accent">
              <Sparkles className="w-4 h-4" />
              <span>四診の学習と研究</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#232826] dark:text-[#FAF8F5]">
              四診の伝統的な説明と、研究で確認できる範囲を学ぶ
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">
              脈診・腹診・舌診の所見、検者間の一致、研究の対象と限界を確認します。伝統的な分類と医学的な診断精度を区別して読んでください。
            </p>
          </div>
          <Link
            href="/articles"
            className="flex min-h-11 shrink-0 items-center gap-1 text-base font-semibold text-accent underline underline-offset-4"
          >
            <span>知見・論文一覧へ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {relatedArticles.map(article => (
            <Link
              key={article.id}
              href={`/articles/${article.id}`}
              className="bg-[#FFFFFF] dark:bg-[#17212A] p-5 rounded-2xl border border-[#E5DEC9] dark:border-[#2A3B4A] hover:border-[#1E3D34] dark:hover:border-[#4E8C76] hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-end text-sm text-muted">
                  <span>{article.readTime}</span>
                </div>
                <h3 className="font-sans text-base font-bold text-[#232826] dark:text-[#FAF8F5] group-hover:text-[#1E3D34] dark:group-hover:text-[#74BA9E] transition-colors leading-relaxed tracking-normal">
                  {article.title}
                </h3>
                <p className="text-base leading-relaxed text-muted">
                  {article.summary}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-divider pt-3 text-base font-semibold text-accent">
                <span>記事を読む</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>
      {activeTab === "self" && <Link href={PATTERN_AGREEMENT_HREF} className="ui-text-link">同じ所見から見立てが分かれる理由を読む</Link>}
      {children}
    </div>
  );
}
