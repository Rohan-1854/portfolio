import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle, RotateCcw, Sparkles, Square, X } from 'lucide-react';
import { askRohan, type ChatMsg } from '../lib/askRohan';
import RichText from './RichText';

const suggestions = [
  'What security work has Rohan done?',
  'Tell me about the OSINT Toolkit',
  'What was the Deloitte job simulation?',
  'Which certifications does he have?',
  'Is he open to work?',
];

const greeting: ChatMsg = {
  role: 'assistant',
  content: "Hi! I'm Rohan's AI assistant. Ask me anything about his **security work, projects, skills or experience**.",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([greeting]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'ai' | 'offline' | null>(null);
  const [nudge, setNudge] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setNudge(true), 6000);
    const t2 = setTimeout(() => setNudge(false), 14000);
    const onOpen = () => setOpen(true);
    window.addEventListener('open-chat', onOpen);
    return () => { clearTimeout(t); clearTimeout(t2); window.removeEventListener('open-chat', onOpen); };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [msgs]);

  useEffect(() => {
    // on a phone, focusing would open the keyboard over the suggestions
    if (open && matchMedia('(pointer: fine)').matches) setTimeout(() => inputRef.current?.focus(), 250);
  }, [open]);

  const send = async (text: string) => {
    const q = text.trim().slice(0, 600);
    if (!q || busy) return;
    setInput('');
    const history: ChatMsg[] = [...msgs.filter((m) => m !== greeting), { role: 'user', content: q }];
    setMsgs([...msgs, { role: 'user', content: q }, { role: 'assistant', content: '' }]);
    setBusy(true);
    abort.current = new AbortController();
    try {
      const m = await askRohan(
        history,
        (tok) => setMsgs((cur) => {
          const next = [...cur];
          next[next.length - 1] = { role: 'assistant', content: next[next.length - 1].content + tok };
          return next;
        }),
        abort.current.signal,
      );
      setMode(m);
    } catch {
      // stopped by the visitor
      setMsgs((cur) => {
        const next = [...cur];
        const last = next[next.length - 1];
        if (!last.content) next[next.length - 1] = { ...last, content: '_Stopped._' };
        return next;
      });
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => { e.preventDefault(); send(input); };
  const reset = () => { abort.current?.abort(); setMsgs([greeting]); setBusy(false); };

  return (
    <>
      <AnimatePresence>
        {nudge && !open && (
          <motion.button
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => { setOpen(true); setNudge(false); }}
            className="glass-strong fixed bottom-24 right-5 hidden sm:block z-[75] max-w-[220px] rounded-2xl rounded-br-sm px-4 py-3 text-left text-sm text-sand-100 shadow-2xl sm:right-6"
          >
            👋 Have a question about Rohan? <span className="text-sand-300">Ask the AI.</span>
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => { setOpen((o) => !o); setNudge(false); }}
        aria-label={open ? 'Close chat' : 'Ask Rohan AI'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-[75] flex h-14 w-14 items-center justify-center rounded-full bg-sand-200 text-ink-900 shadow-[0_15px_40px_-10px_rgb(var(--sand-300)/0.7)] sm:bottom-6 sm:right-6"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-sand-200/40" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? 'x' : 'chat'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
            {open ? <X size={22} /> : <MessageCircle size={22} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Ask Rohan AI chat"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            style={{ transformOrigin: 'bottom right' }}
            className="glass-strong fixed inset-x-3 bottom-24 z-[75] flex h-[min(600px,calc(100svh-8rem))] flex-col overflow-hidden rounded-3xl shadow-2xl shadow-black/50 sm:inset-x-auto sm:right-6 sm:w-[400px]"
          >
            <div className="flex items-center gap-3 border-b border-sand-200/10 px-5 py-4">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sand-200 to-sand-500 font-display font-semibold text-ink-900">
                RR
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-ink-800 bg-ok" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sand-50">Ask Rohan</p>
                <p className="flex items-center gap-1 text-xs text-sand-400">
                  <Sparkles size={11} /> {mode === 'offline' ? 'Quick answers mode' : 'AI assistant · online'}
                </p>
              </div>
              <button onClick={reset} aria-label="New conversation" className="rounded-full p-2 text-sand-400 transition hover:rotate-[-90deg] hover:text-sand-50"><RotateCcw size={16} /></button>
            </div>

            <div ref={scroller} data-lenis-prevent className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user' ? 'rounded-br-sm bg-sand-200 text-ink-900' : 'rounded-bl-sm bg-ink-700/60 text-sand-200/90'
                  }`}>
                    {m.content ? (m.role === 'user' ? m.content : <RichText text={m.content} />) : (
                      <span className="flex gap-1 py-1.5">
                        {[0, 1, 2].map((d) => (
                          <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-sand-300" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.15 }} />
                        ))}
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-sand-200/15 px-3 py-1.5 text-left text-xs text-sand-200 transition hover:border-sand-300/50 hover:bg-sand-100/5">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={submit} className="flex items-center gap-2 border-t border-sand-200/10 p-3">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={600}
                placeholder="Ask about projects, skills, experience…"
                className="flex-1 rounded-full bg-ink-900/60 px-4 py-3 text-sm text-sand-50 placeholder:text-sand-300/40 focus:outline-none focus:ring-1 focus:ring-sand-300/40"
              />
              {busy ? (
                <button type="button" onClick={() => abort.current?.abort()} aria-label="Stop" className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-700 text-sand-100"><Square size={14} fill="currentColor" /></button>
              ) : (
                <button type="submit" disabled={!input.trim()} aria-label="Send" className="flex h-11 w-11 items-center justify-center rounded-full bg-sand-200 text-ink-900 transition disabled:opacity-30"><ArrowUp size={18} /></button>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
