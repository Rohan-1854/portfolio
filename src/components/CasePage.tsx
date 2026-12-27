import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Github, Mail } from 'lucide-react';
import { caseStudies, type CaseStudy } from '../data/caseStudies';
import { projects } from '../data/projects';
import { profile } from '../data/profile';
import PageShell, { H2, List } from './PageShell';
import Shot from './Shot';
import { Reveal } from './ui';

const PARTS = [
  ['problem', 'The problem'], ['design', 'How it works'], ['risks', 'Risks'], ['decisions', 'Decisions'], ['broke', 'What broke'], ['result', 'Result'],
] as const;

export default function CasePage({ study: s }: { study: CaseStudy }) {
  const project = projects.find((p) => p.title === s.project);
  const next = caseStudies[(caseStudies.indexOf(s) + 1) % caseStudies.length];

  return (
    <PageShell back={{ href: '/#projects', label: 'All projects' }}>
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
          <div style={{ viewTransitionName: 'project-cover' }} className={`glass relative aspect-[8/5] overflow-hidden rounded-3xl bg-gradient-to-br ${project?.accent ?? ''}`}>
            {project && <Shot p={project} eager />}
          </div>
        </div>

        <dl className="mt-14 grid gap-6 border-y border-sand-200/15 py-8 sm:grid-cols-3">
          {s.facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-sm text-sand-200">{f.label}</dt>
              <dd className="font-display text-4xl font-semibold text-sand-50">{f.value}</dd>
            </div>
          ))}
        </dl>

        {project?.wakes && <p className="mt-6 text-sm text-sand-300">The live demo is on free hosting and can take about 30 seconds to wake up. The recording above starts straight away.</p>}
        {project?.shots && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {project.shots.alt.slice(1).map((alt, i) => (
              <figure key={alt}>
                <img src={`/shots/${project.shots!.name}-${i + 1}.webp`} alt="" width={1120} height={700} loading="lazy" className="w-full rounded-2xl ring-1 ring-sand-200/20" />
                <figcaption className="mt-3 text-sm text-sand-200">{alt}</figcaption>
              </figure>
            ))}
          </div>
        )}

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
    </PageShell>
  );
}
