"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trackSearchAction } from "@/utils/analytics";

/** One instance per result page. Do not inspect the form, result labels or URLs. */
export default function PlatformSearchResults({ count, children }: { count?: number; children: ReactNode }) {
  const measured = useRef(false);
  useEffect(() => {
    if (count === undefined || measured.current) return;
    measured.current = true;
    trackSearchAction("platform_search", count);
  }, [count]);

  return <div className="page-layout platform-results"
    onSubmitCapture={() => { if (count !== undefined) trackSearchAction("platform_search", "submit"); }}
    onClickCapture={event => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const type = event.target.closest("a[data-result-type]")?.getAttribute("data-result-type");
      if (type) trackSearchAction("platform_search", type);
    }}>
    {children}
  </div>;
}
