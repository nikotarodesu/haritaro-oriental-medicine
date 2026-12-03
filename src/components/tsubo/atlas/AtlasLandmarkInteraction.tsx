"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import styles from "./AtlasLandmarkInteraction.module.css";

type Props = Pick<ComponentPropsWithoutRef<"div">, "children" | "className" | "id" | "role" | "aria-label" | "tabIndex">;

export default function AtlasLandmarkInteraction({ children, className = "", ...attributes }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  const fieldset = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    const root = container.current;
    const list = choices.current;
    const controls = fieldset.current;
    if (!root || !list || !controls) return;
    const structures = [...root.querySelectorAll<SVGElement>("[data-landmark-structure]")];
    const scope = root.closest('[data-point-topic="location"]') ?? root;
    const drawings = [...root.querySelectorAll<SVGElement | HTMLElement>("[data-landmark-choice]")];
    const passages = [...scope.querySelectorAll<HTMLElement>("[data-landmark-passage]")].filter(el => !root.contains(el));
    const keyOf = (el: Element) => el.getAttribute("data-landmark-choice");
    const features = new Map<string, SVGElement[]>();
    for (const shape of structures) {
      for (const key of (shape.dataset.landmarkStructure ?? "").split(/\s+/)) {
        const paths = features.get(key) ?? [];
        paths.push(shape);
        features.set(key, paths);
      }
    }
    const labels = new Map<string, string>();
    const diagrams = new Set<SVGSVGElement>();
    for (const label of [...drawings, ...passages]) {
      const key = keyOf(label);
      const name = label.dataset.landmarkChoiceName;
      if (!key || !name || !features.has(key)) continue;
      if (label instanceof SVGElement && !labels.has(key) && !key.startsWith("measure-")) labels.set(key, name);
      label.setAttribute("role", "button");
      label.setAttribute("tabindex", "0");
      label.setAttribute("aria-pressed", "false");
      label.setAttribute("aria-label", name);
      const svg = label.closest('svg[role="img"]');
      if (svg instanceof SVGSVGElement) diagrams.add(svg);
    }
    diagrams.forEach(svg => svg.setAttribute("role", "group"));
    for (const [key, name] of labels) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.landmarkChoice = key;
      button.setAttribute("aria-pressed", "false");
      button.textContent = name;
      list.append(button);
    }
    controls.hidden = !labels.size;
    const toggles = [...root.querySelectorAll('[data-landmark-choice][aria-pressed]'), ...passages.filter(el => el.hasAttribute("aria-pressed"))];
    const owned = new Set(toggles);
    let selected: string | null = null;

    function activate(key: string) {
      for (const shape of features.get(selected ?? "") ?? []) {
        shape.removeAttribute("data-landmark-highlight");
        shape.style.removeProperty("--landmark-highlight-width");
      }
      selected = selected === key ? null : key;
      for (const toggle of toggles) toggle.setAttribute("aria-pressed", String(keyOf(toggle) === selected));
      for (const shape of features.get(selected ?? "") ?? []) {
        const width = parseFloat(getComputedStyle(shape).strokeWidth) || 1;
        shape.style.setProperty("--landmark-highlight-width", `${width + 2.6}px`);
        shape.setAttribute("data-landmark-highlight", "");
      }
    }
    function handle(event: Event) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const toggle = event.target.closest("[data-landmark-choice][aria-pressed]");
      if (!toggle || !owned.has(toggle)) return;
      if (event instanceof KeyboardEvent) {
        if (toggle instanceof HTMLButtonElement || (event.key !== "Enter" && event.key !== " ")) return;
        if (toggle instanceof HTMLAnchorElement) {
          // Enter already clicks the fragment link. Give Space the same navigation and focus.
          if (event.key === " ") {
            event.preventDefault();
            if (!event.repeat) toggle.click();
          }
          return;
        }
        event.preventDefault();
        if (event.repeat) return;
      }
      if (toggle instanceof HTMLAnchorElement && event instanceof MouseEvent &&
        (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
      const key = keyOf(toggle);
      if (!key) return;
      activate(key);
      if (toggle instanceof HTMLAnchorElement) {
        // The native fragment first scrolls to and focuses the diagram. Continue at
        // the named SVG control so its pressed state and the next Tab stop are meaningful.
        const label = drawings.find(el => el instanceof SVGElement && keyOf(el) === key);
        requestAnimationFrame(() => {
          if (label?.isConnected && (document.activeElement === root || document.activeElement === toggle)) label.focus();
        });
      }
    }
    scope.addEventListener("click", handle);
    scope.addEventListener("keydown", handle);
    return () => {
      scope.removeEventListener("click", handle);
      scope.removeEventListener("keydown", handle);
      if (selected) activate(selected);
      for (const label of [...drawings, ...passages]) {
        if (!label.hasAttribute("aria-pressed")) continue;
        for (const attr of ["role", "tabindex", "aria-label", "aria-pressed"]) label.removeAttribute(attr);
      }
      diagrams.forEach(svg => svg.setAttribute("role", "img"));
      list.replaceChildren();
      controls.hidden = true;
    };
  }, [children]);

  return (
    <div {...attributes} ref={container} className={`${className} ${styles.viewer}`} data-landmark-viewer="">
      {children}
      <fieldset ref={fieldset} className={styles.controls} hidden>
        <legend>図の目印を選ぶ</legend>
        <div ref={choices} className={styles.choices} />
      </fieldset>
    </div>
  );
}
