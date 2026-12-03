/** Reveal a linked section before the browser scrolls to an anchor inside lesson supplements. */
export function revealLectureSection(target: HTMLElement): void {
  let ancestor: HTMLElement | null = target;
  while (ancestor) {
    if (ancestor.tagName === 'DETAILS') (ancestor as HTMLDetailsElement).open = true;
    ancestor = ancestor.parentElement;
  }
}

const returnKey = 'haritaroLectureReturn';
type LectureReturn = { source: string; scopeId: string; href: string; index: number; top: number; contentsOpen: boolean };

function matchingLinks(scope: Element, href: string) {
  return [...scope.querySelectorAll<HTMLAnchorElement>('a[href]')].filter(link => link.href === href);
}

/** Keep fragment visits in App Router history and recover the exact link used for a reading detour. */
export function manageLectureReadingNavigation(article: HTMLElement) {
  const pathname = window.location.pathname;
  const contents = article.querySelector<HTMLDetailsElement>('details.reader-contents');
  let frame = 0;

  function revealTarget() {
    const hash = window.location.hash.slice(1);
    const focus = new URLSearchParams(window.location.search).get('focus')?.trim();
    const sections = [...article.querySelectorAll<HTMLElement>('#lecture-content [data-lecture-section]')];
    const target = document.getElementById(hash) ?? (focus || hash.startsWith('curriculum-heading-')
      ? sections.find(section => focus && section.textContent?.includes(focus)) ?? sections[0] : null);
    if (!target) return;
    revealLectureSection(target);
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function restore() {
    if (window.location.pathname !== pathname) return;
    const saved: LectureReturn | undefined = window.history.state?.[returnKey];
    if (saved?.source === window.location.href) {
      const scope = document.getElementById(saved.scopeId) ?? article;
      const link = matchingLinks(scope, saved.href)[saved.index];
      if (link) {
        if (contents) contents.open = saved.contentsOpen;
        revealLectureSection(link);
        link.focus({ preventScroll: true });
        window.scrollBy({ top: link.getBoundingClientRect().top - saved.top, behavior: 'instant' });
        const state = { ...window.history.state };
        delete state[returnKey];
        window.history.replaceState(state, '');
        return;
      }
    }
    revealTarget();
  }

  function scheduleRestore() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(restore); });
  }

  function followLink(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') || link.origin !== window.location.origin) return;
    if (link.pathname === pathname && link.search === window.location.search && link.hash) {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      // Native anchor navigation creates an entry without the router's current route.
      // The integrated History API retains it for Back after a subsequent client navigation.
      if (link.hash !== window.location.hash) window.history.pushState(null, '', link.href);
      event.preventDefault();
      cancelAnimationFrame(frame);
      revealLectureSection(target);
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      target.focus({ preventScroll: true });
      return;
    }
    if (link.href === window.location.href) return;
    const scope = link.closest<HTMLElement>('section[id]') ?? article;
    const saved: LectureReturn = { source: window.location.href, scopeId: scope.id, href: link.href,
      index: matchingLinks(scope, link.href).indexOf(link), top: link.getBoundingClientRect().top, contentsOpen: contents?.open ?? false };
    window.history.replaceState({ ...window.history.state, [returnKey]: saved }, '');
  }

  article.addEventListener('click', followLink, true);
  window.addEventListener('hashchange', scheduleRestore);
  scheduleRestore();
  return () => {
    cancelAnimationFrame(frame);
    article.removeEventListener('click', followLink, true);
    window.removeEventListener('hashchange', scheduleRestore);
  };
}
