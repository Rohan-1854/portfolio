import { useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Star } from 'lucide-react';
import { projects, type Project } from '../data/projects';
import { caseStudyFor } from '../data/caseStudies';
import { navigate } from '../lib/router';
import { Reveal, SectionHeading } from './ui';
import Modal from './Modal';
import ProjectArt from './ProjectArt';
import GitHubActivity from './GitHubActivity';

const filters = ['All', 'AI', 'Full-Stack', 'Security', 'Backend', 'Frontend', 'Python'] as const;

function TiltCard({ p, index, onOpen }: { p: Project; index: number; onOpen: () => void }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 });
  const glowX = useTransform(mx, (v) => `${v * 100}%`);
  const glowY = useTransform(my, (v) => `${v * 100}%`);

  const cover = useRef<HTMLDivElement>(null);
  const study = caseStudyFor(p.title);
  // cards with a case study are links that expand into it; the rest open a pop-up
  const Card = (study ? motion.a : motion.button) as typeof motion.button;
  const click = (e: MouseEvent) => {
    if (!study) return onOpen();
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(`/work/${study.slug}`, cover.current);
  };

  const move = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { mx.set(0.5); my.set(0.5); };

  return (
    <Card
      {...(study ? { href: `/work/${study.slug}` } : {})}
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, delay: index * 0.04 }}
      onClick={click}
      onMouseMove={move}
      onMouseLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={`glass group relative flex flex-col overflow-hidden rounded-3xl text-left ${p.featured ? 'md:col-span-2 lg:col-span-1' : ''}`}
    >
      {/* spotlight following the cursor */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: useTransform([glowX, glowY], ([x, y]) => `radial-gradient(400px circle at ${x} ${y}, rgb(var(--sand-200) / 0.12), transparent 50%)`) }}
      />
      <div ref={cover} className={`relative h-40 overflow-hidden bg-gradient-to-br ${p.accent}`}>
        <ProjectArt title={p.title} />
        <div className="absolute left-5 top-5 flex flex-wrap gap-1.5">
          {p.tags.map((t) => <span key={t} className="rounded-full bg-ink-900/60 px-2.5 py-1 font-mono text-[10px] text-sand-200 backdrop-blur">{t}</span>)}
        </div>
        {p.featured && (
          <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-sand-200 px-2.5 py-1 text-[10px] font-semibold text-ink-900">
            <Star size={10} fill="currentColor" /> Featured
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-snug text-sand-50">{p.title}</h3>
          <ArrowUpRight size={20} className="shrink-0 text-sand-400 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-sand-50" />
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-sand-200/70">{p.blurb}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {p.stack.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}
          {p.stack.length > 4 && <span className="chip">+{p.stack.length - 4}</span>}
        </div>
      </div>
    </Card>
  );
}

const PROOF = [
  { href: '/writeups', title: 'Security write-ups', text: 'Two real bugs, from first suspicion to tested fix.' },
  { href: '/challenge', title: 'Hack this site', text: 'Five hidden flags and one API that is broken on purpose.' },
  { href: '/security', title: 'How this site is secured', text: 'The threat model, and a live check of the headers.' },
];

const Proof = () => (
  <Reveal className="mt-16 grid divide-y divide-sand-200/15 border-y border-sand-200/15 md:grid-cols-3 md:divide-x md:divide-y-0">
    {PROOF.map((p) => (
      <a key={p.href} href={p.href} className="group py-7 md:px-7 md:first:pl-0 md:last:pr-0">
        <span className="flex items-center justify-between gap-3 font-display text-xl text-sand-50">{p.title}<ArrowUpRight size={18} className="shrink-0 text-sand-400 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" /></span>
        <span className="mt-2 block text-sm leading-relaxed text-sand-200">{p.text}</span>
      </a>
    ))}
  </Reveal>
);

export default function Projects() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [open, setOpen] = useState<Project | null>(null);
  const list = filter === 'All' ? projects : projects.filter((p) => p.tags.includes(filter));

  return (
    <section id="projects" className="section">
      <SectionHeading eyebrow="03 · Projects" title={<>Things I've <span className="text-gradient italic">built</span></>} sub="AI agents, security-focused platforms and tools. Aegis, Campus Lost & Found and Ledger open as full case studies; the other cards show a summary." />

      <Reveal className="mb-10 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`tap relative justify-center rounded-full px-4 py-2 text-sm transition ${filter === f ? 'text-ink-900' : 'glass text-sand-200 hover:text-sand-50'}`}
          >
            {filter === f && <motion.span layoutId="proj-filter" className="absolute inset-0 -z-10 rounded-full bg-sand-200" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
            {f}
          </button>
        ))}
      </Reveal>

      <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {list.map((p, i) => <TiltCard key={p.title} p={p} index={projects.indexOf(p)} onOpen={() => setOpen(p)} />)}
        </AnimatePresence>
      </motion.div>

      <Proof />

      <GitHubActivity />

      <Modal open={!!open} onClose={() => setOpen(null)}>
        {open && (
          <div>
            <div className={`relative h-44 bg-gradient-to-br ${open.accent}`}><ProjectArt title={open.title} /></div>
            <div className="p-7 sm:p-9">
              <p className="font-mono text-xs text-sand-400">{open.date}</p>
              <h3 className="mt-2 font-display text-3xl text-sand-50">{open.title}</h3>
              <p className="mt-3 text-sand-200/80">{open.blurb}</p>
              <ul className="mt-6 space-y-3 text-sand-200/80">
                {open.points.map((pt) => (
                  <li key={pt} className="flex gap-3"><span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-sand-400" />{pt}</li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">{open.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              <div className="mt-8 flex flex-wrap gap-3">
                {open.github && <a href={open.github} target="_blank" rel="noreferrer" className="btn-primary"><Github size={16} /> Source code</a>}
                {open.live && <a href={open.live} target="_blank" rel="noreferrer" className="btn-ghost"><ExternalLink size={16} /> Live demo</a>}
                {!open.github && !open.live && <span className="text-sm text-sand-400">Source available on request.</span>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
