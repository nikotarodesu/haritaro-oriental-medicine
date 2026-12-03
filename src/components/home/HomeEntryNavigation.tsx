"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

export default function HomeEntryNavigation({ children }: { children: ReactNode }) {
  const home = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const state = window.history.state;
    const saved = state?.homeKeyboardLink;
    if (!saved || !Number.isInteger(saved.index)) return;
    const link = home.current?.querySelectorAll<HTMLAnchorElement>("a[href]")[saved.index];
    const nextState = { ...state };
    delete nextState.homeKeyboardLink;
    window.history.replaceState(nextState, "");
    if (link?.getAttribute("href") === saved.href && document.activeElement === document.body) {
      link?.focus({ preventScroll: true });
    }
  }, []);

  function rememberLink(event: MouseEvent<HTMLDivElement>) {
    if (event.detail !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (link && link.origin === window.location.origin) {
      const index = Array.from(event.currentTarget.querySelectorAll("a[href]")).indexOf(link);
      window.history.replaceState({ ...window.history.state, homeKeyboardLink: { index, href: link.getAttribute("href") } }, "");
    }
  }

  return <div ref={home} className="platform-home" onClickCapture={rememberLink}>{children}</div>;
}
