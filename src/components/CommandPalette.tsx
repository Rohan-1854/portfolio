import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Download, FileText, Github, Linkedin, Mail, MessageCircle, Search, SquareTerminal, Volume2 } from 'lucide-react';
import { openEmail } from './EmailDialog';
import { sections } from './Navbar';
import { profile } from '../data/profile';
import { pages } from '../data/pages';
import { navigate } from '../lib/router';
import { scrollToId } from '../lib/scroll';
import { toggleSound } from '../lib/sound';
import { THEMES, setTheme } from '../lib/theme';

type Item = { label: string; hint: string; icon: JSX.Element; run: () => void };

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items: Item[] = useMemo(
    () => [
      ...sections.map((s) => ({
        label: `Go to ${s.label}`,
        hint: 'Section',
        icon: <ArrowRight size={15} />,
        run: () => scrollToId(s.id),
      })),
      ...pages.map((p) => ({ label: p.title.split(' | ')[0], hint: 'Page', icon: <FileText size={15} />, run: () => navigate(p.path) })),
      { label: 'Sound on or off', hint: 'Audio', icon: <Volume2 size={15} />, run: toggleSound },
      { label: 'Open hacker terminal', hint: '~', icon: <SquareTerminal size={15} />, run: () => window.dispatchEvent(new Event('open-terminal')) },
      { label: 'Ask the AI about Rohan', hint: 'AI', icon: <MessageCircle size={15} />, run: () => window.dispatchEvent(new Event('open-chat')) },
      ...THEMES.map((t) => ({ label: `Theme: ${t.name}`, hint: t.tagline, icon: <span className="block h-3.5 w-3.5 rounded-full" style={{ background: `linear-gradient(135deg, ${t.swatch[1]}, ${t.swatch[2]})` }} />, run: () => setTheme(t.id) })),
      { label: 'Download resume', hint: 'PDF', icon: <Download size={15} />, run: () => window.open(profile.resume, '_blank') },
      { label: 'Open GitHub', hint: 'Link', icon: <Github size={15} />, run: () => window.open(profile.socials.github, '_blank') },
      { label: 'Open LinkedIn', hint: 'Link', icon: <Linkedin size={15} />, run: () => window.open(profile.socials.linkedin, '_blank') },
      { label: 'Open LeetCode', hint: 'Link', icon: <ArrowRight size={15} />, run: () => window.open(profile.socials.leetcode, '_blank') },
      { label: 'Send an email', hint: 'Email', icon: <Mail size={15} />, run: () => openEmail() },
    ],
    [],
  );
  const filtered = items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    if (open) {
      setQ('');
      setIdx(0);
      setTimeout(() => input.current?.focus(), 50);
    }
  }, [open]);

  const choose = (i: Item | undefined) => {
    if (!i) return;
    onClose();
    i.run();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-ink-950/60 px-4 pt-[18vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-label="Command palette"
            className="glass-strong w-full max-w-lg overflow-hidden rounded-2xl"
            initial={{ scale: 0.95, y: -10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: -10 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-sand-200/10 px-4">
              <Search size={16} className="text-sand-400" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onClose();
                  if (e.key === 'ArrowDown') setIdx((i) => Math.min(i + 1, filtered.length - 1));
                  if (e.key === 'ArrowUp') setIdx((i) => Math.max(i - 1, 0));
                  if (e.key === 'Enter') choose(filtered[idx]);
                }}
                placeholder="Where do you want to go?"
                className="w-full bg-transparent py-4 text-sm text-sand-50 placeholder:text-sand-300/40 focus:outline-none"
              />
              <kbd className="font-mono text-[10px] text-sand-400">ESC</kbd>
            </div>
            <ul data-lenis-prevent className="max-h-80 overflow-y-auto p-2">
              {filtered.map((it, i) => (
                <li key={it.label}>
                  <button
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => choose(it)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      i === idx ? 'bg-sand-100/10 text-sand-50' : 'text-sand-200/80'
                    }`}
                  >
                    <span className="text-sand-400">{it.icon}</span>
                    <span className="flex-1">{it.label}</span>
                    <span className="font-mono text-[10px] uppercase text-sand-400/70">{it.hint}</span>
                  </button>
                </li>
              ))}
              {!filtered.length && <li className="px-3 py-6 text-center text-sm text-sand-300/50">No results</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
