/* eslint-disable @typescript-eslint/no-require-imports -- Test the real shared menu event and focus handlers offline. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const { createDataLoader } = require('./data-loader.cjs');
const root = path.resolve(__dirname, '..');
const load = createDataLoader({});
const nav = load('src/config/navigationItems');
const menu = load('src/utils/siteMenu');
const { ATLAS_RETURN_STORAGE_KEY } = load('src/utils/atlasReturnPosition');
const events = new Map(), documentEvents = new Map(), instances = new Map(), frames = new Map();
const savedPositions = new Map(), navigations = [];
let activeHooks, dirty = false, nextFrame = 1, desktop = false, pathname = '/clinical';
const pendingEffects = [];
const add = (map, name, callback) => { if (!map.has(name)) map.set(name, new Set()); map.get(name).add(callback); };
const remove = (map, name, callback) => map.get(name)?.delete(callback);
function emit(map, event) { for (const callback of [...(map.get(event.type) || [])]) callback(event); }
class BrowserEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
class Element {
  constructor() { this.children = []; this.isConnected = true; this.props = {}; this.parent = null; }
  contains(target) { return target === this || this.children.some(child => child.contains(target)); }
  getClientRects() {
    const hidden = element => {
      const className = element.props.className || '';
      return className.includes('header-desktop') && !desktop || className.includes('header-compact') && desktop || Boolean(element.parent && hidden(element.parent));
    };
    return this.isConnected && !hidden(this) ? [1] : [];
  }
  getBoundingClientRect() { return { height: 60 }; }
  focus() { document.activeElement = this; }
  querySelector() { return flatten(this).find(child => ['button', 'a', 'summary'].includes(child.type)) ?? null; }
}
function flatten(element) { return element.children.flatMap(child => [child, ...flatten(child)]); }
const document = {
  activeElement: null,
  body: new Element(),
  documentElement: { dataset: {}, style: { setProperty() {} } },
  getElementById(id) { return [...instances.values()].find(element => element.isConnected && element.props.id === id) ?? null; },
  querySelector() { return null; },
  addEventListener(name, callback) { add(documentEvents, name, callback); },
  removeEventListener(name, callback) { remove(documentEvents, name, callback); },
};
const window = {
  location: { get pathname() { return pathname; }, search: '', hash: '' },
  scrollY: 0,
  scrollTo({ top }) { this.scrollY = top; },
  sessionStorage: { getItem: key => savedPositions.get(key) ?? null, setItem: (key, value) => savedPositions.set(key, value) },
  addEventListener(name, callback) { add(events, name, callback); },
  removeEventListener(name, callback) { remove(events, name, callback); },
  dispatchEvent(event) { emit(events, event); return true; },
  matchMedia() { return { matches: desktop, addEventListener() {}, removeEventListener() {} }; },
};
const hooks = {
  ...React,
  useState(initial) {
    const owner = activeHooks, index = owner.cursor++;
    if (!(index in owner.state)) owner.state[index] = typeof initial === 'function' ? initial() : initial;
    return [owner.state[index], value => { const next = typeof value === 'function' ? value(owner.state[index]) : value; if (!Object.is(next, owner.state[index])) { owner.state[index] = next; dirty = true; } }];
  },
  useRef(initial) { const owner = activeHooks, index = owner.cursor++; if (!(index in owner.state)) owner.state[index] = { current: initial }; return owner.state[index]; },
  useId() { const index = activeHooks.cursor++; return 'header-' + index; },
  useCallback(callback, deps) { const owner = activeHooks, index = owner.cursor++; const previous = owner.state[index]; if (!previous || deps.some((dep, i) => !Object.is(dep, previous.deps[i]))) owner.state[index] = { deps, callback }; return owner.state[index].callback; },
  useEffect(effect, deps) {
    const owner = activeHooks, index = owner.cursor++, previous = owner.state[index];
    if (!previous || !deps || deps.some((dep, i) => !Object.is(dep, previous.deps?.[i]))) {
      owner.state[index] = { deps, cleanup: previous?.cleanup };
      pendingEffects.push(() => { owner.state[index].cleanup?.(); owner.state[index].cleanup = effect(); });
    }
  },
};
const Link = () => null, Customize = () => null, SearchModal = () => null;
let installRequested = 0;
add(events, 'haritaro:install-app', () => installRequested++);
function component(relative, name = 'default') {
  const filename = path.join(root, relative), exports = {};
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, {
    exports, window, document, URLSearchParams, Element, HTMLElement: Element, Node: Element, Event: BrowserEvent, CustomEvent: BrowserEvent,
    requestAnimationFrame(callback) { const id = nextFrame++; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    ResizeObserver: class { observe() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} },
    setTimeout() { return 1; }, clearTimeout() {},
    require: id => {
      if (id === 'react') return hooks;
      if (id === 'next/link') return { __esModule: true, default: Link };
      if (id === 'next/dynamic') return { __esModule: true, default: () => SearchModal };
      if (id === 'next/navigation') return { usePathname: () => pathname, useSearchParams: () => new URLSearchParams(window.location.search), useRouter: () => ({ push: (href, { scroll }) => navigations.push([href, scroll]) }) };
      if (id === '@/config/navigationItems') return nav;
      if (id === '@/config/acupunctureLearning') return load('src/config/acupunctureLearning');
      if (id === '@/config/series') return load('src/config/series');
      if (id === '@/utils/siteMenu') return menu;
      if (id === '@/utils/globalSearchHistory') return load('src/utils/globalSearchHistory');
      if (id === '@/utils/atlasReturnPosition') return load('src/utils/atlasReturnPosition');
      if (id === '@/utils/atlasDictionaryPosition') return load('src/utils/atlasDictionaryPosition');
      if (id === '@/utils/analytics') return { setAnalyticsDisabled() {} };
      if (id === '@/hooks/useAtlasReturn') return { useAtlasReturn: component('src/hooks/useAtlasReturn.ts', 'useAtlasReturn') };
      if (id === '@/hooks/useViewportLayout') return { useViewportLayout() {} };
      if (id === './NavCustomizeModal') return { __esModule: true, default: Customize };
      if (id.startsWith('./') || id === '@/components/brand/BrandLogo') return { __esModule: true, default: () => null };
      return require(id);
    },
  }, { filename });
  return exports[name];
}
const Header = component('src/components/Header.tsx');
const BottomBoundary = component('src/components/navigation/MobileBottomNav.tsx');
const Bottom = BottomBoundary().props.children.type;
const owners = [{ name: 'header', component: Header, state: [], cursor: 0 }, { name: 'bottom', component: Bottom, state: [], cursor: 0 }];
function nodes(node, result = []) {
  if (Array.isArray(node)) node.forEach(child => nodes(child, result));
  else if (node && typeof node === 'object') { result.push(node); nodes(node.props?.children, result); }
  return result;
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join('');
  return node && typeof node === 'object' ? text(node.props?.children) : node == null || typeof node === 'boolean' ? '' : String(node);
}
function mount(node, prefix, parent = null) {
  if (Array.isArray(node)) { node.forEach((child, i) => mount(child, prefix + '-' + i, parent)); return; }
  if (!node || typeof node !== 'object') return;
  if (typeof node.type !== 'string' && node.type !== Link) { mount(node.props?.children, prefix + '-f', parent); return; }
  let element = instances.get(prefix);
  if (!element) { element = new Element(); instances.set(prefix, element); }
  element.props = node.props; element.type = node.type === Link ? 'a' : node.type; element.parent = parent; element.isConnected = true; element.children = [];
  if (parent) parent.children.push(element);
  if (typeof node.props.ref === 'function') node.props.ref(element);
  else if (node.props.ref) node.props.ref.current = element;
  mount(node.props.children, prefix + '-c', element);
}
function render() {
  for (let pass = 0; pass < 10; pass++) {
    dirty = false;
    for (const element of instances.values()) element.isConnected = false;
    for (const owner of owners) { activeHooks = owner; owner.cursor = 0; owner.tree = owner.component(); mount(owner.tree, owner.name); }
    while (pendingEffects.length) pendingEffects.shift()();
    if (!dirty) return;
  }
  throw Error('Unexpected render loop');
}
function flushFrames() { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback()); render(); }
function byId(id) { return nodes(owners[0].tree).concat(nodes(owners[1].tree)).find(node => node.props?.id === id); }
function button(label) { const found = nodes(owners[0].tree).filter(node => node.type === 'button' && (node.props['aria-label'] === label || text(node) === label)).at(-1); assert(found, 'Available button ' + label); return found; }
function topTrigger() { return nodes(owners[0].tree).find(node => node.type === 'button' && node.props['aria-controls'] === menu.SITE_MENU_ID); }
function clickBottom() { document.getElementById('mobile-more-trigger').focus(); byId('mobile-more-trigger').props.onClick(); render(); flushFrames(); }
function openFromTop() { const top = topTrigger(); top.props.ref.current.focus(); top.props.onClick({ currentTarget: top.props.ref.current }); render(); flushFrames(); }
render();
assert.equal(document.documentElement.dataset.navigationLayout, "compact", "Bottom shortcuts follow the visible compact header, including tablet widths");
assert.equal(topTrigger().props['aria-controls'], byId('mobile-more-trigger').props['aria-controls'], 'Both controls reference the same panel');
assert.equal(byId(menu.SITE_MENU_ID), undefined);
clickBottom();
assert(byId(menu.SITE_MENU_ID), 'The bottom control opens the Header panel');
assert.equal(topTrigger().props['aria-expanded'], true);
assert.equal(byId('mobile-more-trigger').props['aria-expanded'], true);
assert.equal(nodes(owners[0].tree).filter(node => node.props?.id === menu.SITE_MENU_ID).length, 1, 'Only one site menu is rendered');
function expandedLinks(node, result = []) {
  if (Array.isArray(node)) node.forEach(child => expandedLinks(child, result));
  else if (node && typeof node === 'object') {
    if (['HeaderLinks', 'ClinicalMenu'].includes(node.type?.name)) expandedLinks(node.type(node.props), result);
    else { if (node.type === Link) result.push(node); expandedLinks(node.props?.children, result); }
  }
  return result;
}
const menuDestinations = expandedLinks(byId(menu.SITE_MENU_ID)).map(node => node.props.href);
assert.equal(menuDestinations.filter(href => href === '/symptoms').length, 1, 'The symptom guide has one entry in the compact menu');
assert(nodes(byId(menu.SITE_MENU_ID)).some(node => node.type === Link && node.props.href === '/symptoms'), 'The symptom guide opens without expanding another menu group');
for (const href of ['/glossary', '/tsubo/practice', '/kikei', '/diagnosis', '/diagnosis?tab=gorou', '/symptoms', '/safety']) assert(menuDestinations.includes(href), 'Existing secondary destination remains discoverable: ' + href);
assert(!menuDestinations.includes('/diagnosis?tab=clinical'), 'The hidden interview stays out of the public menu');
assert(!menuDestinations.includes('/simulator/compare') && !menuDestinations.includes('/simulator#comparison-examples'), 'Fixed comparison examples have no competing standalone menu entry');
const compactNodes = nodes(byId(menu.SITE_MENU_ID));
assert(compactNodes.some(node => node.type === 'h3' && text(node) === '調べる'));
assert.deepEqual(compactNodes.filter(node => node.type === 'summary').slice(0, 2).map(node => text(node).replace('（現在のカテゴリ）', '')), ['学ぶ', '練習する']);
const clinicalMenuNode = nodes(byId(menu.SITE_MENU_ID)).find(node => node.type?.name === 'ClinicalMenu');
assert(clinicalMenuNode);
const clinicalTree = clinicalMenuNode.type(clinicalMenuNode.props);
const primary = nodes(clinicalTree).filter(node => node.type?.name === 'HeaderLinks')[0];
assert.equal(JSON.stringify(primary.props.links.map(item => item.label)), '["臨床シミュレーション（ゲーム）","臨床演習ガイド","ツボを比べる"]');
assert.equal(JSON.stringify(primary.props.links.map(item => item.href)), '["/clinical/simulation","/clinical#chief-complaints","/tsubo/compare"]');
assert(!menuDestinations.some(href => ['/clinical/workspace', '/notes', '/pricing', '/auth/login'].some(path => href.startsWith(path))), 'Paused and retired features stay out of the menu');
const primaryRows = nodes(primary.type(primary.props)).filter(node => node.type === Link);
assert.equal(primaryRows.length, 3);
assert(primaryRows.every(node => node.props.className.includes('clinical-menu-row')));
assert(!nodes(primary.type(primary.props)).some(node => node.props?.className === 'site-nav-link-icon'), 'The clinical menu does not repeat decorative icon tiles');
assert(primaryRows.every(node => !text(node).includes(nav.ALL_NAV_ITEMS[primary.props.links.find(item => item.href === node.props.href).id].description)), 'Rows remain concise without repeated explanations');
const practice = nodes(clinicalTree).find(node => node.type === 'details');
assert.equal(practice.props.open, undefined, 'Practice stays collapsed until requested');
assert.equal(text(nodes(practice).find(node => node.type === 'summary')), '弁証・配穴・症例');
const practiceLinks = nodes(practice).find(node => node.type?.name === 'HeaderLinks');
assert.equal(JSON.stringify(practiceLinks.props.links.map(item => item.href)), '["/simulator","/practice/haiketsu","/cases"]');
assert.equal(nav.ALL_NAV_ITEMS.simulator_compare.href, '/simulator#comparison-examples', 'Existing custom comparison shortcuts still lead to their section');
pathname = '/diagnosis'; window.location.search = '?tab=gorou'; render();
const queryActive = expandedLinks(byId(menu.SITE_MENU_ID)).filter(node => node.props['aria-current'] === 'page').map(node => node.props.href);
assert(queryActive.includes('/diagnosis?tab=gorou'));
assert(!queryActive.includes('/diagnosis'), 'The shared panel distinguishes query-only diagnosis modes');
pathname = '/diagnosis'; window.location.search = '?tab=clinical'; render();
const clinicalQueryActive = expandedLinks(byId(menu.SITE_MENU_ID)).filter(node => node.props['aria-current'] === 'page').map(node => node.props.href);
assert(clinicalQueryActive.includes('/diagnosis'));
assert(!clinicalQueryActive.includes('/diagnosis?tab=clinical') && !clinicalQueryActive.includes('/diagnosis?tab=gorou'), 'An old interview query selects only the public self-check');
pathname = '/clinical'; window.location.search = ''; render();
let prevented = false;
emit(documentEvents, { type: 'keydown', key: 'Escape', preventDefault() { prevented = true; } }); render();
assert(prevented);
assert.equal(byId(menu.SITE_MENU_ID), undefined);
assert.equal(document.activeElement.props.id, 'mobile-more-trigger', 'Escape returns to the initiating lower control');
openFromTop();
button('メニューを閉じる').props.onClick(); render();
assert.equal(document.activeElement, topTrigger().props.ref.current, 'The menu close action returns to the initiating upper control');
clickBottom();
emit(documentEvents, { type: 'pointerdown', target: document.getElementById('mobile-more-trigger') }); render();
assert(byId(menu.SITE_MENU_ID), 'Pointer down on the lower trigger does not close then reopen the panel');
clickBottom();
assert.equal(byId(menu.SITE_MENU_ID), undefined, 'The lower control toggles the shared panel closed');
clickBottom();
const search = button('サイト内検索');
const searchElement = [...instances.values()].find(element => element.props === search.props); searchElement.focus(); search.props.onClick(); render();
assert.equal(byId(menu.SITE_MENU_ID), undefined);
const modal = nodes(owners[0].tree).find(node => node.type === SearchModal); assert(modal, 'Menu search hands over to the existing search modal');
modal.props.onClose(); render(); flushFrames();
assert.equal(document.activeElement.props.id, 'mobile-more-trigger', 'Closing search restores the persistent initiating control');
clickBottom();
button('下部メニューを編集').props.onClick(); render();
const customize = nodes(owners[1].tree).find(node => node.type === Customize); assert(customize, 'The unified menu keeps the shortcut editor');
assert.equal(customize.props.currentConfig.items.length, 4);
const custom = { ...nav.DEFAULT_NAV_CONFIG, items: ['clinical', 'haiketsu', 'tsubo', 'library'] };
customize.props.onSaved(custom); customize.props.onClose(); render();
assert.deepEqual(nodes(owners[1].tree).filter(node => node.type === Link).map(node => node.props.href), ['/clinical', '/practice/haiketsu', '/tsubo', '/library'], 'Existing four custom slots remain independently editable');
clickBottom();
const settings = nodes(owners[0].tree).filter(node => node.type?.name === 'HeaderSettings').at(-1); settings.props.onOpenInstall(); render();
assert.equal(installRequested, 1);
assert.equal(document.activeElement.props.id, 'mobile-more-trigger', 'Install guidance returns to a persistent control');
clickBottom();
assert(!nodes(owners[0].tree).some(node => node.type === 'button' && /保存一覧/.test(text(node))), 'Retired drawer has no trigger');
emit(documentEvents, { type: 'pointerdown', target: new Element() }); render();
assert.equal(byId(menu.SITE_MENU_ID), undefined, 'An outside pointer closes the disclosure');
clickBottom();
desktop = true; window.dispatchEvent(new BrowserEvent('resize')); flushFrames();
assert.equal(document.documentElement.dataset.navigationLayout, 'wide', 'The header publishes its actual CSS layout on resize');
assert.equal(byId(menu.SITE_MENU_ID), undefined, 'The compact menu closes when its upper control becomes hidden');
assert.equal(byId('mobile-more-trigger').props['aria-expanded'], false);
assert(document.activeElement.getClientRects().length, 'Resize moves focus out of hidden menu contents to a visible desktop control');
assert(document.activeElement.props['aria-controls']?.endsWith('-settings'));
const findButton = button('調べる');
findButton.props.onClick(); render();
const findMenu = nodes(owners[0].tree).find(node => node.props?.id?.endsWith('-dictionary'));
assert(findMenu, 'Desktop uses the same dictionary intent label as mobile');
const findLinks = nodes(findMenu).find(node => node.type?.name === 'HeaderLinks');
assert(findLinks.props.links.some(item => item.href === '/tsubo') && findLinks.props.links.some(item => item.href === '/symptoms'), 'Both primary dictionary destinations remain reachable');
emit(documentEvents, { type: 'keydown', key: 'Escape', preventDefault() {} }); render();
assert(!nodes(owners[0].tree).some(node => node.props?.id?.endsWith('-dictionary')), 'Escape closes the dictionary disclosure');
assert(document.activeElement.props['aria-controls']?.endsWith('-dictionary'));

// Simulate the real browser moving focus to body when a desktop settings
// control disappears at the compact breakpoint.
const desktopControl = document.activeElement;
emit(documentEvents, { type: 'focusin', target: desktopControl });
document.activeElement = document.body;
desktop = false; window.dispatchEvent(new BrowserEvent('resize')); flushFrames();
assert.equal(document.activeElement, topTrigger().props.ref.current, 'Lost desktop navigation focus returns to visible compact menu control');
assert.equal(document.documentElement.dataset.navigationLayout, 'compact', 'Returning to a compact layout restores tablet shortcuts without replacing the saved configuration');
assert.deepEqual(nodes(owners[1].tree).filter(node => node.type === Link).map(node => node.props.href), ['/clinical', '/practice/haiketsu', '/tsubo', '/library']);
openFromTop();
const learningMenu = nodes(owners[0].tree).find(node => node.type?.name === 'HeaderLinks' && node.props.links.some(item => item.href === '/learn'));
assert(learningMenu, 'The learning menu remains discoverable');
assert.equal(learningMenu.props.links.filter(item => item.href === '/learn').length, 1);
assert(!learningMenu.props.links.some(item => item.href === '/learn/courses'), 'Learning home and courses share one menu destination');
// At the rem breakpoint, the header can change layout at the end of the root
// font transition without changing its fixed min-height or firing a resize.
desktop = true;
emit(documentEvents, { type: 'transitionend', target: document.documentElement, propertyName: 'opacity' }); flushFrames();
assert.equal(document.documentElement.dataset.navigationLayout, 'compact', 'Unrelated transitions do not drive navigation layout');
emit(documentEvents, { type: 'transitionend', target: document.documentElement, propertyName: 'font-size' }); flushFrames();
assert.equal(document.documentElement.dataset.navigationLayout, 'wide', 'Completed root font transitions synchronize the actual header layout without a resize');
assert.equal(byId(menu.SITE_MENU_ID), undefined, 'A menu whose compact trigger disappeared closes after the font transition');
desktop = false;
emit(documentEvents, { type: 'transitionend', target: new Element(), propertyName: 'font-size' }); flushFrames();
assert.equal(document.documentElement.dataset.navigationLayout, 'wide', 'Descendant font transitions are ignored');
emit(documentEvents, { type: 'transitionend', target: document.documentElement, propertyName: 'font-size' }); flushFrames();
assert.equal(document.documentElement.dataset.navigationLayout, 'compact', 'Larger-text compact layouts restore their lower-navigation decision after transition');
// Reader focus must not be stolen when a layout changes while reading the page.
const pageInput = new Element();
pageInput.focus();
emit(documentEvents, { type: 'focusin', target: pageInput });
desktop = true; window.dispatchEvent(new BrowserEvent('resize')); flushFrames();
assert.equal(document.activeElement, pageInput, 'Layout changes preserve focus outside navigation');
desktop = false; window.dispatchEvent(new BrowserEvent('resize')); flushFrames();

function tapAtlasShortcut() {
  const atlas = nodes(owners[1].tree).find(node => node.type === Link && node.props.href === '/tsubo');
  let intercepted = false;
  atlas.props.onNavigate({ preventDefault() { intercepted = true; } });
  return intercepted;
}
assert.equal(tapAtlasShortcut(), false, 'A first visit opens the atlas normally');
pathname = '/tsubo/compare';
window.location.search = '?a=li4&b=lr3';
render();
window.scrollY = 510;
emit(events, { type: 'scroll' });
pathname = '/learn';
window.location.search = '';
window.scrollY = 0;
render();
assert.equal(tapAtlasShortcut(), true);
assert.deepEqual(navigations.at(-1), ['/tsubo/compare?a=li4&b=lr3', false]);
assert.equal(JSON.parse(savedPositions.get(ATLAS_RETURN_STORAGE_KEY)).scrollY, 510);
pathname = '/tsubo/compare';
window.location.search = '?a=li4&b=lr3';
render();
flushFrames();
flushFrames();
assert.equal(window.scrollY, 510, 'The atlas shortcut restores the previous scroll position');
assert.equal(tapAtlasShortcut(), false, 'Tapping the active atlas shortcut still opens the main atlas');

const { rememberAtlasDictionaryPosition, takeAtlasDictionaryRestore } = load('src/utils/atlasDictionaryPosition');
window.history = { state: { routerMarker: true }, replaceState(state) { this.state = state; } };
const dictionaryPosition = {
  href: '/tsubo?q=LI4&bodyPart=%E6%89%8B%E3%83%BB%E8%85%95',
  scrollY: 840,
  bodyMapOpen: false,
  filtersOpen: false,
  resultsOpen: true,
};
rememberAtlasDictionaryPosition(window, dictionaryPosition);
assert.equal(window.history.state.routerMarker, true, 'Recording the index position preserves router metadata');
assert.equal(tapAtlasShortcut(), true, 'The shortcut on a comparison page returns to the saved index');
assert.deepEqual(navigations.at(-1), [dictionaryPosition.href, false]);
pathname = '/tsubo';
window.location.search = dictionaryPosition.href.slice('/tsubo'.length);
assert.deepEqual({ ...takeAtlasDictionaryRestore(window, false) }, dictionaryPosition);
assert.equal(takeAtlasDictionaryRestore(window, false), null, 'The requested viewport is restored only once');
assert.deepEqual({ ...takeAtlasDictionaryRestore(window, true) }, dictionaryPosition, 'Back can use its own history entry');

const openIndexGroups = ['atlas-group-region-lower-limb', 'atlas-group-meridian-bladder'];
rememberAtlasDictionaryPosition(window, { ...dictionaryPosition, openIndexGroups, pointLinkId: 'atlas-region-lr11' });
const restoredDirectory = takeAtlasDictionaryRestore(window, true);
assert.deepEqual(Array.from(restoredDirectory.openIndexGroups), openIndexGroups, 'Back restores every open index group');
assert.equal(restoredDirectory.pointLinkId, 'atlas-region-lr11', 'Each history entry keeps the specific activated point link');

for (const owner of owners) for (const slot of owner.state) slot?.cleanup?.();
assert.equal(documentEvents.get('transitionend')?.size || 0, 0, 'Unmount removes the font-transition listener');
console.log('Unified navigation regression passed: clinical home, concise guide and comparison links, collapsed practice, public constitution and Gorou modes, retained custom comparison shortcut, one panel for both controls, focus return, search/install handoff, and preserved four-slot customization.');
