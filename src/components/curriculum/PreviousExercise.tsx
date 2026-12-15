"use client";

import Link from "next/link";
import { useCurriculumProgress } from "@/contexts/CurriculumProgressContext";

type Exercise = { id: string; href: string; title: string };

export default function PreviousExercise({ entries }: { entries: Exercise[] }) {
  const { isMounted, lastVisitedExerciseId, lastVisitedLectureId } = useCurriculumProgress();
  // Older histories used a single slot for both kinds of page.
  const id = lastVisitedExerciseId ?? lastVisitedLectureId;
  const previous = isMounted && entries.find(entry => entry.id === id);
  if (!previous) return null;
  return (
    <Link href={previous.href} className="ui-text-link inline-flex min-h-11 flex-wrap items-baseline gap-x-3 py-2">
      <span className="text-sm text-muted">前回の演習</span>
      <strong>{previous.title}</strong>
    </Link>
  );
}
