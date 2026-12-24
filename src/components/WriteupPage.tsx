import { ArrowRight } from 'lucide-react';
import { writeups, type Writeup } from '../data/writeups';
import PageShell, { H2, List, PageTitle } from './PageShell';

export function WriteupIndex() {
  return (
    <PageShell>
      <PageTitle title="Security write-ups" sub="Short reports on real findings: how each one was found, what it could do, and how it was fixed." />
      <ul className="mt-14 divide-y divide-sand-200/15 border-y border-sand-200/15">
        {writeups.map((w) => (
          <li key={w.slug}>
            <a href={`/writeups/${w.slug}`} className="group flex items-center justify-between gap-6 py-8">
              <span className="max-w-3xl">
                <span className="text-sm text-sand-200">{w.kind}, {w.date}, {w.severity.toLowerCase()} severity</span>
                <span className="mt-2 block font-display text-2xl text-sand-50 md:text-3xl">{w.title}</span>
                <span className="mt-3 block leading-relaxed text-sand-200">{w.summary}</span>
              </span>
              <ArrowRight className="shrink-0 text-sand-300 transition duration-300 group-hover:translate-x-2" />
            </a>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}

export default function WriteupPage({ writeup: w }: { writeup: Writeup }) {
  return (
    <PageShell back={{ href: '/writeups', label: 'All write-ups' }}>
      <PageTitle title={w.title} sub={w.summary} />
      <dl className="mt-12 grid gap-6 border-y border-sand-200/15 py-7 text-sand-200 sm:grid-cols-[1fr_1fr_2fr]">
        {[['Target', w.target], ['Severity', w.severity], ['Verdict', w.verdict]].map(([k, v]) => <div key={k}><dt className="text-sm">{k}</dt><dd className="mt-1 text-sand-50">{v}</dd></div>)}
      </dl>
      <article className="mt-16 max-w-3xl space-y-16 text-base leading-relaxed text-sand-200 sm:text-lg">
        <section>
          <H2>Timeline</H2>
          <ol className="mt-7">
            {w.timeline.map((t, i) => (
              <li key={t.step} className="relative flex gap-5 pb-7 last:pb-0">
                {i < w.timeline.length - 1 && <span aria-hidden className="absolute left-[7px] top-6 h-full w-px bg-sand-300/40" />}
                <span aria-hidden className="relative mt-2 h-[15px] w-[15px] shrink-0 rounded-full border-2 border-sand-300 bg-ink-900" />
                <span><strong className="block font-medium text-sand-50">{t.step}</strong>{t.text}</span>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <H2>Evidence</H2>
          {w.evidence.map((e) => (
            <figure key={e.caption} className="mt-6">
              <figcaption className="text-base text-sand-50">{e.caption}</figcaption>
              <pre data-lenis-prevent-wheel className="mt-3 overflow-x-auto rounded-2xl border border-sand-200/15 bg-ink-950/70 p-5 font-mono text-sm leading-relaxed text-sand-100">{e.code}</pre>
            </figure>
          ))}
        </section>
        <section><H2>Impact</H2><List items={w.impact} /></section>
        <section><H2>Fix</H2><List items={w.fix} /></section>
        <section><H2>How it was checked</H2><List items={w.proof} /></section>
        <section><H2>Next steps</H2><List items={w.next} /></section>
        <p className="glass rounded-3xl p-6 text-base"><strong className="font-medium text-sand-50">Credit:</strong> {w.credit}</p>
      </article>
    </PageShell>
  );
}
