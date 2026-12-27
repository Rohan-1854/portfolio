import { useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { projects, type Project } from '../data/projects';
import { caseStudyFor } from '../data/caseStudies';
import { navigate } from '../lib/router';
import { Reveal, SectionHeading } from './ui';
import Modal from './Modal';
import ProjectArt from './ProjectArt';
import Shot from './Shot';

const filters = ['All', 'AI', 'Full-Stack', 'Security', 'Backend', 'Frontend', 'Python'] as const;

const STORY = [['problem', 'Problem'], ['built', 'What I built'], ['hard', 'Hard part'], ['result', 'Result']] as const;

const StoryList = ({ p, compact = false }: { p: Project; compact?: boolean }) => (
  <dl className="space-y-3 text-sm leading-relaxed">
    {STORY.map(([key, label]) => (
      <div key={key} className={compact ? '' : 'grid gap-x-4 sm:grid-cols-[6.5rem_1fr]'}>
        <dt className={`font-medium text-sand-50 ${compact ? 'inline' : ''}`}>{label}{compact && ': '}</dt>
        <dd className={`${key === 'result' ? 'font-medium text-sand-50' : 'text-sand-200'} ${compact ? 'inline' : ''}`}>{p.story[key]}</dd>
      </div>
    ))}
  </dl>
);

const appear = { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.15 } }, transition: { duration: 0.45 } };

/** Main projects: the real app on top, then its story and links. */
function FeatureCard({ p, wide }: { p: Project; wide: boolean }) {
  const cover = useRef<HTMLDivElement>(null);
  const study = caseStudyFor(p.title);
  const openStudy = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(`/work/${study!.slug}`, cover.current);
  };
  return (
    <motion.article {...appear} className={`glass flex flex-col overflow-hidden rounded-3xl ${wide ? 'md:col-span-2 lg:grid lg:grid-cols-[1.5fr_1fr]' : ''}`}>
      <div ref={cover} className={`relative aspect-[8/5] overflow-hidden ${wide ? 'lg:aspect-auto lg:min-h-[27rem]' : ''}`}><Shot p={p} /></div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="mb-5 font-display text-2xl leading-snug text-sand-50">{p.title}</h3>
        <StoryList p={p} />
        <p className="mt-5 text-xs leading-relaxed text-sand-300">{p.stack.join(', ')}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-5 text-sm font-medium text-sand-50">
          {study && <a href={`/work/${study.slug}`} onClick={openStudy} className="tap inline-flex items-center gap-1 underline underline-offset-4">Case study <ArrowUpRight size={15} /></a>}
          {p.live && <a href={p.live} target="_blank" rel="noreferrer" className="tap inline-flex items-center gap-1.5 underline underline-offset-4"><ExternalLink size={14} /> Live demo</a>}
          {p.github && <a href={p.github} target="_blank" rel="noreferrer" className="tap inline-flex items-center gap-1.5 underline underline-offset-4"><Github size={14} /> Code</a>}
        </div>
        {p.wakes && <p className="mt-2 text-xs leading-relaxed text-sand-300">The live demo is on free hosting and can take about 30 seconds to wake up. The recording starts straight away.</p>}
      </div>
    </motion.article>
  );
}

/** Smaller projects: a drawing, the same story, and a pop-up with the details. */
function SmallCard({ p, onOpen }: { p: Project; onOpen: () => void }) {
  return (
    <motion.article {...appear} className="glass flex flex-col overflow-hidden rounded-3xl">
      <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${p.accent}`}><ProjectArt title={p.title} /></div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="mb-4 font-display text-xl leading-snug text-sand-50">{p.title}</h3>
        <StoryList p={p} compact />
        <button onClick={onOpen} className="tap mt-auto self-start pt-4 text-sm font-medium text-sand-50 underline underline-offset-4">Details and code</button>
      </div>
    </motion.article>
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
  const main = list.filter((p) => p.shots), small = list.filter((p) => !p.shots);

  return (
    <section id="projects" className="section">
      <SectionHeading eyebrow="01 · Projects" title={<>Things I've <span className="text-gradient italic">built</span></>} sub="Every recording shows the real app, with made-up data where it needs some. Press play, then read the problem, the hard part and the result." />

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

      <div className="grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {main.map((p, i) => <FeatureCard key={p.title} p={p} wide={i === 0 && main.length % 2 === 1} />)}
        </AnimatePresence>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {small.map((p) => <SmallCard key={p.title} p={p} onOpen={() => setOpen(p)} />)}
        </AnimatePresence>
      </div>

      <Proof />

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
