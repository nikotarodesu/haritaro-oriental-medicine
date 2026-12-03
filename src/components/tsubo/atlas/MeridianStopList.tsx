"use client";

import { useEffect, useRef, type ReactNode } from "react";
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

  return <ol className={styles.stops} aria-label={label} data-meridian-stops="" ref={list}>{children}</ol>;
}
