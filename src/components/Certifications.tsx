import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, FileText } from 'lucide-react';
import { certificates, certFile, certThumb, type Certificate } from '../data/certificates';
import { Reveal, SectionHeading } from './ui';
import Modal from './Modal';

const cats = ['Highlights', 'All', 'AI & Cloud', 'Security', 'Networking', 'Programming', 'CS Theory', 'Achievement'] as const;
type Cat = (typeof cats)[number];

export default function Certifications() {
  const [cat, setCat] = useState<Cat>('Highlights');
  const [all, setAll] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const list = useMemo(
    () => (cat === 'All' ? certificates : cat === 'Highlights' ? certificates.filter((c) => c.highlight) : certificates.filter((c) => c.category === cat)),
    [cat],
  );
  const open: Certificate | null = openIdx === null ? null : list[openIdx];
  const step = (d: number) => setOpenIdx((i) => (i === null ? i : (i + d + list.length) % list.length));

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIdx === null, list.length]);

  return (
    <section id="certifications" className="section">
      <SectionHeading
        eyebrow="05 · Certifications"
        title={<><span className="text-gradient italic">{certificates.length}</span> certificates and counting</>}
        sub="From Oracle, Google, IBM, Deloitte, NPTEL, Coursera and more. Click any certificate to view the original."
      />

      {all && <Reveal className="mb-10 flex flex-wrap gap-2">
        {cats.map((c) => {
          const n = c === 'All' ? certificates.length : c === 'Highlights' ? certificates.filter((x) => x.highlight).length : certificates.filter((x) => x.category === c).length;
          return (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`tap relative justify-center rounded-full px-4 py-2 text-sm transition ${cat === c ? 'text-ink-900' : 'glass text-sand-200 hover:text-sand-50'}`}
            >
              {cat === c && <motion.span layoutId="cert-filter" className="absolute inset-0 -z-10 rounded-full bg-sand-200" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
              {c} <span className="ml-1 font-mono text-[10px] opacity-60">{n}</span>
            </button>
          );
        })}
      </Reveal>}

      <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {(all ? list : list.slice(0, 4)).map((c, i) => (
            <motion.button
              layout
              key={c.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04 }}
              onClick={() => setOpenIdx(i)}
              className="glass group overflow-hidden rounded-3xl text-left transition hover:border-sand-300/30"
            >
              <div className="relative aspect-[1.414] overflow-hidden bg-ink-800">
                <img
                  src={certThumb(c)}
                  alt={`${c.title} certificate`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/10 to-transparent" />
                <span className="absolute left-3 top-3 hidden rounded-full sm:block bg-ink-900/70 px-2.5 py-1 font-mono text-[10px] text-sand-200 backdrop-blur">{c.category}</span>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-medium leading-snug text-sand-50">{c.title}</h3>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 text-xs">
                  <span className="truncate text-sand-300/80">{c.issuer}</span>
                  <span className="shrink-0 font-mono text-xs text-sand-400">{c.date}</span>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      {!all && <button onClick={() => { setAll(true); setCat('All'); }} className="btn-ghost mt-8">Show all {certificates.length} certificates</button>}

      <Modal open={!!open} onClose={() => setOpenIdx(null)} wide>
        {open && (
          <div className="grid md:grid-cols-[1.6fr_1fr]">
            <div className="relative bg-ink-950/60 p-4">
              <AnimatePresence mode="wait">
                <motion.img
                  key={open.id}
                  src={certThumb(open)}
                  alt={`${open.title} certificate`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="mx-auto max-h-[70vh] w-full rounded-xl object-contain"
                />
              </AnimatePresence>
              {list.length > 1 && (
                <>
                  <button onClick={() => step(-1)} aria-label="Previous certificate" className="absolute left-6 top-1/2 -translate-y-1/2 rounded-full bg-ink-900/80 p-3 text-sand-100 hover:bg-sand-200 hover:text-ink-900"><ChevronLeft size={18} /></button>
                  <button onClick={() => step(1)} aria-label="Next certificate" className="absolute right-6 top-1/2 -translate-y-1/2 rounded-full bg-ink-900/80 p-3 text-sand-100 hover:bg-sand-200 hover:text-ink-900"><ChevronRight size={18} /></button>
                </>
              )}
            </div>
            <div className="flex flex-col p-7">
              <span className="chip self-start">{open.category}</span>
              <h3 className="mt-4 font-display text-2xl text-sand-50">{open.title}</h3>
              <p className="mt-2 flex items-center gap-2 text-sand-300"><BadgeCheck size={16} /> {open.issuer}</p>
              <p className="mt-1 font-mono text-sm text-sand-400">{open.date}</p>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <a href={certFile(open)} target="_blank" rel="noreferrer" className="btn-primary justify-center"><FileText size={16} /> Open original</a>
                {open.verify && <a href={open.verify} target="_blank" rel="noreferrer" className="btn-ghost justify-center"><ExternalLink size={16} /> Verify</a>}
              </div>
              <p className="mt-4 text-center font-mono text-[10px] text-sand-400/60">{(openIdx ?? 0) + 1} / {list.length} · use ← → to browse</p>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

