"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

export default function HomeEntryNavigation({ children }: { children: ReactNode }) {
  const home = useRef<HTMLDivElement>(null);
  const searchKeyboard = useRef<"input" | "button" | null>(null);

  useEffect(() => {
    function restoreEntry() {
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
      if (!link) {
        // Native GET navigation can remount the home without restoring focus.
        // Remember only the control, not the search query, and never focus on touch.
        if (saved.index === -1 && saved.href === "/search" && document.activeElement === document.body) {
          const selector = saved.searchControl === "input" ? 'form.platform-search input[type="search"]'
            : saved.searchControl === "button" ? 'form.platform-search button[type="submit"]' : null;
          const control = selector && home.current?.querySelector<HTMLElement>(selector);
          if (control && control.getClientRects().length > 0) control.focus({ preventScroll: true });
        }
        return;
      }
      const chapter = link.closest("details");
      if (chapter) chapter.open = true;
      if (saved.keyboard && document.activeElement === document.body) link.focus({ preventScroll: true });
    }
    restoreEntry();
    // A native Back cache restore does not remount React.
    window.addEventListener("pageshow", restoreEntry);
    return () => window.removeEventListener("pageshow", restoreEntry);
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
    onPointerDownCapture={() => { searchKeyboard.current = null; }}
    onKeyDownCapture={event => {
      searchKeyboard.current = null;
      if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.closest("form.platform-search")) return;
      if (target instanceof HTMLInputElement && target.type === "search" && event.key === "Enter") {
        searchKeyboard.current = "input";
      } else if (target instanceof HTMLButtonElement && target.type === "submit" && (event.key === "Enter" || event.key === " ")) {
        searchKeyboard.current = "button";
      }
    }}
    onSubmitCapture={event => {
      if (!(event.target instanceof HTMLFormElement) || !event.target.classList.contains("platform-search")) return;
      const mode = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-mode"]:checked')?.value;
      const point = event.currentTarget.querySelector<HTMLInputElement>('input[name="cover-point"]:checked')?.value;
      const control = searchKeyboard.current;
      searchKeyboard.current = null;
      const active = document.activeElement;
      const selector = control === "input" ? 'input[type="search"]' : control === "button" ? 'button[type="submit"]' : null;
      const searchControl = selector && active === event.target.querySelector(selector) ? control : null;
      window.history.replaceState({ ...window.history.state, homeEntry: {
        index: -1, href: "/search", mode, point, keyboard: false, ...(searchControl ? { searchControl } : {}),
      } }, "");
    }}>{children}</div>;
}
