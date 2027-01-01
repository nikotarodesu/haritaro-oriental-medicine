import { PUBLIC_CLINICAL_GUIDE_PATHS, PUBLIC_READING_LECTURE_PATHS, PUBLIC_RESEARCH_PATHS, PUBLIC_SYMPTOM_PATHS } from '@/config/publicGuideRoutes';
import { SUBSCRIPTION_CONFIG } from '@/config/subscription';
import { whoAtlasPages } from '@/data/tsubo/atlas/whoAtlasPages';
import { PUBLIC_EXTRA_POINT_PATHS } from '@/config/publicGuideRoutes';
import { BODY_REGIONS } from '@/data/tsubo/regionsData';
import { MERIDIANS } from '@/data/tsubo/meridiansData';

/** Public navigation and aggregate learning measurements only. */

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "js" | "set",
      eventName: string | Date | Record<string, unknown>,
      params?: Record<string, unknown>
    ) => void;
  }
}

export type AnalyticsEventName =
  | "campaign_open" | "first_question_complete" | "review_resume"
  | "search_submit"
  | "search_results_view"
  | "search_zero_results"
  | "search_result_click"
  | "note_export"
  | "entry_select"
  | "clinical_cta_click"
  | "tool_start"
  | "tool_complete"
  | "note_save_success"
  | "note_reopen"
  | "context_link_click"
  | "nav_customize_save"
  | "upgrade_click"
  | "checkout_login_required" | "begin_checkout" | "checkout_error" | "purchase"
  | "clip_item"
  | "simulator_diagnose"
  | "quiz_answer"
  | "quiz_start"
  | "quiz_complete"
  | "tsubo_practice_start" | "tsubo_practice_resume" | "tsubo_practice_complete"
  | "diagnosis_complete"
  | "share"
  | "curriculum_save_to_note"
  | "review_start"
  | "review_complete"
  | "case_training_start"
  | "case_stage_complete"
  | "case_training_complete"
  | "atlas_compare_open" | "atlas_location_check_start" | "compare_case_open" | "case_study_start" | "case_study_complete"
  | "atlas_anatomy_open" | "atlas_research_open" | "atlas_lesson_open" | "atlas_archive_open"
  | `atlas_${"region" | "meridian"}_${"index" | "point"}_open`
  | "home_series_open" | "compare_atlas_open" | "research_source_open" | "gorou_examples_open"
  | "lecture_view" | "article_view" | "learning_activity" | "learning_return_7d"
  | `web_vital_${"lcp" | "inp" | "cls"}_${"good" | "needs_improvement" | "poor"}`;
// Learning events contain only navigation attributes and aggregate counts.

export interface AnalyticsEventParams {
  entry_source?: "home_learning" | "home_clinical" | "nav" | "footer";
  destination_type?: "learn" | "clinical" | "tool" | "note" | "curriculum";
  tool_id?: "diagnosis_qixueshui" | "diagnosis_gorou" | "simulator" | "haiketsu" | "clinical_interview_qixueshui" | "curriculum_quiz";
  placement?: string;
  context_pair?: "qixueshui" | "simulator" | "haiketsu_tsubo";
  preset?: string;
  plan?: "monthly" | "yearly";
  [key: string]: string | number | boolean | undefined;
}

/**
 * 安全にカスタムイベントを送信
 */
export function trackEvent(name: AnalyticsEventName, params?: AnalyticsEventParams): void {
  if (typeof window === "undefined") return;
  const pathname = analyticsDocumentPath(window.location.pathname, Boolean(window.location.search));
  if (!pathname) return;
  const safe = sanitizeAnalyticsParams(params);
  emit({ name, params: safe, pathname });
  if (LEARNING_ACTIONS.has(name)) {
    recordLearningActivity(name, pathname);
  }
}

// Allow only navigation attributes. Search text, note content and diagnostic results are excluded.
export function sanitizeAnalyticsParams(params: AnalyticsEventParams = {}): Record<string, string | number | boolean> {
  const allowedKeys = new Set(["entry_source", "destination_type", "tool_id", "placement", "context_pair", "preset", "plan", "result_type", "item_type", "method", "content_type", "lecture_id", "article_id", "activity_type", "metric_name", "metric_rating", "navigation_type"]);
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (allowedKeys.has(key) && typeof value === "string" && /^[a-z0-9_-]{1,80}$/i.test(value)) safe[key] = value;
    if (["score", "total", "result_count", "return_gap_days"].includes(key) && typeof value === "number" && Number.isFinite(value) && Number.isInteger(value) && value >= 0 && value <= 10000) safe[key] = value;
    if (["metric_value", "value"].includes(key) && typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 600000) safe[key] = value;
    if (key === "passed" && typeof value === "boolean") safe[key] = value;
  }
  if (typeof safe.return_gap_days === "number" && (safe.return_gap_days < 1 || safe.return_gap_days > 7)) delete safe.return_gap_days;
  return safe;
}

const EXTRA_POINT_PATHS = new Set<string>(PUBLIC_EXTRA_POINT_PATHS);
const READING_LECTURE_PATHS = new Set<string>(PUBLIC_READING_LECTURE_PATHS);
const PUBLIC_PAGES = new Set([
  "/", "/about", "/contact", "/editorial-policy", "/clinical", "/diagnosis", "/articles",
  "/cases", "/curriculum", "/kikei", "/glossary", "/learn/review", "/pricing", "/tsubo",
  "/tsubo/practice", "/tsubo/compare", "/tsubo/basics/bone-cun", "/practice/haiketsu",
  "/library", "/learn", "/tokushoho", "/simulator", "/simulator/compare",
  "/terms", "/safety", "/symptoms", "/privacy", "/updates", "/search",
  "/checkout/complete",
  ...PUBLIC_SYMPTOM_PATHS, ...PUBLIC_CLINICAL_GUIDE_PATHS, ...PUBLIC_RESEARCH_PATHS,
  ...READING_LECTURE_PATHS,
  ...EXTRA_POINT_PATHS,
]);
const PUBLIC_DETAIL = /^\/(?:articles|cases|curriculum|kikei|tsubo)\/[a-z0-9-]{1,80}$/i;

/** Unknown, private and user-created routes are excluded, including URL suffixes. */
export function publicAnalyticsPath(value: string): string | null {
  const pathname = value.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  return PUBLIC_PAGES.has(pathname) || PUBLIC_DETAIL.test(pathname) ? pathname : null;
}

export const ANALYTICS_OPT_OUT = "haritaro:ga4:off";

export function analyticsExcluded(): boolean {
  if (typeof navigator !== "undefined" && navigator.webdriver) return true;
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(ANALYTICS_OPT_OUT) === "1"; }
  catch { return false; }
}

/** GA's own site-search measurement can inspect page URLs. Keep result documents out. */
export function analyticsDocumentPath(pathname: string, hasQuery: boolean): string | null {
  if (analyticsExcluded()) return null;
  const path = publicAnalyticsPath(pathname);
  return hasQuery && (path === "/search" || path === "/tsubo" || path === "/tsubo/pairs" || (path && EXTRA_POINT_PATHS.has(path))) ? null : path;
}

let disabledForRoute = false;
export function setAnalyticsDisabled(disabled: boolean): void {
  if (typeof window === "undefined") return;
  const measurementId = process.env.NEXT_PUBLIC_GA_ID;
  if (!measurementId) return;
  const flags = window as unknown as Record<string, unknown>;
  const key = `ga-disable-${measurementId}`;
  // Never clear an opt-out set independently of our route guard.
  if (!disabledForRoute && flags[key] === true) return;
  flags[key] = disabled || analyticsExcluded();
  disabledForRoute = Boolean(flags[key]);
}

const ACUPOINT_DETAIL_PATH = /^\/tsubo\/[a-z]{2}\d{1,2}$/;
const NAVIGATION_ACTIONS: Readonly<Partial<Record<string, {
  event: AnalyticsEventName;
  placement: string;
  allowedOn: (path: string) => boolean;
}>>> = {
  home_solo: { event: "campaign_open", placement: "home_solo", allowedOn: path => path === "/" },
  home_atlas: { event: "home_series_open", placement: "atlas", allowedOn: path => path === "/" },
  home_reading: { event: "home_series_open", placement: "reading", allowedOn: path => path === "/" },
  home_clinical: { event: "home_series_open", placement: "clinical", allowedOn: path => path === "/" },
  platform_search: { event: "search_submit", placement: "platform_search", allowedOn: path => path === "/" || path === "/search" },
  atlas_compare: { event: "atlas_compare_open", placement: "atlas_location", allowedOn: path => ACUPOINT_DETAIL_PATH.test(path) },
  atlas_lesson: { event: "atlas_lesson_open", placement: "atlas_reading", allowedOn: path => ACUPOINT_DETAIL_PATH.test(path) },
  atlas_archive: { event: "atlas_archive_open", placement: "atlas_research", allowedOn: path => ACUPOINT_DETAIL_PATH.test(path) },
  compare_case: { event: "compare_case_open", placement: "compare_result", allowedOn: path => path === "/tsubo/compare" },
  compare_atlas: { event: "compare_atlas_open", placement: "point_detail", allowedOn: path => path === "/tsubo/compare" },
  topic_source: { event: "research_source_open", placement: "research_article", allowedOn: path => path.startsWith("/learn/acupuncture/research/") },
  atlas_source: { event: "research_source_open", placement: "atlas", allowedOn: path => ACUPOINT_DETAIL_PATH.test(path) },
  gorou_examples: { event: "gorou_examples_open", placement: "rest_examples", allowedOn: path => path === "/diagnosis" },
};

/** Use only the fixed action identifier without reading link destinations, labels or form values. */
export function trackPublicNavigationAction(action: string | null | undefined): void {
  if (typeof window === "undefined" || !action || !Object.hasOwn(NAVIGATION_ACTIONS, action)) return;
  const entry = NAVIGATION_ACTIONS[action];
  const path = analyticsDocumentPath(window.location.pathname, Boolean(window.location.search));
  if (entry?.event === "search_submit" && !canMeasureSearch()) return;
  if (entry && path && entry.allowedOn(path)) trackEvent(entry.event, { placement: entry.placement });
}

const directoryGroups = {
  region: new Set(BODY_REGIONS.map(region => region.id)),
  meridian: new Set(MERIDIANS.map(meridian => meridian.id)),
};

/** Fixed atlas catalogue IDs only. The query-bearing dictionary is outside analytics. */
export function trackAtlasIndexAction(index: string | undefined, group: string | undefined, code?: string): void {
  if (typeof window === "undefined" || window.location.pathname !== "/tsubo" || window.location.search) return;
  if ((index !== "region" && index !== "meridian") || !group || !directoryGroups[index].has(group)) return;
  if (code !== undefined && !Object.hasOwn(whoAtlasPages, code)) return;
  emit({
    name: `atlas_${index}_${code ? "point" : "index"}_open`,
    pathname: "/tsubo",
    params: { index_group: group, ...(code && { point_code: code }) },
    excludeReferrer: true,
  });
}

export type AtlasDisclosureAnalytics =
  | { kind: "individual" | "regional" }
  | { kind: "research"; studyIds: readonly string[] };

/** Use only published point paths and study identifiers supplied by the atlas. */
export function trackAtlasDisclosure(analytics: AtlasDisclosureAnalytics, targetId?: string): void {
  if (typeof window === "undefined" || window.location.search) return;
  const pathname = publicAnalyticsPath(window.location.pathname);
  if (!pathname?.startsWith("/tsubo/")) return;
  const code = pathname.slice("/tsubo/".length);
  if (!Object.hasOwn(whoAtlasPages, code) && !EXTRA_POINT_PATHS.has(pathname)) return;

  const kind = analytics.kind;
  const studyId = kind === "research" && targetId && /^[a-z0-9-]{1,80}$/.test(targetId) && analytics.studyIds.includes(targetId)
    ? targetId : undefined;
  const contentType = kind === "research" ? (studyId ? "atlas_research_topic" : "atlas_research_list") : `atlas_anatomy_${kind}`;
  emit({
    name: kind === "research" ? "atlas_research_open" : "atlas_anatomy_open",
    pathname,
    params: { content_type: contentType, ...(studyId ? { content_id: studyId } : {}) },
    excludeReferrer: true,
  });
}

/** External referrers retain the origin only; private same-site paths are removed. */
export function analyticsReferrer(value: string, origin: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol)) return "";
    if (url.origin !== origin) return url.origin;
    const pathname = publicAnalyticsPath(url.pathname);
    return pathname ? origin + pathname : "";
  } catch { return ""; }
}

type CommerceItem = { item_id: string; item_name: string; price: number; quantity: number };
type SafeEvent = { name: AnalyticsEventName; params: Record<string, string | number | boolean | CommerceItem[]>; pathname: string; excludeReferrer?: boolean; onEmit?: () => void; onDrop?: () => void; onComplete?: () => void };
const pending: SafeEvent[] = [];
const MAX_PENDING = 40;

// Query-bearing documents never load or call GA. Keep only fixed action codes
// in this tab and report them on the next eligible public page, if there is one.
const SEARCH_QUEUE = "haritaro:analytics:search:v1";
const RESULT_TYPES = new Set(["article", "acupoint", "lecture", "case", "tool", "glossary", "classic", "paper", "symptom"]);
const COUNT_GROUPS = new Set(["zero", "one", "two_to_ten", "over_ten"]);
type SearchPlacement = "global_search" | "platform_search";

function canMeasureSearch() {
  if (analyticsExcluded()) return false;
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || id === "G-XXXXXXXXXX") return false;
  if (typeof navigator !== "undefined" && ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || navigator.doNotTrack === "1")) return false;
  return disabledForRoute || (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] !== true;
}

function searchEvents(placement: SearchPlacement, action: string, pathname: string): SafeEvent[] {
  const event = (name: AnalyticsEventName, fields: Record<string, string> = {}): SafeEvent =>
    ({ name, params: { placement, ...fields }, pathname, excludeReferrer: true });
  if (placement !== "platform_search" && placement !== "global_search") return [];
  if (action === "submit") return [event("search_submit")];
  if (RESULT_TYPES.has(action)) return [event("search_result_click", { result_type: action })];
  if (!COUNT_GROUPS.has(action)) return [];
  const events = [event("search_results_view", { content_type: action })];
  if (action === "zero") events.push(event("search_zero_results"));
  return events;
}

function readSearchQueue(): [SearchPlacement, string][] {
  const stored: unknown = JSON.parse(window.sessionStorage.getItem(SEARCH_QUEUE) || "[]");
  return Array.isArray(stored) ? stored.slice(-MAX_PENDING).filter(pair =>
    Array.isArray(pair) && pair.length === 2 && searchEvents(pair[0], pair[1], "/search").length > 0) : [];
}

export function trackSearchAction(placement: SearchPlacement, value: number | string): void {
  if (typeof window === "undefined" || !canMeasureSearch()) return;
  if (typeof value === "number" && (!Number.isSafeInteger(value) || value < 0)) return;
  const action = typeof value === "string" ? value
    : value === 0 ? "zero" : value === 1 ? "one" : value <= 10 ? "two_to_ten" : "over_ten";
  const { pathname, search } = window.location;
  if (pathname === "/search" && search) {
    if (!searchEvents(placement, action, "/search").length) return;
    try {
      const queue = readSearchQueue();
      queue.push([placement, action]);
      window.sessionStorage.setItem(SEARCH_QUEUE, JSON.stringify(queue.slice(-MAX_PENDING)));
    } catch { /* Skip measurement when storage is unavailable. */ }
    return;
  }
  const safePath = analyticsDocumentPath(pathname, Boolean(search));
  if (safePath && placement === "global_search") searchEvents(placement, action, safePath).forEach(emit);
}

function emit(event: SafeEvent): void {
  if (analyticsExcluded()) { event.onDrop?.(); return; }
  // Privacy preferences may have changed while the tag was loading.
  if (event.name.startsWith("search_") && !canMeasureSearch()) return;
  if (!window.gtag) {
    if (pending.length === MAX_PENDING) pending.shift()?.onDrop?.();
    pending.push(event);
    return;
  }
  try {
    const measurementId = process.env.NEXT_PUBLIC_GA_ID;
    window.gtag("event", event.name, {
      ...event.params,
      ...((measurementId && /^G-[A-Z0-9]+$/.test(measurementId) && measurementId !== 'G-XXXXXXXXXX') ? { send_to: measurementId } : {}),
      page_location: window.location.origin + event.pathname,
      page_path: event.pathname,
      page_referrer: event.excludeReferrer ? "" : analyticsReferrer(document.referrer, window.location.origin),
      ...(event.onComplete ? { event_callback: event.onComplete, event_timeout: 800 } : {}),
    });
    event.onEmit?.();
  } catch { /* Measurements must not interrupt learning. */ }
}

type BillingPlan = 'monthly' | 'yearly';
export interface PurchaseReceipt { transactionId: string; plan: BillingPlan; value: number; currency: 'JPY' }
export function isPurchaseReceipt(value: unknown): value is PurchaseReceipt {
  if (!value || typeof value !== 'object') return false;
  const receipt = value as Partial<PurchaseReceipt>;
  return typeof receipt.transactionId === 'string' && /^ht_[a-f0-9]{64}$/.test(receipt.transactionId)
    && (receipt.plan === 'monthly' || receipt.plan === 'yearly') && receipt.currency === 'JPY'
    && typeof receipt.value === 'number' && Number.isInteger(receipt.value) && receipt.value >= 0 && receipt.value <= 1000000;
}
function subscriptionItem(plan: BillingPlan, price: number): CommerceItem {
  return { item_id: 'haritaro_premium_' + plan, item_name: 'Haritaro Premium ' + plan, price, quantity: 1 };
}
type LoginStep = 'upgrade_click' | 'checkout_login_required';
type RelayMessage = { type: 'haritaro:subscription-step:v1'; id: number; name: LoginStep; plan: BillingPlan };
let loginRelay: HTMLIFrameElement | undefined;
let relayReady = false;
let nextRelayId = 0;
const relayQueue: RelayMessage[] = [];
const relayCallbacks = new Map<number, () => void>();

function relayLoginStep(name: LoginStep, plan: BillingPlan): Promise<void> {
  return new Promise(resolve => {
    const id = ++nextRelayId;
    const timer = setTimeout(() => { relayCallbacks.delete(id); resolve(); }, 1200);
    relayCallbacks.set(id, () => { clearTimeout(timer); relayCallbacks.delete(id); resolve(); });
    try {
      if (!loginRelay) {
        const frame = document.createElement('iframe');
        frame.hidden = true;
        frame.title = 'Anonymous subscription analytics';
        frame.setAttribute('aria-hidden', 'true');
        frame.tabIndex = -1;
        frame.referrerPolicy = 'no-referrer';
        frame.src = '/api/analytics/subscription-frame';
        loginRelay = frame;
        window.addEventListener('message', event => {
          if (event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
          if (event.data?.type === 'haritaro:subscription-ready:v1') {
            relayReady = true;
            relayQueue.splice(0).forEach(message => frame.contentWindow?.postMessage(message, window.location.origin));
          } else if (event.data?.type === 'haritaro:subscription-ack:v1' && Number.isInteger(event.data.id)) {
            relayCallbacks.get(event.data.id)?.();
          }
        });
        document.body.appendChild(frame);
      }
      const message: RelayMessage = { type: 'haritaro:subscription-step:v1', id, name, plan };
      if (relayReady) loginRelay.contentWindow?.postMessage(message, window.location.origin);
      else { if (relayQueue.length === MAX_PENDING) relayQueue.shift(); relayQueue.push(message); }
    } catch { relayCallbacks.get(id)?.(); }
  });
}
export function trackSubscriptionStep(name: 'upgrade_click' | 'checkout_login_required' | 'begin_checkout' | 'checkout_error', plan: BillingPlan, failure?: 'request_failed' | 'network_error'): Promise<void> {
  if (analyticsExcluded()) return Promise.resolve();
  if (typeof window === 'undefined' || publicAnalyticsPath(window.location.pathname) !== '/pricing' || !['monthly', 'yearly'].includes(plan)) return Promise.resolve();
  // The relay's fixed URL and document survive login's private-route opt-out.
  // Its schema accepts only two public action names and the selected plan.
  if (name === 'upgrade_click' || name === 'checkout_login_required') return relayLoginStep(name, plan);
  const amount = SUBSCRIPTION_CONFIG.pricing[plan].amount;
  return new Promise(resolve => {
    // Give navigation events a bounded chance to leave the page. Blocked analytics
    // must never prevent login or payment, and callbacks cannot initiate navigation.
    const timer = setTimeout(resolve, 1200);
    const done = () => { clearTimeout(timer); resolve(); };
    emit({ name, pathname: '/pricing', onComplete: done, onDrop: done, params: { plan, placement: 'pricing',
      ...(name === 'begin_checkout' ? { currency: 'JPY', value: amount, items: [subscriptionItem(plan, amount)] } : {}),
      ...(name === 'checkout_error' && failure ? { method: failure } : {}),
    } });
  });
}
const queuedPurchases = new Set<string>();
const emittedPurchases = new Set<string>();
const PURCHASE_KEY = 'haritaro:analytics:purchase-receipts:v1';
export function trackSubscriptionPurchase(receipt: unknown): boolean {
  if (typeof window === 'undefined' || publicAnalyticsPath(window.location.pathname) !== '/checkout/complete' || !isPurchaseReceipt(receipt)) return false;
  let stored: string[] = [];
  try { const value = JSON.parse(window.sessionStorage.getItem(PURCHASE_KEY) || '[]'); if (Array.isArray(value)) stored = value.filter(id => typeof id === 'string' && /^ht_[a-f0-9]{64}$/.test(id)); } catch { /* In-memory deduplication remains available. */ }
  if (queuedPurchases.has(receipt.transactionId) || emittedPurchases.has(receipt.transactionId) || stored.includes(receipt.transactionId)) return false;
  queuedPurchases.add(receipt.transactionId);
  emit({ name: 'purchase', pathname: '/checkout/complete', params: {
    transaction_id: receipt.transactionId, plan: receipt.plan, currency: receipt.currency, value: receipt.value,
    items: [subscriptionItem(receipt.plan, receipt.value)],
  }, onDrop: () => queuedPurchases.delete(receipt.transactionId), onEmit: () => {
    queuedPurchases.delete(receipt.transactionId); emittedPurchases.add(receipt.transactionId);
    try { window.sessionStorage.setItem(PURCHASE_KEY, JSON.stringify([...new Set([...stored, receipt.transactionId])].slice(-20))); } catch { /* Measurement must not block membership. */ }
  } });
  return true;
}

export function flushAnalyticsEvents(): void {
  if (typeof window === "undefined" || !window.gtag || !analyticsDocumentPath(window.location.pathname, Boolean(window.location.search))) return;
  pending.splice(0).forEach(emit);
  try {
    const queue = readSearchQueue();
    window.sessionStorage.removeItem(SEARCH_QUEUE);
    if (canMeasureSearch()) queue.forEach(([placement, action]) => searchEvents(placement, action, "/search").forEach(emit));
  } catch { /* Private browsing or corrupt storage must never interrupt navigation. */ }
}

function studyDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Calendar-day difference avoids daylight-saving and local clock-hour effects. */
export function learningReturnGap(previous: string | null, today: string): number | null {
  if (!previous || !/^\d{4}-\d{2}-\d{2}$/.test(previous) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const prior = Date.parse(previous + "T00:00:00Z");
  const current = Date.parse(today + "T00:00:00Z");
  if (!Number.isFinite(prior) || !Number.isFinite(current) || new Date(prior).toISOString().slice(0, 10) !== previous || new Date(current).toISOString().slice(0, 10) !== today) return null;
  const gap = Math.round((current - prior) / 86400000);
  return gap >= 1 && gap <= 7 ? gap : null;
}

const LEARNING_DAY_KEY = "haritaro:analytics:learning-day:v1";
let lastLearningDay: string | null = null;
function recordLearningActivity(activity: string, pathname: string): void {
  const today = studyDay();
  if (lastLearningDay === today) return;
  let previous = lastLearningDay;
  try { previous = window.localStorage.getItem(LEARNING_DAY_KEY) || previous; } catch { /* In-memory fallback. */ }
  if (previous === today) return;
  lastLearningDay = today;
  try { window.localStorage.setItem(LEARNING_DAY_KEY, today); } catch { /* Learning still works without storage. */ }
  emit({ name: "learning_activity", params: { activity_type: activity }, pathname });
  const gap = learningReturnGap(previous, today);
  if (gap !== null) emit({ name: "learning_return_7d", params: { activity_type: activity, return_gap_days: gap }, pathname });
}

const LEARNING_ACTIONS = new Set<AnalyticsEventName>([
  "tsubo_practice_start", "tsubo_practice_resume", "tsubo_practice_complete",
  "quiz_start", "quiz_answer", "quiz_complete", "review_start", "review_complete", "case_training_start",
  "case_stage_complete", "case_training_complete", "case_study_start", "case_study_complete", "atlas_location_check_start",
]);
export function trackLearningPageView(pathname: string): void {
  const path = publicAnalyticsPath(pathname);
  if (!path) return;
  if (READING_LECTURE_PATHS.has(path) || /^\/curriculum\/lecture-[a-z0-9-]+$/i.test(path)) {
    trackEvent("lecture_view", { lecture_id: path.split("/").at(-1)! });
  }
  if (/^\/articles\/[a-z0-9-]+$/i.test(path)) trackEvent("article_view", { article_id: path.split("/").at(-1)! });
}

export interface SafeWebVital { name: string; value: number; rating: string; navigationType: string }

/** Values come from the official web-vitals implementation included in Next.js. */
export function trackWebVital(metric: SafeWebVital, landingPath: string): void {
  if (typeof window === "undefined" || !analyticsDocumentPath(window.location.pathname, Boolean(window.location.search))) return;
  const pathname = publicAnalyticsPath(landingPath);
  const name = metric.name.toLowerCase();
  const rating = metric.rating.replace(/-/g, "_");
  if (!pathname || !["lcp", "inp", "cls"].includes(name) || !["good", "needs_improvement", "poor"].includes(rating) || !Number.isFinite(metric.value) || metric.value < 0 || metric.value > 600000) return;
  emit({
    name: `web_vital_${name}_${rating}` as AnalyticsEventName,
    pathname,
    params: sanitizeAnalyticsParams({
      metric_name: metric.name, metric_rating: rating, metric_value: metric.value,
      value: Math.round(name === "cls" ? metric.value * 1000 : metric.value),
      navigation_type: metric.navigationType.replace(/-/g, "_"),
    }),
  });
}
