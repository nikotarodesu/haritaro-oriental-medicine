"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import styles from "./AtlasLocationFigures.module.css";

export default function MeridianStopList({ label, children }: { label: string; children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const state = window.history.state;
    const saved = state?.atlasMeridianStop;
    if (saved?.page !== window.location.pathname) return;
    const link = Array.from(list.current?.querySelectorAll("a") ?? []).find(item => item.getAttribute("href") === saved.href);
    const details = link?.closest("details");
    if (!link || !details) return;
    const nextState = { ...state };
    delete nextState.atlasMeridianStop;
    window.history.replaceState(nextState, "");
    details.open = true;
    link.focus({ preventScroll: true });
    window.scrollTo({ top: saved.scrollY, behavior: "instant" });
  }, []);

  function rememberStop(event: MouseEvent<HTMLOListElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link) return;
    window.history.replaceState({
      ...window.history.state,
      atlasMeridianStop: { page: window.location.pathname, href: link.getAttribute("href"), scrollY: window.scrollY },
    }, "");
  }

  return <ol className={styles.stops} aria-label={label} ref={list} onClickCapture={rememberStop}>{children}</ol>;
}
