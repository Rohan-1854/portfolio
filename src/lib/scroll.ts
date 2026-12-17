import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// Smooth, inertial page scrolling (Lenis) plus helpers that every component
// uses, so jumping to a section and locking the page behind pop-ups stay
// consistent with it.
let lenis: Lenis | null = null;
let locks = 0;

export function initSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  // in-page links (#about, #contact …) glide instead of jumping
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    scrollToId(a.getAttribute('href')!.slice(1));
  };
  document.addEventListener('click', onClick);

  return () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('click', onClick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToId(id: string) {
  const el = id === 'top' || !id ? 0 : document.getElementById(id);
  if (el === null) return;
  if (lenis) lenis.scrollTo(el, { offset: el === 0 ? 0 : -10 });
  else if (el === 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  else el.scrollIntoView({ behavior: 'smooth' });
  history.replaceState(null, '', id && id !== 'top' ? `#${id}` : location.pathname);
}

/** Stops the page scrolling behind a modal; calls nest safely. */
export function lockScroll(lock: boolean) {
  locks = Math.max(0, locks + (lock ? 1 : -1));
  const locked = locks > 0;
  document.body.style.overflow = locked ? 'hidden' : '';
  if (locked) lenis?.stop();
  else lenis?.start();
}
