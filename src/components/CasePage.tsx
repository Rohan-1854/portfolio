import { useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, Mail } from 'lucide-react';
import { caseStudies, type CaseStudy } from '../data/caseStudies';
import { projects } from '../data/projects';
import { profile } from '../data/profile';
import { initSmoothScroll } from '../lib/scroll';
import Background from './Background';
import Cursor from './Cursor';
import ProjectArt from './ProjectArt';
import ThemeSwitcher from './ThemeSwitcher';
import { Reveal } from './ui';

const PARTS = [
  ['problem', 'The problem'], ['design', 'How it works'], ['risks', 'Risks'], ['decisions', 'Decisions'], ['broke', 'What broke'], ['result', 'Result'],
] as const;

const H2 = ({ id, children }: { id: string; children: string }) => (
  <h2 id={id} className="scroll-mt-28 font-display text-3xl font-semibold text-sand-50 md:text-4xl">{children}</h2>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="mt-5 space-y-3">
    {items.map((t) => (
      <li key={t} className="flex gap-3"><span className="mt-3 h-1 w-3 shrink-0 rounded-full bg-sand-400" />{t}</li>
    ))}
  </ul>
);

export default function CasePage({ study: s }: { study: CaseStudy }) {
  const project = projects.find((p) => p.title === s.project);
  const next = caseStudies[(caseStudies.indexOf(s) + 1) % caseStudies.length];
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  useEffect(() => initSmoothScroll(), []);
  useEffect(() => { document.title = `${s.name} case study | ${profile.name}`; }, [s]);

  return (
    <div id="top" className="grain relative">
      <motion.div className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-sand-300 to-clay-400" style={{ scaleX: progress }} />
      <Background />
      <div aria-hidden className="vignette" />
      <Cursor />

      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
        <nav className="glass-strong mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2.5 sm:px-5" aria-label="Main">
          <a href="/#projects" className="flex items-center gap-2 text-sm text-sand-100 hover:text-sand-50"><ArrowLeft size={16} /> All projects</a>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <a href="/#contact" className="rounded-full bg-sand-200 px-4 py-2 text-sm font-medium text-ink-900 transition hover:bg-sand-100">Hire me</a>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-32 sm:px-6 md:pt-40">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <p className="font-mono text-sm text-sand-400">{s.name}</p>
            <h1 className="mt-3 text-balance font-display text-4xl font-semibold leading-tight text-sand-50 md:text-6xl">{s.headline}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-sand-200">{s.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {project?.live && <a href={project.live} target="_blank" rel="noreferrer" className="btn-primary"><ExternalLink size={16} /> Live demo</a>}
              {project?.github
                ? <a href={project.github} target="_blank" rel="noreferrer" className="btn-ghost"><Github size={16} /> Source code</a>
                : <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`${s.name} source code`)}`} className="btn-ghost"><Mail size={16} /> Ask to see the code</a>}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.15 }} className={`glass relative aspect-[9/5] overflow-hidden rounded-3xl bg-gradient-to-br ${project?.accent ?? ''}`}>
            <ProjectArt title={s.project} />
          </motion.div>
        </div>

        <dl className="mt-14 grid gap-6 border-y border-sand-200/15 py-8 sm:grid-cols-3">
          {s.facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-sm text-sand-200">{f.label}</dt>
              <dd className="font-display text-4xl font-semibold text-sand-50">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-12 lg:grid-cols-[11rem_1fr]">
          <nav aria-label="On this page" className="hidden lg:block">
            <ul className="sticky top-32 space-y-3 text-sm">
              {PARTS.map(([id, label]) => <li key={id}><a href={`#${id}`} className="text-sand-200 underline-offset-4 hover:text-sand-50 hover:underline">{label}</a></li>)}
            </ul>
          </nav>

          <article className="max-w-3xl space-y-20 text-base leading-relaxed text-sand-200 sm:text-lg">
            <Reveal>
              <H2 id="problem">The problem</H2>
              {s.problem.map((p) => <p key={p} className="mt-5">{p}</p>)}
            </Reveal>

            <Reveal>
              <H2 id="design">How it works</H2>
              <ol className="mt-7">
                {s.flow.map((f, i) => (
                  <li key={f.step} className="relative flex gap-5 pb-7 last:pb-0">
                    {i < s.flow.length - 1 && <span aria-hidden className="absolute left-[7px] top-6 h-full w-px bg-sand-300/40" />}
                    <span aria-hidden className="relative mt-2 h-[15px] w-[15px] shrink-0 rounded-full border-2 border-sand-300 bg-ink-900" />
                    <span><strong className="block font-medium text-sand-50">{f.step}</strong>{f.note}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal>
              <H2 id="risks">{s.risksTitle}</H2>
              <dl className="mt-7 divide-y divide-sand-200/15 border-y border-sand-200/15">
                {s.risks.map((r) => (
                  <div key={r.risk} className="grid gap-2 py-5 sm:grid-cols-[1fr_1.4fr] sm:gap-8">
                    <dt className="font-medium text-sand-50">{r.risk}</dt>
                    <dd>{r.control}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal>
              <H2 id="decisions">Decisions and what they cost</H2>
              <div className="mt-7 space-y-8">
                {s.decisions.map((x) => (
                  <div key={x.title}>
                    <h3 className="font-display text-xl text-sand-50">{x.title}</h3>
                    <p className="mt-2">{x.why}</p>
                    <p className="mt-1"><strong className="font-medium text-sand-50">The cost:</strong> {x.cost}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <H2 id="broke">What broke</H2>
              <div className="mt-7 space-y-8">
                {s.broke.map((x) => (
                  <div key={x.title}>
                    <h3 className="font-display text-xl text-sand-50">{x.title}</h3>
                    <p className="mt-2">{x.text}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal>
              <H2 id="result">Result</H2>
              <List items={s.results} />
              <h3 className="mt-10 font-display text-xl text-sand-50">Still open</h3>
              <List items={s.limits} />
              <div className="glass mt-10 rounded-3xl p-6 text-base">
                <p><strong className="font-medium text-sand-50">Status:</strong> {s.status}</p>
                <p className="mt-2"><strong className="font-medium text-sand-50">How it was made:</strong> {s.made}</p>
                {project && <p className="mt-2"><strong className="font-medium text-sand-50">Stack:</strong> {project.stack.join(', ')}</p>}
              </div>
            </Reveal>
          </article>
        </div>

        <a href={`/work/${next.slug}`} className="glass group mt-24 flex items-center justify-between gap-6 rounded-3xl p-7 transition hover:border-sand-300/40 sm:p-10">
          <span>
            <span className="text-sm text-sand-200">Next case study</span>
            <span className="mt-2 block font-display text-2xl text-sand-50 sm:text-4xl">{next.name}</span>
          </span>
          <ArrowRight className="shrink-0 text-sand-300 transition duration-300 group-hover:translate-x-2" size={28} />
        </a>
      </main>
    </div>
  );
}
