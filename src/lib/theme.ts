export type ThemeId = 'sand' | 'cream' | 'matrix' | 'aurora' | 'synthwave' | 'nord' | 'catppuccin' | 'dracula' | 'tokyo' | 'gruvbox' | 'brutal';

export const THEMES: { id: ThemeId; name: string; tagline: string; swatch: [string, string, string] }[] = [
  { id: 'cream', name: 'Cream', tagline: 'Light mode', swatch: ['#f5efe4', '#68523a', '#b85c3a'] },
  { id: 'nord', name: 'Nord Snow', tagline: 'Arctic light · clean sans', swatch: ['#e5e9f0', '#5e81ac', '#bf616a'] },
  { id: 'sand', name: 'Sand', tagline: 'Beige & charcoal', swatch: ['#161616', '#d9c6a5', '#d08a6a'] },
  { id: 'matrix', name: 'Matrix', tagline: 'Hacker green', swatch: ['#050b08', '#5cf096', '#00e5ff'] },
  { id: 'aurora', name: 'Aurora', tagline: 'Purple & cyan', swatch: ['#0b091c', '#b2a0ff', '#38dcf0'] },
  { id: 'synthwave', name: 'Synthwave', tagline: 'Sunset neon', swatch: ['#140a1c', '#ffb28c', '#ff54b0'] },
  { id: 'catppuccin', name: 'Catppuccin', tagline: 'Soft pastels · extra round', swatch: ['#1e1e2e', '#cba6f7', '#f5c2e7'] },
  { id: 'dracula', name: 'Dracula', tagline: 'Gradient neon outlines', swatch: ['#282a36', '#bd93f9', '#ff79c6'] },
  { id: 'tokyo', name: 'Tokyo Night', tagline: 'Neon glow · bold type', swatch: ['#1a1b26', '#7aa2f7', '#bb9af7'] },
  { id: 'gruvbox', name: 'Gruvbox Retro', tagline: 'CRT terminal · mono', swatch: ['#282828', '#fabd2f', '#fb4934'] },
  { id: 'brutal', name: 'Neo-Brutal', tagline: 'Bold outlines · hard shadows', swatch: ['#fff7de', '#141414', '#ffcd32'] },
];

const KEY = 'theme';

export function currentTheme(): ThemeId {
  const t = document.documentElement.dataset.theme as ThemeId | undefined;
  return t && THEMES.some((x) => x.id === t) ? t : 'cream';
}

/** Reads a theme color as "rgb(r g b / a)" for canvas drawing. */
export function themeColor(name: string, alpha = 1): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim() || '217 198 165';
  return `rgb(${v} / ${alpha})`;
}

function apply(id: ThemeId) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* storage unavailable */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', THEMES.find((t) => t.id === id)!.swatch[0]);
  window.dispatchEvent(new CustomEvent('themechange', { detail: id }));
}

/** Switches theme. With a click position, the new theme spreads out as a circle from it. */
export function setTheme(id: ThemeId, origin?: { x: number; y: number }) {
  if (id === currentTheme()) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduce) return apply(id);

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const t = doc.startViewTransition(() => apply(id));
  t.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  }).catch(() => {});
}
