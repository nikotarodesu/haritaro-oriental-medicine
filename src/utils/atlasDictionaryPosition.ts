import { normalizeAtlasReturnPosition, type AtlasReturnPosition } from "./atlasReturnPosition";

const storageKey = "haritaro_atlas_dictionary_v1";
const historyKey = "haritaroAtlasDictionary";

export type AtlasBodyMapView = "front" | "back";

export type AtlasDictionaryPosition = AtlasReturnPosition & {
  bodyMapOpen: boolean;
  bodyMapView?: AtlasBodyMapView;
  filtersOpen: boolean;
  resultsOpen: boolean;
  openIndexGroups?: string[];
  pointLinkId?: string;
};

let latest: AtlasDictionaryPosition | null = null;
let requested: AtlasDictionaryPosition | null = null;

export function atlasDictionaryHref({ pathname, search, hash }: Location) {
  return pathname + search + hash;
}

function parseBodyMapView(value: unknown): AtlasBodyMapView | undefined {
  return value === "front" || value === "back" ? value : undefined;
}

export function readAtlasBodyMapView() {
  return parseBodyMapView(document.querySelector("#tsubo-body-filter .tsubo-map-figure")?.getAttribute("data-view"));
}

function parsePosition(value: Partial<AtlasDictionaryPosition> | null): AtlasDictionaryPosition | null {
  const position = normalizeAtlasReturnPosition(value);
  if (!position || !value || position.href.split(/[?#]/, 1)[0] !== "/tsubo" ||
      typeof value.bodyMapOpen !== "boolean" || typeof value.filtersOpen !== "boolean" ||
      typeof value.resultsOpen !== "boolean") return null;
  const openIndexGroups = Array.isArray(value.openIndexGroups)
    ? value.openIndexGroups.filter((id): id is string => typeof id === "string" && /^atlas-group-(region|meridian)-[a-z-]+$/.test(id)).slice(0, 20)
    : undefined;
  const pointLinkId = typeof value.pointLinkId === "string" && /^(?:atlas-(?:region|meridian|similar|map)|tsubo-card)-[a-z]{2}\d{1,2}$/.test(value.pointLinkId)
    ? value.pointLinkId : undefined;
  const bodyMapView = parseBodyMapView(value.bodyMapView);
  return {
    ...(bodyMapView && { bodyMapView }),
    ...position, bodyMapOpen: value.bodyMapOpen, filtersOpen: value.filtersOpen, resultsOpen: value.resultsOpen,
    ...(openIndexGroups && { openIndexGroups }), ...(pointLinkId && { pointLinkId }),
  };
}

const indexGroupSelector = "details[data-atlas-index]";

export function readAtlasIndexPosition(link: Element | null) {
  const openIndexGroups = Array.from(document.querySelectorAll<HTMLDetailsElement>(indexGroupSelector + "[open]"), group => group.id);
  const pointLinkId = link?.closest<HTMLAnchorElement>("a[data-atlas-point]")?.id;
  return { openIndexGroups, ...(pointLinkId && { pointLinkId }) };
}

export function restoreAtlasIndexGroups(position: AtlasDictionaryPosition) {
  if (!position.openIndexGroups) return;
  const opened = new Set(position.openIndexGroups);
  for (const group of document.querySelectorAll<HTMLDetailsElement>(indexGroupSelector)) {
    group.open = opened.has(group.id);
  }
}

export function focusAtlasIndexPoint(id?: string) {
  if (!id) return;
  const point = document.getElementById(id);
  if (!point?.matches("a[data-atlas-point]")) return;
  const group = point.closest<HTMLDetailsElement>("details");
  if (group) group.open = true;
  point.focus({ preventScroll: true });
  const rect = point.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  if (!point.contains(hit)) point.scrollIntoView({ block: "center", behavior: "instant" });
}

/** Client navigation and a pasted fragment must also expose links inside a closed native disclosure. */
export function revealAtlasIndexFragment() {
  const target = document.getElementById(window.location.hash.slice(1));
  const group = target?.closest<HTMLDetailsElement>(indexGroupSelector);
  if (!target || !group) return;
  if (target === group || target.id === `meridian-${group.dataset.atlasGroup}`) {
    group.open = true;
    const heading = group.querySelector("summary");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start", behavior: "instant" });
    return;
  }
  if (!group.open) {
    group.open = true;
    target.scrollIntoView({ block: "center", behavior: "instant" });
  }
  if (target.matches("h3[tabindex]")) target.focus({ preventScroll: true });
  else focusAtlasIndexPoint(target.id);
}

export function rememberAtlasDictionaryPosition(browser: Window, position: AtlasDictionaryPosition) {
  latest = position;
  try {
    browser.sessionStorage.setItem(storageKey, JSON.stringify(position));
  } catch {
    // Client-side navigation can still use the in-memory position.
  }
  try {
    // Preserve the existing router state so Back can restore the current history entry.
    browser.history.replaceState({ ...browser.history.state, [historyKey]: position }, "");
  } catch {
    // Explicit return links can use the session position without History API support.
  }
}

export function getAtlasDictionaryReturn(browser: Window) {
  if (latest) return latest;
  try {
    return parsePosition(JSON.parse(browser.sessionStorage.getItem(storageKey) ?? "null"));
  } catch {
    return null;
  }
}

export function requestAtlasDictionaryRestore(position: AtlasDictionaryPosition) {
  requested = position;
}

export function takeAtlasDictionaryRestore(browser: Window, allowHistory: boolean) {
  const href = atlasDictionaryHref(browser.location);
  if (requested?.href === href) {
    const position = requested;
    requested = null;
    return position;
  }
  const saved = allowHistory ? parsePosition(browser.history.state?.[historyKey] ?? null) : null;
  return saved?.href === href ? saved : null;
}
