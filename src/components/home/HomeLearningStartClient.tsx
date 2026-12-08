"use client";

import { ArrowRight } from "lucide-react";
import ContentNavigationLink from "@/components/learning/ContentNavigationLink";
import { HomeToolIcon } from "@/components/home/HomeArtwork";
import { useCurriculumProgress } from "@/contexts/CurriculumProgressContext";
import { getHomeLearningEntry } from "@/utils/homeLearningEntry";
import type { ResumeLecture } from "@/types/learningProgressCatalog";

export default function HomeLearningStartClient({ lectures }: { lectures: ResumeLecture[] }) {
  const { isMounted, completedLectures, lastVisitedLectureId } = useCurriculumProgress();
  const entry = isMounted ? getHomeLearningEntry(lectures, completedLectures, lastVisitedLectureId) : null;
  const resume = Boolean(entry?.started);
  const label = resume ? entry?.href === "/learn" ? "復習する講義を選ぶ" : "続きから学ぶ" : "第1講から始める";
  const href = resume && entry ? entry.href : (lectures[0] ? `/curriculum/${lectures[0].id}` : "/learn");
  return <>
    <ContentNavigationLink href={href} placement={resume ? "home_resume_lecture" : "home_first_lecture"} className="ui-button ui-button-primary home-start-button">
      <HomeToolIcon name="lecture" /><span>{label}</span><ArrowRight aria-hidden="true" />
    </ContentNavigationLink>
    <p className="text-sm ui-muted">{resume && entry ? entry.title : "初めての方へ。「東洋医学とは何か」から学べます。"}</p>
  </>;
}
