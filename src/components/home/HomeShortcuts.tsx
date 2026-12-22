"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurriculumProgress } from "@/contexts/CurriculumProgressContext";
import { getReadingUnitForLecture, readingPartHref, readingUnits } from "@/data/publicLectures/readingUnitCatalog";

const campaignEnd = Date.parse("2027-03-01T00:00:00+09:00");
export function SoloCampaign() {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    let timer: number;
    function checkDate() {
      const remaining = campaignEnd - Date.now();
      if (remaining <= 0) setExpired(true);
      else timer = window.setTimeout(checkDate, Math.min(remaining, 86400000));
    }
    checkDate();
    return () => window.clearTimeout(timer);
  }, []);
  if (expired) return null;
  return <a href="https://camp-fire.jp/projects/1005798/view" target="_blank" rel="noopener noreferrer"
    className="home-solo" data-analytics-action="home_solo">
    <span>鍼灸師向け｜はり太郎SOLO</span>
    <span className="hidden sm:inline">一人院長のための電子カルテ（2027/2/28まで）</span>
    <span className="underline underline-offset-4">CAMPFIRE ↗</span>
  </a>;
}

export function HomeResume() {
  const { isMounted, lastVisitedLectureId, quizResults } = useCurriculumProgress();
  const [hidden, setHidden] = useState(false);
  if (!isMounted || hidden) return null;
  const review = Object.values(quizResults).some(result => !result.isCorrect);
  const part = lastVisitedLectureId;
  const unit = part && getReadingUnitForLecture(part);
  if (!review && !unit) return null;
  return <div className="flex items-center justify-between border-b border-frame text-sm">
    {review ? <Link className="ui-text-link inline-flex min-h-11 items-center" href="/learn/review">間違えた問題を復習する →</Link>
      : unit && part && <Link className="ui-text-link inline-flex min-h-11 items-center" href={readingPartHref(part)}>第{readingUnits.indexOf(unit) + 1}講の続きから読む →</Link>}
    <button className="min-h-11 min-w-11" type="button" onClick={() => setHidden(true)} aria-label="今回の学習案内を閉じる">×</button>
  </div>;
}
