import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { cleanPath, isPage, titleFor } from '../data/pages';

// Small client-side router. Pages also exist as real files (scripts/site-pages.ts),
// so every address works on a fresh load; this makes moving between them seamless.
// Where the browser supports view transitions, the clicked project cover grows
// into the case study page.
let path = cleanPath(location.pathname);
const listeners = new Set<() => void>();
let preload: (p: string) => Promise<unknown> = async () => {};

export const usePath = () => useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => path);

type VT = { finished: Promise<void> };
async function show(next: string, y: number) {
  try {
    await preload(next);
  } catch {
    // the page's file couldn't be fetched (for example after a new deploy): load it fresh
    location.reload();
    return;
  }
  const update = () => {
    path = next;
    flushSync(() => listeners.forEach((l) => l()));
    document.title = titleFor(next);
    // a #section is scrolled to by the page itself
    if (y > 0 || !location.hash) window.scrollTo({ top: y, behavior: 'instant' });
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => VT };
  if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  const root = document.documentElement;
  root.dataset.nav = '';
  await doc.startViewTransition(update).finished.catch(() => {});
  delete root.dataset.nav;
}

/** Goes to another page of this site. `cover` is the element that grows into the next page's artwork. */
export function navigate(to: string, cover?: HTMLElement | null) {
  const url = new URL(to, location.href);
  const next = cleanPath(url.pathname);
  if (url.origin !== location.origin || !isPage(next)) { location.href = to; return; }
  history.scrollRestoration = 'manual';
  history.replaceState({ y: window.scrollY }, '');
  history.pushState(null, '', url.pathname + url.hash);
  if (cover) cover.style.setProperty('view-transition-name', 'project-cover');
  void show(next, 0);
}

export function initRouter(load: (p: string) => Promise<unknown>) {
  preload = load;
  window.addEventListener('popstate', (e) => {
    const next = cleanPath(location.pathname);
    if (next !== path && isPage(next)) void show(next, (e.state as { y?: number } | null)?.y ?? 0);
  });
  // a reload should land where the visitor was, which the browser handles itself
  window.addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target || a.hasAttribute('download') || a.origin !== location.origin) return;
    const next = cleanPath(a.pathname);
    if (!isPage(next) || next === path) return;
    e.preventDefault();
    navigate(a.href);
  });
}
