import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, SlidersHorizontal, SquareTerminal } from 'lucide-react';
import { THEMES, currentTheme, setTheme, type ThemeId } from '../lib/theme';
import SoundToggle from './SoundToggle';

const row = 'tap flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-sand-100 transition hover:bg-sand-100/5';

/** Everything that is fun but not essential, behind one button. Search and the terminal only exist on the home page. */
export default function Tools({ onSearch }: { onSearch?: () => void }) {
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
        aria-label="Themes and tools"
        aria-expanded={open}
        title="Themes and tools"
        className="tap flex h-9 w-9 items-center justify-center rounded-full border border-sand-200/15 text-sand-200 transition hover:border-sand-300/40 hover:text-sand-50"
      >
        <SlidersHorizontal size={15} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="glass-strong absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[80svh] overflow-y-auto rounded-2xl p-2 shadow-2xl sm:left-auto sm:w-64"
            data-lenis-prevent
          >
            {onSearch && <button className={row} onClick={() => { setOpen(false); onSearch(); }}><Search size={15} /> Search <span className="ml-auto hidden text-xs text-sand-300 md:block">Ctrl K</span></button>}
            {onSearch && <button className={row} onClick={() => { setOpen(false); window.dispatchEvent(new Event('open-terminal')); }}><SquareTerminal size={15} /> Terminal <span className="ml-auto hidden text-xs text-sand-300 md:block">~</span></button>}
            <SoundToggle label className="w-full !gap-3 rounded-xl px-3 py-2.5 text-sm text-sand-100 hover:bg-sand-100/5" />
            <p className="mt-2 border-t border-sand-200/15 px-3 pb-1 pt-3 text-xs text-sand-300">Theme</p>
            <div role="radiogroup" aria-label="Theme">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={active === t.id}
                  onClick={(e) => { setTheme(t.id, { x: e.clientX, y: e.clientY }); setOpen(false); }}
                  className={`${row} ${active === t.id ? 'bg-sand-100/10' : ''}`}
                >
                  <span aria-hidden className="flex h-6 w-9 shrink-0 items-center justify-center gap-1 rounded-md ring-1 ring-sand-200/20" style={{ backgroundColor: t.swatch[0] }}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.swatch[1] }} />
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.swatch[2] }} />
                  </span>
                  <span className="flex-1">{t.name}</span>
                  {active === t.id && <Check size={15} />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
