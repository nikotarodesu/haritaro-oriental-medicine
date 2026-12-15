"use client";

import { useEffect, useEffectEvent } from "react";
import { useCurriculumProgress } from "@/contexts/CurriculumProgressContext";
import { manageLectureReadingNavigation } from "@/utils/lectureAnchors";

export default function PublicLecturePosition({ lectureId, trackPart = false, exercise = false }: { lectureId: string; trackPart?: boolean; exercise?: boolean }) {
  const { isMounted, recordVisitedLecture } = useCurriculumProgress();
  const recordVisit = useEffectEvent((id: string) => recordVisitedLecture(id, exercise ? "exercise" : "reading"));
  useEffect(() => {
    if (!isMounted) return;
    if (!trackPart) {
      recordVisit(lectureId);
      return;
    }
    const pathname = window.location.pathname;
    const hashTarget = () => document.getElementById(window.location.hash.slice(1));
    const linkedPart = (target: HTMLElement | null) => target?.closest<HTMLElement>("[data-lecture-part]")?.dataset.lecturePart;
    const parts = [...document.querySelectorAll<HTMLElement>("[data-lecture-part]")];
    function visiblePart() {
      const readingLine = window.innerHeight * 0.35;
      const part = parts.find(section => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= readingLine && readingLine < bottom;
      });
      return part?.dataset.lecturePart;
    }
    const initialTarget = hashTarget();
    let currentPart = linkedPart(initialTarget);
    if (!initialTarget) currentPart = visiblePart() ?? (window.scrollY === 0 ? lectureId : undefined);
    let currentHash = window.location.hash;
    let frame = 0;
    function remember(partId?: string) {
      if (!partId || partId === currentPart || window.location.pathname !== pathname) return;
      currentPart = partId;
      recordVisit(partId);
    }
    function recordCurrent() {
      if (currentHash === window.location.hash) return false;
      currentHash = window.location.hash;
      remember(linkedPart(hashTarget()));
      return true;
    }
    function recordOnScroll() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // The navigation helper changes the hash with pushState, which emits no hashchange.
        if (!recordCurrent()) remember(visiblePart());
      });
    }
    if (currentPart) recordVisit(currentPart);
    window.addEventListener("hashchange", recordCurrent);
    window.addEventListener("scroll", recordOnScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", recordCurrent);
      window.removeEventListener("scroll", recordOnScroll);
    };
  }, [isMounted, lectureId, trackPart]);

  useEffect(() => {
    const article = document.getElementById("lecture-content")?.closest("article");
    if (article) return manageLectureReadingNavigation(article);
  }, [lectureId]);
  return null;
}
