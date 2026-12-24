"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

export default function HomeEntryNavigation({ children }: { children: ReactNode }) {
  const home = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const state = window.history.state;
    const saved = state?.homeEntry;
    if (!saved || !Number.isInteger(saved.index)) return;
    const links = Array.from(home.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
    const link = saved.index < 0 ? undefined : links[saved.index]?.getAttribute("href") === saved.href
      ? links[saved.index] : links.find(item => item.getAttribute("href") === saved.href);
    const nextState = { ...state };
    delete nextState.homeEntry;
    window.history.replaceState(nextState, "");
    home.current?.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach(input => {
      if (saved.mode === input.value || saved.point === input.value) input.checked = true;
    });
    if (!link) return;
    const chapter = link.closest("details");
    if (chapter) chapter.open = true;
    if (saved.keyboard && document.activeElement === document.body) link.focus({ preventScroll: true });
  }, []);

  function rememberLink(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
    if (link && link.origin === window.location.origin) {
      const targetId = link.dataset.homeScrollTarget;
      const target = targetId && document.getElementById(targetId);
      if (target && event.currentTarget.contains(target) && target.getClientRects().length > 0) {
        event.preventDefault();
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
        return;
      }
      const index = Array.from(event.currentTarget.querySelectorAll("a[href]")).indexOf(link);
      const mode = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-mode"]:checked')?.value;
      const point = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-point"]:checked')?.value;
      const homeEntry = { index, href: link.getAttribute("href"), mode, point, keyboard: event.detail === 0 };
      window.history.replaceState({ ...window.history.state, homeEntry }, "");
    }
  }

  return <div ref={home} className="platform-home" onClickCapture={rememberLink}
    onSubmitCapture={event => {
      if (!(event.target instanceof HTMLFormElement) || !event.target.classList.contains("platform-search")) return;
      const mode = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-mode"]:checked')?.value;
      const point = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-point"]:checked')?.value;
      window.history.replaceState({ ...window.history.state, homeEntry: { index: -1, href: "/search", mode, point, keyboard: false } }, "");
    }}>{children}</div>;
}
