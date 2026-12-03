import type { ReactNode } from "react";
import ContentNavigationLink from "@/components/learning/ContentNavigationLink";
import type { CaseReasoningStep } from "@/types/clinicalCase";
import { CASE_REVIEW_ANCHOR, caseQuestionAnchor } from "@/utils/caseStudyNavigation";
import { PRACTICE_REVIEW_HREF } from "@/utils/practiceReview";

export type CaseStudyReviewResources = {
  readingHref: string;
  comparison?: { href: string; label: string };
};

export default function CaseStudyReview({ steps, answers, resources, children }: {
  steps: readonly CaseReasoningStep[];
  answers: Readonly<Record<number, string>>;
  resources: CaseStudyReviewResources;
  children: ReactNode;
}) {
  const missed = steps.filter(step =>
    step.options.some(option => option.id === answers[step.stepNumber] && !option.isCorrect),
  );
  const correctCount = steps.length - missed.length;

  function rememberReviewPosition() {
    const hash = `#${CASE_REVIEW_ANCHOR}`;
    if (window.location.hash !== hash) window.history.replaceState(window.history.state, "", hash);
  }

  const studyLink = "ui-text-link inline-flex min-h-11 items-center text-sm";

  return (
    <section id={CASE_REVIEW_ANCHOR} tabIndex={-1} aria-labelledby="case-practice-review-title" className="scroll-mt-28 space-y-3 rounded-xl border border-frame bg-panel-selected p-4 print:hidden">
      <h3 id="case-practice-review-title" className="text-base font-semibold">全{steps.length}問の回答が完了しました</h3>
      <p role="status" className="text-sm font-semibold">{missed.length === 0
        ? "全問、解答例と一致しました。"
        : `${steps.length}問中${correctCount}問、解答例と一致しました。`}</p>
      {missed.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">解答例と異なる{missed.length}問を見直す</summary>
          <ul className="space-y-1 pl-4">
            {missed.map(step => (
              <li key={step.stepNumber}>
                <a href={`#${caseQuestionAnchor(step.stepNumber)}`} className={studyLink}>
                  第{step.stepNumber}問 {step.stepTitle}の解説に戻る
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
      {children}
      <nav aria-label="症例の復習に使う資料" className="flex flex-wrap gap-x-4">
        <ContentNavigationLink href={resources.readingHref} onNavigate={rememberReviewPosition} placement="case_review_reading" className={studyLink}>
          四診と弁証の講義を読み直す
        </ContentNavigationLink>
        {resources.comparison && (
          <ContentNavigationLink href={resources.comparison.href} placement="case_review_atlas" prefetch={false} className={studyLink}>
            {resources.comparison.label}
          </ContentNavigationLink>
        )}
        {missed.length > 0 && (
          <ContentNavigationLink href={PRACTICE_REVIEW_HREF} placement="case_review_practice" className={studyLink}>
            図と症例の復習を開く
          </ContentNavigationLink>
        )}
      </nav>
    </section>
  );
}
