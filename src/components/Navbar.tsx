import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, SquareTerminal, X } from 'lucide-react';
import SoundToggle from './SoundToggle';
import ThemeSwitcher from './ThemeSwitcher';

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav
        className={`relative flex w-full max-w-5xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 sm:px-5 ${
          scrolled ? 'glass-strong shadow-2xl shadow-black/40' : 'border border-transparent'
        }`}
      >
        <a href="#top" className="tap font-display text-xl font-semibold text-sand-50" aria-label="Back to top">
          R<span className="text-sand-400">.</span>R
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="relative rounded-full px-3.5 py-2 text-sm text-sand-200/80 transition-colors hover:text-sand-50">
                {active === s.id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-sand-100/10" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
                <span className={active === s.id ? 'text-sand-50' : ''}>{s.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <SoundToggle className="hidden lg:flex" />
          <button
            onClick={() => window.dispatchEvent(new Event('open-terminal'))}
            className="tap flex items-center justify-center gap-1.5 rounded-full border border-ok/25 px-3 py-1.5 font-mono text-xs text-ok transition hover:border-ok/60 hover:bg-ok/10"
            aria-label="Open terminal"
            title="Open terminal (~)"
          >
            <SquareTerminal size={13} /> <span className="hidden lg:inline">terminal</span>
          </button>
          <button
            onClick={onOpenPalette}
            className="tap hidden items-center gap-1.5 rounded-full border border-sand-200/15 px-3 py-1.5 font-mono text-xs text-sand-300 transition hover:border-sand-300/40 sm:flex"
            aria-label="Open command palette"
          >
            <Command size={12} /> K
          </button>
          <a href="#contact" className="tap hidden items-center rounded-full bg-sand-200 px-4 py-2 text-sm font-medium text-ink-900 transition hover:bg-sand-100 sm:flex">
            Hire me
          </a>
          <button className="tap justify-center rounded-full p-2 text-sand-100 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-strong absolute inset-x-4 top-20 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl p-3 md:hidden"
          >
            {sections.map((s, i) => (
              <motion.a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="block rounded-2xl px-4 py-3 text-sand-100 hover:bg-sand-100/5"
              >
                {s.label}
              </motion.a>
            ))}
            <a href="/recruiter" className="block rounded-2xl px-4 py-3 text-sand-100 hover:bg-sand-100/5">Recruiter view</a>
            <SoundToggle label className="px-4 py-3 text-sand-100" />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
