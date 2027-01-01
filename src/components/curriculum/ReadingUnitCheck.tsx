"use client";

import { useCurriculumProgress } from "@/contexts/CurriculumProgressContext";
import type { ReadingUnitQuestion } from "@/data/publicLectures/readingUnitQuestions";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { trackEvent } from "@/utils/analytics";

export default function ReadingUnitCheck({ unitId, questions }: {
  unitId: string;
  questions: readonly ReadingUnitQuestion[];
}) {
  const [first, ...additional] = questions;
  if (!first) return null;
  return (
    <div className="lecture-check-questions" data-reading-unit-check={unitId}>
      <ReadingQuestion key={first.id} question={first} number={1} unitId={unitId} questions={questions} />
      {additional.length > 0 && (
        <details className="lecture-check">
          <summary>
            <span>ほかの確認問題</span>
            <span className="lecture-check-count">{additional.length}問</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div className="lecture-check-questions">
            {additional.map((question, index) => (
              <ReadingQuestion key={question.id} question={question} number={index + 2} unitId={unitId} questions={questions} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function ReadingQuestion({ question, number, unitId, questions }: {
  question: ReadingUnitQuestion; number: number; unitId: string; questions: readonly ReadingUnitQuestion[];
}) {
  const { isMounted, quizResults, saveQuizResult } = useCurriculumProgress();
  const { id, options, correctIndex, explanation, explanationLink, reviewHref, reviewLabel } = question;
  // An empty retry is distinct from the confirmed answer already in the history.
  const [draft, setDraft] = useState<number | null | undefined>(undefined);
  const saved = quizResults[id]?.userAnswerIndex;
  const confirmed = draft === undefined && saved !== undefined;
  const selected = draft === undefined ? saved : draft;
  const firstChoice = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const explanationAction = explanationLink && (
    <Link href={explanationLink.href} className="ui-text-link inline-flex min-h-11 items-center">{explanationLink.label}</Link>
  );

  function confirmAnswer() {
    if (!isMounted || typeof draft !== "number" || submitting.current) return;
    submitting.current = true;
    saveQuizResult({
      questionId: question.id,
      lectureId: question.lectureId,
      lectureTitle: question.lectureTitle,
      chapterId: question.chapterId,
      chapterTitle: question.chapterTitle,
      questionText: question.question,
      userAnswerIndex: draft,
      correctAnswerIndex: question.correctIndex,
      isCorrect: draft === question.correctIndex,
      options: [...question.options],
      explanation: question.explanation,
      answeredAt: new Date().toISOString(),
      revision: question.revision,
      kind: question.kind,
      practiceHref: question.href,
    });
    // Measure new confirmations only. Reloading saved work and retrying a question are not new completions.
    if (saved === undefined) {
      const answered = questions.filter(q => quizResults[q.id]?.userAnswerIndex !== undefined).length;
      const params = { tool_id: "curriculum_quiz", placement: "reading_unit_check", lecture_id: unitId, total: questions.length } as const;
      if (answered === 0) trackEvent("quiz_start", params);
      trackEvent("quiz_answer", params);
      if (answered + 1 === questions.length) trackEvent("quiz_complete", params);
    }
    setDraft(undefined);
    requestAnimationFrame(() => feedback.current?.focus({ preventScroll: true }));
  }

  function retry() {
    submitting.current = false;
    setDraft(null);
    requestAnimationFrame(() => firstChoice.current?.focus());
  }

  return (
    <fieldset className="lecture-check-question">
      <legend>{number}. {question.question}</legend>
      <div className="lecture-check-choices">
        {options.map((choice, choiceIndex) => (
          <label key={choice}>
            <input
              type="radio"
              name={id}
              ref={choiceIndex === 0 ? firstChoice : undefined}
              disabled={!isMounted || confirmed}
              checked={selected === choiceIndex}
              onChange={() => setDraft(choiceIndex)}
            />
            <span>{choice}</span>
          </label>
        ))}
      </div>
      {isMounted && !confirmed && <button type="button" onClick={confirmAnswer} disabled={typeof draft !== "number"}
        className="page-primary-action mt-2 disabled:opacity-50">回答を確定</button>}
      <div ref={feedback} role="status" tabIndex={-1} aria-atomic="true" className="lecture-check-status">
        {confirmed && (
          <p className="lecture-check-feedback" data-correct={selected === correctIndex}>
            <strong>{selected === correctIndex ? "正解です。" : `正解は「${options[correctIndex]}」です。`}</strong>{" "}
            {explanation}
          </p>
        )}
      </div>
      {confirmed && <div className="flex flex-wrap gap-x-4">
        {explanationAction}
        {selected !== correctIndex && <a href={reviewHref} className="ui-text-link inline-flex min-h-11 items-center">{reviewLabel}</a>}
        <button type="button" onClick={retry} className="ui-text-link inline-flex min-h-11 items-center">もう一度解く</button>
      </div>}
      <noscript>
        <details className="lecture-check-fallback">
          <summary>答えと解説を見る</summary>
          <p><strong>正解は「{options[correctIndex]}」です。</strong>{" "}{explanation}</p>
          {explanationAction}
          <a href={reviewHref} className="ui-text-link inline-flex min-h-11 items-center">
            {reviewLabel}
          </a>
        </details>
      </noscript>
    </fieldset>
  );
}
