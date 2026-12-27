import { Download, Github, Linkedin, Mail } from 'lucide-react';
import { caseStudies } from '../data/caseStudies';
import { achievements, education, experience, profile, skills } from '../data/profile';
import { projects } from '../data/projects';
import PageShell, { H2 } from './PageShell';

const TOP = ['Aegis', 'Campus Lost & Found', 'Ledger: AI Investment Research Agent'];
const SKILLS = ['Security', 'Languages', 'Backend', 'Frontend', 'AI / LLM', 'Data'];

// Deliberately plain: no Earth, no intro and no effects, so it opens fast and prints well.
export default function RecruiterPage() {
  return (
    <PageShell plain back={{ href: '/', label: 'Full site' }}>
      <div className="mx-auto max-w-4xl text-sand-200">
        <h1 className="font-display text-5xl font-semibold text-sand-50 md:text-6xl">{profile.name}</h1>
        <p className="mt-3 text-lg text-sand-100">{profile.title}, {profile.location}</p>
        <p className="mt-1 font-medium text-ok">Open to internships and full-time roles</p>
        <p className="mt-5 max-w-2xl leading-relaxed">{profile.tagline}</p>
        <dl className="mt-7 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {profile.results.map((r) => (
            <div key={r.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm leading-snug">{r.label}</dt>
              <dd className="font-display text-3xl font-semibold text-sand-50">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-3 print:hidden">
          <a href={profile.resume} target="_blank" rel="noreferrer" className="btn-primary"><Download size={16} /> Resume (PDF)</a>
          <a href={`mailto:${profile.email}`} className="btn-ghost"><Mail size={16} /> Email me</a>
          <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" className="btn-ghost"><Linkedin size={16} /> LinkedIn</a>
          <a href={profile.socials.github} target="_blank" rel="noreferrer" className="btn-ghost"><Github size={16} /> GitHub</a>
        </div>
        <p className="mt-4 text-sm"><a href={`mailto:${profile.email}`} className="tap underline-offset-4 hover:underline">{profile.email}</a></p>

        <section className="mt-14">
          <H2>Top projects</H2>
          <div className="mt-6 divide-y divide-sand-200/15 border-y border-sand-200/15">
            {TOP.map((title) => {
              const p = projects.find((x) => x.title === title)!;
              const c = caseStudies.find((x) => x.project === title)!;
              return (
                <article key={title} className="py-6">
                  <h3 className="font-display text-2xl text-sand-50">{c.name}</h3>
                  <p className="mt-2 leading-relaxed">{c.summary}</p>
                  <p className="mt-2 text-sm">{c.status}</p>
                  <p className="mt-2 text-sm">{p.stack.join(', ')}</p>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-sand-50 [&_a]:underline [&_a]:underline-offset-4">
                    <a className="tap" href={`/work/${c.slug}`}>Case study</a>
                    {p.live && <a className="tap" href={p.live} target="_blank" rel="noreferrer">Live demo{p.wakes && ' (takes about 30 seconds to wake up)'}</a>}
                    {p.github && <a className="tap" href={p.github} target="_blank" rel="noreferrer">Source code</a>}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <div className="mt-14 grid gap-12 md:grid-cols-2">
          <section>
            <H2>Skills</H2>
            <dl className="mt-5 space-y-3">
              {SKILLS.map((g) => (
                <div key={g}><dt className="font-medium text-sand-50">{g}</dt><dd>{skills.find((s) => s.group === g)!.items.join(', ')}</dd></div>
              ))}
            </dl>
          </section>
          <section>
            <H2>Background</H2>
            <ul className="mt-5 space-y-3">
              {experience.map((e) => <li key={e.role}><span className="font-medium text-sand-50">{e.role}</span>, {e.org}<br />{e.type}, {e.period}</li>)}
              <li><span className="font-medium text-sand-50">{education[0].degree}</span>, {education[0].school}<br />{education[0].detail}, {education[0].period}</li>
              {achievements.slice(0, 3).map((a) => <li key={a.title}><span className="font-medium text-sand-50">{a.title}</span><br />{a.detail}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
