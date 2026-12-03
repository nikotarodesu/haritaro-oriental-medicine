"use client";

import { useCallback, useEffect, useState } from "react";

type Filters = { query: string; category: string };
const returnKey = "haritaroReadingIndexReturn";

function fragmentId(url: URL) {
  try { return decodeURIComponent(url.hash.slice(1)); } catch { return ""; }
}

export function useReadingIndexNavigation(defaultCategory: string, categories: readonly string[]) {
  const [filters, setFilters] = useState<Filters>({ query: "", category: defaultCategory });
  const [fragment, setFragment] = useState<{ id: string; filters: Filters; restoringLink: boolean }>();

  useEffect(() => {
    let frame = 0;
    let observer: MutationObserver | undefined;
    function restore() {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      const url = new URL(window.location.href);
      const category = url.searchParams.get("category");
      const current = { query: url.searchParams.get("q") ?? "", category: category && categories.includes(category) ? category : defaultCategory };
      setFilters(current);
      const saved = window.history.state?.[returnKey];
      const returning = saved?.href === url.href && typeof saved.id === "string";
      setFragment({ id: fragmentId(url), filters: current, restoringLink: returning });
      if (!returning) return;

      function focusLink() {
        const link = document.getElementById(saved.id);
        if (!link) return;
        observer?.disconnect();
        const details = link.closest("details");
        if (details) details.open = true;
        link.focus({ preventScroll: true });
        if (Number.isFinite(saved.top) && saved.top >= 0 && saved.top < window.innerHeight - 60) {
          window.scrollBy({ top: link.getBoundingClientRect().top - saved.top, behavior: "instant" });
        } else {
          link.scrollIntoView({ block: "center", behavior: "instant" });
        }
      }
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          // The article resume list can appear after browser progress is read.
          observer = new MutationObserver(focusLink);
          observer.observe(document.body, { childList: true, subtree: true });
          focusLink();
        });
      });
    }
    frame = requestAnimationFrame(restore);
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, [defaultCategory, categories]);

  const updateFilters = useCallback((next: Filters, keepFragment = false) => {
    setFilters(next);
    const url = new URL(window.location.href);
    if (next.query) url.searchParams.set("q", next.query); else url.searchParams.delete("q");
    if (next.category !== defaultCategory) url.searchParams.set("category", next.category); else url.searchParams.delete("category");
    if (!keepFragment && fragmentId(url).startsWith("term-")) {
      url.hash = "";
      setFragment(undefined);
    }
    const state = { ...window.history.state };
    delete state[returnKey];
    try { window.history.replaceState(state, "", url); } catch { /* The list also works without history writes. */ }
  }, [defaultCategory]);

  function rememberLink(id: string) {
    const link = document.getElementById(id);
    if (!link) return;
    const position = { id, href: window.location.href, top: link.getBoundingClientRect().top };
    try { window.history.replaceState({ ...window.history.state, [returnKey]: position }, ""); } catch { /* Keep the destination usable. */ }
  }
  return { filters, fragment, updateFilters, rememberLink };
}
