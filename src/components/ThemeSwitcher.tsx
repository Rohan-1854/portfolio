import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Palette } from 'lucide-react';
import { THEMES, currentTheme, setTheme, type ThemeId } from '../lib/theme';

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<ThemeId>('sand');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActive(currentTheme());
    const onTheme = (e: Event) => setActive((e as CustomEvent<ThemeId>).detail);
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('themechange', onTheme);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('themechange', onTheme);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="sm:relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Change theme"
        aria-expanded={open}
        title="Change theme"
        className="tap group flex h-8 items-center justify-center gap-1.5 rounded-full border border-sand-200/15 px-2.5 text-sand-300 transition hover:border-sand-300/40 hover:text-sand-50"
      >
        <Palette size={14} className="transition-transform duration-500 group-hover:rotate-[200deg]" />
        <span className="flex -space-x-1">
          {THEMES.find((t) => t.id === active)!.swatch.slice(1).map((c) => (
            <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-ink-900" style={{ backgroundColor: c }} />
          ))}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="glass-strong absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[75svh] sm:left-auto sm:w-64 overflow-y-auto rounded-2xl p-2 shadow-2xl"
            data-lenis-prevent
            role="menu"
          >
            <p className="px-3 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-sand-400">Theme</p>
            {THEMES.map((t, i) => (
              <motion.button
                key={t.id}
                role="menuitemradio"
                aria-checked={active === t.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={(e) => { setTheme(t.id, { x: e.clientX, y: e.clientY }); setOpen(false); }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${active === t.id ? 'bg-sand-100/10' : 'hover:bg-sand-100/5'}`}
              >
                <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg ring-1 ring-sand-200/15" style={{ backgroundColor: t.swatch[0] }}>
                  <span className="absolute bottom-1 left-1 h-3 w-3 rounded-full" style={{ backgroundColor: t.swatch[1] }} />
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full" style={{ backgroundColor: t.swatch[2] }} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm text-sand-50">{t.name}</span>
                  <span className="block text-[11px] text-sand-400">{t.tagline}</span>
                </span>
                {active === t.id && <Check size={15} className="text-sand-300" />}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
