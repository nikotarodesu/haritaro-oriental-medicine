"use client";

import { CurriculumProgressProvider } from "./CurriculumProgressContext";
import { progressCatalog } from "@/data/progressCatalog.generated";

// Keep the shared metadata in a cacheable client chunk instead of every HTML/RSC response.
export function SharedProgressProvider({ children }: { children: React.ReactNode }) {
  return <CurriculumProgressProvider catalog={progressCatalog}>{children}</CurriculumProgressProvider>;
}
