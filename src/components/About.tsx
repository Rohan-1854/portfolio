import { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import { education, profile } from '../data/profile';
import { Reveal, SectionHeading } from './ui';

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration: 1.8, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

export default function About() {
  return (
    <section id="about" className="section">
      <SectionHeading eyebrow="01 · About" title={<>Building software that is <span className="text-gradient italic">useful</span> and <span className="text-gradient italic">safe</span>.</>} />

      <div className="grid gap-6 lg:grid-cols-5">
        <Reveal className="glass rounded-3xl p-7 sm:p-9 lg:col-span-3">
          <div className="space-y-5 text-base leading-relaxed text-sand-200/80 sm:text-lg">
            {profile.about.map((p) => <p key={p}>{p}</p>)}
          </div>
          <p className="mt-8 flex items-center gap-2 text-sm text-sand-400"><MapPin size={15} /> {profile.location}</p>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {profile.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="glass group flex flex-col justify-between rounded-3xl p-6 transition hover:border-sand-300/30">
              <span className="font-display text-4xl font-semibold text-sand-50 transition group-hover:text-sand-300 sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </span>
              <span className="mt-3 text-sm text-sand-300/70">{s.label}</span>
            </Reveal>
          ))}
        </div>
      </div>

      <Reveal className="mt-6">
        <div className="glass rounded-3xl p-7 sm:p-9">
          <h3 className="mb-6 flex items-center gap-2 font-display text-2xl text-sand-50"><GraduationCap size={22} className="text-sand-400" /> Education</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {education.map((e) => (
              <div key={e.degree} className="rounded-2xl border border-sand-200/10 bg-ink-800/40 p-5 transition hover:border-sand-300/30">
                <p className="font-mono text-xs text-sand-400">{e.period}</p>
                <p className="mt-2 font-medium text-sand-50">{e.degree}</p>
                <p className="mt-1 text-sm text-sand-300/70">{e.school} · {e.place}</p>
                <p className="mt-3 inline-block rounded-full bg-sand-200/10 px-3 py-1 text-xs text-sand-200">{e.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
